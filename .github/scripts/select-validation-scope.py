#!/usr/bin/env python3
"""Select POC/full execution, or reuse fresh GitHub evidence for the exact tree."""

import datetime
import contextlib
import contextvars
import copy
import io
import json
import os
import re
import subprocess
import sys
import tempfile
import threading
import time
import zipfile
from collections.abc import Mapping
from concurrent.futures import FIRST_COMPLETED, Future, ThreadPoolExecutor, as_completed, wait
from pathlib import Path

from poc_validation import POC_JOBS, POC_STEPS, STATIC_JOB, static_evidence, catalog_evidence

FULL_JOBS = [
    "Board sync offline tests", "PHP 8.5 quality gate", "TypeScript/React quality gate",
    "PostgreSQL concurrency lane", "PHP gate negative controls", "Deployment admission negative controls",
    *[f"PHP 8.5 tests (shard {shard}/8)" for shard in range(1, 9)],
    *[f"PostgreSQL concurrency lane (shard {shard}/4)" for shard in range(1, 5)],
    *[f"PHP negative controls ({group})" for group in ["architecture", "business", "auditor", "coverage"]],
]
REUSE_JOBS = ["Select CI scope", "Board sync offline tests", "Reuse POC validation evidence"]
REUSE_STEPS = ["Revalidate original POC proof without repeating passed tests", "Record original POC source", "Publish POC reuse receipt", "Require combined POC execution within ten minutes"]
MERGE_IDENTITY_STEPS = ["Record immutable PR merge identity", "Publish immutable PR merge identity"]
IDENTITY_JOB = "Identify CI validation tree"
IDENTITY_STEPS = ["Record immutable POC coordination identity", "Publish immutable POC coordination identity"]
DECISION_STEPS = ["Reuse only original successful evidence for an identical dev/UAT tree", "Publish canonical validation decision"]
# GitHub has listed finished jobs with step records missing or unsettled for
# about a minute (8 Dec 2026), so re-read for up to a minute before refusing.
STEP_SETTLE_READS = 7
STEP_SETTLE_SECONDS = 10
VALIDATION_JOBS = [*POC_JOBS[1:], "Reuse POC validation evidence"]
SHA = r"[0-9a-f]{40}"
MAX_EVIDENCE_BYTES = 1024 * 1024
# Maximum wait only: the current native job and combined POC budget can shorten it.
FOLLOWER_PUBLICATION_WAIT_SECONDS = 300
FOLLOWER_PUBLICATION_CLEANUP_SECONDS = 60
# Failed peers older than this are not scanned for a matching tree. Every scanned
# peer costs an identity download plus native reads, and the workflow token's
# hourly API budget fits only about one 30-day scan once ~340 runs have failed.
FAILED_PEER_WINDOW = datetime.timedelta(days=3)
_follower_read_deadline = contextvars.ContextVar("follower_read_deadline", default=None)
_recovery_read_deadline = contextvars.ContextVar("recovery_read_deadline", default=None)
_follower_publication_deadlines = {}
_lookup_counts = {}
_lookup_counts_lock = threading.Lock()
_commit_reads = contextvars.ContextVar("commit_reads", default=None)


class ImmutableCommitReads:
    """Single-flight immutable Git objects for one selection, never native run state."""

    def __init__(self):
        self.lock = threading.Lock()
        self.reads = {}

    def read(self, repository, sha):
        deadlines = [(value, reason) for value, reason in
                     ((_follower_read_deadline.get(), "follower_decision_publication_timeout"),
                      (_recovery_read_deadline.get(), "recovery_evidence_lookup_timeout")) if value is not None]
        deadline, reason = min(deadlines) if deadlines else (None, None)
        if deadline is not None and time.monotonic() >= deadline:
            raise CoordinationRefusal(reason)
        key = (repository, sha)
        with self.lock:
            owner = key not in self.reads
            future = self.reads.setdefault(key, Future())
        if owner:
            try:
                future.set_result(api(f"repos/{repository}/git/commits/{sha}"))
            except BaseException as error:
                future.set_exception(error)
        try:
            result = future.result(timeout=None if deadline is None else max(0, deadline - time.monotonic()))
        except TimeoutError:
            if deadline is not None and time.monotonic() >= deadline:
                raise CoordinationRefusal(reason) from None
            raise
        if deadline is not None and time.monotonic() >= deadline:
            raise CoordinationRefusal(reason)
        return copy.deepcopy(result)


def immutable_commit(repository, sha):
    reads = _commit_reads.get()
    return reads.read(repository, sha) if reads is not None else api(f"repos/{repository}/git/commits/{sha}")


def historical_identities(repository, runs, inventory, blocking_tree=None):
    """Keep four readers busy without batch barriers; consume results in history order.

    With ``blocking_tree``, a peer whose natively verified tree differs is returned
    after its proof and commit checks, without its job and attempt reads: only a
    peer on the same tree can block, so those reads cannot change the decision."""
    readers = ThreadPoolExecutor(max_workers=4)
    pending, ready = {}, {}
    remaining = iter(enumerate(runs))
    next_result = 0

    def submit():
        item = next(remaining, None)
        if item is not None:
            index, run = item
            artifact = inventory[f"ci-coordination-identity-{run['id']}-{run['run_attempt']}"]
            context = contextvars.copy_context()
            pending[readers.submit(context.run, coordination_identity, repository, run, artifact=artifact,
                                   blocking_tree=blocking_tree)] = (index, run)

    try:
        for _ in range(4):
            submit()
        while pending:
            done, _ = wait(pending, return_when=FIRST_COMPLETED)
            for future in done:
                index, run = pending.pop(future)
                ready[index] = (run, future)
            # Admit only in the original order, including refusals. Completed later
            # reads may refill the bounded pool while an earlier read is still slow.
            while next_result in ready:
                run, future = ready.pop(next_result)
                yield run, future.result()
                next_result += 1
            for _ in done:
                submit()
    finally:
        for future in pending:
            future.cancel()
        readers.shutdown(wait=True, cancel_futures=True)


def count_lookup(name, amount=1):
    with _lookup_counts_lock:
        _lookup_counts[name] = _lookup_counts.get(name, 0) + amount


def report_lookup_counts():
    with _lookup_counts_lock:
        counts = dict(_lookup_counts)
    if counts:
        print("CI lookup counts: " + json.dumps(counts, sort_keys=True), file=sys.stderr)


class MissingEvidence(ValueError):
    """The complete artifact inventory contains no artifact with this name."""


class CoordinationRefusal(ValueError):
    """A bounded, public reason code; never contains API output or credentials."""


class StepsUnsettled(CoordinationRefusal):
    """A successful job lists a required step as missing or not yet concluded.

    GitHub can mark a job completed before its step records appear or settle,
    so the jobs list is re-read a bounded number of times before refusing. A
    duplicate or explicitly unsuccessful step is never retried.
    """


class PublicationPending(CoordinationRefusal):
    """Native job publication is still in progress; bounded polling is safe."""


class PreflightPublicationPending(PublicationPending):
    """The independent identity job can finish while selection owns the lock."""


class CoordinationArtifactIndex(dict):
    """Complete identity descriptors and per-run sizes for pinned failed runs."""

    def __init__(self):
        super().__init__()
        self.run_sizes = {}


def diagnostic(reason, run=None):
    suffix = f" run={run['id']} attempt={run['run_attempt']}" if run else ""
    print(f"CI coordination: {reason}{suffix}", file=sys.stderr)


def report_api_failure(error):
    # Never emit stderr, URLs, response headers or arbitrary server/user text.
    # Categories are diagnostic only: every original error is still raised.
    try:
        detail = error.stderr
        detail = detail.decode(errors="replace") if isinstance(detail, bytes) else detail if isinstance(detail, str) else ""
        truncated = len(detail) > 65536
        detail = detail[-65536:]
        statuses, awaiting_response = [], False
        for line in detail.splitlines():
            if line.startswith("* Request to "):
                awaiting_response = True
            elif awaiting_response and (status := re.fullmatch(r"< HTTP/\S+ ([1-5][0-9]{2})(?: .*)?", line)):
                statuses = [*statuses[-3:], int(status[1])]
                awaiting_response = False
        explicit = re.search(r"\(HTTP ([1-5][0-9]{2})\)", detail)
        status = int(explicit[1]) if explicit else statuses[-1] if statuses else None
        lower = detail.lower()
        categories = (
            ("secondary rate limit", "secondary_rate_limit"), ("rate limit", "rate_limit"),
            ("bad credentials", "bad_credentials"),
            ("resource not accessible by integration", "integration_access_denied"),
            ("personal access token", "personal_token_access_denied"),
            ("permission denied", "access_denied"),
            ("tls handshake timeout", "tls_timeout"), ("i/o timeout", "io_timeout"),
            ("context deadline exceeded", "request_timeout"), ("client.timeout exceeded", "request_timeout"),
            ("timeout awaiting response headers", "request_timeout"),
            ("no such host", "dns_error"), ("temporary failure in name resolution", "dns_error"),
            ("connection reset", "connection_reset"), ("connection refused", "connection_refused"),
            ("x509:", "tls_certificate_error"), ("tls:", "tls_protocol_error"),
            ("http2:", "http_protocol_error"), ("stream error", "http_protocol_error"),
            ("unexpected eof", "response_truncated"), ("error reading response body", "response_read_error"),
            ("unexpected end of json input", "response_parse_error"), ("invalid character", "response_parse_error"),
            ("cannot unmarshal", "response_parse_error"), ("broken pipe", "output_write_error"),
        )
        category = "subprocess_timeout" if isinstance(error, subprocess.TimeoutExpired) else next(
            (label for phrase, label in categories if phrase in lower),
            "http_error" if status is not None and status >= 400 else "unclassified")
        code = getattr(error, "returncode", None)
        diagnostic("gh_api_failed " + json.dumps({
            "classification": category, "http_status": status, "response_statuses": statuses,
            "returncode": code if type(code) is int and abs(code) < 2 ** 31 else None,
            "stderr_truncated": truncated,
        }, sort_keys=True))
        return category
    except (OSError, ValueError, TypeError, AttributeError):
        return None


_api_token_override = None
ARCHIVE_RETRY_SECONDS = 3


def server_error(error):
    """Whether a failed gh read ended on a GitHub 5xx response."""
    detail = error.stderr.decode(errors="replace") if isinstance(error.stderr, bytes) else error.stderr or ""
    explicit = re.findall(r"\(HTTP (5[0-9]{2})\)", detail)
    statuses = re.findall(r"^< HTTP/\S+ ([1-5][0-9]{2})", detail, re.MULTILINE)
    last = explicit[-1] if explicit else statuses[-1] if statuses else ""
    return last.startswith("5")


def fallback_api_token():
    """The job token to use once the CI App token's own hourly limit is spent.

    Both tokens are read-only for this workflow, so switching changes only
    whose rate limit pays for the same reads, never what the reads prove.
    """
    fallback = os.environ.get("GH_FALLBACK_TOKEN", "")
    return fallback if fallback and fallback != os.environ.get("GH_TOKEN", "") else None


