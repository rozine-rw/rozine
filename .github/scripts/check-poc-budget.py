#!/usr/bin/env python3
"""Check execution critical path separately from GitHub runner queue latency."""

import datetime
import json
import os
import subprocess
import sys
import time

from poc_validation import (POC_JOBS, STATIC_JOB, CATALOG_JOB, IDENTITY_JOB, POC_STEPS,
                            StepsUnsettled, static_evidence, catalog_evidence)

# With a warm PHPStan cache the static job can finish minutes before the PHP
# safety catalog, so wait for peers well inside the nine-minute job limit.
PEER_WAIT_SECONDS = 300
PEER_POLL_SECONDS = 10


def stamp(value):
    return datetime.datetime.fromisoformat(value.replace("Z", "+00:00"))


def measure(jobs, now=None):
    by_name = {job["name"]: job for job in jobs}
    reused = any(job["name"] == "Reuse POC validation evidence" and job.get("conclusion") != "skipped" for job in jobs)
    names = ["Select CI scope", "Board sync offline tests"] + (["Reuse POC validation evidence"] if reused else POC_JOBS[1:])
    identity = IDENTITY_JOB
    if not reused or any(job["name"] == identity for job in jobs):
        names.append(identity)
    seconds = {}
    ends = {}
    for name in names:
        matches = [job for job in jobs if job["name"] == name]
        if len(matches) != 1:
            raise ValueError(f"budget requires exactly one successful {name}")
        job = matches[0]
        if name in (STATIC_JOB, "Reuse POC validation evidence") and job["status"] == "in_progress":
            required = (["Revalidate original POC proof without repeating passed tests", "Record original POC source", "Publish POC reuse receipt"] if reused else POC_STEPS[:2])
            for step_name in required:
                steps = [step for step in job.get("steps", []) if step["name"] == step_name]
                if not steps or (len(steps) == 1 and steps[0].get("conclusion") is None):
                    raise StepsUnsettled(f"budget refuses an unpassed step: {step_name}")
                if len(steps) != 1 or steps[0]["conclusion"] != "success":
                    raise ValueError(f"budget refuses an unpassed step: {step_name}")
            end = now or datetime.datetime.now(datetime.timezone.utc)
        elif job["status"] == "completed" and job["conclusion"] == "success":
            end = stamp(job["completed_at"])
        else:
            raise ValueError(f"budget refuses an unpassed job: {name}")
        seconds[name] = max(0, (end - stamp(job["started_at"])).total_seconds())
        ends[name] = end
    critical = max(seconds[names[1]], seconds.get(identity, 0) + seconds[names[0]] + max(seconds[name] for name in names[2:] if name != identity))
    elapsed = (max(ends.values()) - min(stamp(by_name[name]["started_at"]) for name in names)).total_seconds()
    return critical, elapsed, sum(seconds.values())


def gh_json(*arguments):
    """Read the GitHub API, moving to the job token once the CI App token's hourly limit is spent."""
    try:
        return json.loads(subprocess.check_output(["gh", "api", *arguments], text=True, timeout=30, stderr=subprocess.PIPE))
    except subprocess.CalledProcessError as error:
        detail = (error.stderr or "").lower()
        fallback = os.environ.get("GH_FALLBACK_TOKEN", "")
        if "rate limit" not in detail or "secondary rate limit" in detail or not fallback or fallback == os.environ.get("GH_TOKEN", ""):
            sys.stderr.write(error.stderr or "")
            raise
        os.environ["GH_TOKEN"] = fallback
        return json.loads(subprocess.check_output(["gh", "api", *arguments], text=True, timeout=30))


def main():
    env = os.environ
    endpoint = f"repos/{env['GITHUB_REPOSITORY']}/actions/runs/{env['GITHUB_RUN_ID']}/attempts/{env['GITHUB_RUN_ATTEMPT']}/jobs?per_page=100"
    run = gh_json(f"repos/{env['GITHUB_REPOSITORY']}/actions/runs/{env['GITHUB_RUN_ID']}")
    if str(run.get("id")) != env["GITHUB_RUN_ID"] or str(run.get("run_attempt")) != env["GITHUB_RUN_ATTEMPT"]:
        raise ValueError("budget run or attempt differs")
    deadline = time.monotonic() + PEER_WAIT_SECONDS
    while True:
        pages = gh_json("--paginate", "--slurp", endpoint)
        jobs = [job for page in pages for job in page["jobs"]]
        reused = any(job["name"] == "Reuse POC validation evidence" and job.get("conclusion") != "skipped" for job in jobs)
        peers = [job for job in jobs if job["name"] in (["Board sync offline tests"] if reused else ["POC web safety and static checks", "Board sync offline tests", CATALOG_JOB])]
        own = [job for job in jobs if job["name"] == ("Reuse POC validation evidence" if reused else STATIC_JOB)]
        publication = ["Record original POC source", "Publish POC reuse receipt"] if reused else ["Record POC validation tree", "Publish POC validation tree"]
        own_ready = len(own) == 1 and (own[0]["status"] == "completed" or all(
            any(step["name"] == name and step["conclusion"] == "success" for step in own[0].get("steps", []))
            for name in publication))
        if own_ready and len(peers) == (1 if reused else 3) and all(job["status"] == "completed" for job in peers):
            break
        if time.monotonic() >= deadline:
            raise ValueError("peer POC checks remain queued/running; no successful proof")
        time.sleep(PEER_POLL_SECONDS)
    run = gh_json(f"repos/{env['GITHUB_REPOSITORY']}/actions/runs/{env['GITHUB_RUN_ID']}")
    if str(run.get("id")) != env["GITHUB_RUN_ID"] or str(run.get("run_attempt")) != env["GITHUB_RUN_ATTEMPT"]:
        raise ValueError("budget run or attempt changed during publication")
    # The budget ends when the peers are seen complete. Waiting below is for
    # GitHub's step records to appear or settle, not execution, so it is not
    # counted; the containing job's nine-minute limit still bounds it.
    measured_at = datetime.datetime.now(datetime.timezone.utc)
    while True:
        try:
            if not reused:
                static_evidence(jobs, run, running=True)
                catalog_evidence(jobs)
            critical, elapsed, runner_seconds = measure(jobs, now=measured_at)
            break
        except StepsUnsettled:
            if time.monotonic() >= deadline:
                raise
            time.sleep(PEER_POLL_SECONDS)
            jobs = [job for page in gh_json("--paginate", "--slurp", endpoint) for job in page["jobs"]]
    initial_queue = max(0, (min(stamp(job["started_at"]) for job in jobs if job.get("started_at")) - stamp(run["created_at"])).total_seconds())
    queue_gaps = max(0, elapsed - critical)
    critical += 10  # Reserve post-job cleanup; the containing job also has a nine-minute hard limit.
    summary = f"POC execution critical path including proof and budget publication: {critical:.0f}s; elapsed through proof publication: {elapsed:.0f}s; preceding summed job wall time: {runner_seconds:.0f}s (not rounded billing). Total execution budget 600s. Initial GitHub queue: {initial_queue:.0f}s; elapsed gaps beyond execution critical path: {queue_gaps:.0f}s. Queueing is separate and not guaranteed. PostgreSQL provisioning is included in job duration. POC is partial staging evidence and cannot satisfy full production release coverage."
    print(summary)
    with open(env["GITHUB_STEP_SUMMARY"], "a") as output:
        output.write(summary + "\n")
    if critical > 600:
        raise ValueError("combined POC execution including evidence publication exceeds ten minutes")


if __name__ == "__main__":
    main()