def command(*args, timeout=45, binary=False, _archive_retried=False):
    deadlines = [(value, reason) for value, reason in
                 ((_follower_read_deadline.get(), "follower_decision_publication_timeout"),
                  (_recovery_read_deadline.get(), "recovery_evidence_lookup_timeout")) if value is not None]
    deadline, deadline_reason = min(deadlines) if deadlines else (None, None)
    if deadline is not None:
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise CoordinationRefusal(deadline_reason)
        timeout = min(timeout, remaining)
    global _api_token_override
    options = {}
    if args[:2] == ("gh", "api"):
        environment = {**os.environ, "GH_DEBUG": "api"}
        if _api_token_override is not None:
            environment["GH_TOKEN"] = _api_token_override
        options = {"env": environment}
        count_lookup("api_commands")
        if binary:
            count_lookup("archive_commands")
    try:
        result = subprocess.check_output(args, text=not binary, stderr=subprocess.PIPE, timeout=timeout, **options)
    except subprocess.CalledProcessError as error:
        if args[:2] != ("gh", "api"):
            raise
        category = report_api_failure(error)
        if binary and not _archive_retried and category == "http_error" and server_error(error):
            # An evidence archive is an immutable object read by its inventoried
            # ID, so one repeat of a GitHub 5xx proves exactly the same bytes.
            diagnostic("retrying_evidence_archive_after_server_error")
            time.sleep(ARCHIVE_RETRY_SECONDS)
            return command(*args, timeout=timeout, binary=binary, _archive_retried=True)
        fallback = fallback_api_token() if _api_token_override is None else None
        if category != "rate_limit" or fallback is None:
            raise
        # The App token's hourly limit is spent: repeat this one read, and
        # every later read in this step, on the job token's separate limit.
        _api_token_override = fallback
        diagnostic("ci_app_token_rate_limited_using_job_token")
        return command(*args, timeout=timeout, binary=binary, _archive_retried=_archive_retried)
    except subprocess.TimeoutExpired as error:
        if args[:2] == ("gh", "api"):
            report_api_failure(error)
        if deadline is not None and time.monotonic() >= deadline:
            raise CoordinationRefusal(deadline_reason) from None
        raise
    if deadline is not None and time.monotonic() >= deadline:
        raise CoordinationRefusal(deadline_reason)
    return result if binary else result.strip()


def api(endpoint, *, timeout=45):
    response = json.loads(command("gh", "api", endpoint, timeout=timeout))
    count_lookup("json_response_pages")
    return response


def pages(endpoint, *, timeout=45):
    responses = json.loads(command("gh", "api", "--paginate", "--slurp", endpoint, timeout=timeout))
    count_lookup("json_response_pages", len(responses))
    return responses


def requested_scope(env):
    event, ref = env.get("GITHUB_EVENT_NAME"), env.get("GITHUB_REF")
    if event == "workflow_dispatch":
        validation = env.get("VALIDATION", "auto")
        if validation not in ("auto", "poc", "full"):
            raise ValueError("unknown manual validation scope")
        if validation == "full":
            return "full"
        if ref in ("refs/heads/dev", "refs/heads/uat"):
            return "poc"
        if validation == "poc":
            raise ValueError("POC dispatch is restricted to dev/uat")
        return "full"
    if event == "pull_request" and env.get("PR_BASE") in ("dev", "uat"):
        return "poc"
    if event == "push" and ref in ("refs/heads/dev", "refs/heads/uat"):
        return "poc"
    return "full"


def recovery_intent(env):
    mode = env.get("POC_RECOVERY") or "none"
    if mode == "none":
        return None
    if (mode != "fresh-complete-poc" or env.get("GITHUB_EVENT_NAME") != "workflow_dispatch"
            or env.get("GITHUB_REF") != "refs/heads/dev" or env.get("VALIDATION") not in ("auto", "poc")
            or env.get("GITHUB_RUN_ATTEMPT") != "1"):
        raise CoordinationRefusal("recovery_requires_explicit_new_dev_poc_dispatch")
    expected = env.get("EXPECTED_CANDIDATE_SHA", "")
    if not re.fullmatch(SHA, expected) or expected != env.get("GITHUB_SHA"):
        raise CoordinationRefusal("recovery_candidate_pin_differs")
    event = json.loads(Path(env["GITHUB_EVENT_PATH"]).read_text())
    inputs = event.get("inputs", {})
    if (inputs.get("recovery") != mode or inputs.get("expected_sha") != expected
            or inputs.get("validation") != env["VALIDATION"]):
        raise CoordinationRefusal("recovery_input_binding_differs")
    return {"contract": 1, "expected_sha": expected}


def validate_recovery_intent(intent, run):
    if (not isinstance(intent, dict) or set(intent) != {"contract", "expected_sha"}
            or type(intent["contract"]) is not int or intent["contract"] != 1
            or intent["expected_sha"] != run.get("head_sha")
            or run.get("event") != "workflow_dispatch" or run.get("head_branch") != "dev"
            or type(run.get("run_attempt")) is not int or run["run_attempt"] != 1):
        raise CoordinationRefusal("recovery_intent_provenance_differs")


def recovery_time(value):
    stamp = datetime.datetime.fromisoformat(value.replace("Z", "+00:00"))
    if stamp.tzinfo is None:
        raise CoordinationRefusal("recovery_time_is_not_authoritative")
    return stamp


def terminal_failure_pin(run):
    if (type(run.get("id")) is not int or run["id"] <= 0 or type(run.get("run_attempt")) is not int
            or run["run_attempt"] <= 0 or run.get("status") != "completed"
            or run.get("conclusion") not in ("failure", "cancelled", "timed_out", "skipped", "neutral", "action_required", "stale", "startup_failure")):
        raise CoordinationRefusal("recovery_requires_terminal_failed_attempt")
    pin = {key: run[key] for key in ("id", "run_attempt", "head_sha", "event", "head_branch", "workflow_id", "path", "status", "conclusion", "updated_at")}
    pin["head_repository"] = run["head_repository"]["full_name"]
    recovery_time(pin["updated_at"])
    return pin


def recovery_failures(repository, current, runs):
    started = current["run_started_at"]
    covered = []
    for run in runs:
        if run["head_sha"] != current["head_sha"] or run["status"] != "completed" or run["conclusion"] == "success":
            continue
        latest = same_attempt(repository, run)
        pin = terminal_failure_pin(latest)
        if pin != terminal_failure_pin(run) or recovery_time(pin["updated_at"]) >= recovery_time(started):
            raise CoordinationRefusal("recovery_failure_is_not_pinned_historical_attempt")
        if any(job.get("status") != "completed" for job in run_jobs(repository, latest)):
            raise CoordinationRefusal("recovery_failure_jobs_are_still_active")
        covered.append(pin)
    result = {"contract": 1, "started_at": started, "covered": covered}
    if len(covered) > 5000 or len(json.dumps(result).encode()) > MAX_EVIDENCE_BYTES:
        raise CoordinationRefusal("recovery_snapshot_exceeds_bound")
    return result


def validate_recovery_failures(repository, source, recovery):
    if (not isinstance(recovery, dict) or set(recovery) != {"contract", "started_at", "covered"}
            or type(recovery["contract"]) is not int or recovery["contract"] != 1
            or recovery["started_at"] != source.get("run_started_at")
            or not isinstance(recovery["covered"], list) or len(recovery["covered"]) > 5000
            or len(json.dumps(recovery).encode()) > MAX_EVIDENCE_BYTES):
        raise CoordinationRefusal("recovery_snapshot_provenance_differs")
    seen = set()
    for pin in recovery["covered"]:
        if not isinstance(pin, dict) or type(pin.get("id")) is not int or pin["id"] <= 0 or pin["id"] in seen:
            raise CoordinationRefusal("recovery_snapshot_has_ambiguous_attempt")
        seen.add(pin["id"])
        latest = api(f"repos/{repository}/actions/runs/{pin['id']}")
        if (not trusted_run(latest, repository, source["workflow_id"]) or terminal_failure_pin(latest) != pin
                or latest["head_sha"] != source["head_sha"]
                or recovery_time(pin["updated_at"]) >= recovery_time(recovery["started_at"])):
            raise CoordinationRefusal("recovery_historical_attempt_changed")


def verify_recovery_source(repository, source, tree):
    if source.get("event") != "workflow_dispatch" or source.get("head_branch") != "dev":
        return None
    descriptors = {}

    def read(repository, run, prefix="validation-tree"):
        proof, descriptor = read_evidence(repository, run, prefix)
        descriptors[prefix] = descriptor
        return proof

    try:
        identity = coordination_identity(repository, source, reader=read)
    except MissingEvidence:
        return None  # Legacy proof keeps ordinary rules; it gains no exception.
    if "recovery_intent" not in identity:
        return None
    decision = coordination_decision(repository, source, identity, reader=read)
    own = (str(source["id"]), str(source["run_attempt"]))
    if (decision["mode"] != "execute" or (decision["owner_run"], decision["owner_attempt"]) != own
            or (decision["source_run"], decision["source_attempt"]) != own or "recovery" not in decision):
        raise CoordinationRefusal("recovery_is_not_original_complete_execution")
    proof = read(repository, source)
    commit = immutable_commit(repository, proof['tested_sha'])
    validate_proof(proof, source, run_jobs(repository, source), commit, tree, repository, "poc")
    validate_recovery_failures(repository, source, decision["recovery"])
    latest = same_attempt(repository, source)
    if latest["status"] != "completed" or latest["conclusion"] != "success":
        raise CoordinationRefusal("recovery_source_no_longer_successful")
    return {"source": source, "recovery": decision["recovery"], "proof": proof,
            "commit": commit, "artifacts": descriptors}


def refresh_recovery_source(repository, verification, tree):
    # Archive IDs are immutable. Share only their already validated bytes;
    # inventory validity, native jobs/status/attempt and failure pins stay live.
    source = same_attempt(repository, verification["source"])
    inventory = artifact_inventory(repository, source)
    for prefix, descriptor in verification["artifacts"].items():
        name = f"{prefix}-{source['id']}-{source['run_attempt']}"
        matching = [item for item in inventory if item["name"] == name]
        if matching != [descriptor] or matching[0]["expired"]:
            raise CoordinationRefusal("recovery_source_artifact_changed")
    jobs = run_jobs(repository, source)
    validate_proof(verification["proof"], source, jobs, verification["commit"], tree, repository, "poc")
    jobs = settled_steps(repository, source, IDENTITY_JOB, IDENTITY_STEPS, jobs)
    settled_steps(repository, source, "Select CI scope", DECISION_STEPS, jobs)
    validate_recovery_failures(repository, source, verification["recovery"])



def successful_recovery(repository, source, tree):
    verification = verify_recovery_source(repository, source, tree)
    return verification["recovery"] if verification else None


def bounded_read_deadline():
    return min([time.monotonic() + 45, *[value for value in
               (_follower_read_deadline.get(), _recovery_read_deadline.get()) if value is not None]])


def completed_recovery(env, tree, runs, *, before_refresh=None):
    # One transaction, including final live guards, shares the same read cap.
    token = _recovery_read_deadline.set(bounded_read_deadline())
    try:
        return reusable_run(env, "poc", recovery_only=True, recovery_runs=runs, before_recovery_refresh=before_refresh)
    finally:
        _recovery_read_deadline.reset(token)


def validate_completed_budget(jobs, reused=False):
    names = REUSE_JOBS if reused else ["Select CI scope", *POC_JOBS]
    names = [*names, *([IDENTITY_JOB] if not reused or any(job["name"] == IDENTITY_JOB for job in jobs) else [])]
    durations = {}
    for name in names:
        matches = [job for job in jobs if job["name"] == name]
        if len(matches) != 1 or matches[0]["conclusion"] != "success" or matches[0]["status"] != "completed":
            raise ValueError("budget requires complete successful execution")
        job = matches[0]
        start = datetime.datetime.fromisoformat(job["started_at"].replace("Z", "+00:00"))
        end = datetime.datetime.fromisoformat(job["completed_at"].replace("Z", "+00:00"))
        durations[name] = (end - start).total_seconds()
        if durations[name] < 0:
            raise ValueError("invalid execution interval")
    critical = max(durations["Board sync offline tests"], durations.get(IDENTITY_JOB, 0) + durations["Select CI scope"] + max(durations[name] for name in names if name not in (IDENTITY_JOB, "Select CI scope", "Board sync offline tests")))
    if critical > 600:
        raise ValueError("completed combined POC execution exceeds ten minutes")


def validate_proof(proof, run, jobs, commit, tree, repository, scope):
    required = POC_JOBS if scope == "poc" else FULL_JOBS
    if proof.get("scope") != scope or proof.get("required_jobs") != required:
        raise ValueError("validation scope/check set differs; POC is not full proof")
    expected = {"schema": 2, "repository": repository, "run_id": str(run["id"]),
                "run_attempt": str(run["run_attempt"]), "tree_sha": tree}
    if any(proof.get(key) != value for key, value in expected.items()):
        raise ValueError("evidence identity mismatch")
    tested = proof.get("tested_sha", "")
    if not isinstance(tested, str) or not re.fullmatch(SHA, tested):
        raise ValueError("invalid tested SHA")
    if commit.get("sha") != tested or commit["tree"]["sha"] != tree:
        raise ValueError("tested repository tree differs, including code/config/locks")
    if run["status"] != "completed" or run["conclusion"] != "success":
        raise ValueError("source run did not succeed")
    age = datetime.datetime.now(datetime.timezone.utc) - datetime.datetime.fromisoformat(run["created_at"].replace("Z", "+00:00"))
    if age.total_seconds() < 0 or age > datetime.timedelta(days=30):
        raise ValueError("evidence is stale")
    for name in required + (["Record validation tree"] if scope == "full" else []):
        matches = [job for job in jobs if job["name"] == name]
        if len(matches) != 1 or matches[0]["conclusion"] != "success":
            raise ValueError(f"missing, duplicate or unsuccessful job: {name}")
    if scope == "poc":
        validate_completed_budget(jobs)
        job = static_evidence(jobs, run)
        catalog_evidence(jobs)
        if proof.get("required_steps") != POC_STEPS:
            raise ValueError("POC proof omits publication/budget controls")
        for name in POC_STEPS:
            steps = [step for step in job.get("steps", []) if step["name"] == name]
            if len(steps) != 1 or steps[0]["conclusion"] != "success":
                raise ValueError(f"missing or unsuccessful POC evidence step: {name}")
    if run["event"] == "pull_request":
        parents = commit["parents"]
        if len(parents) != 2 or parents[1]["sha"] != run["head_sha"]:
            raise ValueError("tested merge does not contain the source PR head")
    elif run["event"] in ("push", "workflow_dispatch"):
        if run["head_branch"] not in ("dev", "uat") or tested != run["head_sha"]:
            raise ValueError("source is not exact dev/uat validation")
    else:
        raise ValueError("unsupported source event")


def trusted_run(run, repository, workflow_id):
    return (run.get("workflow_id") == workflow_id
            and run.get("path") == ".github/workflows/tests.yml"
            and run.get("head_repository", {}).get("full_name") == repository
            and run.get("event") in ("push", "workflow_dispatch", "pull_request"))


def artifact_inventory(repository, run):
    endpoint = f"repos/{repository}/actions/runs/{run['id']}/artifacts?per_page=100"
    first = api(endpoint)
    total = first["total_count"]
    if not isinstance(total, int) or not 0 <= total <= 1000:
        raise ValueError("artifact inventory exceeds the verified lookup bound")
    responses = [first] if len(first["artifacts"]) == total else pages(endpoint)
    artifacts = [item for response in responses for item in response["artifacts"]]
    if (any(response["total_count"] != total for response in responses)
            or len(artifacts) != total or len({item["id"] for item in artifacts}) != total):
        raise ValueError("artifact inventory is incomplete or changed during pagination")
    return artifacts


def read_evidence(repository, run, prefix="validation-tree", *, artifact=None):
    name = f"{prefix}-{run['id']}-{run['run_attempt']}"
    artifacts = artifact_inventory(repository, run) if artifact is None else [artifact]
    matching = [item for item in artifacts if item["name"] == name]
    if not matching:
        raise MissingEvidence("evidence artifact is absent from complete inventory")
    if len(matching) != 1 or matching[0]["expired"]:
        raise ValueError("missing, duplicate or expired evidence artifact")
    if artifact is not None and (type(artifact.get("workflow_run", {}).get("id")) is not int
                                 or artifact["workflow_run"]["id"] != run["id"]):
        raise CoordinationRefusal("coordination_artifact_inventory_run_binding_mismatch")
    artifact_id = matching[0]["id"]
    if type(artifact_id) is not int or artifact_id <= 0:
        raise ValueError("invalid evidence artifact ID")
    size = matching[0].get("size_in_bytes")
    if type(size) is not int or not 0 < size <= MAX_EVIDENCE_BYTES:
        raise ValueError("evidence archive exceeds the bounded proof size")
    # Download the inventoried immutable object, avoiding the CLI's second
    # inventory lookup by name. All proof/native/job/attempt checks stay fresh.
    archive = command("gh", "api", f"repos/{repository}/actions/artifacts/{artifact_id}/zip", binary=True)
    if len(archive) > MAX_EVIDENCE_BYTES:
        raise ValueError("evidence archive exceeds the bounded proof size")
    filename = {"pr-merge-identity": "merge-identity.json", "ci-coordination-identity": "coordination-identity.json",
                "ci-coordination-decision": "coordination-decision.json"}.get(prefix, "tested-tree.json")
    try:
        with zipfile.ZipFile(io.BytesIO(archive)) as evidence:
            if evidence.namelist().count(filename) != 1:
                raise ValueError("missing or duplicate evidence file")
            if evidence.getinfo(filename).file_size > MAX_EVIDENCE_BYTES:
                raise ValueError("evidence file exceeds the bounded proof size")
            proof = json.loads(evidence.read(filename).decode("utf-8"))
    except (zipfile.BadZipFile, RuntimeError, UnicodeDecodeError) as error:
        raise ValueError("unreadable evidence archive") from error
    if not isinstance(proof, dict):
        raise ValueError("evidence must be an object")
    return proof, matching[0]


def download_evidence(repository, run, prefix="validation-tree", *, artifact=None):
    return read_evidence(repository, run, prefix, artifact=artifact)[0]


def run_jobs(repository, run):
    return [job for page in pages(f"repos/{repository}/actions/runs/{run['id']}/attempts/{run['run_attempt']}/jobs?per_page=100") for job in page["jobs"]]


def same_attempt(repository, run):
    latest = api(f"repos/{repository}/actions/runs/{run['id']}")
    for key in ("id", "run_attempt", "head_sha", "event", "workflow_id", "path", "head_repository"):
        if latest.get(key) != run.get(key):
            diagnostic("run_or_attempt_changed", run)
            raise CoordinationRefusal("run_or_attempt_changed")
    return latest


def successful_steps(jobs, name, steps, *, artifact_verified=False):
    matches = [job for job in jobs if job["name"] == name]
    if len(matches) == 1 and matches[0].get("conclusion") not in (None, "success"):
        raise CoordinationRefusal("identity_or_decision_job_not_successful")
    if len(matches) == 1:
        for step in steps:
            if any(item["name"] == step and item.get("conclusion") not in (None, "success") for item in matches[0].get("steps", [])):
                raise CoordinationRefusal("identity_or_decision_step_not_successful")
    if len(matches) == 1 and matches[0].get("status") in ("queued", "pending", "waiting", "in_progress"):
        raise PublicationPending("coordination_publication_in_progress")
    if len(matches) != 1 or matches[0].get("status") != "completed" or matches[0].get("conclusion") != "success":
        raise CoordinationRefusal("identity_or_decision_job_not_successful")
    for step in steps:
        found = [item for item in matches[0].get("steps", []) if item["name"] == step]
        # GitHub can report a job as completed and successful a minute before
        # its step records settle. No step may continue on error, so a
        # successful job whose artifact was already verified implies a step
        # that is still unsettled succeeded. Explicit outcomes stay binding.
        if (artifact_verified and len(found) == 1 and found[0].get("conclusion") is None
                and found[0].get("status") in ("queued", "pending", "waiting", "in_progress")):
            continue
        if not found or (len(found) == 1 and found[0].get("conclusion") is None):
            raise StepsUnsettled("identity_or_decision_step_not_successful")
        if len(found) != 1 or found[0].get("conclusion") != "success":
            raise CoordinationRefusal("identity_or_decision_step_not_successful")


def settled_steps(repository, run, name, steps, jobs=None):
    """Require a successful job's steps, re-reading the jobs list while GitHub's step records settle."""
    for read in range(STEP_SETTLE_READS):
        if jobs is None or read:
            jobs = run_jobs(repository, run)
        try:
            successful_steps(jobs, name, steps)
            return jobs
        except StepsUnsettled:
            if read == STEP_SETTLE_READS - 1:
                raise
            diagnostic("retrying_unsettled_step_records", run)
            time.sleep(STEP_SETTLE_SECONDS)


def coordination_identity(repository, run, *, reader=None, artifact=None, blocking_tree=None):
    if reader is not None and artifact is not None:
        raise ValueError("identity reader and indexed descriptor cannot be combined")
    proof = ((reader or download_evidence)(repository, run, "ci-coordination-identity") if artifact is None else
             download_evidence(repository, run, "ci-coordination-identity", artifact=artifact))
    expected = {"schema": 1, "protocol": 1, "kind": "poc-coordination-identity", "scope": "poc",
                "repository": repository, "run_id": str(run["id"]), "run_attempt": str(run["run_attempt"]),
                "event": run["event"], "head_sha": run["head_sha"]}
    if any(proof.get(key) != value for key, value in expected.items()):
        raise CoordinationRefusal("coordination_identity_binding_mismatch")
    if "recovery_intent" in proof:
        validate_recovery_intent(proof["recovery_intent"], run)
    if any(not re.fullmatch(SHA, str(proof.get(key, ""))) for key in ("tested_sha", "tree_sha", "head_sha")):
        raise CoordinationRefusal("coordination_identity_invalid_sha")
    commit = immutable_commit(repository, proof['tested_sha'])
    if commit.get("sha") != proof["tested_sha"] or commit["tree"]["sha"] != proof["tree_sha"]:
        raise CoordinationRefusal("coordination_identity_native_tree_mismatch")
    if run["event"] == "pull_request":
        allowed = proof.get("base_ref") == "dev" or (proof.get("base_ref") == "uat" and run["head_branch"] == "dev")
        if (not allowed or not re.fullmatch(r"[1-9][0-9]*", str(proof.get("pull_number", "")))
                or [parent["sha"] for parent in commit["parents"]] != [proof.get("base_sha"), run["head_sha"]]):
            raise CoordinationRefusal("coordination_identity_pr_contract_mismatch")
    elif run["event"] not in ("push", "workflow_dispatch") or run.get("head_branch") not in ("dev", "uat") or proof["tested_sha"] != run["head_sha"]:
        raise CoordinationRefusal("coordination_identity_target_mismatch")
    if blocking_tree is not None and proof["tree_sha"] != blocking_tree:
        # The tree is bound natively above. A failed peer on another tree can
        # never block this selection, so its mutable job/attempt reads (two API
        # requests per peer, the bulk of the hourly token budget) are skipped.
        count_lookup("unrelated_peers_without_job_reads")
        return proof
    status_reads = 0
    step_reads = 0
    while True:
        jobs = run_jobs(repository, run)
        try:
            successful_steps(jobs, IDENTITY_JOB, IDENTITY_STEPS, artifact_verified=True)
        except PublicationPending:
            latest = same_attempt(repository, run)
            identity_jobs = [job for job in jobs if job["name"] == IDENTITY_JOB]
            contradictory = latest["status"] == "completed" or identity_jobs[0].get("conclusion") is not None
            if not contradictory:
                raise PreflightPublicationPending("peer_preflight_identity_publication_in_progress") from None
            if status_reads == 2:
                raise CoordinationRefusal("identity_job_status_inconsistent") from None
            status_reads += 1
            diagnostic("retrying_inconsistent_identity_job_status", run)
            time.sleep(1)
            continue
        except StepsUnsettled:
            if step_reads == STEP_SETTLE_READS - 1:
                raise
            step_reads += 1
            diagnostic("retrying_unsettled_step_records", run)
            time.sleep(STEP_SETTLE_SECONDS)
            continue
        same_attempt(repository, run)
        return proof


def coordination_decision(repository, run, identity, *, reader=None):
    proof = (reader or download_evidence)(repository, run, "ci-coordination-decision")
    expected = {key: identity[key] for key in ("schema", "protocol", "scope", "repository", "run_id", "run_attempt", "tested_sha", "tree_sha")}
    expected["kind"] = "poc-coordination-decision"
    if any(proof.get(key) != value for key, value in expected.items()):
        raise CoordinationRefusal("coordination_decision_binding_mismatch")
    if proof.get("mode") not in ("execute", "reuse", "await"):
        raise CoordinationRefusal("coordination_decision_invalid_mode")
    for key in ("owner_run", "owner_attempt", "source_run", "source_attempt"):
        if not re.fullmatch(r"[1-9][0-9]*", str(proof.get(key, ""))):
            raise CoordinationRefusal("coordination_decision_invalid_pin")
    own = (str(run["id"]), str(run["run_attempt"]))
    owner = (proof["owner_run"], proof["owner_attempt"])
    source = (proof["source_run"], proof["source_attempt"])
    if (proof["mode"] in ("execute", "reuse") and owner != own
            or proof["mode"] == "execute" and source != own
            or proof["mode"] == "await" and owner == own
            or proof["mode"] == "reuse" and source == own):
        raise CoordinationRefusal("coordination_decision_cycle_or_owner_mismatch")
    settled_steps(repository, run, "Select CI scope", DECISION_STEPS)
    same_attempt(repository, run)
    return proof


def pending_participants(repository, runs, tree):
    participants = []
    for run in runs:
        if run["status"] == "completed":
            continue
        try:
            identity = coordination_identity(repository, run)
        except MissingEvidence:
            jobs = run_jobs(repository, run)
            preflight = [job for job in jobs if job["name"] == IDENTITY_JOB]
            if len(preflight) == 1 and preflight[0]["status"] in ("queued", "pending", "waiting", "in_progress"):
                raise PreflightPublicationPending("peer_preflight_identity_publication_in_progress")
            # A legacy peer needs actual native/merge evidence proving a
            # different tree. Unknown or matching active work cannot be owned
            # again merely because there is no reusable successful source.
            reference = {"id": 0, "run_attempt": 1, "head_sha": "0" * 40, "created_at": "2000-01-01T00:00:00Z"}
            try:
                blocks = newer_run_blocks(repository, run, reference, tree)
            except (OSError, subprocess.SubprocessError, ValueError, KeyError, TypeError, AttributeError):
                diagnostic("unknown_pending_peer_tree", run)
                raise CoordinationRefusal("unknown_pending_peer_tree") from None
            if blocks:
                diagnostic("unknown_matching_pending_peer", run)
                raise CoordinationRefusal("unknown_matching_pending_peer")
            continue
        if identity["tree_sha"] != tree:
            continue
        try:
            decision = coordination_decision(repository, run, identity)
        except MissingEvidence:
            jobs = run_jobs(repository, run)
            plans = [job for job in jobs if job["name"] == "Select CI scope"]
            if len(plans) == 1 and plans[0]["status"] == "in_progress":
                raise PublicationPending("canonical_decision_publication_in_progress")
            if (len(plans) > 1 or plans and plans[0]["status"] not in ("queued", "pending", "waiting")
                    or any(job["name"] in VALIDATION_JOBS and job["status"] != "queued" for job in jobs)):
                raise CoordinationRefusal("started_plan_without_verified_decision")
            decision = None
        latest = same_attempt(repository, run)
        if latest["status"] == "completed":
            raise CoordinationRefusal("participant_became_terminal_during_selection")
        participants.append((run, decision))
    return participants


def current_coordination_identity(env, tree):
    repository = env["GITHUB_REPOSITORY"]
    workflow_id = api(f"repos/{repository}/actions/workflows/tests.yml")["id"]
    current = api(f"repos/{repository}/actions/runs/{env['GITHUB_RUN_ID']}")
    if not trusted_run(current, repository, workflow_id) or str(current["run_attempt"]) != env["GITHUB_RUN_ATTEMPT"]:
        raise CoordinationRefusal("current_run_is_not_trusted_attempt")
    identity = coordination_identity(repository, current)
    if identity["tree_sha"] != tree or identity["tested_sha"] != env["GITHUB_SHA"]:
        raise CoordinationRefusal("current_checkout_identity_mismatch")
    return current, identity


def canonical_context(env, tree):
    repository = env["GITHUB_REPOSITORY"]
    current, identity = current_coordination_identity(env, tree)
    runs = [run for run in workflow_history(repository) if trusted_run(run, repository, current["workflow_id"]) and run["id"] != current["id"]]
    return current, identity, runs


def follower_publication_deadline(env, current):
    job_id = env.get("GITHUB_JOB")
    settings = {"plan": ("Select CI scope", 300), "reuse-poc": ("Reuse POC validation evidence", 600)}
    if job_id not in settings:
        raise CoordinationRefusal("follower_publication_job_budget_unverifiable")
    key = (current["id"], current["run_attempt"], job_id)
    if key in _follower_publication_deadlines:
        return _follower_publication_deadlines[key]
    jobs = run_jobs(env["GITHUB_REPOSITORY"], current)
    name, cap = settings[job_id]
    matches = [job for job in jobs if job["name"] == name]
    try:
        if len(matches) != 1 or matches[0]["status"] != "in_progress":
            raise ValueError("current job is not uniquely running")
        now = datetime.datetime.now(datetime.timezone.utc)
        started = datetime.datetime.fromisoformat(matches[0]["started_at"].replace("Z", "+00:00"))
        elapsed = (now - started).total_seconds()
        if elapsed < 0:
            raise ValueError("job start is in the future")
        remaining = cap - elapsed
        if job_id == "reuse-poc":
            prior = 0
            for prior_name in (IDENTITY_JOB, "Select CI scope"):
                found = [job for job in jobs if job["name"] == prior_name]
                if len(found) != 1 or found[0]["status"] != "completed" or found[0]["conclusion"] != "success":
                    raise ValueError("prior critical-path job is not complete")
                start = datetime.datetime.fromisoformat(found[0]["started_at"].replace("Z", "+00:00"))
                end = datetime.datetime.fromisoformat(found[0]["completed_at"].replace("Z", "+00:00"))
                seconds = (end - start).total_seconds()
                if seconds < 0:
                    raise ValueError("invalid prior execution interval")
                prior += seconds
            remaining = min(remaining, 600 - prior - elapsed)
    except (ValueError, KeyError, TypeError, AttributeError):
        raise CoordinationRefusal("follower_publication_job_budget_unverifiable") from None
    deadline = time.monotonic() + min(FOLLOWER_PUBLICATION_WAIT_SECONDS, remaining - FOLLOWER_PUBLICATION_CLEANUP_SECONDS)
    _follower_publication_deadlines[key] = deadline
    return deadline


def pending_follower_ids(env, runs, tree):
    if env.get("COORDINATION_ACTIVE") != "true":
        return set()
    current, identity = current_coordination_identity(env, tree)
    own = (str(current["id"]), str(current["run_attempt"]))
    try:
        decision = coordination_decision(env["GITHUB_REPOSITORY"], current, identity)
    except MissingEvidence:
        decision = None  # Selection is running under the native lock.
    if decision and decision["mode"] == "await":
        own = (decision["owner_run"], decision["owner_attempt"])
    followers = set()
    deadline, token = None, None
    try:
        while True:
            if deadline is not None and time.monotonic() >= deadline:
                raise CoordinationRefusal("follower_decision_publication_timeout")
            try:
                participants = pending_participants(env["GITHUB_REPOSITORY"], runs, tree)
                if deadline is not None and time.monotonic() >= deadline:
                    raise CoordinationRefusal("follower_decision_publication_timeout")
                break
            except PublicationPending:
                if deadline is None:
                    deadline = follower_publication_deadline(env, current)
                    token = _follower_read_deadline.set(deadline)
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    raise CoordinationRefusal("follower_decision_publication_timeout")
                diagnostic("waiting_for_follower_decision_publication")
                time.sleep(min(3, remaining))
    finally:
        if token is not None:
            _follower_read_deadline.reset(token)
    for run, other in participants:
        if other is None or (other["mode"] == "await" and (other["owner_run"], other["owner_attempt"]) == own
                             and (not decision or all(other[key] == decision[key] for key in ("source_run", "source_attempt")))):
            followers.add(run["id"])
    return followers


def canonical_selection(env):
    # A different selection always starts cold. Only content-addressed Git objects
    # can be shared; jobs, attempts, inventories and the final guards stay live.
    token = _commit_reads.set(ImmutableCommitReads())
    try:
        return select_canonical_candidate(env)
    finally:
        _commit_reads.reset(token)


def select_canonical_candidate(env):
    repository = env["GITHUB_REPOSITORY"]
    if command("git", "rev-parse", "HEAD") != env["GITHUB_SHA"]:
        raise CoordinationRefusal("selector_checkout_mismatch")
    tree = command("git", "rev-parse", "HEAD^{tree}")
    current, identity, runs = canonical_context(env, tree)
    intent = recovery_intent(env)
    if identity.get("recovery_intent") != intent:
        raise CoordinationRefusal("recovery_preflight_intent_differs")
    recovery = None
    certified = None
    if intent:
        tip = api(f"repos/{repository}/git/ref/heads/dev")
        if tip["object"]["sha"] != current["head_sha"]:
            raise CoordinationRefusal("recovery_dev_tip_changed")
        if pending_participants(repository, runs, tree):
            raise CoordinationRefusal("recovery_cannot_take_over_active_peer")
        recovery = recovery_failures(repository, current, runs)
    covered = {pin["id"]: pin for pin in (recovery or {}).get("covered", [])}
    # A sibling may finish unsuccessfully before this queued selector starts.
    # Its immutable claim remains authoritative; a waiter cannot take over.
    retry = not intent and (int(current["run_attempt"]) > 1 or current["event"] == "workflow_dispatch")
    retry_started = datetime.datetime.fromisoformat(current.get("run_started_at", current["created_at"]).replace("Z", "+00:00"))
    failed_peers = []
    relevant_names = set()
    historical_runs = []
    refreshed_sources = set()

    def refresh_inventory_before_source(source):
        # The extra inventory read precedes the source's final live guards and
        # shares their existing deadline; immutable proof bytes are not reread.
        revalidate_historical_inventory(repository, inventory, relevant_names)
        refreshed_sources.add((str(source["id"]), str(source["run_attempt"])))

    peer_scan_started = datetime.datetime.now(datetime.timezone.utc)
    for run in runs:
        if (run["status"] != "completed" or run["conclusion"] == "success"
                or retry and attempt_order(run)[0] < retry_started):
            continue
        if run["id"] in covered and terminal_failure_pin(run) == covered[run["id"]]:
            continue
        # A rerun of an old run ID is as recent as its latest attempt activity.
        if peer_scan_started - attempt_order(run)[0] > FAILED_PEER_WINDOW:
            count_lookup("failed_peers_outside_window")
            continue
        name = f"ci-coordination-identity-{run['id']}-{run['run_attempt']}"
        relevant_names.add(name)
        historical_runs.append(run)
    inventory = coordination_artifact_index(repository, historical_runs)
    for run in historical_runs:
        name = f"ci-coordination-identity-{run['id']}-{run['run_attempt']}"
        if name not in inventory:
            continue
        if inventory.run_sizes.get(run["id"], 0) > 1000:
            raise ValueError("artifact inventory exceeds the verified lookup bound")
        if (type(inventory[name].get("workflow_run", {}).get("id")) is not int
                or inventory[name]["workflow_run"]["id"] != run["id"]):
            raise CoordinationRefusal("coordination_artifact_inventory_run_binding_mismatch")
        failed_peers.append(run)
    count_lookup("historical_peers", len(failed_peers))
    matching_failed = []
    # Native head equality is necessary for a recovery's historical pins.
    # Rule out impossible certificates without spending another API request.
    possible_recovery_heads = {run["head_sha"] for run in sorted(runs, key=attempt_order, reverse=True)[:100]
                               if run["status"] == "completed" and run["conclusion"] == "success"
                               and run["event"] == "workflow_dispatch" and run["head_branch"] == "dev"}
    # Each immutable identity still receives all native tree/job/attempt checks.
    # Bound independent reads instead of serially downloading every old proof.
    try:
        with contextlib.closing(historical_identities(repository, failed_peers, inventory, tree)) as identities:
            for run, failed_identity in identities:
                if failed_identity["tree_sha"] == tree:
                    if intent or run["head_sha"] not in possible_recovery_heads:
                        diagnostic("canonical_peer_unsuccessful", run)
                        raise CoordinationRefusal("canonical_peer_unsuccessful_no_takeover")
                    matching_failed.append(run)
    except MissingEvidence:
        raise CoordinationRefusal("coordination_index_changed_during_failed_peer_validation") from None
    deadline = time.monotonic() + 45
    while True:
        try:
            participants = pending_participants(repository, runs, tree)
            break
        except PreflightPublicationPending:
            if time.monotonic() >= deadline:
                raise CoordinationRefusal("peer_preflight_identity_publication_timeout")
            diagnostic("waiting_for_peer_preflight_identity")
            time.sleep(3)
            current, identity, runs = canonical_context(env, tree)
    owners = [(run, decision) for run, decision in participants if decision and decision["mode"] in ("execute", "reuse")]
    if len(owners) > 1:
        raise CoordinationRefusal("multiple_pending_validation_owners")
    if matching_failed:
        certified = completed_recovery(env, tree, runs, before_refresh=refresh_inventory_before_source)
        covered = {pin["id"]: pin for pin in certified[1]["covered"]} if certified else {}
        for run in matching_failed:
            if run["id"] not in covered or terminal_failure_pin(run) != covered[run["id"]]:
                diagnostic("canonical_peer_unsuccessful", run)
                raise CoordinationRefusal("canonical_peer_unsuccessful_no_takeover")
    if owners:
        owner, decision = owners[0]
        for _, other in participants:
            if other and other["mode"] == "await" and (other["owner_run"], other["owner_attempt"]) != (str(owner["id"]), str(owner["run_attempt"])):
                raise CoordinationRefusal("waiter_names_another_owner")
        result = dict(decision, mode="await", owner_run=str(owner["id"]), owner_attempt=str(owner["run_attempt"]))
        diagnostic("await_pinned_validation_owner", owner)
    else:
        if any(decision for _, decision in participants):
            raise CoordinationRefusal("pending_waiter_has_no_pending_owner")
        if intent:
            source, attempt = "", ""  # Fresh execution never searches for old passing proof.
        elif certified:
            source, attempt = str(certified[0]["id"]), str(certified[0]["run_attempt"])
        else:
            source, attempt = reusable_run(env, "poc", with_attempt=True, before_recovery_refresh=refresh_inventory_before_source)
        own = {"owner_run": str(current["id"]), "owner_attempt": str(current["run_attempt"])}
        result = dict(own, mode="reuse" if source else "execute", source_run=source or own["owner_run"], source_attempt=attempt or own["owner_attempt"])
        diagnostic("reuse_original_proof" if source else "execute_canonical_validation", current)
    result.update({key: identity[key] for key in ("schema", "protocol", "scope", "repository", "run_id", "run_attempt", "tested_sha", "tree_sha")}, kind="poc-coordination-decision")
    if (result["source_run"], result["source_attempt"]) not in refreshed_sources:
        revalidate_historical_inventory(repository, inventory, relevant_names)
    if recovery is not None:
        if result["mode"] != "execute":
            raise CoordinationRefusal("fresh_recovery_must_execute_every_poc_job")
        result["recovery"] = recovery
        validate_recovery_failures(repository, current, recovery)
        _, _, latest_runs = canonical_context(env, tree)
        if pending_participants(repository, latest_runs, tree) or recovery_failures(repository, current, latest_runs) != recovery:
            raise CoordinationRefusal("recovery_peers_changed_before_publication")
        if api(f"repos/{repository}/git/ref/heads/dev")["object"]["sha"] != current["head_sha"]:
            raise CoordinationRefusal("recovery_dev_tip_changed")
    same_attempt(repository, current)
    Path("ci-coordination-decision").mkdir(exist_ok=True)
    Path("ci-coordination-decision/coordination-decision.json").write_text(json.dumps(result, indent=2) + "\n")
    return result


def canonical_owner(env):
    repository = env["GITHUB_REPOSITORY"]
    tree = command("git", "rev-parse", "HEAD^{tree}")
    current, identity, _ = canonical_context(env, tree)
    decision = coordination_decision(repository, current, identity)
    if decision["mode"] not in ("reuse", "await"):
        raise CoordinationRefusal("reuse_job_is_not_a_consumer")
    if (decision["source_run"], decision["source_attempt"]) != (env["SOURCE_RUN"], env["SOURCE_ATTEMPT"]):
        raise CoordinationRefusal("consumer_original_source_pin_changed")
    owner = api(f"repos/{repository}/actions/runs/{decision['owner_run']}")
    if not trusted_run(owner, repository, current["workflow_id"]) or str(owner["run_attempt"]) != decision["owner_attempt"]:
        raise CoordinationRefusal("canonical_owner_attempt_or_workflow_changed")
    owner_identity = coordination_identity(repository, owner)
    owner_decision = coordination_decision(repository, owner, owner_identity)
    if (owner_identity["tree_sha"] != tree or owner_decision["mode"] not in ("execute", "reuse")
            or any(owner_decision[key] != decision[key] for key in ("owner_run", "owner_attempt", "source_run", "source_attempt"))):
        raise CoordinationRefusal("canonical_owner_provenance_or_cycle_mismatch")
    return owner, decision


def await_canonical_owner(env, timeout=510):
    if env.get("COORDINATION_ACTIVE") != "true":
        return
    owner, decision = canonical_owner(env)
    if decision["mode"] == "reuse":
        return  # The current run owns consumption of already-successful proof.
    started = time.monotonic()
    while True:
        latest = same_attempt(env["GITHUB_REPOSITORY"], owner)
        if latest["status"] == "completed":
            if latest["conclusion"] != "success":
                diagnostic("canonical_owner_unsuccessful", latest)
                raise CoordinationRefusal("canonical_owner_unsuccessful")
            break
        if time.monotonic() - started >= timeout:
            diagnostic("canonical_owner_wait_timeout", owner)
            raise CoordinationRefusal("canonical_owner_wait_timeout")
        diagnostic("waiting_for_canonical_owner", owner)
        time.sleep(10)
    diagnostic(f"owner_succeeded_wait_seconds={time.monotonic() - started:.0f}", latest)


def validate_source(repository, run, tree, scope):
    proof = download_evidence(repository, run)
    if proof.get("tree_sha") != tree or proof.get("scope") != scope:
        raise ValueError("source tree or scope differs")
    commit = immutable_commit(repository, proof['tested_sha'])
    validate_proof(proof, run, run_jobs(repository, run), commit, tree, repository, scope)
    if run["event"] == "pull_request":
        pull = api(f"repos/{repository}/pulls/{proof['pull_number']}")
        allowed = pull["base"]["ref"] == "dev" or (scope == "poc" and pull["base"]["ref"] == "uat" and pull["head"]["ref"] == "dev")
        if not allowed or pull["head"]["sha"] != run["head_sha"] or pull["head"]["repo"]["full_name"] != repository:
            raise ValueError("source PR is not trusted dev/uat validation")
    return proof


def attempt_order(run):
    # Rerunning an old ID can be newer than a subsequent successful run.
    timestamps = [run[key] for key in ("created_at", "run_started_at", "updated_at") if run.get(key)]
    latest = max(datetime.datetime.fromisoformat(value.replace("Z", "+00:00")) for value in timestamps)
    return (latest, run["id"])


def immutable_merge_identity(repository, run):
    if (run.get("event") != "pull_request" or run.get("path") != ".github/workflows/tests.yml"
            or run.get("head_repository", {}).get("full_name") != repository):
        raise ValueError("merge identity requires the trusted same-repository PR workflow")
    proof = download_evidence(repository, run, "pr-merge-identity")
    expected = {"schema": 1, "kind": "pr-merge-identity", "scope": "identity-only",
                "repository": repository, "run_id": str(run["id"]),
                "run_attempt": str(run["run_attempt"]), "head_sha": run["head_sha"]}
    if any(proof.get(key) != value for key, value in expected.items()):
        raise ValueError("PR merge identity does not bind the run/attempt/head")
    for key in ("tested_sha", "tree_sha", "base_sha", "head_sha"):
        if not re.fullmatch(SHA, str(proof.get(key, ""))):
            raise ValueError("invalid immutable merge identity SHA")
    if not re.fullmatch(r"[1-9][0-9]*", str(proof.get("pull_number", ""))):
        raise ValueError("invalid immutable merge identity pull number")
    age = datetime.datetime.now(datetime.timezone.utc) - datetime.datetime.fromisoformat(run["created_at"].replace("Z", "+00:00"))
    if age.total_seconds() < 0 or age > datetime.timedelta(days=30):
        raise ValueError("PR merge identity is stale")
    tested = immutable_commit(repository, proof['tested_sha'])
    if (tested.get("sha") != proof["tested_sha"] or tested["tree"]["sha"] != proof["tree_sha"]
            or [parent["sha"] for parent in tested["parents"]] != [proof["base_sha"], run["head_sha"]]):
        raise ValueError("PR merge identity does not match native ordered parents/tree")
    jobs = [job for job in run_jobs(repository, run) if job["name"] == "Select CI scope"]
    if len(jobs) != 1:
        raise ValueError("PR merge identity requires a unique scope job")
    for name in MERGE_IDENTITY_STEPS:
        steps = [step for step in jobs[0].get("steps", []) if step["name"] == name]
        if len(steps) != 1 or steps[0]["conclusion"] != "success":
            raise ValueError("PR merge identity record/publication did not succeed")
    legacy_name = f"validation-tree-{run['id']}-{run['run_attempt']}"
    if any(item["name"] == legacy_name for item in artifact_inventory(repository, run)):
        raise ValueError("validation evidence appeared during merge classification")
    latest = api(f"repos/{repository}/actions/runs/{run['id']}")
    for key in ("id", "run_attempt", "head_sha", "event", "workflow_id", "path", "head_repository"):
        if latest.get(key) != run.get(key):
            raise ValueError("run identity/attempt changed during merge classification")
    return proof


def preflight_merge_identity(repository, run):
    if (run.get("event") != "pull_request" or run.get("path") != ".github/workflows/tests.yml"
            or run.get("head_repository", {}).get("full_name") != repository):
        raise ValueError("preflight identity requires the trusted same-repository PR workflow")
    proof = coordination_identity(repository, run)
    age = datetime.datetime.now(datetime.timezone.utc) - datetime.datetime.fromisoformat(run["created_at"].replace("Z", "+00:00"))
    if age.total_seconds() < 0 or age > datetime.timedelta(days=30):
        raise ValueError("PR preflight identity is stale")
    later_names = {f"{prefix}-{run['id']}-{run['run_attempt']}" for prefix in ("validation-tree", "pr-merge-identity")}
    if any(item["name"] in later_names for item in artifact_inventory(repository, run)):
        raise ValueError("validation or merge evidence appeared during preflight classification")
    same_attempt(repository, run)
    return proof


def complete_attempt_jobs(repository, run):
    # Absence of other work is provable only from a complete inventory that is
    # bound to this attempt and unchanged across two reads. Anything less
    # returns None, so the caller keeps refusing.
    endpoint = f"repos/{repository}/actions/runs/{run['id']}/attempts/{run['run_attempt']}/jobs?per_page=100"

    def read():
        responses = pages(endpoint)
        if not responses or any(not isinstance(response, dict) or not isinstance(response.get("jobs"), list)
                                for response in responses):
            return None
        total = responses[0].get("total_count")
        if type(total) is not int or not 0 < total <= 1000:
            return None
        jobs = [job for response in responses for job in response["jobs"]]
        if (any(response.get("total_count") != total for response in responses)
                or any(not isinstance(job, dict) or type(job.get("id")) is not int or job["id"] <= 0 for job in jobs)
                or len(jobs) != total or len({job["id"] for job in jobs}) != total
                or any(job.get("run_id") != run["id"] or job.get("run_attempt") != run["run_attempt"] for job in jobs)):
            return None
        return sorted(jobs, key=lambda job: job["id"])

    first = read()
    if first is None or read() != first:
        diagnostic("peer_job_inventory_incomplete_or_changed", run)
        return None
    return first


def refused_before_identity(repository, run):
    # A finished run whose identity job refused (for example a stale base SHA)
    # published no evidence and ran no tree-bound work, so its failure says
    # nothing about any tree. Any other job that ran, or an unsettled run,
    # keeps the absence unexplained and the selection refuses.
    if run.get("status") != "completed":
        return False
    jobs = complete_attempt_jobs(repository, run)
    if jobs is None:
        return False
    identity = [job for job in jobs if job["name"] == IDENTITY_JOB]
    if (len(identity) != 1 or identity[0].get("status") != "completed"
            or identity[0].get("conclusion") not in ("failure", "cancelled", "timed_out")):
        return False
    for job in jobs:
        allowed = ("skipped", "success") if job["name"] == "Board sync offline tests" else ("skipped",)
        if job is not identity[0] and (job.get("status") != "completed" or job.get("conclusion") not in allowed):
            return False
    same_attempt(repository, run)
    diagnostic("peer_refused_before_identity", run)
    return True


def newer_run_blocks(repository, run, source, tree):
    # A later rerun attempt keeps the same run ID. Its status is authoritative.
    if run["id"] == source["id"]:
        return run["run_attempt"] != source["run_attempt"] or run["conclusion"] != "success"
    if attempt_order(run) < attempt_order(source) or (run["status"] == "completed" and run["conclusion"] == "success"):
        return False
    if run["head_sha"] == source["head_sha"]:
        return True
    commit = immutable_commit(repository, run['head_sha'])
    if commit["tree"]["sha"] == tree:
        return True
    if run["event"] == "pull_request":
        # Identity-only provenance can rule out an unrelated merge, never pass
        # failed tests. Only genuine absence permits the early-identity path.
        try:
            proof = download_evidence(repository, run)
        except MissingEvidence:
            try:
                return immutable_merge_identity(repository, run)["tree_sha"] == tree
            except MissingEvidence:
                try:
                    return preflight_merge_identity(repository, run)["tree_sha"] == tree
                except MissingEvidence:
                    if refused_before_identity(repository, run):
                        return False
                    raise
        expected = {"schema": 2, "repository": repository, "run_id": str(run["id"]), "run_attempt": str(run["run_attempt"])}
        if any(proof.get(key) != value for key, value in expected.items()) or not re.fullmatch(SHA, str(proof.get("tested_sha", ""))):
            raise ValueError("failed-run merge evidence has unverifiable provenance")
        tested = immutable_commit(repository, proof['tested_sha'])
        if (tested["sha"] != proof["tested_sha"] or tested["tree"]["sha"] != proof.get("tree_sha")
                or len(tested["parents"]) != 2 or tested["parents"][1]["sha"] != run["head_sha"]):
            raise ValueError("failed-run merge tree does not bind the actual source head")
        return tested["tree"]["sha"] == tree
    return False


# Up to this many history pages fit the base 45 s read cap with four readers.
# A longer history (2,600+ runs, 27 pages, on 1 Dec 2026) gets 2 s more per extra
# page and eight readers, still bounded by any follower or recovery cap, so a
# complete, stable snapshot stays reachable as history grows (#857 follow-up).
HISTORY_BASE_PAGES = 12
HISTORY_SECONDS_PER_EXTRA_PAGE = 2


def history_readers(count):
    return 8 if count > HISTORY_BASE_PAGES else 4


def workflow_history(repository):
    endpoint = f"repos/{repository}/actions/workflows/tests.yml/runs?per_page=100"
    caps = [value for value in (_follower_read_deadline.get(), _recovery_read_deadline.get()) if value is not None]
    started = time.monotonic()
    # The same cap as bounded_read_deadline(), read from one clock sample.
    deadline = min([started + 45, *caps])

    def remaining():
        seconds = deadline - time.monotonic()
        if seconds <= 0:
            raise CoordinationRefusal("workflow_history_incomplete_or_changed")
        return seconds

    def widen(count):
        nonlocal deadline
        extra = max(0, count - HISTORY_BASE_PAGES) * HISTORY_SECONDS_PER_EXTRA_PAGE
        if extra:
            deadline = max(deadline, min([started + 45 + extra, *caps]))

    def read_page(number):
        return api(f"{endpoint}&page={number}", timeout=remaining())

    for attempt in range(3):
        first = api(endpoint, timeout=remaining())
        total = first["total_count"]
        if type(total) is not int or not 0 <= total <= 5000:
            raise ValueError("workflow history exceeds the verified lookup bound")
        count = max(1, (total + 99) // 100)
        widen(count)
        responses = [first] + [None] * (count - 1)
        if count > 1:
            readers = ThreadPoolExecutor(max_workers=history_readers(count))
            try:
                futures = {readers.submit(contextvars.copy_context().run, read_page, number): number for number in range(2, count + 1)}
                for future in as_completed(futures, timeout=remaining()):
                    responses[futures[future] - 1] = future.result()
            except TimeoutError:
                raise CoordinationRefusal("workflow_history_incomplete_or_changed") from None
            finally:
                # Every running read uses this deadline; queued reads must not
                # continue after a hard error or an expired collection wait.
                readers.shutdown(wait=True, cancel_futures=True)
        runs = [run for response in responses for run in response["workflow_runs"]]
        if any(not isinstance(run, dict) or type(run.get("id")) is not int or run["id"] <= 0 for run in runs):
            raise CoordinationRefusal("workflow_history_invalid_run_identity")
        complete = (all(response["total_count"] == total for response in responses)
                    and len(runs) == total and len({run["id"] for run in runs}) == total
                    and all(len(response["workflow_runs"]) == min(100, max(0, total - page * 100))
                            for page, response in enumerate(responses)))
        if complete and count > 1:
            anchor = api(endpoint, timeout=remaining())
            # A rerun can change attempt/status/provenance without moving its ID.
            # Compare every field so an evolving run cannot retain stale success.
            complete = (anchor["total_count"] == total
                        and anchor["workflow_runs"] == first["workflow_runs"])
        if not complete:
            if attempt == 2:
                raise CoordinationRefusal("workflow_history_incomplete_or_changed")
            diagnostic("retrying_unstable_workflow_history")
            time.sleep(min(1, remaining()))
            continue
        remaining()
        return runs


def stable_coordination_artifacts(endpoint, maximum, remaining):
    """Complete a bounded endpoint, never combine pages from different reads."""
    for attempt in range(3):
        first = api(endpoint, timeout=remaining())
        total = first["total_count"]
        if type(total) is not int or not 0 <= total <= maximum:
            raise CoordinationRefusal("coordination_artifact_inventory_exceeds_bound")
        count = max(1, (total + 99) // 100)
        responses = [first] + [api(f"{endpoint}&page={page}", timeout=remaining()) for page in range(2, count + 1)]
        artifacts = [item for response in responses for item in response["artifacts"]]
        if any(not isinstance(item, dict) or not isinstance(item.get("name"), str)
               or type(item.get("id")) is not int or item["id"] <= 0 for item in artifacts):
            raise CoordinationRefusal("coordination_artifact_inventory_invalid_descriptor")
        complete = (all(response["total_count"] == total for response in responses)
                    and len(artifacts) == total and len({item["id"] for item in artifacts}) == total
                    and all(len(response["artifacts"]) == min(100, max(0, total - page * 100))
                            for page, response in enumerate(responses)))
        if complete and count > 1:
            anchor = api(endpoint, timeout=remaining())
            complete = anchor["total_count"] == total and anchor["artifacts"] == first["artifacts"]
        if complete:
            remaining()
            return artifacts
        if attempt == 2:
            raise CoordinationRefusal("coordination_artifact_inventory_incomplete_or_changed")
        diagnostic("retrying_unstable_coordination_artifact_inventory")
        time.sleep(min(1, remaining()))


def complete_global_coordination_artifacts(repository, first, remaining):
    """Cheaper dense-history path: use only a complete stable repository read.

    One unstable pass falls back to scoped reads under the SAME deadline. No
    descriptor or absence from the discarded pass is used in the decision.
    """
    endpoint = f"repos/{repository}/actions/artifacts?per_page=100"
    total = first["total_count"]
    count = max(1, (total + 99) // 100)
    responses = [first] + [None] * (count - 1)
    if count > 1:
        readers = ThreadPoolExecutor(max_workers=4)
        def read_page(page):
            return api(f"{endpoint}&page={page}", timeout=remaining())
        try:
            futures = {readers.submit(contextvars.copy_context().run, read_page, page): page for page in range(2, count + 1)}
            for future in as_completed(futures, timeout=remaining()):
                responses[futures[future] - 1] = future.result()
        except TimeoutError:
            raise CoordinationRefusal("coordination_artifact_inventory_incomplete_or_changed") from None
        finally:
            readers.shutdown(wait=True, cancel_futures=True)
    artifacts = [item for response in responses for item in response["artifacts"]]
    if any(not isinstance(item, dict) or not isinstance(item.get("name"), str)
           or type(item.get("id")) is not int or item["id"] <= 0 for item in artifacts):
        raise CoordinationRefusal("coordination_artifact_inventory_invalid_descriptor")
    complete = (all(response["total_count"] == total for response in responses)
                and len(artifacts) == total and len({item["id"] for item in artifacts}) == total
                and all(len(response["artifacts"]) == min(100, max(0, total - page * 100))
                        for page, response in enumerate(responses)))
    if complete and count > 1:
        anchor = api(endpoint, timeout=remaining())
        complete = anchor["total_count"] == total and anchor["artifacts"] == first["artifacts"]
    remaining()
    return artifacts if complete else None


def coordination_artifact_index(repository, runs):
    # Scope is the already-eligible failed run/attempt set, not every artifact in
    # the repository. Both full run inventories and exact-name lookups matter:
    # a name published under another run must not become false absence, and a
    # second run must not hide a duplicate identity behind a valid first match.
    count_lookup("repository_inventory_reads")
    deadline = bounded_read_deadline()
    parent_deadline = _follower_read_deadline.get()

    def remaining():
        now = time.monotonic()
        if parent_deadline is not None and now >= parent_deadline:
            raise CoordinationRefusal("follower_decision_publication_timeout")
        seconds = deadline - now
        if seconds <= 0:
            raise CoordinationRefusal("coordination_artifact_inventory_incomplete_or_changed")
        return min(seconds, parent_deadline - now) if parent_deadline is not None else seconds

    remaining()
    if (len(runs) > 5000 or any(type(run.get(key)) is not int or run[key] <= 0 for run in runs for key in ("id", "run_attempt"))
            or len({run["id"] for run in runs}) != len(runs)):
        raise CoordinationRefusal("coordination_artifact_inventory_invalid_run_scope")
    if not runs:
        return CoordinationArtifactIndex()
    # One advisory page chooses the cheaper bounded strategy. Its contents are
    # never evidence unless the whole repository read completes and reanchors.
    first = api(f"repos/{repository}/actions/artifacts?per_page=100", timeout=remaining())
    total = first["total_count"]
    if type(total) is not int or total < 0:
        raise CoordinationRefusal("coordination_artifact_inventory_exceeds_bound")
    pages_needed = max(1, (total + 99) // 100)
    if total <= 10000 and pages_needed + int(pages_needed > 1) <= 2 * len(runs):
        artifacts = complete_global_coordination_artifacts(repository, first, remaining)
        if artifacts is not None:
            names = {f"ci-coordination-identity-{run['id']}-{run['run_attempt']}": run["id"] for run in runs}
            index = CoordinationArtifactIndex()
            run_ids = set(names.values())
            for item in artifacts:
                run_id = item["workflow_run"]["id"]
                if run_id in run_ids:
                    index.run_sizes[run_id] = index.run_sizes.get(run_id, 0) + 1
                if item["name"] in names:
                    if item["name"] in index:
                        raise CoordinationRefusal("coordination_artifact_inventory_duplicate_identity")
                    if type(run_id) is not int or run_id != names[item["name"]]:
                        raise CoordinationRefusal("coordination_artifact_inventory_run_binding_mismatch")
                    index[item["name"]] = copy.deepcopy(item)
            if any(size > 1000 for size in index.run_sizes.values()):
                raise CoordinationRefusal("coordination_artifact_inventory_exceeds_bound")
            count_lookup("complete_global_coordination_inventories")
            return index
        diagnostic("unstable_global_inventory_using_scoped_reads")
    count_lookup("scoped_coordination_inventories")

    def read(run):
        name = f"ci-coordination-identity-{run['id']}-{run['run_attempt']}"
        count_lookup("coordination_run_inventory_reads")
        artifacts = stable_coordination_artifacts(f"repos/{repository}/actions/runs/{run['id']}/artifacts?per_page=100", 1000, remaining)
        if any(type(item.get("workflow_run", {}).get("id")) is not int or item["workflow_run"]["id"] != run["id"] for item in artifacts):
            raise CoordinationRefusal("coordination_artifact_inventory_run_binding_mismatch")
        matching = [item for item in artifacts if item["name"] == name]
        if len(matching) > 1:
            raise CoordinationRefusal("coordination_artifact_inventory_duplicate_identity")
        count_lookup("coordination_name_inventory_reads")
        filtered = stable_coordination_artifacts(f"repos/{repository}/actions/artifacts?per_page=100&name={name}", 1, remaining)
        if any(item["name"] != name or type(item.get("workflow_run", {}).get("id")) is not int
               or item["workflow_run"]["id"] != run["id"] for item in filtered):
            raise CoordinationRefusal("coordination_artifact_inventory_run_binding_mismatch")
        if matching != filtered:
            raise CoordinationRefusal("coordination_artifact_inventory_incomplete_or_changed")
        return name, filtered, len(artifacts)

    index = CoordinationArtifactIndex()
    readers = ThreadPoolExecutor(max_workers=4)
    try:
        futures = [readers.submit(contextvars.copy_context().run, read, run) for run in runs]
        ids = set()
        for future in as_completed(futures, timeout=remaining()):
            name, artifacts, size = future.result()
            index.run_sizes[int(name.rsplit("-", 2)[1])] = size
            for artifact in artifacts:
                if artifact["id"] in ids:
                    raise CoordinationRefusal("coordination_artifact_inventory_duplicate_identity")
                ids.add(artifact["id"])
                index[name] = copy.deepcopy(artifact)
    except TimeoutError:
        raise CoordinationRefusal("coordination_artifact_inventory_incomplete_or_changed") from None
    finally:
        readers.shutdown(wait=True, cancel_futures=True)
    remaining()
    return index


def revalidate_historical_inventory(repository, original, names):
    # Absence also matters: a failed peer can publish its identity after the
    # initial read. Compare complete descriptors, never only IDs or counts.
    if names:
        scope = [{"id": int(name.rsplit("-", 2)[1]), "run_attempt": int(name.rsplit("-", 1)[1])} for name in sorted(names)]
        latest = coordination_artifact_index(repository, scope)
        runs = {run["id"] for run in scope}
        if (any(original.get(name) != latest.get(name) for name in names)
                or any(original.run_sizes.get(run, 0) != latest.run_sizes.get(run, 0) for run in runs)):
            raise CoordinationRefusal("coordination_inventory_changed_before_decision")


def source_proof_hints(repository, candidates, deadline):
    # Hints can only reject a positive source candidate. A matching hint still
    # needs fresh serial validate_source and every newer-run check below.
    parent_deadline = _follower_read_deadline.get()

    def remaining():
        now = time.monotonic()
        if parent_deadline is not None and now >= parent_deadline:
            raise CoordinationRefusal("follower_decision_publication_timeout")
        return deadline - now

    def read(source):
        inherited = _follower_read_deadline.get()
        token = _follower_read_deadline.set(min(deadline, inherited) if inherited is not None else deadline)
        try:
            return download_evidence(repository, source)
        except (OSError, subprocess.SubprocessError, ValueError, KeyError, TypeError, AttributeError):
            return None
        finally:
            _follower_read_deadline.reset(token)

    readers = ThreadPoolExecutor(max_workers=4)
    pending, unread = [], iter(candidates)

    def submit():
        source = next(unread, None)
        if source is not None:
            context = contextvars.copy_context()
            pending.append((source, readers.submit(context.run, read, source)))

    try:
        for _ in range(4):
            submit()
        while pending:
            source, future = pending.pop(0)
            seconds = remaining()
            if seconds <= 0:
                break
            try:
                proof = future.result(timeout=seconds)
            except TimeoutError:
                remaining()  # A real parent deadline remains a hard refusal.
                break
            remaining()
            yield source, proof
            if remaining() <= 0:
                break
            submit()
    finally:
        for _, future in pending:
            future.cancel()
        readers.shutdown(wait=True, cancel_futures=True)
        remaining()  # Joining speculative reads cannot outlive a real parent deadline.


def reusable_run(env, scope, with_attempt=False, *, recovery_only=False, recovery_runs=None, before_recovery_refresh=None):
    if recovery_runs is not None and (scope != "poc" or not recovery_only):
        raise ValueError("history snapshot is restricted to recovery discovery")
    repository = env["GITHUB_REPOSITORY"]
    candidate = env["GITHUB_SHA"]
    if not re.fullmatch(SHA, candidate) or command("git", "rev-parse", "HEAD") != candidate:
        raise ValueError("checkout does not match candidate")
    tree = command("git", "rev-parse", "HEAD^{tree}")
    workflow_id = api(f"repos/{repository}/actions/workflows/tests.yml")["id"]
    # Discovery can share canonical_context's complete snapshot. Exceptional
    # acceptance still refreshes complete history after source verification.
    runs = workflow_history(repository) if recovery_runs is None else copy.deepcopy(recovery_runs)
    runs = [run for run in runs if trusted_run(run, repository, workflow_id) and str(run["id"]) != env.get("GITHUB_RUN_ID")]
    followers = pending_follower_ids(env, runs, tree) if scope == "poc" and not recovery_only else set()
    candidates = sorted(runs, key=attempt_order, reverse=True)
    if env.get("SOURCE_RUN"):
        candidates = [run for run in candidates if str(run["id"]) == env["SOURCE_RUN"]]
    else:
        candidates = candidates[:100]
    candidates = [source for source in candidates if source["status"] == "completed" and source["conclusion"] == "success"
                  and (not env.get("SOURCE_ATTEMPT") or str(source["run_attempt"]) == env["SOURCE_ATTEMPT"])]
    deadline = time.monotonic() + 45
    if recovery_only:
        candidates = [source for source in candidates if source["event"] == "workflow_dispatch" and source["head_branch"] == "dev"]
    prefetch = scope == "poc" and not env.get("SOURCE_RUN") and not recovery_only
    hints = source_proof_hints(repository, candidates, deadline) if prefetch else ((source, None) for source in candidates)
    try:
        for source, hint in hints:
            if time.monotonic() > deadline:
                break
            if prefetch and (not isinstance(hint, dict) or hint.get("tree_sha") != tree or hint.get("scope") != scope):
                diagnostic("source_proof_not_usable", source)
                continue
            try:
                verification = verify_recovery_source(repository, source, tree) if scope == "poc" else None
                if recovery_only and verification is None:
                    continue
                if not verification:
                    validate_source(repository, source, tree, scope)
                recovery = verification["recovery"] if verification else None
            except (OSError, subprocess.SubprocessError):
                if recovery_only:
                    raise
                diagnostic("source_proof_not_usable", source)
                continue
            except (ValueError, KeyError, TypeError, AttributeError):
                if _recovery_read_deadline.get() is not None and time.monotonic() >= _recovery_read_deadline.get():
                    raise CoordinationRefusal("recovery_evidence_lookup_timeout") from None
                diagnostic("source_proof_not_usable", source)
                continue
            token = _recovery_read_deadline.set(min(deadline, bounded_read_deadline())) if recovery else None
            try:
                if recovery and before_recovery_refresh is not None:
                    before_recovery_refresh(source)
                if recovery:
                    # Source/artifact verification can take time. Re-enumerate the
                    # complete history before granting this exceptional reuse.
                    runs = [run for run in workflow_history(repository)
                            if trusted_run(run, repository, workflow_id) and str(run["id"]) != env.get("GITHUB_RUN_ID")]
                    followers = pending_follower_ids(env, runs, tree)
                # Do not silently fall back to an older success on a newer genuine
                # failure, cancellation, skipped run or unresolved matching attempt.
                for run in runs:
                    if recovery:
                        covered = {pin["id"]: pin for pin in recovery["covered"]}
                        if run["id"] in covered:
                            if terminal_failure_pin(same_attempt(repository, run)) != covered[run["id"]]:
                                raise CoordinationRefusal("recovery_historical_attempt_changed")
                            continue
                    if run["id"] in followers:
                        run = same_attempt(repository, run)
                        if run["status"] != "completed" and run["id"] in pending_follower_ids(env, [run], tree):
                            diagnostic("verified_pending_follower", run)
                            continue
                    reference = (dict(source, created_at=recovery["started_at"], run_started_at=recovery["started_at"], updated_at=recovery["started_at"])
                                 if recovery else source)
                    if newer_run_blocks(repository, run, reference, tree):
                        diagnostic("newer_matching_run_blocks_reuse", run)
                        if env.get("COORDINATION_ACTIVE") == "true":
                            raise CoordinationRefusal("newer_matching_run_blocks_reuse")
                        return ("", "") if with_attempt else ""
                if recovery:
                    refresh_recovery_source(repository, verification, tree)
                    latest = same_attempt(repository, source)
                    if latest["status"] != "completed" or latest["conclusion"] != "success":
                        raise CoordinationRefusal("recovery_source_no_longer_successful")
                if recovery_only:
                    return source, recovery
                return (str(source["id"]), str(source["run_attempt"])) if with_attempt else str(source["id"])
            finally:
                if token is not None:
                    _recovery_read_deadline.reset(token)
    finally:
        hints.close()
    if _recovery_read_deadline.get() is not None and time.monotonic() >= _recovery_read_deadline.get():
        raise CoordinationRefusal("recovery_evidence_lookup_timeout")
    return None if recovery_only else ("", "") if with_attempt else ""


def staging_evidence(env):
    repository = env["GITHUB_REPOSITORY"]
    candidate = env["CANDIDATE_SHA"]
    if command("git", "rev-parse", "HEAD") != candidate:
        raise ValueError("admission checkout differs from candidate")
    tree = command("git", "rev-parse", "HEAD^{tree}")
    run = api(f"repos/{repository}/actions/runs/{env['EVIDENCE_RUN']}")
    workflow_id = api(f"repos/{repository}/actions/workflows/tests.yml")["id"]
    if (not trusted_run(run, repository, workflow_id) or run["head_sha"] != candidate
            or run["head_branch"] != "uat" or run["event"] not in ("push", "workflow_dispatch")
            or run["status"] != "completed" or run["conclusion"] != "success"):
        raise ValueError("staging requires successful exact-candidate UAT validation")
    try:
        proof = download_evidence(repository, run)
    except ValueError:
        proof = download_evidence(repository, run, "poc-reuse")
    scope = proof.get("scope")
    if scope not in ("poc", "full"):
        raise ValueError("unknown staging evidence scope")
    source = run
    if proof.get("kind") == "reuse":
        if scope != "poc":
            raise ValueError("staging cannot reuse full candidate coverage")
        expected = {"schema": 2, "repository": repository, "tested_sha": candidate, "tree_sha": tree,
                    "run_id": str(run["id"]), "run_attempt": str(run["run_attempt"])}
        if any(proof.get(key) != value for key, value in expected.items()):
            raise ValueError("reuse receipt identity mismatch")
        jobs = run_jobs(repository, run)
        if proof.get("required_jobs") != REUSE_JOBS or proof.get("required_steps") != REUSE_STEPS:
            raise ValueError("reuse receipt check set differs")
        validate_completed_budget(jobs, reused=True)
        for name in REUSE_JOBS:
            matches = [job for job in jobs if job["name"] == name]
            if len(matches) != 1 or matches[0]["conclusion"] != "success":
                raise ValueError("missing/unsuccessful reuse admission job")
        reuse = next(job for job in jobs if job["name"] == "Reuse POC validation evidence")
        for name in REUSE_STEPS:
            steps = [step for step in reuse.get("steps", []) if step["name"] == name]
            if len(steps) != 1 or steps[0]["conclusion"] != "success":
                raise ValueError("missing/unsuccessful reuse provenance/budget step")
        if not re.fullmatch(r"[1-9][0-9]*", str(proof.get("source_run", ""))) or (proof.get("coordination_protocol") != 1 and int(proof["source_run"]) >= run["id"]):
            raise ValueError("reuse must name an earlier original run")
        if proof.get("coordination_protocol") == 1:
            owner_env = dict(env, GITHUB_SHA=candidate, GITHUB_RUN_ID=str(run["id"]), GITHUB_RUN_ATTEMPT=str(run["run_attempt"]),
                             SOURCE_RUN=proof["source_run"], SOURCE_ATTEMPT=proof["source_attempt"], COORDINATION_ACTIVE="true")
            owner, decision = canonical_owner(owner_env)
            if (str(owner["id"]), str(owner["run_attempt"])) != (proof.get("canonical_owner_run"), proof.get("canonical_owner_attempt")):
                raise CoordinationRefusal("receipt_canonical_owner_pin_mismatch")
            if decision["mode"] == "await" and (owner["status"] != "completed" or owner["conclusion"] != "success"):
                raise CoordinationRefusal("receipt_canonical_owner_not_successful")
        source = api(f"repos/{repository}/actions/runs/{proof['source_run']}")
        if str(source["run_attempt"]) != proof.get("source_attempt"):
            raise ValueError("original source attempt changed")
    elif proof.get("tested_sha") != candidate:
        raise ValueError("executed UAT proof is not exact candidate")
    if not trusted_run(source, repository, workflow_id):
        raise ValueError("untrusted original source")
    validate_source(repository, source, tree, scope)
    lookup = dict(env, GITHUB_SHA=candidate, GITHUB_RUN_ID="", SOURCE_RUN=str(source["id"]), SOURCE_ATTEMPT=str(source["run_attempt"]))
    if reusable_run(lookup, scope) != str(source["id"]):
        raise ValueError("original evidence is unavailable or superseded by newer failure")
    return {"scope": scope, "source_run": str(source["id"]), "source_attempt": str(source["run_attempt"]), "tree_sha": tree, "required_jobs": POC_JOBS if scope == "poc" else FULL_JOBS}


def record(env, scope):
    required = POC_JOBS if scope == "poc" else FULL_JOBS
    proof = {"schema": 2, "scope": scope, "repository": env["GITHUB_REPOSITORY"],
             "tested_sha": command("git", "rev-parse", "HEAD"), "tree_sha": command("git", "rev-parse", "HEAD^{tree}"),
             "run_id": env["GITHUB_RUN_ID"], "run_attempt": env["GITHUB_RUN_ATTEMPT"],
             "pull_number": env.get("PR_NUMBER", ""), "required_jobs": required}
    if scope == "poc":
        if proof["tested_sha"] != env["GITHUB_SHA"]:
            raise ValueError("POC proof checkout differs from exact candidate")
        proof["required_steps"] = POC_STEPS
    Path("ci-evidence").mkdir(exist_ok=True)
    Path("ci-evidence/tested-tree.json").write_text(json.dumps(proof, indent=2) + "\n")


def identity_mismatch_diagnostic(env, pull, tested, tree, parents):
    def field(record, *keys):
        for key in keys:
            if not isinstance(record, Mapping):
                return None
            record = record.get(key)
        return record[:256] if isinstance(record, str) else None

    details = {
        "event_name": field(env, "GITHUB_EVENT_NAME"),
        "repository": field(env, "GITHUB_REPOSITORY"),
        "github_sha": field(env, "GITHUB_SHA"),
        "checkout_sha": field({"value": tested}, "value"),
        "checkout_tree": field({"value": tree}, "value"),
        "checkout_parent_count": len(parents),
        "checkout_parents": [field({"value": parent}, "value") for parent in parents[:4]],
        "event_base_sha": field(pull, "base", "sha"),
        "event_head_sha": field(pull, "head", "sha"),
        "event_base_ref": field(pull, "base", "ref"),
        "event_head_ref": field(pull, "head", "ref"),
        "event_base_repository": field(pull, "base", "repo", "full_name"),
        "event_head_repository": field(pull, "head", "repo", "full_name"),
    }
    try:
        print("CI identity mismatch: " + json.dumps(details, ensure_ascii=True, sort_keys=True), file=sys.stderr)
    except (OSError, ValueError):
        pass


def record_coordination_identity(env):
    scope = requested_scope(env)
    intent = recovery_intent(env)
    tested = command("git", "rev-parse", "HEAD")
    tree = command("git", "rev-parse", "HEAD^{tree}")
    if tested != env["GITHUB_SHA"] or not re.fullmatch(SHA, tested) or not re.fullmatch(SHA, tree):
        raise CoordinationRefusal("preflight_checkout_mismatch")
    coordinated = scope == "poc" and (env.get("GITHUB_EVENT_NAME") != "pull_request" or env.get("PR_HEAD_REPOSITORY") == env["GITHUB_REPOSITORY"])
    with open(env["GITHUB_OUTPUT"], "a") as output:
        output.write(f"scope={scope}\ntree_sha={tree}\ncoordinate={str(coordinated).lower()}\n")
    if not coordinated:
        return
    proof = {"schema": 1, "protocol": 1, "kind": "poc-coordination-identity", "scope": scope,
             "repository": env["GITHUB_REPOSITORY"], "run_id": env["GITHUB_RUN_ID"], "run_attempt": env["GITHUB_RUN_ATTEMPT"],
             "tested_sha": tested, "tree_sha": tree, "event": env["GITHUB_EVENT_NAME"], "head_sha": tested}
    if intent:
        proof["recovery_intent"] = intent
    if env["GITHUB_EVENT_NAME"] == "pull_request":
        pull = json.loads(Path(env["GITHUB_EVENT_PATH"]).read_text())["pull_request"]
        headers = command("git", "cat-file", "-p", "HEAD").split("\n\n", 1)[0].splitlines()
        parents = [line.removeprefix("parent ") for line in headers if line.startswith("parent ")]
        if (pull["head"]["repo"]["full_name"] != env["GITHUB_REPOSITORY"] or pull["base"]["repo"]["full_name"] != env["GITHUB_REPOSITORY"]
                or parents != [pull["base"]["sha"], pull["head"]["sha"]]
                or not (pull["base"]["ref"] == "dev" or (pull["base"]["ref"] == "uat" and pull["head"]["ref"] == "dev"))):
            identity_mismatch_diagnostic(env, pull, tested, tree, parents)
            raise CoordinationRefusal("preflight_original_pr_merge_mismatch")
        proof.update(head_sha=parents[1], base_sha=parents[0], base_ref=pull["base"]["ref"], pull_number=str(pull["number"]))
    Path("ci-coordination-identity").mkdir(exist_ok=True)
    Path("ci-coordination-identity/coordination-identity.json").write_text(json.dumps(proof, indent=2) + "\n")


def record_merge_identity(env):
    if env.get("GITHUB_EVENT_NAME") != "pull_request":
        raise ValueError("merge identity is restricted to pull_request")
    event = json.loads(Path(env["GITHUB_EVENT_PATH"]).read_text())
    pull = event["pull_request"]
    repository = env["GITHUB_REPOSITORY"]
    if pull["head"]["repo"]["full_name"] != repository or pull["base"]["repo"]["full_name"] != repository:
        raise ValueError("merge identity is restricted to same-repository PRs")
    tested = command("git", "rev-parse", "HEAD")
    tree = command("git", "rev-parse", "HEAD^{tree}")
    # Read raw commit headers: checkout is shallow, but parent identities are
    # immutable commit content and must not disappear at a shallow boundary.
    headers = command("git", "cat-file", "-p", "HEAD").split("\n\n", 1)[0].splitlines()
    parents = [line.removeprefix("parent ") for line in headers if line.startswith("parent ")]
    expected_parents = [pull["base"]["sha"], pull["head"]["sha"]]
    if tested != env["GITHUB_SHA"] or parents != expected_parents:
        raise ValueError("checkout does not bind the original PR event merge")
    for value in [tested, tree, *parents]:
        if not re.fullmatch(SHA, value):
            raise ValueError("invalid checked-out merge identity SHA")
    proof = {"schema": 1, "kind": "pr-merge-identity", "scope": "identity-only",
             "repository": repository, "run_id": env["GITHUB_RUN_ID"],
             "run_attempt": env["GITHUB_RUN_ATTEMPT"], "pull_number": str(pull["number"]),
             "tested_sha": tested, "tree_sha": tree, "base_sha": parents[0], "head_sha": parents[1]}
    Path("ci-merge-identity").mkdir(exist_ok=True)
    Path("ci-merge-identity/merge-identity.json").write_text(json.dumps(proof, indent=2) + "\n")


def record_reuse(env):
    if env.get("COORDINATION_ACTIVE") == "true":
        owner, decision = canonical_owner(env)
        if decision["mode"] == "await" and (owner["status"] != "completed" or owner["conclusion"] != "success"):
            raise CoordinationRefusal("canonical_owner_not_successful_at_receipt")
    if (not re.fullmatch(r"[0-9]+", env.get("SOURCE_RUN", ""))
            or not re.fullmatch(r"[1-9][0-9]*", env.get("SOURCE_ATTEMPT", ""))
            or reusable_run(env, "poc") != env["SOURCE_RUN"]):
        raise ValueError("original pinned source attempt is no longer validated")
    record(env, "poc")
    path = Path("ci-evidence/tested-tree.json")
    receipt = json.loads(path.read_text())
    receipt.update(kind="reuse", source_run=env["SOURCE_RUN"], source_attempt=env["SOURCE_ATTEMPT"], required_jobs=REUSE_JOBS, required_steps=REUSE_STEPS)
    if env.get("COORDINATION_ACTIVE") == "true":
        receipt.update(coordination_protocol=1, canonical_owner_run=decision["owner_run"], canonical_owner_attempt=decision["owner_attempt"])
    path.write_text(json.dumps(receipt, indent=2) + "\n")


def select_scope():
    env = os.environ
    if sys.argv[1:] == ["record-coordination-identity"]:
        record_coordination_identity(env)
        return
    if sys.argv[1:] == ["record-merge-identity"]:
        record_merge_identity(env)
        return
    if sys.argv[1:] == ["admit-staging"]:
        print(json.dumps(staging_evidence(env)))
        return
    if sys.argv[1:] == ["record-reuse"]:
        record_reuse(env)
        return
    if sys.argv[1:] in (["verify-full"], ["verify-poc"]):
        scope = sys.argv[1].removeprefix("verify-")
        if scope == "poc":
            await_canonical_owner(env)
        source = reusable_run(env, scope)
        if not source:
            raise ValueError(f"no fresh identical-tree {scope} proof")
        print(source)
        return
    if len(sys.argv) == 3 and sys.argv[1] == "record":
        if sys.argv[2] not in ("poc", "full"):
            raise ValueError("unknown proof scope")
        record(env, sys.argv[2])
        return
    scope = requested_scope(env)
    source, source_attempt = "", ""
    canonical = None
    if scope == "poc" and env.get("COORDINATION_ACTIVE") == "true":
        canonical = canonical_selection(env)
        if canonical["mode"] in ("reuse", "await"):
            source, source_attempt = canonical["source_run"], canonical["source_attempt"]
    # Dev PRs execute. A dev->uat PR may reuse only its actual proposed merge tree.
    promotion = env.get("GITHUB_EVENT_NAME") == "pull_request" and env.get("PR_BASE") == "uat" and env.get("PR_HEAD_BRANCH") == "dev"
    if not canonical and scope == "poc" and (promotion or (env.get("GITHUB_EVENT_NAME") in ("push", "workflow_dispatch") and env.get("GITHUB_REF") in ("refs/heads/dev", "refs/heads/uat"))):
        try:
            source, source_attempt = reusable_run(env, scope, with_attempt=True)
        except (OSError, subprocess.SubprocessError, ValueError, KeyError, TypeError, AttributeError):
            diagnostic("unverifiable_lookup_execute_fresh_checks")
    with open(env["GITHUB_OUTPUT"], "a") as output:
        output.write(f"full={str(scope == 'full' and not source).lower()}\npoc={str(scope == 'poc' and not source).lower()}\nscope={scope}\nreused={str(bool(source)).lower()}\nsource_run={source}\nsource_attempt={source_attempt}\n")
    print(f"Scope: {scope}; " + (f"reuse identical complete tree from run {source}" if source else "execute checks"))


def main():
    try:
        return select_scope()
    finally:
        report_lookup_counts()


if __name__ == "__main__":
    main()
