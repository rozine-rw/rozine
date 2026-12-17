"""Negative controls for POC selection and immutable validation evidence."""

import copy
import contextlib
import datetime
import importlib.util
import io
import json
import os
import subprocess
import threading
import unittest
import tempfile
import zipfile
from pathlib import Path
from unittest.mock import patch


def zipped_proof(filename, proof):
    output = io.BytesIO()
    with zipfile.ZipFile(output, "w") as archive:
        archive.writestr(filename, proof if isinstance(proof, (str, bytes)) else json.dumps(proof))
    return output.getvalue()


def module(filename):
    spec = importlib.util.spec_from_file_location(filename, Path(__file__).with_name(filename))
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


policy = module("select-validation-scope.py")
runner = module("run-poc-tests.py")
budget = module("check-poc-budget.py")
lint = module("check-workflow-lint.py")
poc = module("poc_validation.py")


def poc_job(name, run, start="2026-10-06T11:00:00Z", end="2026-10-06T11:00:20Z"):
    steps = poc.STATIC_STEPS + poc.POC_STEPS if name == poc.STATIC_JOB else poc.CATALOG_STEPS if name == poc.CATALOG_JOB else []
    return {"name": name, "status": "completed", "conclusion": "success", "started_at": start, "completed_at": end,
            "run_id": run["id"], "run_attempt": run["run_attempt"], "head_sha": run["head_sha"],
            "steps": [{"name": step, "status": "completed", "conclusion": "success"} for step in steps]}


class ApiFailureDiagnosticTests(unittest.TestCase):
    def test_api_failure_reports_only_bounded_status_and_preserves_original_exception(self):
        cases = [(status, "", "http_error" if status else "unclassified") for status in (401, 403, 429, 503, None)]
        cases += [(403, "API rate limit exceeded", "rate_limit"),
                  (403, "You have exceeded a secondary rate limit", "secondary_rate_limit"),
                  (401, "Bad credentials", "bad_credentials"),
                  (403, "Resource not accessible by integration", "integration_access_denied"),
                  (403, "Resource not accessible by personal access token", "personal_token_access_denied")]
        for status, message, classification in cases:
            secret = "Authorization: Bearer ghp_private_secret https://private.example/secret-endpoint"
            stderr = secret + message + (f" (HTTP {status})" if status else " transport failed") + "x" * 10000
            error = subprocess.CalledProcessError(7, ["gh", "api", "private-endpoint"], stderr=stderr)
            output = io.StringIO()
            stdout = io.StringIO()
            with self.subTest(status=status, message=message), patch.object(policy.subprocess, "check_output", side_effect=error) as call, contextlib.redirect_stderr(output), contextlib.redirect_stdout(stdout), self.assertRaises(subprocess.CalledProcessError) as caught:
                policy.command("gh", "api", "private-endpoint")
            self.assertIs(caught.exception, error)
            self.assertEqual(caught.exception.returncode, 7)
            call.assert_called_once()
            self.assertEqual(output.getvalue(), "CI coordination: gh_api_failed " + json.dumps({
                "classification": classification, "http_status": status, "response_statuses": [],
                "returncode": 7, "stderr_truncated": False,
            }, sort_keys=True) + "\n")
            self.assertLess(len(output.getvalue()), 320)
            self.assertNotIn(secret, output.getvalue())
            self.assertEqual(stdout.getvalue(), "")

    def test_successful_command_is_unchanged_and_silent(self):
        output = io.StringIO()
        with patch.dict(policy.os.environ, {"GH_TOKEN": "private-token", "GH_DEBUG": "old"}, clear=True), patch.object(policy.subprocess, "check_output", return_value="  success\n") as call, contextlib.redirect_stderr(output):
            self.assertEqual(policy.command("gh", "api", "private-endpoint", timeout=12), "success")
            self.assertEqual(policy.os.environ["GH_DEBUG"], "old")
        call.assert_called_once_with(("gh", "api", "private-endpoint"), text=True, stderr=subprocess.PIPE, timeout=12,
                                     env={"GH_TOKEN": "private-token", "GH_DEBUG": "api"})
        self.assertEqual(output.getvalue(), "")

    def test_app_token_rate_limit_moves_this_and_later_reads_to_the_job_token(self):
        error = subprocess.CalledProcessError(1, "gh", stderr="API rate limit exceeded (HTTP 403)")
        output = io.StringIO()
        policy._api_token_override = None
        try:
            with patch.dict(policy.os.environ, {"GH_TOKEN": "app-token", "GH_FALLBACK_TOKEN": "job-token"}, clear=True), patch.object(policy.subprocess, "check_output", side_effect=[error, " first\n", " second\n"]) as call, contextlib.redirect_stderr(output):
                self.assertEqual(policy.command("gh", "api", "private-endpoint"), "first")
                self.assertEqual(policy.command("gh", "api", "other-endpoint"), "second")
            self.assertEqual([item.kwargs["env"]["GH_TOKEN"] for item in call.call_args_list], ["app-token", "job-token", "job-token"])
            self.assertIn("ci_app_token_rate_limited_using_job_token", output.getvalue())
            self.assertNotIn("job-token", output.getvalue())
        finally:
            policy._api_token_override = None

    def test_job_token_rate_limit_and_other_failures_are_not_retried(self):
        cases = [({"GH_TOKEN": "app-token", "GH_FALLBACK_TOKEN": "job-token"}, "You have exceeded a secondary rate limit (HTTP 403)"),
                 ({"GH_TOKEN": "app-token", "GH_FALLBACK_TOKEN": "job-token"}, "Not Found (HTTP 404)"),
                 ({"GH_TOKEN": "job-token", "GH_FALLBACK_TOKEN": "job-token"}, "API rate limit exceeded (HTTP 403)"),
                 ({"GH_TOKEN": "app-token"}, "API rate limit exceeded (HTTP 403)")]
        for environment, message in cases:
            with self.subTest(message=message, environment=sorted(environment)):
                policy._api_token_override = None
                error = subprocess.CalledProcessError(1, "gh", stderr=message)
                with patch.dict(policy.os.environ, environment, clear=True), patch.object(policy.subprocess, "check_output", side_effect=error) as call, contextlib.redirect_stderr(io.StringIO()), self.assertRaises(subprocess.CalledProcessError) as caught:
                    policy.command("gh", "api", "private-endpoint")
                self.assertIs(caught.exception, error)
                call.assert_called_once()
                self.assertIsNone(policy._api_token_override)
        policy._api_token_override = None
        error = subprocess.CalledProcessError(1, "gh", stderr="API rate limit exceeded (HTTP 403)")
        try:
            with patch.dict(policy.os.environ, {"GH_TOKEN": "app-token", "GH_FALLBACK_TOKEN": "job-token"}, clear=True), patch.object(policy.subprocess, "check_output", side_effect=[error, error]) as call, contextlib.redirect_stderr(io.StringIO()), self.assertRaises(subprocess.CalledProcessError):
                policy.command("gh", "api", "private-endpoint")
            self.assertEqual(call.call_count, 2)
        finally:
            policy._api_token_override = None

    def test_evidence_archive_read_is_repeated_once_after_a_github_server_error(self):
        error = subprocess.CalledProcessError(1, "gh", stderr=b"gh: Bad Gateway (HTTP 502)")
        output = io.StringIO()
        with patch.object(policy, "ARCHIVE_RETRY_SECONDS", 0), patch.object(policy.subprocess, "check_output", side_effect=[error, b"zip"]) as call, contextlib.redirect_stderr(output):
            self.assertEqual(policy.command("gh", "api", "repos/o/r/actions/artifacts/1/zip", binary=True), b"zip")
        self.assertEqual(call.call_count, 2)
        self.assertIn("retrying_evidence_archive_after_server_error", output.getvalue())
        with patch.object(policy, "ARCHIVE_RETRY_SECONDS", 0), patch.object(policy.subprocess, "check_output", side_effect=[error, error]) as call, contextlib.redirect_stderr(io.StringIO()), self.assertRaises(subprocess.CalledProcessError):
            policy.command("gh", "api", "repos/o/r/actions/artifacts/1/zip", binary=True)
        self.assertEqual(call.call_count, 2)
        for stderr, binary in ((b"gh: Not Found (HTTP 404)", True), ("gh: Bad Gateway (HTTP 502)", False)):
            with self.subTest(stderr=stderr, binary=binary):
                failure = subprocess.CalledProcessError(1, "gh", stderr=stderr)
                with patch.object(policy, "ARCHIVE_RETRY_SECONDS", 0), patch.object(policy.subprocess, "check_output", side_effect=failure) as call, contextlib.redirect_stderr(io.StringIO()), self.assertRaises(subprocess.CalledProcessError):
                    policy.command("gh", "api", "endpoint", binary=binary)
                call.assert_called_once()

    def test_budget_reads_move_to_the_job_token_after_an_app_token_rate_limit(self):
        error = subprocess.CalledProcessError(1, "gh", stderr="API rate limit exceeded (HTTP 403)")
        with patch.dict(os.environ, {"GH_TOKEN": "app-token", "GH_FALLBACK_TOKEN": "job-token"}, clear=True), patch.object(budget.subprocess, "check_output", side_effect=[error, '{"id": 1}']) as call:
            self.assertEqual(budget.gh_json("runs/1"), {"id": 1})
            self.assertEqual(os.environ["GH_TOKEN"], "job-token")
        self.assertEqual(call.call_count, 2)
        for environment in ({"GH_TOKEN": "app-token"}, {"GH_TOKEN": "job-token", "GH_FALLBACK_TOKEN": "job-token"}):
            with patch.dict(os.environ, environment, clear=True), patch.object(budget.subprocess, "check_output", side_effect=error) as call, contextlib.redirect_stderr(io.StringIO()), self.assertRaises(subprocess.CalledProcessError):
                budget.gh_json("runs/1")
            call.assert_called_once()

    def test_non_api_child_does_not_receive_debug_environment(self):
        with patch.object(policy.subprocess, "check_output", return_value="  result\n") as call:
            self.assertEqual(policy.command("git", "rev-parse", "HEAD"), "result")
        call.assert_called_once_with(("git", "rev-parse", "HEAD"), text=True, stderr=subprocess.PIPE, timeout=45)

    def test_other_command_failures_remain_unchanged_and_silent(self):
        error = subprocess.CalledProcessError(3, ["gh", "run", "download"], stderr="private secret")
        output = io.StringIO()
        with patch.object(policy.subprocess, "check_output", side_effect=error), contextlib.redirect_stderr(output), self.assertRaises(subprocess.CalledProcessError) as caught:
            policy.command("gh", "run", "download")
        self.assertIs(caught.exception, error)
        self.assertEqual(output.getvalue(), "")

    def test_unavailable_diagnostic_output_does_not_replace_api_failure(self):
        for stderr in (None, b"secret bytes", "secret text"):
            for failure in (OSError("unavailable"), ValueError("closed")):
                error = subprocess.CalledProcessError(2, ["gh", "api"], stderr=stderr)
                with self.subTest(stderr=stderr, failure=failure), patch.object(policy.subprocess, "check_output", side_effect=error), patch.object(policy, "diagnostic", side_effect=failure), self.assertRaises(subprocess.CalledProcessError) as caught:
                    policy.command("gh", "api", "private-endpoint")
                self.assertIs(caught.exception, error)

    def test_response_headers_are_never_emitted_and_failure_does_not_retry(self):
        headers = {"x-ratelimit-limit": 5000, "x-ratelimit-remaining": 0, "x-ratelimit-reset": 1792648800,
                   "retry-after": 60, "x-ratelimit-resource": "core"}
        debug = "* Request to https://private.example/secret\n> Authorization: Bearer private-token\n< HTTP/2.0 403 Forbidden\n"
        debug += "\n".join(f"< {key}: {value}" for key, value in headers.items())
        debug += "\n< X-Private: private-token\n\nprivate-token body\n< HTTP/2.0 403 Forbidden\n< Retry-After: 999\n"
        for message in ("API rate limit exceeded", "secondary rate limit"):
            error = subprocess.CalledProcessError(1, ["gh", "api", "private-endpoint"], stderr=debug + message + " (HTTP 403)")
            output, stdout = io.StringIO(), io.StringIO()
            with self.subTest(message=message), patch.object(policy.subprocess, "check_output", side_effect=error) as call, contextlib.redirect_stderr(output), contextlib.redirect_stdout(stdout), self.assertRaises(subprocess.CalledProcessError) as caught:
                policy.command("gh", "api", "private-endpoint")
            self.assertIs(caught.exception, error)
            self.assertEqual(caught.exception.returncode, 1)
            call.assert_called_once()
            self.assertEqual(call.call_args_list[0].args, (("gh", "api", "private-endpoint"),))
            self.assertEqual(len(output.getvalue().splitlines()), 1)
            data = json.loads(output.getvalue().split("gh_api_failed ", 1)[1])
            self.assertEqual(data["http_status"], 403)
            self.assertEqual(data["response_statuses"], [403])
            self.assertNotIn("x-ratelimit", output.getvalue())
            self.assertNotIn("retry-after", output.getvalue())
            self.assertLess(len(output.getvalue().splitlines()[-1]), 320)
            self.assertNotIn("private-token", output.getvalue())
            self.assertNotIn("private-endpoint", output.getvalue())
            self.assertEqual(stdout.getvalue(), "")

    def test_malformed_or_untrusted_headers_cannot_emit_raw_data_or_replace_failure(self):
        cases = ["< X-Ratelimit-Reset: 1792648800", "> X-Ratelimit-Reset: 1792648800"]
        cases += ["< HTTP/2.0 403 Forbidden\n< X-Ratelimit-Reset: " + value
                  for value in ("private-token", "true", "1.5", "-1", str(2 ** 63))]
        cases += ["< HTTP/2.0 403 Forbidden\n< X-Ratelimit-Resource: private-token",
                  "< HTTP/2.0 403 Forbidden\n\n< X-Ratelimit-Reset: 1792648800"]
        for headers in cases:
            error = subprocess.CalledProcessError(7, "gh", stderr="* Request to https://private.example/secret\n" + headers + "\nAPI rate limit exceeded (HTTP 403)")
            output = io.StringIO()
            with self.subTest(headers=headers), patch.object(policy.subprocess, "check_output", side_effect=error) as call, contextlib.redirect_stderr(output), self.assertRaises(subprocess.CalledProcessError) as caught:
                policy.command("gh", "api", "private-endpoint")
            self.assertIs(caught.exception, error)
            self.assertEqual(caught.exception.returncode, 7)
            call.assert_called_once()
            self.assertEqual(len(output.getvalue().splitlines()), 1)
            self.assertNotIn("private-token", output.getvalue())

    def test_redirect_statuses_are_numeric_and_headers_never_survive(self):
        for final in ("< X-Ratelimit-Reset: 22", "< X-Ratelimit-Reset: private-token"):
            debug = "* Request to https://private.example/first\n> X-Ratelimit-Reset: 999\n< HTTP/1.1 301 Moved Permanently\n< X-Ratelimit-Remaining: 0\n< X-Ratelimit-Reset: 11\n\n"
            debug += "* Request to https://private.example/last\n< HTTP/2.0 403 Forbidden\n" + final + "\n\nAPI rate limit exceeded (HTTP 403)"
            error = subprocess.CalledProcessError(1, "gh", stderr=debug)
            output = io.StringIO()
            with self.subTest(final=final), patch.object(policy.subprocess, "check_output", side_effect=error) as call, contextlib.redirect_stderr(output), self.assertRaises(subprocess.CalledProcessError) as caught:
                policy.command("gh", "api", "private-endpoint")
            self.assertIs(caught.exception, error)
            call.assert_called_once()
            lines = output.getvalue().splitlines()
            self.assertEqual(len(lines), 1)
            data = json.loads(lines[0].split("gh_api_failed ", 1)[1])
            self.assertEqual(data["response_statuses"], [301, 403])
            self.assertNotIn("x-ratelimit", output.getvalue())
            self.assertNotIn("private-token", output.getvalue())

    def test_original_failure_does_not_extend_or_restart_follower_deadline(self):
        token = policy._follower_read_deadline.set(10)
        try:
            error = subprocess.CalledProcessError(1, "gh", stderr="API rate limit exceeded (HTTP 403)")
            with patch.object(policy.time, "monotonic", return_value=7), patch.object(policy.subprocess, "check_output", side_effect=error) as call, contextlib.redirect_stderr(io.StringIO()), self.assertRaises(subprocess.CalledProcessError) as caught:
                policy.command("gh", "api", "private-endpoint")
            self.assertIs(caught.exception, error)
            call.assert_called_once()
            self.assertEqual(call.call_args.kwargs["timeout"], 3)
            self.assertEqual(policy._follower_read_deadline.get(), 10)
        finally:
            policy._follower_read_deadline.reset(token)


    def test_fixed_transport_and_response_categories_never_leak_secret_bearing_stderr(self):
        cases = [
            ("net/http: TLS handshake timeout", "tls_timeout"),
            ("dial tcp: i/o timeout", "io_timeout"),
            ("context deadline exceeded", "request_timeout"),
            ("Client.Timeout exceeded while awaiting headers", "request_timeout"),
            ("timeout awaiting response headers", "request_timeout"),
            ("lookup artifact.example: no such host", "dns_error"),
            ("temporary failure in name resolution", "dns_error"),
            ("read tcp: connection reset by peer", "connection_reset"),
            ("dial tcp: connection refused", "connection_refused"),
            ("x509: certificate signed by unknown authority", "tls_certificate_error"),
            ("remote error: tls: internal error", "tls_protocol_error"),
            ("http2: stream closed", "http_protocol_error"),
            ("stream error: INTERNAL_ERROR", "http_protocol_error"),
            ("unexpected EOF", "response_truncated"),
            ("error reading response body", "response_read_error"),
            ("unexpected end of JSON input", "response_parse_error"),
            ("invalid character in response", "response_parse_error"),
            ("cannot unmarshal response", "response_parse_error"),
            ("write stdout: broken pipe", "output_write_error"),
            ("permission denied", "access_denied"),
            ("unknown private failure", "unclassified"),
        ]
        secrets = ["PRIVATE_TOKEN", "QUERY_SECRET", "USER_DATA", "Authorization", "Location", "X-Private", "x-ratelimit"]
        for message, classification in cases:
            stderr = ('* Request to https://private.example/blob?sig=QUERY_SECRET\n'
                      '> Authorization: Bearer PRIVATE_TOKEN\n< X-Private: USER_DATA\n'
                      '< Location: https://private.example/blob?sig=QUERY_SECRET\n< x-ratelimit-reset: 1234567\n' + message).encode() + b'\xff'
            error = subprocess.CalledProcessError(1, "gh", stderr=stderr)
            output, stdout = io.StringIO(), io.StringIO()
            with self.subTest(message=message), patch.object(policy.subprocess, "check_output", side_effect=error) as call, contextlib.redirect_stderr(output), contextlib.redirect_stdout(stdout), self.assertRaises(subprocess.CalledProcessError) as caught:
                policy.command("gh", "api", "private-endpoint", binary=True)
            self.assertIs(caught.exception, error)
            self.assertIs(caught.exception.stderr, stderr)
            call.assert_called_once()
            data = json.loads(output.getvalue().split("gh_api_failed ", 1)[1])
            self.assertEqual(data["classification"], classification)
            self.assertEqual(set(data), {"classification", "http_status", "response_statuses", "returncode", "stderr_truncated"})
            self.assertEqual(data["returncode"], 1)
            self.assertLess(len(output.getvalue()), 320)
            for secret in secrets:
                self.assertNotIn(secret, output.getvalue())
            self.assertEqual(stdout.getvalue(), "")

    def test_failure_status_chain_is_bounded_and_final_success_is_not_operation_success(self):
        stderr = "".join(f"* Request to https://private.example?sig=SECRET\n< HTTP/2.0 {code} PrivateReason\n< Location: SECRET\n\n" for code in [301, 302, 303, 307, 308, 200]) + "unexpected EOF SECRET"
        error = subprocess.CalledProcessError(1, "gh", stderr=stderr)
        output = io.StringIO()
        with patch.object(policy.subprocess, "check_output", side_effect=error) as call, contextlib.redirect_stderr(output), self.assertRaises(subprocess.CalledProcessError) as caught:
            policy.command("gh", "api", "private-endpoint")
        self.assertIs(caught.exception, error)
        call.assert_called_once()
        data = json.loads(output.getvalue().split("gh_api_failed ", 1)[1])
        self.assertEqual(data["response_statuses"], [303, 307, 308, 200])
        self.assertEqual(data["http_status"], 200)
        self.assertEqual(data["classification"], "response_truncated")
        self.assertNotIn("SECRET", output.getvalue())
        self.assertNotIn("PrivateReason", output.getvalue())

    def test_unknown_large_stderr_has_bounded_diagnostic_scan_and_still_fails(self):
        stderr = "PRIVATE_TOKEN" + "X" * 200000
        error = subprocess.CalledProcessError(1, "gh", stderr=stderr)
        output = io.StringIO()
        with patch.object(policy.subprocess, "check_output", side_effect=error) as call, contextlib.redirect_stderr(output), self.assertRaises(subprocess.CalledProcessError) as caught:
            policy.command("gh", "api", "private-endpoint")
        self.assertIs(caught.exception, error)
        self.assertEqual(error.stderr, stderr)
        call.assert_called_once()
        data = json.loads(output.getvalue().split("gh_api_failed ", 1)[1])
        self.assertTrue(data["stderr_truncated"])
        self.assertEqual(data["classification"], "unclassified")
        self.assertLess(len(output.getvalue()), 320)
        self.assertNotIn("PRIVATE_TOKEN", output.getvalue())

    def test_api_timeout_diagnostic_preserves_timeout_and_original_deadline(self):
        for expired in (False, True):
            token = policy._follower_read_deadline.set(10)
            error = subprocess.TimeoutExpired("gh", 3, stderr=b"PRIVATE_TOKEN")
            output = io.StringIO()
            try:
                with self.subTest(expired=expired), patch.object(policy.time, "monotonic", side_effect=[7, 10 if expired else 8]), patch.object(policy.subprocess, "check_output", side_effect=error) as call, contextlib.redirect_stderr(output):
                    if expired:
                        with self.assertRaisesRegex(policy.CoordinationRefusal, "follower_decision_publication_timeout"):
                            policy.command("gh", "api", "private-endpoint")
                    else:
                        with self.assertRaises(subprocess.TimeoutExpired) as caught:
                            policy.command("gh", "api", "private-endpoint")
                        self.assertIs(caught.exception, error)
                call.assert_called_once()
                self.assertEqual(call.call_args.kwargs["timeout"], 3)
                self.assertEqual(policy._follower_read_deadline.get(), 10)
                data = json.loads(output.getvalue().split("gh_api_failed ", 1)[1])
                self.assertEqual(data["classification"], "subprocess_timeout")
                self.assertIsNone(data["returncode"])
                self.assertNotIn("PRIVATE_TOKEN", output.getvalue())
            finally:
                policy._follower_read_deadline.reset(token)

    def test_non_numeric_exit_values_cannot_become_diagnostic_user_data(self):
        for code in ("PRIVATE_TOKEN", True, 2 ** 70):
            error = subprocess.CalledProcessError(code, "gh", stderr="unknown failure")
            output = io.StringIO()
            with self.subTest(code=code), contextlib.redirect_stderr(output):
                policy.report_api_failure(error)
            data = json.loads(output.getvalue().split("gh_api_failed ", 1)[1])
            self.assertIsNone(data["returncode"])
            self.assertNotIn("PRIVATE_TOKEN", output.getvalue())

    def test_diagnostic_type_or_attribute_errors_cannot_replace_original_api_failure(self):
        for failure in (TypeError("PRIVATE_TOKEN"), AttributeError("PRIVATE_TOKEN")):
            error = subprocess.CalledProcessError(1, "gh", stderr="unknown failure")
            with self.subTest(failure=failure), patch.object(policy.subprocess, "check_output", side_effect=error) as call, patch.object(policy, "diagnostic", side_effect=failure), self.assertRaises(subprocess.CalledProcessError) as caught:
                policy.command("gh", "api", "private-endpoint")
            self.assertIs(caught.exception, error)
            call.assert_called_once()


class ScopeTests(unittest.TestCase):
    def test_only_poc_branches_use_poc(self):
        for env, expected in [
            ({"GITHUB_EVENT_NAME": "pull_request", "PR_BASE": "dev"}, "poc"),
            ({"GITHUB_EVENT_NAME": "push", "GITHUB_REF": "refs/heads/dev"}, "poc"),
            ({"GITHUB_EVENT_NAME": "pull_request", "PR_BASE": "uat"}, "poc"),
            ({"GITHUB_EVENT_NAME": "pull_request", "PR_BASE": "main"}, "full"),
            ({"GITHUB_EVENT_NAME": "push", "GITHUB_REF": "refs/heads/uat"}, "poc"),
            ({"GITHUB_EVENT_NAME": "push", "GITHUB_REF": "refs/heads/main"}, "full"),
            ({"GITHUB_EVENT_NAME": "workflow_dispatch", "VALIDATION": "full"}, "full"),
            ({"GITHUB_EVENT_NAME": "workflow_dispatch", "GITHUB_REF": "refs/heads/dev", "VALIDATION": "auto"}, "poc"),
            ({"GITHUB_EVENT_NAME": "workflow_dispatch", "GITHUB_REF": "refs/heads/uat", "VALIDATION": "poc"}, "poc"),
            ({"GITHUB_EVENT_NAME": "workflow_dispatch", "GITHUB_REF": "refs/heads/main", "VALIDATION": "auto"}, "full"),
            ({}, "full"),
        ]:
            with self.subTest(env=env):
                self.assertEqual(policy.requested_scope(env), expected)
        with self.assertRaises(ValueError):
            policy.requested_scope({"GITHUB_EVENT_NAME": "workflow_dispatch", "VALIDATION": "poc"})

    def test_dispatch_and_promotion_reuse_only_poc_while_full_always_executes(self):
        contexts = [
            ({"GITHUB_EVENT_NAME": "workflow_dispatch", "GITHUB_REF": "refs/heads/dev", "VALIDATION": "auto"}, True),
            ({"GITHUB_EVENT_NAME": "workflow_dispatch", "GITHUB_REF": "refs/heads/uat", "VALIDATION": "poc"}, True),
            ({"GITHUB_EVENT_NAME": "pull_request", "PR_BASE": "uat", "PR_HEAD_BRANCH": "dev"}, True),
            ({"GITHUB_EVENT_NAME": "workflow_dispatch", "GITHUB_REF": "refs/heads/uat", "VALIDATION": "full"}, False),
            ({"GITHUB_EVENT_NAME": "workflow_dispatch", "GITHUB_REF": "refs/heads/main", "VALIDATION": "auto"}, False),
        ]
        for context, reused in contexts:
            with self.subTest(context=context), tempfile.TemporaryDirectory() as directory:
                output = Path(directory) / "output"
                env = dict(context, GITHUB_OUTPUT=str(output))
                with patch.dict(policy.os.environ, env, clear=True), patch.object(policy.sys, "argv", ["select-validation-scope.py"]), patch.object(policy, "reusable_run", return_value=("99", "2")) as lookup:
                    policy.main()
                self.assertEqual(lookup.call_count, int(reused))
                self.assertIn("source_attempt=" + ("2" if reused else "") + "\n", output.read_text())
                self.assertIn("source_run=" + ("99" if reused else "") + "\n", output.read_text())
                self.assertIn("full=" + ("false" if reused else "true") + "\n", output.read_text())

    def test_catalog_is_explicit_and_all_files_exist(self):
        manifest = json.loads(Path("config/poc-test-manifest.json").read_text())
        for suite in ["php", "web"]:
            self.assertEqual(runner.selected_paths(manifest, suite), manifest[suite])
        for paths in [[], ["tests/missing.php"], ["tests/../composer.json"], ["composer.json"], ["tests/Unit/WalletMoneyTest.php"] * 2]:
            with self.subTest(paths=paths), self.assertRaises(ValueError):
                runner.selected_paths({"schema": 1, "scope": "poc-only", "php": paths}, "php")

    def test_poc_catalog_covers_audit_completion_and_monthly_dispatch(self):
        manifest = json.loads(Path("config/poc-test-manifest.json").read_text())
        self.assertIn("tests/Feature/AuditAssignmentCompletionTest.php", runner.selected_paths(manifest, "php"))
        self.assertIn("tests/Feature/MonthlyAuditSchedulerTest.php", runner.selected_paths(manifest, "php"))

    def test_poc_catalog_retains_staff_approval_boundaries(self):
        manifest = json.loads(Path("config/poc-test-manifest.json").read_text())
        paths = runner.selected_paths(manifest, "php")
        for path in ["tests/Feature/StaffSuperadminApprovalTest.php", "tests/Feature/StaffDirectoryTest.php",
                     "tests/Feature/StaffAccessTest.php", "tests/Concurrency/StaffSuperadminApprovalConcurrencyTest.php"]:
            with self.subTest(path=path):
                self.assertIn(path, paths)

    def test_poc_transactional_features_precede_committed_concurrency_fixtures(self):
        manifest = json.loads(Path("config/poc-test-manifest.json").read_text())
        paths = runner.selected_paths(manifest, "php")
        features = [index for index, path in enumerate(paths) if path.startswith("tests/Feature/")]
        concurrency = [index for index, path in enumerate(paths) if path.startswith("tests/Concurrency/")]
        self.assertLess(max(features), min(concurrency))

    def test_selected_file_cannot_succeed_without_running_its_tests(self):
        with tempfile.TemporaryDirectory() as directory:
            report = Path(directory) / "report.xml"
            for content in ['<testsuites/>', '<testsuites><testsuite name="a" tests="0"/></testsuites>',
                            '<testsuites><testsuite name="a" tests="1"><skipped/></testsuite></testsuites>']:
                report.write_text(content)
                with self.subTest(content=content), self.assertRaises(ValueError):
                    runner.verify_results(report, ["a"], "web")
            report.write_text('<testsuites><testsuite name="a" tests="1"/></testsuites>')
            runner.verify_results(report, ["a"], "web")

    def budget_jobs(self):
        def job(name, start, end, steps=(), status="completed"):
            return {"name": name, "status": status, "conclusion": "success" if status == "completed" else None,
                    "started_at": f"2026-12-08T{start}Z", "completed_at": f"2026-12-08T{end}Z" if status == "completed" else None,
                    "run_id": 99, "run_attempt": 1, "head_sha": "a" * 40,
                    "steps": [{"name": step, "status": "completed", "conclusion": "success"} for step in steps]}
        return [job("Select CI scope", "16:00:00", "16:00:10"), job(policy.IDENTITY_JOB, "16:00:00", "16:00:05"),
                job("Board sync offline tests", "16:00:10", "16:00:30"), job("POC web safety and static checks", "16:00:10", "16:03:00"),
                job(budget.CATALOG_JOB, "16:00:10", "16:04:00", poc.CATALOG_STEPS),
                job(budget.STATIC_JOB, "16:00:10", None, poc.STATIC_STEPS + poc.POC_STEPS[:2], status="in_progress")]

    def run_budget(self, reads):
        run = {"id": 99, "run_attempt": 1, "head_sha": "a" * 40, "created_at": "2026-12-08T16:00:00Z"}
        def read(*arguments):
            return run if arguments[0].endswith("/runs/99") else [{"jobs": reads.pop(0) if len(reads) > 1 else reads[0]}]
        with tempfile.NamedTemporaryFile() as summary, patch.dict(os.environ, {"GITHUB_REPOSITORY": "rozine-rw/rozine", "GITHUB_RUN_ID": "99",
                                                                             "GITHUB_RUN_ATTEMPT": "1", "GITHUB_STEP_SUMMARY": summary.name}), \
                patch.object(budget, "gh_json", side_effect=read), patch.object(budget.time, "sleep") as sleep, \
                patch.object(budget.datetime, "datetime", wraps=datetime.datetime) as clock, contextlib.redirect_stdout(io.StringIO()) as output:
            clock.now.return_value = datetime.datetime(2026, 12, 8, 16, 5, tzinfo=datetime.timezone.utc)
            budget.main()
        return sleep.call_count, output.getvalue()

    def test_budget_re_reads_jobs_while_a_successful_peer_step_record_is_missing_or_unconcluded(self):
        # 8 Dec 2026: the budget refused PR 1061 because GitHub listed the finished catalog and
        # static jobs without a step that had in fact passed; a later read showed it as success.
        for job_name, step in [(budget.CATALOG_JOB, poc.CATALOG_STEPS[0]), (budget.STATIC_JOB, poc.STATIC_STEPS[1])]:
            for state in ("missing", "unconcluded"):
                lagging = self.budget_jobs()
                target = next(job for job in lagging if job["name"] == job_name)
                record = next(item for item in target["steps"] if item["name"] == step)
                if state == "missing": target["steps"].remove(record)
                else: record.update(status="in_progress", conclusion=None)
                with self.subTest(job=job_name, state=state):
                    sleeps, output = self.run_budget([lagging, self.budget_jobs()])
                    self.assertEqual(sleeps, 1)
                    self.assertIn("Total execution budget 600s", output)

    def test_budget_refuses_an_explicitly_unsuccessful_step_without_re_reading(self):
        failed = self.budget_jobs()
        next(job for job in failed if job["name"] == budget.CATALOG_JOB)["steps"][0]["conclusion"] = "failure"
        with self.assertRaisesRegex(ValueError, "unsuccessful POC step") as error:
            self.run_budget([failed, self.budget_jobs()])
        self.assertNotIsInstance(error.exception, budget.StepsUnsettled)

    def test_budget_still_refuses_once_the_peer_wait_ends_with_a_step_missing(self):
        lagging = self.budget_jobs()
        next(job for job in lagging if job["name"] == budget.CATALOG_JOB)["steps"].pop(0)
        with patch.object(budget, "PEER_WAIT_SECONDS", 0), self.assertRaises(budget.StepsUnsettled):
            self.run_budget([lagging])

    def test_budget_measures_the_running_static_job_to_when_peers_were_seen_complete(self):
        jobs = self.budget_jobs()
        seen = datetime.datetime(2026, 12, 8, 16, 5, tzinfo=datetime.timezone.utc)
        self.assertEqual(budget.measure(jobs, now=seen)[0], 305)
        own = next(job for job in jobs if job["name"] == budget.STATIC_JOB)
        own["steps"] = [step for step in own["steps"] if step["name"] != poc.POC_STEPS[0]]
        with self.assertRaises(budget.StepsUnsettled):
            budget.measure(jobs, now=seen)

    def test_budget_distinguishes_parallel_execution_queue_gaps_and_runner_sum(self):
        def job(name, start, end):
            return {"name": name, "status": "completed", "conclusion": "success", "started_at": f"2026-10-06T{start}Z", "completed_at": f"2026-10-06T{end}Z"}
        jobs = [job("Select CI scope", "11:00:00", "11:00:10"), job("Board sync offline tests", "11:00:00", "11:00:20"),
                job("POC PHP safety and static checks", "11:05:10", "11:09:10"), job("POC web safety and static checks", "11:05:10", "11:07:10")]
        jobs.append({"name": "Reuse POC validation evidence", "status": "completed", "conclusion": "skipped"})
        jobs += [job(policy.STATIC_JOB, "11:05:10", "11:08:30"), job(policy.IDENTITY_JOB, "11:00:00", "11:00:00")]
        self.assertEqual(budget.measure(jobs), (250, 550, 590))
        jobs[0]["conclusion"] = "skipped"
        with self.assertRaises(ValueError):
            budget.measure(jobs)

    def setUp(self):
        self.run = {"id": 99, "run_attempt": 2, "status": "completed", "conclusion": "success",
                    "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                    "event": "pull_request", "head_sha": "a" * 40, "workflow_id": 7,
                    "path": ".github/workflows/tests.yml", "head_repository": {"full_name": "rozine-rw/rozine"}}
        self.proof = {"schema": 2, "scope": "full", "required_jobs": policy.FULL_JOBS.copy(),
                      "repository": "rozine-rw/rozine", "run_id": "99", "run_attempt": "2",
                      "tested_sha": "b" * 40, "tree_sha": "c" * 40}
        self.commit = {"sha": "b" * 40, "tree": {"sha": "c" * 40}, "parents": [{"sha": "d" * 40}, {"sha": "a" * 40}]}
        self.jobs = [{"name": name, "conclusion": "success"} for name in [*policy.FULL_JOBS, "Record validation tree"]]

    def validate(self):
        policy.validate_proof(self.proof, self.run, self.jobs, self.commit, "c" * 40, "rozine-rw/rozine", "full")

    def test_full_proof_reuses_the_tree_despite_different_candidate_commit_identity(self):
        self.validate()
        self.run.update(event="workflow_dispatch", head_branch="dev", head_sha="b" * 40)
        self.validate()

    def test_full_proof_rejects_bad_or_partial_evidence(self):
        mutations = [
            ("proof", "schema", 1), ("proof", "scope", "poc"), ("proof", "required_jobs", policy.POC_JOBS),
            ("proof", "repository", "other/repo"), ("proof", "run_id", "100"),
            ("proof", "run_attempt", "1"), ("proof", "tree_sha", "e" * 40),
            ("proof", "tested_sha", "bad"), ("run", "status", "in_progress"),
            ("run", "conclusion", "cancelled"), ("run", "created_at", "2020-01-01T00:00:00Z"),
            ("run", "event", "unknown"), ("run", "head_sha", "e" * 40),
            ("commit", "sha", "e" * 40), ("commit", "tree", {"sha": "e" * 40}),
            ("commit", "parents", []),
        ]
        for target, key, value in mutations:
            with self.subTest(target=target, key=key):
                original = copy.deepcopy(getattr(self, target))
                getattr(self, target)[key] = value
                with self.assertRaises((ValueError, KeyError, TypeError)):
                    self.validate()
                setattr(self, target, original)
        for conclusion in ["failure", "skipped", "cancelled", None]:
            self.jobs[0]["conclusion"] = conclusion
            with self.subTest(conclusion=conclusion), self.assertRaises(ValueError):
                self.validate()
        self.jobs[0]["conclusion"] = "success"
        self.jobs.append(self.jobs[0].copy())
        with self.assertRaises(ValueError):
            self.validate()

    def test_poc_proof_requires_successful_publication_and_budget_steps(self):
        self.proof.update(scope="poc", required_jobs=policy.POC_JOBS, required_steps=policy.POC_STEPS)
        self.jobs = [poc_job(name, self.run) for name in [policy.IDENTITY_JOB, "Select CI scope", *policy.POC_JOBS]]
        policy.validate_proof(self.proof, self.run, self.jobs, self.commit, "c" * 40, "rozine-rw/rozine", "poc")
        php = next(job for job in self.jobs if job["name"] == policy.STATIC_JOB)
        php["completed_at"] = "2026-10-06T11:10:01Z"
        with self.assertRaises(ValueError):
            policy.validate_proof(self.proof, self.run, self.jobs, self.commit, "c" * 40, "rozine-rw/rozine", "poc")
        php["completed_at"] = "2026-10-06T11:00:20Z"
        php["steps"][-1]["conclusion"] = "skipped"
        with self.assertRaises(ValueError):
            policy.validate_proof(self.proof, self.run, self.jobs, self.commit, "c" * 40, "rozine-rw/rozine", "poc")

    def test_newer_same_tree_failure_blocks_across_sha_branch_and_scope(self):
        for conclusion in ["failure", "cancelled", "skipped", "timed_out", None]:
            newer = dict(self.run, id=100, head_sha="e" * 40, event="workflow_dispatch", head_branch="uat", conclusion=conclusion)
            with self.subTest(conclusion=conclusion), patch.object(policy, "api", return_value={"tree": {"sha": "c" * 40}}):
                self.assertTrue(policy.newer_run_blocks("rozine-rw/rozine", newer, self.run, "c" * 40))
        rerun = dict(newer, id=98, conclusion="failure", run_started_at="2099-01-01T00:00:00Z")
        with patch.object(policy, "api", return_value={"tree": {"sha": "c" * 40}}):
            self.assertTrue(policy.newer_run_blocks("rozine-rw/rozine", rerun, self.run, "c" * 40))
        rerun.update(run_started_at="2000-01-01T00:00:00Z", updated_at="2099-01-01T00:00:00Z")
        with patch.object(policy, "api", return_value={"tree": {"sha": "c" * 40}}):
            self.assertTrue(policy.newer_run_blocks("rozine-rw/rozine", rerun, self.run, "c" * 40))
        newer["conclusion"] = "failure"
        with patch.object(policy, "api", return_value={"tree": {"sha": "e" * 40}}):
            self.assertFalse(policy.newer_run_blocks("rozine-rw/rozine", newer, self.run, "c" * 40))
        newer.update(event="pull_request")
        with patch.object(policy, "api", return_value={"tree": {"sha": "e" * 40}}), patch.object(policy, "download_evidence", side_effect=ValueError("unknown tested merge")):
            with self.assertRaises(ValueError):
                policy.newer_run_blocks("rozine-rw/rozine", newer, self.run, "c" * 40)

    def test_failed_merge_tree_provenance_cannot_hide_newer_failure(self):
        newer = dict(self.run, id=100, conclusion="failure", head_sha="e" * 40)
        proof = dict(self.proof, run_id="100")
        tested = dict(self.commit, parents=[{"sha": "a" * 40}, {"sha": "e" * 40}])
        def api(endpoint, *, timeout=45):
            return {"tree": {"sha": "f" * 40}} if endpoint.endswith("e" * 40) else tested
        for scenario in ["good", "wrong run", "wrong attempt", "forged tree", "wrong parent"]:
            original_proof, original_tested = copy.deepcopy(proof), copy.deepcopy(tested)
            if scenario == "wrong run": proof["run_id"] = "99"
            if scenario == "wrong attempt": proof["run_attempt"] = "1"
            if scenario == "forged tree": proof["tree_sha"] = "f" * 40
            if scenario == "wrong parent": tested["parents"][1]["sha"] = "a" * 40
            with self.subTest(scenario=scenario), patch.object(policy, "api", side_effect=api), patch.object(policy, "download_evidence", return_value=proof):
                if scenario == "good":
                    self.assertTrue(policy.newer_run_blocks("rozine-rw/rozine", newer, self.run, "c" * 40))
                else:
                    with self.assertRaises(ValueError): policy.newer_run_blocks("rozine-rw/rozine", newer, self.run, "c" * 40)
            proof, tested = original_proof, original_tested

    def test_failed_latest_attempt_never_reuses_previous_attempt(self):
        latest = dict(self.run, run_attempt=3, conclusion="failure")
        self.assertTrue(policy.newer_run_blocks("rozine-rw/rozine", latest, self.run, "c" * 40))

    def test_trust_requires_repository_workflow_and_supported_event(self):
        self.assertTrue(policy.trusted_run(self.run, "rozine-rw/rozine", 7))
        for key, value in [("head_repository", {"full_name": "fork/repo"}), ("workflow_id", 8), ("path", "other.yml"), ("event", "pull_request_target")]:
            with self.subTest(key=key):
                self.assertFalse(policy.trusted_run(dict(self.run, **{key: value}), "rozine-rw/rozine", 7))

    def test_hosted_lookup_binds_artifact_attempt_jobs_commit_and_source_pr(self):
        self.proof["pull_number"] = "42"
        run = dict(self.run, head_branch="feature")
        env = {"GITHUB_REPOSITORY": "rozine-rw/rozine", "GITHUB_SHA": "f" * 40, "GITHUB_RUN_ID": "101"}
        pull = {"base": {"ref": "dev"}, "head": {"sha": "a" * 40, "repo": {"full_name": "rozine-rw/rozine"}}}

        def command(*args, **kwargs):
            if args == ("git", "rev-parse", "HEAD"):
                return "f" * 40
            if args == ("git", "rev-parse", "HEAD^{tree}"):
                return "c" * 40
            self.assertEqual(args, ("gh", "api", "repos/rozine-rw/rozine/actions/artifacts/1/zip"))
            self.assertEqual(kwargs, {"binary": True})
            return zipped_proof("tested-tree.json", self.proof)

        for scenario in ["good", "expired", "wrong branch", "wrong repo", "malformed artifact", "changed config tree", "skipped gate", "wrong attempt"]:
            proof, jobs, source_pull = copy.deepcopy(self.proof), copy.deepcopy(self.jobs), copy.deepcopy(pull)
            artifacts = [{"id": 1, "name": "validation-tree-99-2", "expired": scenario == "expired", "size_in_bytes": 1024}]
            if scenario == "wrong branch":
                source_pull["base"]["ref"] = "main"
            elif scenario == "wrong repo":
                source_pull["head"]["repo"]["full_name"] = "other/repo"
            elif scenario == "malformed artifact":
                self.proof = []
            elif scenario == "changed config tree":
                self.proof["tree_sha"] = "e" * 40
            elif scenario == "wrong attempt":
                self.proof["run_attempt"] = "1"
            elif scenario == "skipped gate":
                jobs[0]["conclusion"] = "skipped"

            def api(endpoint, *, timeout=45):
                if endpoint.endswith("/workflows/tests.yml"):
                    return {"id": 7}
                if "/workflows/" in endpoint:
                    return {"total_count": 1, "workflow_runs": [run]}
                if "/artifacts?" in endpoint:
                    return {"total_count": len(artifacts), "artifacts": artifacts}
                if "/git/commits/" in endpoint:
                    return self.commit
                if "/pulls/" in endpoint:
                    return source_pull
                raise AssertionError(endpoint)

            with self.subTest(scenario=scenario), patch.object(policy, "command", side_effect=command), patch.object(policy, "api", side_effect=api), patch.object(policy, "pages", return_value=[{"jobs": jobs}]):
                self.assertEqual(policy.reusable_run(env, "full"), "99" if scenario == "good" else "")
            self.proof = proof


    def test_staging_full_poc_and_reuse_bind_original_scope(self):
        repository = "rozine-rw/rozine"
        env = {"GITHUB_REPOSITORY": repository, "CANDIDATE_SHA": "b" * 40, "EVIDENCE_RUN": "100"}
        run = dict(self.run, id=100, event="push", head_branch="uat", head_sha="b" * 40)
        for scope, reused in [("full", False), ("poc", False), ("poc", True)]:
            proof = dict(self.proof, scope=scope, tested_sha="b" * 40, run_id="100")
            if reused:
                proof.update(kind="reuse", source_run="99", source_attempt="2", required_jobs=policy.REUSE_JOBS, required_steps=policy.REUSE_STEPS)
            jobs = [{"name": name, "status": "completed", "started_at": "2026-10-06T11:00:00Z", "completed_at": "2026-10-06T11:00:20Z", "conclusion": "success", "steps": [{"name": step, "conclusion": "success"} for step in policy.REUSE_STEPS]}
                    for name in ["Select CI scope", "Board sync offline tests", "Reuse POC validation evidence"]]
            def api(endpoint, *, timeout=45):
                if endpoint.endswith("/workflows/tests.yml"):
                    return {"id": 7}
                return self.run if endpoint.endswith("/99") else run
            for scenario in ["good", "wrong candidate", "untrusted", "cancelled", "wrong receipt tree", "source attempt changed", "future source", "newer failure", "skipped reuse", "skipped provenance"]:
                original_run, original_proof, original_jobs = copy.deepcopy(run), copy.deepcopy(proof), copy.deepcopy(jobs)
                if scenario == "wrong candidate": run["head_sha"] = "e" * 40
                if scenario == "untrusted": run["head_repository"] = {"full_name": "fork/repo"}
                if scenario == "cancelled": run["conclusion"] = "cancelled"
                if scenario == "wrong receipt tree": proof["tree_sha"] = "e" * 40
                if scenario == "source attempt changed": proof["source_attempt"] = "1"
                if scenario == "future source": proof["source_run"] = "101"
                if scenario == "skipped reuse": jobs[-1]["conclusion"] = "skipped"
                if scenario == "skipped provenance": jobs[-1]["steps"][-1]["conclusion"] = "skipped"
                def evidence(*args):
                    if reused and len(args) < 3:
                        raise ValueError("no executed proof")
                    return proof
                def validate(*args):
                    if proof["tree_sha"] != "c" * 40:
                        raise ValueError("changed tree")
                expected_source = "99" if reused else "100"
                expected_good = scenario == "good" or (not reused and scenario in ("source attempt changed", "future source", "skipped reuse", "skipped provenance"))
                with self.subTest(scope=scope, reused=reused, scenario=scenario), patch.object(policy, "command", side_effect=["b" * 40, "c" * 40]), patch.object(policy, "api", side_effect=api), patch.object(policy, "download_evidence", side_effect=evidence), patch.object(policy, "validate_source", side_effect=validate), patch.object(policy, "run_jobs", return_value=jobs), patch.object(policy, "reusable_run", return_value="" if scenario == "newer failure" else expected_source):
                    if expected_good:
                        result = policy.staging_evidence(env)
                        self.assertEqual(result["scope"], scope)
                        self.assertEqual(result["source_run"], expected_source)
                    else:
                        with self.assertRaises(ValueError): policy.staging_evidence(env)
                run, proof, jobs = original_run, original_proof, original_jobs

    def test_staging_orchestration_validates_executed_and_original_reuse_proof(self):
        env = {"GITHUB_REPOSITORY": "rozine-rw/rozine", "CANDIDATE_SHA": "b" * 40, "EVIDENCE_RUN": "100"}
        original = dict(self.run, id=99, event="push", head_branch="dev", head_sha="b" * 40)
        candidate = dict(original, id=100, head_branch="uat")
        original_proof = dict(self.proof, scope="poc", run_id="99", required_jobs=policy.POC_JOBS, required_steps=policy.POC_STEPS)
        candidate_proof = dict(original_proof, run_id="100")
        jobs = [poc_job(name, original) for name in [policy.IDENTITY_JOB, "Select CI scope", *policy.POC_JOBS]]
        receipt = dict(candidate_proof, kind="reuse", source_run="99", source_attempt="2", required_jobs=policy.REUSE_JOBS, required_steps=policy.REUSE_STEPS)
        reused_jobs = [{"name": name, "status": "completed", "conclusion": "success", "started_at": "2026-10-06T11:00:00Z", "completed_at": "2026-10-06T11:00:20Z", "steps": [{"name": step, "conclusion": "success"} for step in policy.REUSE_STEPS]}
                       for name in policy.REUSE_JOBS]
        for reused in [False, True]:
            for failed in [False, True]:
                newer = dict(candidate, id=101, head_sha="e" * 40, conclusion="failure")
                runs = [candidate, original] + ([newer] if failed else [])
                def api(endpoint, *, timeout=45):
                    if endpoint.endswith("/workflows/tests.yml"): return {"id": 7}
                    if "/workflows/tests.yml/runs?" in endpoint: return {"total_count": len(runs), "workflow_runs": runs}
                    if "/git/commits/" in endpoint:
                        return dict(self.commit, parents=[{"sha": "a" * 40}])
                    if endpoint.endswith("/100"): return candidate
                    if endpoint.endswith("/99"): return original
                    raise AssertionError(endpoint)
                def evidence(repository, run, prefix="validation-tree"):
                    if run["id"] == 99: return original_proof
                    if reused:
                        if prefix == "validation-tree": raise ValueError("no original execution artifact")
                        return receipt
                    return candidate_proof
                def command(*args):
                    return "c" * 40 if args[-1] == "HEAD^{tree}" else "b" * 40
                def run_jobs(repository, run):
                    return reused_jobs if reused and run["id"] == 100 else [dict(job, run_id=run["id"], run_attempt=run["run_attempt"], head_sha=run["head_sha"]) for job in jobs]
                with self.subTest(reused=reused, failed=failed), patch.object(policy, "command", side_effect=command), patch.object(policy, "api", side_effect=api), patch.object(policy, "download_evidence", side_effect=evidence), patch.object(policy, "run_jobs", side_effect=run_jobs):
                    if failed:
                        with self.assertRaises(ValueError): policy.staging_evidence(env)
                    else:
                        self.assertEqual(policy.staging_evidence(env)["source_run"], "99" if reused else "100")

    def test_complete_history_detects_newer_failed_rerun_outside_first_page(self):
        old_failed = dict(self.run, id=77, conclusion="failure", updated_at="2099-01-01T00:00:00Z")
        first_runs = [dict(self.run, id=value) for value in range(99, 199)]
        first = {"total_count": 101, "workflow_runs": first_runs}
        last = {"total_count": 101, "workflow_runs": [old_failed]}
        env = {"GITHUB_REPOSITORY": "rozine-rw/rozine", "GITHUB_SHA": "f" * 40, "SOURCE_RUN": "99", "SOURCE_ATTEMPT": "2"}
        def api(endpoint, *, timeout=45):
            return (last if endpoint.endswith("&page=2") else first) if "/runs?" in endpoint else {"id": 7}
        with patch.object(policy, "command", side_effect=["f" * 40, "c" * 40]), patch.object(policy, "api", side_effect=api) as reads, patch.object(policy, "validate_source", return_value=self.proof), patch.object(policy, "newer_run_blocks", wraps=policy.newer_run_blocks) as blocks:
            self.assertEqual(policy.reusable_run(env, "full"), "")
            self.assertTrue(any(call.args[1]["id"] == 77 for call in blocks.call_args_list))
            self.assertTrue(any(call.args[0].endswith("&page=2") for call in reads.call_args_list))
        for scenario in ["missing page", "duplicate IDs", "changed count", "bound exceeded"]:
            responses = copy.deepcopy([first, last])
            first_response = copy.deepcopy(first)
            if scenario == "missing page": responses = [first]
            if scenario == "duplicate IDs": responses[-1]["workflow_runs"] = [first_runs[0]]
            if scenario == "changed count": responses[-1]["total_count"] = 102
            if scenario == "bound exceeded": first_response["total_count"] = 5001
            def read(endpoint, *, timeout=45):
                return responses[-1] if endpoint.endswith("&page=2") and len(responses) > 1 else first_response
            with self.subTest(scenario=scenario), patch.object(policy, "api", side_effect=read), patch.object(policy.time, "sleep"):
                with self.assertRaises(ValueError): policy.workflow_history("rozine-rw/rozine")

    def test_source_attempt_is_pinned_and_changed_attempt_refuses_receipt(self):
        env = {"GITHUB_REPOSITORY": "rozine-rw/rozine", "GITHUB_SHA": "f" * 40, "SOURCE_RUN": "99", "SOURCE_ATTEMPT": "2"}
        for conclusion in ["success", "failure", None]:
            changed = dict(self.run, run_attempt=3, conclusion=conclusion)
            def api(endpoint, *, timeout=45):
                return {"total_count": 1, "workflow_runs": [changed]} if "/runs?" in endpoint else {"id": 7}
            with self.subTest(conclusion=conclusion), patch.object(policy, "command", side_effect=["f" * 40, "c" * 40]), patch.object(policy, "api", side_effect=api), patch.object(policy, "validate_source") as validate, patch.object(policy, "record") as record:
                with self.assertRaises(ValueError): policy.record_reuse(env)
                validate.assert_not_called()
                record.assert_not_called()
        with tempfile.TemporaryDirectory() as directory, patch.object(policy, "reusable_run", return_value="99") as validate, patch.object(policy, "record") as record, patch.object(policy, "Path", wraps=Path) as paths:
            path = Path(directory) / "tested-tree.json"
            path.write_text(json.dumps(self.proof))
            paths.return_value = path
            policy.record_reuse(env)
            self.assertEqual(json.loads(path.read_text())["source_attempt"], "2")
            validate.assert_called_once_with(env, "poc")
            record.assert_called_once_with(env, "poc")

    def test_failed_rerun_seen_by_anchor_cannot_reuse_the_initial_success(self):
        for changed_id in [99, 100]:
            first = {"total_count": 101, "workflow_runs": [dict(self.run, id=value) for value in range(99, 199)]}
            last = {"total_count": 101, "workflow_runs": [dict(self.run, id=199)]}
            fresh = copy.deepcopy(first)
            fresh["workflow_runs"][changed_id - 99].update(run_attempt=3, conclusion="failure", updated_at="2099-01-01T00:00:00Z")
            responses = iter([first, last, fresh, fresh, last, fresh])
            env = {"GITHUB_REPOSITORY": "rozine-rw/rozine", "GITHUB_SHA": "f" * 40, "SOURCE_RUN": "99", "SOURCE_ATTEMPT": "2"}
            def api(endpoint, *, timeout=45):
                return next(responses) if "/runs?" in endpoint else {"id": 7}
            with self.subTest(changed_id=changed_id), patch.object(policy, "command", side_effect=["f" * 40, "c" * 40]), patch.object(policy, "api", side_effect=api) as reads, patch.object(policy, "validate_source", return_value=self.proof) as validate, patch.object(policy.time, "sleep") as sleep:
                self.assertEqual(policy.reusable_run(env, "full"), "")
                self.assertEqual(sum("/runs?" in call.args[0] for call in reads.call_args_list), 6)
                sleep.assert_called_once_with(1)
                if changed_id == 99:
                    validate.assert_not_called()
                else:
                    validate.assert_called_once()

    def test_reuse_budget_includes_selection_board_and_receipt(self):
        jobs = [{"name": name, "status": "completed", "conclusion": "success", "started_at": "2026-10-06T11:00:00Z", "completed_at": "2026-10-06T11:00:20Z"}
                for name in ["Select CI scope", "Board sync offline tests", "Reuse POC validation evidence"]]
        self.assertEqual(budget.measure(jobs), (40, 20, 60))
        jobs[-1]["conclusion"] = "cancelled"
        with self.assertRaises(ValueError): budget.measure(jobs)


class SeparateStaticEvidenceTests(unittest.TestCase):
    def setUp(self):
        self.run = {"id": 99, "run_attempt": 2, "head_sha": "a" * 40, "status": "completed", "conclusion": "success",
                    "event": "pull_request", "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat()}
        self.commit = {"sha": "b" * 40, "tree": {"sha": "c" * 40}, "parents": [{"sha": "d" * 40}, {"sha": "a" * 40}]}
        self.proof = {"schema": 2, "scope": "poc", "required_jobs": policy.POC_JOBS.copy(), "required_steps": policy.POC_STEPS.copy(),
                      "repository": "rozine-rw/rozine", "run_id": "99", "run_attempt": "2", "tested_sha": "b" * 40, "tree_sha": "c" * 40}
        self.jobs = [poc_job(name, self.run) for name in [policy.IDENTITY_JOB, "Select CI scope", *policy.POC_JOBS]]

    def validate(self, jobs=None, proof=None):
        policy.validate_proof(self.proof if proof is None else proof, self.run, self.jobs if jobs is None else jobs,
                              self.commit, "c" * 40, "rozine-rw/rozine", "poc")

    def test_every_aggregate_dependency_is_unique_complete_and_successful(self):
        self.validate()
        for name in [policy.IDENTITY_JOB, "Select CI scope", *policy.POC_JOBS]:
            for state in ["missing", "duplicate", "failure", "cancelled", "skipped", "timed_out", "pending", "queued", "in_progress"]:
                jobs = copy.deepcopy(self.jobs); job = next(j for j in jobs if j["name"] == name)
                if state == "missing": jobs.remove(job)
                elif state == "duplicate": jobs.append(copy.deepcopy(job))
                elif state in ("pending", "queued", "in_progress"): job.update(status=state, conclusion=None)
                else: job["conclusion"] = state
                with self.subTest(job=name, state=state), self.assertRaises(ValueError): self.validate(jobs=jobs)
                # The gate measures its own running job only after its check/publication steps pass.
                if name != poc.STATIC_JOB or state != "in_progress":
                    with self.subTest(budget_job=name, state=state), self.assertRaises(ValueError): budget.measure(jobs)

    def test_static_job_identity_and_tested_commit_are_exact(self):
        for key, bad in [("run_id", 100), ("run_attempt", 1), ("head_sha", "e" * 40)]:
            for value in [bad, None]:
                jobs=copy.deepcopy(self.jobs); next(j for j in jobs if j["name"] == poc.STATIC_JOB)[key]=value
                with self.subTest(key=key,value=value), self.assertRaises(ValueError):self.validate(jobs=jobs)
        for key in ("tested_sha", "tree_sha", "run_id", "run_attempt"):
            proof=dict(self.proof); proof[key]="e" * 40
            with self.subTest(proof=key), self.assertRaises(ValueError):self.validate(proof=proof)

    def test_static_and_catalog_steps_cannot_be_missing_skipped_pending_or_failed(self):
        for name, required in [(poc.STATIC_JOB, poc.STATIC_STEPS+poc.POC_STEPS), (poc.CATALOG_JOB, poc.CATALOG_STEPS)]:
            for step_name in required:
                for state in ["missing", "duplicate", "failure", "cancelled", "skipped", "pending"]:
                    jobs=copy.deepcopy(self.jobs); job=next(j for j in jobs if j["name"]==name); step=next(s for s in job["steps"] if s["name"]==step_name)
                    if state=="missing": job["steps"].remove(step)
                    elif state=="duplicate": job["steps"].append(copy.deepcopy(step))
                    elif state=="pending": step.update(status="in_progress",conclusion=None)
                    else: step["conclusion"]=state
                    with self.subTest(job=name,step=step_name,state=state),self.assertRaises(ValueError):self.validate(jobs=jobs)

    def test_old_poc_job_contract_is_rejected_including_claimed_new_contract(self):
        legacy=dict(self.proof,required_jobs=[name for name in policy.POC_JOBS if name!=poc.STATIC_JOB])
        with self.assertRaisesRegex(ValueError,"check set differs"):self.validate(proof=legacy)
        jobs=[job for job in self.jobs if job["name"]!=poc.STATIC_JOB]
        with self.assertRaises(ValueError):self.validate(jobs=jobs,proof=legacy)
        with self.assertRaises(ValueError):self.validate(jobs=jobs)

    def test_static_lane_counts_in_original_600_second_boundary(self):
        start=datetime.datetime(2026,10,23,tzinfo=datetime.timezone.utc)
        for total in (600,601):
            jobs=copy.deepcopy(self.jobs)
            for job in jobs:
                duration=total-30 if job["name"]==poc.STATIC_JOB else 20 if job["name"]=="Select CI scope" else 10 if job["name"]==policy.IDENTITY_JOB else 5
                job.update(started_at=start.isoformat(),completed_at=(start+datetime.timedelta(seconds=duration)).isoformat())
            self.assertEqual(budget.measure(jobs)[0],total)
            if total==600:policy.validate_completed_budget(jobs)
            else:
                with self.assertRaisesRegex(ValueError,"ten minutes"):policy.validate_completed_budget(jobs)

    def run_budget(self,jobs,*,final_run=None,timeout=False):
        with tempfile.TemporaryDirectory() as directory:
            summary=Path(directory)/"summary"
            env={"GITHUB_REPOSITORY":"rozine-rw/rozine","GITHUB_RUN_ID":"99","GITHUB_RUN_ATTEMPT":"2","GITHUB_STEP_SUMMARY":str(summary)}
            calls=[]
            def output(args,**kwargs):
                calls.append(args)
                if "--paginate" in args:return json.dumps([{"jobs":jobs}])
                run=self.run if len(calls)==1 or final_run is None else final_run
                return json.dumps(run)
            with patch.dict(os.environ,env),patch.object(budget.subprocess,"check_output",side_effect=output),patch.object(budget.time,"monotonic",side_effect=[0,budget.PEER_WAIT_SECONDS+1] if timeout else lambda:0),patch.object(budget.time,"sleep"),contextlib.redirect_stdout(io.StringIO()):
                budget.main()
            self.assertTrue(summary.exists())
            self.assertTrue(any("/attempts/2/jobs?" in args[-1] for args in calls))

    def test_budget_orchestration_rechecks_static_identity_and_attempt(self):
        self.run_budget(self.jobs)
        for key,bad in [("run_id",100),("run_attempt",1),("head_sha","e"*40)]:
            jobs=copy.deepcopy(self.jobs);next(j for j in jobs if j["name"]==poc.STATIC_JOB)[key]=bad
            with self.subTest(key=key),self.assertRaises(ValueError):self.run_budget(jobs)
        with self.assertRaisesRegex(ValueError,"attempt changed"):self.run_budget(self.jobs,final_run=dict(self.run,run_attempt=3))
        for name in [poc.CATALOG_JOB,poc.WEB_JOB,poc.BOARD_JOB]:
            jobs=copy.deepcopy(self.jobs);next(j for j in jobs if j["name"]==name).update(status="in_progress",conclusion=None)
            with self.subTest(pending=name),self.assertRaisesRegex(ValueError,"queued/running"):self.run_budget(jobs,timeout=True)

    def test_budget_waits_past_ninety_seconds_for_a_slower_php_catalog(self):
        pending=copy.deepcopy(self.jobs);next(j for j in pending if j["name"]==poc.CATALOG_JOB).update(status="in_progress",conclusion=None)
        pages=iter([pending,self.jobs])
        with tempfile.TemporaryDirectory() as directory:
            env={"GITHUB_REPOSITORY":"rozine-rw/rozine","GITHUB_RUN_ID":"99","GITHUB_RUN_ATTEMPT":"2","GITHUB_STEP_SUMMARY":str(Path(directory)/"summary")}
            def output(args,**kwargs):
                return json.dumps([{"jobs":next(pages)}]) if "--paginate" in args else json.dumps(self.run)
            with patch.dict(os.environ,env),patch.object(budget.subprocess,"check_output",side_effect=output),patch.object(budget.time,"monotonic",side_effect=[0,120,240]),patch.object(budget.time,"sleep") as sleep,contextlib.redirect_stdout(io.StringIO()):
                budget.main()
            sleep.assert_called_once_with(budget.PEER_POLL_SECONDS)
            self.assertTrue(Path(env["GITHUB_STEP_SUMMARY"]).exists())

    def test_new_poc_record_is_exact_checkout_and_never_claims_legacy_job_set(self):
        env={"GITHUB_REPOSITORY":"rozine-rw/rozine","GITHUB_RUN_ID":"99","GITHUB_RUN_ATTEMPT":"2","GITHUB_SHA":"b"*40}
        with tempfile.TemporaryDirectory() as directory,contextlib.chdir(directory):
            with patch.object(policy,"command",side_effect=["e"*40,"c"*40]),self.assertRaises(ValueError):policy.record(env,"poc")
            self.assertFalse(Path("ci-evidence/tested-tree.json").exists())
            with patch.object(policy,"command",side_effect=["b"*40,"c"*40]):policy.record(env,"poc")
            proof=json.loads(Path("ci-evidence/tested-tree.json").read_text());self.assertEqual(proof["required_jobs"],policy.POC_JOBS)
            self.assertIn(poc.STATIC_JOB,proof["required_jobs"])


    def test_unrelated_legacy_full_proofs_do_not_require_poc_jobs(self):
        proof = dict(self.proof, scope="full", required_jobs=policy.FULL_JOBS.copy())
        jobs = [{"name": name, "conclusion": "success"} for name in [*policy.FULL_JOBS, "Record validation tree"]]
        policy.validate_proof(proof, self.run, jobs, self.commit, "c" * 40, "rozine-rw/rozine", "full")

    def test_reuse_receipt_revalidates_original_contract_without_legacy_fallback(self):
        source = dict(self.run, event="push", head_sha="b" * 40, head_branch="dev", workflow_id=7,
                      path=".github/workflows/tests.yml", head_repository={"full_name": "rozine-rw/rozine"})
        candidate = dict(source, id=100, head_branch="uat")
        receipt = dict(self.proof, kind="reuse", run_id="100", source_run="99", source_attempt="2",
                       required_jobs=policy.REUSE_JOBS, required_steps=policy.REUSE_STEPS)
        receipt_jobs = [poc_job(name, candidate) for name in policy.REUSE_JOBS]
        next(job for job in receipt_jobs if job["name"] == "Reuse POC validation evidence")["steps"] = [
            {"name": name, "status": "completed", "conclusion": "success"} for name in policy.REUSE_STEPS]
        env = {"GITHUB_REPOSITORY": "rozine-rw/rozine", "CANDIDATE_SHA": "b" * 40, "EVIDENCE_RUN": "100"}

        def api(endpoint, **kwargs):
            if endpoint.endswith("/workflows/tests.yml"):
                return {"id": 7}
            if endpoint.endswith("/100"):
                return candidate
            if endpoint.endswith("/99"):
                return source
            if "/git/commits/" in endpoint:
                return self.commit
            raise AssertionError(endpoint)

        for legacy in (False, True):
            original = dict(self.proof)
            source_jobs = [poc_job(name, source) for name in [policy.IDENTITY_JOB, "Select CI scope", *policy.POC_JOBS]]
            if legacy:
                original["required_jobs"] = [name for name in policy.POC_JOBS if name != poc.STATIC_JOB]
                source_jobs = [job for job in source_jobs if job["name"] != poc.STATIC_JOB]

            def evidence(repository, run, prefix="validation-tree"):
                if run["id"] == 99:
                    return original
                if prefix == "validation-tree":
                    raise policy.MissingEvidence("no executed proof")
                return receipt

            with self.subTest(legacy=legacy), patch.object(policy, "command", side_effect=["b" * 40, "c" * 40]), patch.object(policy, "api", side_effect=api), patch.object(policy, "download_evidence", side_effect=evidence), patch.object(policy, "run_jobs", side_effect=lambda repository, run: source_jobs if run["id"] == 99 else receipt_jobs), patch.object(policy, "reusable_run", return_value="99") as lookup:
                if legacy:
                    with self.assertRaisesRegex(ValueError, "check set differs"):
                        policy.staging_evidence(env)
                    lookup.assert_not_called()
                else:
                    result = policy.staging_evidence(env)
                    self.assertEqual(result["source_run"], "99")
                    self.assertIn(poc.STATIC_JOB, result["required_jobs"])
                    lookup.assert_called_once()

    def test_budget_owner_may_run_only_after_checks_and_publication_finish(self):
        now = datetime.datetime.now(datetime.timezone.utc)
        jobs = copy.deepcopy(self.jobs)
        for job in jobs:
            job.update(started_at=(now-datetime.timedelta(seconds=10)).isoformat(), completed_at=now.isoformat())
        static = next(job for job in jobs if job["name"] == poc.STATIC_JOB)
        static.update(status="in_progress", conclusion=None, completed_at=None)
        static["steps"][-1].update(status="in_progress", conclusion=None)
        self.run_budget(jobs)
        for required in poc.STATIC_STEPS + poc.POC_STEPS[:2]:
            invalid = copy.deepcopy(jobs)
            step = next(step for job in invalid if job["name"] == poc.STATIC_JOB for step in job["steps"] if step["name"] == required)
            step.update(status="in_progress", conclusion=None)
            with self.subTest(step=required), self.assertRaises(ValueError):
                self.run_budget(invalid, timeout=True)

    def test_budget_orchestration_refuses_incomplete_aggregate_dependencies(self):
        for name in [policy.IDENTITY_JOB, "Select CI scope", *policy.POC_JOBS]:
            for state in ("failure", "cancelled", "skipped", "missing", "duplicate"):
                jobs = copy.deepcopy(self.jobs)
                job = next(job for job in jobs if job["name"] == name)
                if state == "missing":
                    jobs.remove(job)
                elif state == "duplicate":
                    jobs.append(copy.deepcopy(job))
                else:
                    job["conclusion"] = state
                with self.subTest(job=name, state=state), self.assertRaises(ValueError):
                    self.run_budget(jobs, timeout=True)


class WorkflowHistoryTests(unittest.TestCase):
    @staticmethod
    def page(number, total=101, offset=0):
        return {"total_count": total, "workflow_runs": [
            {"id": value + offset} for value in range((number - 1) * 100 + 1, min(number * 100, total) + 1)]}

    def setUp(self):
        self.first = self.page(1)
        self.last = self.page(2)

    def read(self, endpoint, *, timeout=45):
        return self.last if endpoint.endswith("&page=2") else self.first

    def test_stable_empty_single_and_multi_page_histories_need_no_retry(self):
        for total in [0, 2, 100, 101, 200, 5000]:
            def read(endpoint, *, timeout=45):
                number = int(endpoint.rsplit("&page=", 1)[1]) if "&page=" in endpoint else 1
                return self.page(number, total)
            with self.subTest(total=total), patch.object(policy, "api", side_effect=read) as api, patch.object(policy, "pages") as paginated, patch.object(policy.time, "sleep") as sleep:
                self.assertEqual(policy.workflow_history("rozine-rw/rozine"), [{"id": value} for value in range(1, total + 1)])
                expected = 1 if total <= 100 else (total + 99) // 100 + 1
                self.assertEqual(api.call_count, expected)
                self.assertTrue(all("?per_page=100" in call.args[0] and not any(filter in call.args[0] for filter in ["status=", "created=", "head_sha=", "branch="]) for call in api.call_args_list))
                paginated.assert_not_called()
                sleep.assert_not_called()

    def test_unstable_pages_are_discarded_before_a_complete_fresh_read(self):
        for scenario in ["missing page", "duplicate IDs", "changed count", "insertion between pages", "stable-count replacement"]:
            first, last, anchor = copy.deepcopy(self.first), copy.deepcopy(self.last), copy.deepcopy(self.first)
            if scenario == "missing page": last["workflow_runs"] = []
            if scenario == "duplicate IDs": last["workflow_runs"] = [{"id": 1}]
            if scenario == "changed count": last["total_count"] = 102
            if scenario == "insertion between pages": anchor["total_count"] = 102
            if scenario == "stable-count replacement": anchor["workflow_runs"][0] = {"id": 999}
            responses = [first, last]
            if scenario in ("insertion between pages", "stable-count replacement"): responses.append(anchor)
            # New complete snapshot must be returned; none of the old page IDs may leak.
            fresh = [self.page(1, offset=200), self.page(2, offset=200), self.page(1, offset=200)]
            with self.subTest(scenario=scenario), patch.object(policy, "api", side_effect=responses + fresh) as api, patch.object(policy.time, "sleep") as sleep:
                self.assertEqual(policy.workflow_history("rozine-rw/rozine"), [{"id": value} for value in range(201, 302)])
                self.assertEqual(api.call_count, len(responses) + 3)
                sleep.assert_called_once_with(1)

    def test_persistent_instability_stops_after_three_complete_reads(self):
        for scenario in ["missing page", "duplicate IDs", "changed count", "first page drift"]:
            last = copy.deepcopy(self.last)
            if scenario == "missing page": last["workflow_runs"] = []
            if scenario == "duplicate IDs": last["workflow_runs"] = [{"id": 1}]
            if scenario == "changed count": last["total_count"] = 102
            responses = [self.first, last]
            if scenario == "first page drift": responses.append(self.page(1, offset=1000))
            with self.subTest(scenario=scenario), patch.object(policy, "api", side_effect=responses * 3) as api, patch.object(policy.time, "sleep") as sleep, self.assertRaisesRegex(policy.CoordinationRefusal, "workflow_history_incomplete_or_changed"):
                policy.workflow_history("rozine-rw/rozine")
            self.assertEqual((api.call_count, sleep.call_count), (len(responses) * 3, 2))

    def test_anchor_metadata_drift_discards_the_whole_snapshot(self):
        metadata = {"run_attempt": 2, "status": "completed", "conclusion": "success",
                    "created_at": "2026-10-12T11:00:00Z", "run_started_at": "2026-10-12T11:01:00Z", "updated_at": "2026-10-12T11:02:00Z",
                    "event": "pull_request", "workflow_id": 7, "path": ".github/workflows/tests.yml",
                    "head_sha": "a" * 40, "head_branch": "dev", "head_repository": {"full_name": "rozine-rw/rozine"},
                    "pull_requests": [{"number": 310}], "actor": {"login": "reviewer"}}
        mutations = {"run_attempt": 3, "status": "in_progress", "conclusion": "failure",
                     "created_at": "2026-10-13T11:00:00Z", "run_started_at": "2026-10-13T11:01:00Z", "updated_at": "2026-10-13T11:02:00Z",
                     "event": "push", "workflow_id": 8, "path": ".github/workflows/other.yml",
                     "head_sha": "b" * 40, "head_branch": "uat", "head_repository": {"full_name": "fork/repo"},
                     "pull_requests": [{"number": 309}], "actor": {"login": "another"}}
        for key, value in mutations.items():
            first = copy.deepcopy(self.first)
            first["workflow_runs"][0].update(metadata)
            fresh = copy.deepcopy(first)
            fresh["workflow_runs"][0][key] = value
            with self.subTest(key=key), patch.object(policy, "api", side_effect=[first, self.last, fresh, fresh, self.last, fresh]) as api, patch.object(policy.time, "sleep") as sleep:
                self.assertEqual(policy.workflow_history("rozine-rw/rozine"), fresh["workflow_runs"] + self.last["workflow_runs"])
                self.assertEqual(api.call_count, 6)
                sleep.assert_called_once_with(1)

    def test_persistent_metadata_drift_refuses_after_three_whole_snapshots(self):
        first = copy.deepcopy(self.first)
        first["workflow_runs"][0].update(run_attempt=2, conclusion="success")
        anchor = copy.deepcopy(first)
        anchor["workflow_runs"][0].update(run_attempt=3, conclusion="failure")
        with patch.object(policy, "api", side_effect=[first, self.last, anchor] * 3) as api, patch.object(policy.time, "sleep") as sleep, self.assertRaisesRegex(policy.CoordinationRefusal, "workflow_history_incomplete_or_changed"):
            policy.workflow_history("rozine-rw/rozine")
        self.assertEqual((api.call_count, sleep.call_count), (9, 2))

    def test_metadata_retry_cannot_reset_the_shared_deadline(self):
        clock = [0]
        timeouts = []
        first = copy.deepcopy(self.first)
        first["workflow_runs"][0].update(run_attempt=2, conclusion="success")
        anchor = copy.deepcopy(first)
        anchor["workflow_runs"][0].update(run_attempt=3, conclusion="failure")
        responses = iter([first, self.last, anchor])
        def read(endpoint, *, timeout=45):
            timeouts.append(timeout)
            clock[0] += 15
            return next(responses)
        with patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), patch.object(policy, "api", side_effect=read), patch.object(policy.time, "sleep") as sleep, self.assertRaisesRegex(policy.CoordinationRefusal, "workflow_history_incomplete_or_changed"):
            policy.workflow_history("rozine-rw/rozine")
        self.assertEqual(timeouts, [45, 30, 15])
        sleep.assert_not_called()

    def test_one_deadline_bounds_page_and_anchor_reads_and_refuses_a_late_complete_read(self):
        for late in [False, True]:
            clock = [0]
            calls = []
            def read(endpoint, *, timeout=45):
                calls.append(timeout)
                clock[0] += 20 if len(calls) <= 2 else (6 if late else 0)
                return self.read(endpoint)
            with self.subTest(late=late), patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), patch.object(policy, "api", side_effect=read), patch.object(policy.time, "sleep") as sleep:
                if late:
                    with self.assertRaisesRegex(policy.CoordinationRefusal, "workflow_history_incomplete_or_changed"):
                        policy.workflow_history("rozine-rw/rozine")
                else:
                    self.assertEqual(policy.workflow_history("rozine-rw/rozine"), self.first["workflow_runs"] + self.last["workflow_runs"])
            self.assertEqual(calls, [45, 25, 5])
            sleep.assert_not_called()

    def test_retry_uses_remaining_time_instead_of_restarting_the_deadline(self):
        clock = [0]
        calls = []
        responses = [self.first, dict(self.last, workflow_runs=[]), self.first, self.last, self.first]
        def read(endpoint, *, timeout=45):
            calls.append(timeout)
            clock[0] += [5, 5, 15, 5, 1][len(calls) - 1]
            return responses[len(calls) - 1]
        def sleep(seconds): clock[0] += seconds
        with patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), patch.object(policy, "api", side_effect=read), patch.object(policy.time, "sleep", side_effect=sleep) as wait:
            self.assertEqual(policy.workflow_history("rozine-rw/rozine"), self.first["workflow_runs"] + self.last["workflow_runs"])
        self.assertEqual(calls, [45, 40, 34, 19, 14])
        wait.assert_called_once_with(1)

    def test_an_incomplete_late_read_cannot_start_another_snapshot(self):
        clock = [0]
        calls = []
        def read(endpoint, *, timeout=45):
            calls.append(timeout)
            clock[0] += 23
            return dict(self.read(endpoint), workflow_runs=[])
        with patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), patch.object(policy, "api", side_effect=read), patch.object(policy.time, "sleep") as sleep, self.assertRaisesRegex(policy.CoordinationRefusal, "workflow_history_incomplete_or_changed"):
            policy.workflow_history("rozine-rw/rozine")
        self.assertEqual(calls, [45, 22])
        sleep.assert_not_called()

    def test_hard_errors_in_first_page_later_page_or_anchor_are_never_retried(self):
        for position in [1, 2, 3]:
            for error in [subprocess.CalledProcessError(1, "gh api", stderr="private API detail"), subprocess.TimeoutExpired("gh api", 45)]:
                calls = []
                def read(endpoint, *, timeout=45):
                    calls.append(endpoint)
                    if len(calls) == position: raise error
                    return self.read(endpoint)
                with self.subTest(position=position, error=error), patch.object(policy, "api", side_effect=read), patch.object(policy.time, "sleep") as sleep, self.assertRaises(subprocess.SubprocessError):
                    policy.workflow_history("rozine-rw/rozine")
                self.assertEqual(len(calls), position)
                sleep.assert_not_called()

    def test_invalid_totals_refuse_before_submitting_pages(self):
        for total in [-1, 5001, "2", None, True, False]:
            with self.subTest(total=total), patch.object(policy, "api", return_value=dict(self.first, total_count=total)) as api, patch.object(policy, "ThreadPoolExecutor") as readers, patch.object(policy.time, "sleep") as sleep, self.assertRaises(ValueError):
                policy.workflow_history("rozine-rw/rozine")
            api.assert_called_once()
            readers.assert_not_called()
            sleep.assert_not_called()

    def test_a_missing_id_is_a_hard_refusal_not_partial_history(self):
        for row in [{}, {"id": None}, {"id": True}, {"id": "101"}, {"id": 0}, {"id": -1}, None]:
            last = dict(self.last, workflow_runs=[row])
            def read(endpoint, *, timeout=45):
                return last if endpoint.endswith("&page=2") else self.first
            with self.subTest(row=row), patch.object(policy, "api", side_effect=read) as api, patch.object(policy.time, "sleep") as sleep, self.assertRaisesRegex(policy.CoordinationRefusal, "workflow_history_invalid_run_identity"):
                policy.workflow_history("rozine-rw/rozine")
            self.assertEqual(api.call_count, 2)
            sleep.assert_not_called()

    def test_four_bounded_workers_collect_all_pages_in_order(self):
        lock, barrier = threading.Lock(), threading.Barrier(4)
        active = peak = 0
        calls = []
        def read(endpoint, *, timeout=45):
            nonlocal active, peak
            number = int(endpoint.rsplit("&page=", 1)[1]) if "&page=" in endpoint else 1
            with lock:
                active += 1
                peak = max(peak, active)
                calls.append((number, timeout))
            try:
                if 2 <= number <= 5: barrier.wait(timeout=2)
                return self.page(number, 1040)
            finally:
                with lock: active -= 1
        with patch.object(policy, "api", side_effect=read):
            rows = policy.workflow_history("rozine-rw/rozine")
        self.assertEqual(rows, [{"id": value} for value in range(1, 1041)])
        self.assertEqual(peak, 4)
        self.assertEqual(sorted(number for number, _ in calls), [1, 1, *range(2, 12)])
        self.assertTrue(all(0 < timeout <= 45 for _, timeout in calls))

    def test_a_long_history_gets_more_time_and_readers_within_any_outer_cap(self):
        total = 2612
        pages = (total + 99) // 100
        for cap in [None, 60]:
            clock = [0]
            calls = []
            def read(endpoint, *, timeout=45):
                number = int(endpoint.rsplit("&page=", 1)[1]) if "&page=" in endpoint else 1
                calls.append((number, timeout))
                if number == 1 and len(calls) == 1: clock[0] += 40
                return self.page(number, total)
            token = policy._recovery_read_deadline.set(cap)
            try:
                with self.subTest(cap=cap), patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), patch.object(policy, "api", side_effect=read), patch.object(policy, "ThreadPoolExecutor", wraps=policy.ThreadPoolExecutor) as factory, patch.object(policy.time, "sleep") as sleep:
                    self.assertEqual(policy.workflow_history("rozine-rw/rozine"), [{"id": value} for value in range(1, total + 1)])
                    factory.assert_called_once_with(max_workers=8)
                    sleep.assert_not_called()
            finally:
                policy._recovery_read_deadline.reset(token)
            limit = 45 + (pages - policy.HISTORY_BASE_PAGES) * policy.HISTORY_SECONDS_PER_EXTRA_PAGE if cap is None else cap
            self.assertEqual(calls[0], (1, 45))
            self.assertTrue(all(timeout == limit - 40 for number, timeout in calls[1:]))
            self.assertEqual(sorted(number for number, _ in calls), [1, 1, *range(2, pages + 1)])

    def test_reader_count_steps_up_only_past_the_base_page_budget(self):
        self.assertEqual([policy.history_readers(count) for count in [1, 11, 12, 13, 27]], [4, 4, 4, 8, 8])

    def test_every_run_field_is_preserved_for_provenance_and_failure_checks(self):
        rows = [
            {"id": number, "run_attempt": 3, "status": "completed", "conclusion": "failure",
             "head_sha": "a" * 40, "created_at": "2026-10-06T00:00:00Z", "updated_at": "2026-10-13T00:00:00Z",
             "head_repository": {"full_name": "rozine-rw/rozine"}, "extra": {"immutable": [1, 2, 3]}}
            for number in range(1, 102)]
        def read(endpoint, *, timeout=45):
            return {"total_count": len(rows), "workflow_runs": copy.deepcopy(rows[100:] if endpoint.endswith("&page=2") else rows[:100])}
        with patch.object(policy, "api", side_effect=read):
            self.assertEqual(policy.workflow_history("rozine-rw/rozine"), rows)

    def test_out_of_order_completion_does_not_change_the_result_set_or_order(self):
        third = threading.Event()
        completed = []
        def read(endpoint, *, timeout=45):
            number = int(endpoint.rsplit("&page=", 1)[1]) if "&page=" in endpoint else 1
            if number == 2 and not third.wait(timeout=2): raise RuntimeError("pages were serialized")
            completed.append(number)
            if number == 3: third.set()
            return self.page(number, 301)
        with patch.object(policy, "api", side_effect=read):
            self.assertEqual(policy.workflow_history("rozine-rw/rozine"), [{"id": value} for value in range(1, 302)])
        self.assertLess(completed.index(3), completed.index(2))

    def test_reader_errors_and_collection_expiry_cancel_queued_reads(self):
        for error in [subprocess.CalledProcessError(1, "gh api"), TimeoutError("collection expired")]:
            with self.subTest(error=error), patch.object(policy, "api", return_value=self.page(1, 1040)) as api, patch.object(policy, "ThreadPoolExecutor") as factory, patch.object(policy, "as_completed", side_effect=error), patch.object(policy.time, "sleep") as sleep:
                readers = factory.return_value
                with self.assertRaises(subprocess.SubprocessError if isinstance(error, subprocess.SubprocessError) else policy.CoordinationRefusal):
                    policy.workflow_history("rozine-rw/rozine")
                factory.assert_called_once_with(max_workers=4)
                readers.shutdown.assert_called_once_with(wait=True, cancel_futures=True)
                api.assert_called_once()
                sleep.assert_not_called()

    def test_a_failed_worker_does_not_drain_the_remaining_request_queue(self):
        four_started, cancelled, release = threading.Event(), threading.Event(), threading.Event()
        lock = threading.Lock()
        started = []
        error = subprocess.CalledProcessError(1, "gh api", stderr="private API detail")
        original = policy.ThreadPoolExecutor
        class ObservedReaders(original):
            def submit(self, function, *arguments):
                future = super().submit(function, *arguments)
                if arguments[-1] == 2:
                    # Keep the failed worker occupied until the collector has
                    # cancelled its queue, so scheduling races cannot mask it.
                    future.add_done_callback(lambda finished: cancelled.wait(timeout=2))
                return future
            def shutdown(self, wait=True, *, cancel_futures=False):
                super().shutdown(wait=False, cancel_futures=cancel_futures)
                cancelled.set()
                release.set()
                super().shutdown(wait=wait)
        def read(endpoint, *, timeout=45):
            number = int(endpoint.rsplit("&page=", 1)[1]) if "&page=" in endpoint else 1
            if number == 1: return self.page(1, 1040)
            with lock:
                started.append(number)
                if len(started) == 4: four_started.set()
            if number == 2:
                if not four_started.wait(timeout=2): raise RuntimeError("reader concurrency missing")
                raise error
            if not release.wait(timeout=2): raise RuntimeError("worker cleanup missing")
            return self.page(number, 1040)
        with patch.object(policy, "api", side_effect=read), patch.object(policy, "ThreadPoolExecutor", ObservedReaders), patch.object(policy.time, "sleep") as sleep, self.assertRaises(subprocess.CalledProcessError):
            policy.workflow_history("rozine-rw/rozine")
        self.assertEqual(sorted(started), [2, 3, 4, 5])
        sleep.assert_not_called()


class MergeIdentityTests(unittest.TestCase):
    def setUp(self):
        self.repository = "rozine-rw/rozine"
        self.source = {"id": 99, "run_attempt": 2, "status": "completed", "conclusion": "success",
                       "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                       "event": "pull_request", "head_sha": "a" * 40, "workflow_id": 7,
                       "path": ".github/workflows/tests.yml", "head_repository": {"full_name": self.repository}}
        self.run = dict(self.source, id=100, head_sha="e" * 40, conclusion="failure")
        self.proof = {"schema": 1, "kind": "pr-merge-identity", "scope": "identity-only",
                      "repository": self.repository, "run_id": "100", "run_attempt": "2", "pull_number": "246",
                      "tested_sha": "b" * 40, "tree_sha": "f" * 40, "base_sha": "d" * 40, "head_sha": "e" * 40}
        self.commit = {"sha": "b" * 40, "tree": {"sha": "f" * 40},
                       "parents": [{"sha": "d" * 40}, {"sha": "e" * 40}]}
        self.latest = copy.deepcopy(self.run)
        self.jobs = [{"name": "Select CI scope", "steps": [
            {"name": name, "conclusion": "success"} for name in policy.MERGE_IDENTITY_STEPS]}]
        self.artifacts = [{"id": 1, "name": "pr-merge-identity-100-2", "expired": False, "size_in_bytes": 1024}]

    def api(self, endpoint):
        if "/artifacts?" in endpoint:
            return {"total_count": len(self.artifacts), "artifacts": self.artifacts}
        if endpoint.endswith("/100"):
            return self.latest
        if endpoint.endswith("e" * 40):
            return {"tree": {"sha": "9" * 40}}
        if endpoint.endswith("b" * 40):
            return self.commit
        raise AssertionError(endpoint)

    def command(self, *args, **kwargs):
        self.assertEqual(args, ("gh", "api", f"repos/{self.repository}/actions/artifacts/1/zip"))
        self.assertEqual(kwargs, {"binary": True})
        return zipped_proof("merge-identity.json", self.proof)

    def classify(self):
        with patch.object(policy, "api", side_effect=self.api), patch.object(policy, "command", side_effect=self.command), patch.object(policy, "run_jobs", return_value=self.jobs), patch.object(policy, "pages", return_value=[{"total_count": len(self.jobs), "jobs": self.jobs}]):
            return policy.newer_run_blocks(self.repository, self.run, self.source, "c" * 40)

    def test_actual_artifact_lookup_excludes_only_proven_different_merge_trees(self):
        for conclusion in ["failure", "cancelled", "skipped", "timed_out", None]:
            for matching in [False, True]:
                self.run.update(conclusion=conclusion, status="in_progress" if conclusion is None else "completed")
                self.latest = copy.deepcopy(self.run)
                self.proof["tree_sha"] = self.commit["tree"]["sha"] = "c" * 40 if matching else "f" * 40
                with self.subTest(conclusion=conclusion, matching=matching):
                    self.assertEqual(self.classify(), matching)

    def test_identity_is_never_successful_validation_proof(self):
        with self.assertRaises(ValueError):
            policy.validate_proof(self.proof, self.run, self.jobs, self.commit, "f" * 40, self.repository, "poc")

    def test_unknown_legacy_run_cannot_be_excluded(self):
        self.artifacts = []
        with self.assertRaises(policy.MissingEvidence): self.classify()

    def refused_jobs(self):
        names = [(policy.IDENTITY_JOB, "failure"), ("Board sync offline tests", "success"),
                 ("Select CI scope", "skipped"), ("Reuse POC validation evidence", "skipped")]
        return [{"id": 500 + index, "run_id": 100, "run_attempt": 2, "name": name, "status": "completed", "conclusion": conclusion}
                for index, (name, conclusion) in enumerate(names)]

    def classify_inventory(self, *reads):
        # Patch below the job reader so its completeness checks run for real.
        self.artifacts = []
        endpoint = f"repos/{self.repository}/actions/runs/100/attempts/2/jobs?per_page=100"
        inventory = iter(copy.deepcopy(list(reads)))

        def pages(requested, **kwargs):
            self.assertEqual(requested, endpoint)
            return next(inventory)

        with patch.object(policy, "api", side_effect=self.api), patch.object(policy, "command", side_effect=self.command), patch.object(policy, "pages", side_effect=pages):
            return policy.newer_run_blocks(self.repository, self.run, self.source, "c" * 40)

    def test_run_refused_before_identity_cannot_block(self):
        jobs = self.refused_jobs()
        whole = [{"total_count": 4, "jobs": jobs}]
        self.assertFalse(self.classify_inventory(whole, whole))
        split = [{"total_count": 4, "jobs": jobs[:2]}, {"total_count": 4, "jobs": jobs[2:]}]
        self.assertFalse(self.classify_inventory(split, split))
        for scenario in ["identity succeeded", "identity pending", "duplicate identity", "no identity", "test ran", "board failed", "job pending", "run pending"]:
            changed = copy.deepcopy(jobs)
            run = copy.deepcopy(self.run)
            if scenario == "identity succeeded": changed[0]["conclusion"] = "success"
            elif scenario == "identity pending": changed[0].update(status="in_progress", conclusion=None)
            elif scenario == "duplicate identity": changed.append(dict(changed[0], id=600))
            elif scenario == "no identity": changed.pop(0)
            elif scenario == "test ran": changed[2]["conclusion"] = "failure"
            elif scenario == "board failed": changed[1]["conclusion"] = "failure"
            elif scenario == "job pending": changed[3].update(status="queued", conclusion=None)
            elif scenario == "run pending": run.update(status="in_progress", conclusion=None)
            read = [{"total_count": len(changed), "jobs": changed}]
            original = self.run
            self.run = run
            with self.subTest(scenario=scenario), self.assertRaises(policy.MissingEvidence): self.classify_inventory(read, read)
            self.run = original

    def test_refused_peer_needs_a_complete_stable_job_inventory(self):
        jobs = self.refused_jobs()
        whole = [{"total_count": 4, "jobs": jobs}]
        later = copy.deepcopy(jobs)
        later[2].update(status="in_progress", conclusion=None)
        added = jobs + [{"id": 600, "run_id": 100, "run_attempt": 2, "name": "PHP 8.5 tests (shard 1/8)", "status": "completed", "conclusion": "failure"}]
        scenarios = {
            # A job the reader never saw could have run tree-bound work.
            "missing page": ([{"total_count": 5, "jobs": jobs}], whole),
            "short later page": ([{"total_count": 5, "jobs": jobs[:2]}, {"total_count": 5, "jobs": jobs[2:]}], whole),
            "page totals disagree": ([{"total_count": 4, "jobs": jobs[:2]}, {"total_count": 5, "jobs": jobs[2:]}], whole),
            "duplicate job id": ([{"total_count": 4, "jobs": jobs[:3] + [dict(jobs[3], id=jobs[0]["id"])]}], whole),
            "job without id": ([{"total_count": 4, "jobs": jobs[:3] + [{k: v for k, v in jobs[3].items() if k != "id"}]}], whole),
            "boolean job id": ([{"total_count": 4, "jobs": jobs[:3] + [dict(jobs[3], id=True)]}], whole),
            "job from another attempt": ([{"total_count": 4, "jobs": jobs[:3] + [dict(jobs[3], run_attempt=1)]}], whole),
            "job from another run": ([{"total_count": 4, "jobs": jobs[:3] + [dict(jobs[3], run_id=101)]}], whole),
            "string total": ([{"total_count": "4", "jobs": jobs}], whole),
            "zero total": ([{"total_count": 0, "jobs": []}], whole),
            "total over bound": ([{"total_count": 1001, "jobs": jobs}], whole),
            "no pages": ([], whole),
            "malformed page": ([{"total_count": 4}], whole),
            "malformed job": ([{"total_count": 4, "jobs": jobs[:3] + ["job"]}], whole),
            # The inventory must not move between two complete reads.
            "job changed on reread": (whole, [{"total_count": 4, "jobs": later}]),
            "job added on reread": (whole, [{"total_count": 5, "jobs": added}]),
            "reread incomplete": (whole, [{"total_count": 5, "jobs": jobs}]),
        }
        for scenario, reads in scenarios.items():
            with self.subTest(scenario=scenario), self.assertRaises(policy.MissingEvidence): self.classify_inventory(*reads)

    def test_rerun_while_classifying_refused_run_refuses(self):
        self.latest = dict(self.run, run_attempt=3)
        whole = [{"total_count": 4, "jobs": self.refused_jobs()}]
        with self.assertRaisesRegex(policy.CoordinationRefusal, "^run_or_attempt_changed$"): self.classify_inventory(whole, whole)

    def test_expired_duplicate_unreadable_legacy_evidence_never_falls_back(self):
        for scenario in ["expired", "duplicate", "malformed", "download failure", "API failure"]:
            with self.subTest(scenario=scenario):
                legacy = {"id": 2, "name": "validation-tree-100-2", "expired": scenario == "expired", "size_in_bytes": 1024}
                artifacts = [legacy, dict(legacy, id=3)] if scenario == "duplicate" else [legacy]
                def download(*args, **kwargs):
                    if scenario == "download failure": raise subprocess.CalledProcessError(1, "gh")
                    return zipped_proof("tested-tree.json", "not json")
                def api(endpoint, *, timeout=45):
                    if "/artifacts?" in endpoint:
                        if scenario == "API failure": raise subprocess.CalledProcessError(1, "gh")
                        return {"total_count": len(artifacts), "artifacts": artifacts}
                    return {"tree": {"sha": "9" * 40}}
                with patch.object(policy, "api", side_effect=api), patch.object(policy, "command", side_effect=download), patch.object(policy, "immutable_merge_identity") as fallback:
                    with self.assertRaises((ValueError, subprocess.SubprocessError)):
                        policy.newer_run_blocks(self.repository, self.run, self.source, "c" * 40)
                    fallback.assert_not_called()

    def test_identity_binding_native_commit_and_publication_controls(self):
        for scenario in ["schema", "kind", "scope", "repository", "run_id", "run_attempt", "head_sha", "pull_number",
                         "tested_sha", "tree_sha", "base_sha", "parents", "duplicate job", "duplicate step", "failed record", "pending upload", "stale", "fork", "wrong workflow"]:
            original = copy.deepcopy((self.proof, self.commit, self.jobs, self.run))
            if scenario in self.proof: self.proof[scenario] = "wrong"
            elif scenario == "parents": self.commit["parents"].reverse()
            elif scenario == "duplicate job": self.jobs *= 2
            elif scenario == "duplicate step": self.jobs[0]["steps"].append(self.jobs[0]["steps"][0])
            elif scenario == "failed record": self.jobs[0]["steps"][0]["conclusion"] = "failure"
            elif scenario == "pending upload": self.jobs[0]["steps"][1]["conclusion"] = None
            elif scenario == "stale":
                self.run.update(created_at="2000-01-01T00:00:00Z", updated_at=self.source["created_at"])
            elif scenario == "fork": self.run["head_repository"]["full_name"] = "fork/repo"
            elif scenario == "wrong workflow": self.run["path"] = "other.yml"
            with self.subTest(scenario=scenario), self.assertRaises(ValueError): self.classify()
            self.proof, self.commit, self.jobs, self.run = original

    def test_native_api_cannot_confirm_a_forged_tree_or_parent(self):
        for key in ["sha", "tree", "parents"]:
            original = copy.deepcopy(self.commit)
            self.commit[key] = {"sha": "c" * 40} if key == "tree" else ([] if key == "parents" else "c" * 40)
            with self.subTest(key=key), self.assertRaises(ValueError): self.classify()
            self.commit = original

    def test_expired_duplicate_and_nonobject_identity_cannot_exclude_a_run(self):
        original = copy.deepcopy((self.artifacts, self.proof))
        for scenario in ["expired", "duplicate", "nonobject"]:
            if scenario == "expired": self.artifacts[0]["expired"] = True
            if scenario == "duplicate": self.artifacts.append(dict(self.artifacts[0], id=2))
            if scenario == "nonobject": self.proof = []
            with self.subTest(scenario=scenario), self.assertRaises(ValueError): self.classify()
            self.artifacts, self.proof = copy.deepcopy(original)

    def test_attempt_and_run_identity_are_rechecked_after_artifact_resolution(self):
        for key, value in [("run_attempt", 3), ("head_sha", "a" * 40), ("event", "push"), ("workflow_id", 8),
                           ("path", "other.yml"), ("head_repository", {"full_name": "fork/repo"})]:
            self.latest = dict(self.run, **{key: value})
            with self.subTest(key=key), self.assertRaisesRegex(ValueError, "changed during"):
                self.classify()

    def test_validation_artifact_appearing_during_resolution_refuses_exclusion(self):
        inventory = {"total_count": 1, "artifacts": self.artifacts}
        changed = {"total_count": 2, "artifacts": self.artifacts + [{"id": 2, "name": "validation-tree-100-2", "expired": False, "size_in_bytes": 1024}]}
        calls = iter([inventory, inventory, changed])
        def api(endpoint, *, timeout=45):
            return next(calls) if "/artifacts?" in endpoint else self.api(endpoint)
        with patch.object(policy, "api", side_effect=api), patch.object(policy, "command", side_effect=self.command), patch.object(policy, "run_jobs", return_value=self.jobs):
            with self.assertRaisesRegex(ValueError, "appeared during"):
                policy.newer_run_blocks(self.repository, self.run, self.source, "c" * 40)

    def test_same_head_and_feature_tree_still_block_without_identity_lookup(self):
        for same_head in [False, True]:
            run = dict(self.run, head_sha=self.source["head_sha"] if same_head else self.run["head_sha"])
            with patch.object(policy, "api", return_value={"tree": {"sha": "c" * 40}}), patch.object(policy, "download_evidence") as download:
                self.assertTrue(policy.newer_run_blocks(self.repository, run, self.source, "c" * 40))
                download.assert_not_called()

    def test_complete_artifact_pagination_required_before_absence(self):
        first = {"total_count": 2, "artifacts": [{"id": 1, "name": "unrelated"}]}
        last = {"total_count": 2, "artifacts": [{"id": 2, "name": "validation-tree-100-2", "expired": True}]}
        with patch.object(policy, "api", return_value=first), patch.object(policy, "pages", return_value=[first, last]):
            with self.assertRaises(ValueError) as error: policy.download_evidence(self.repository, self.run)
            self.assertNotIsInstance(error.exception, policy.MissingEvidence)
        for scenario in ["missing page", "duplicate IDs", "changed count", "bound exceeded"]:
            responses, response = copy.deepcopy([first, last]), copy.deepcopy(first)
            if scenario == "missing page": responses = [first]
            if scenario == "duplicate IDs": responses[-1]["artifacts"][0]["id"] = 1
            if scenario == "changed count": responses[-1]["total_count"] = 3
            if scenario == "bound exceeded": response["total_count"] = 1001
            with self.subTest(scenario=scenario), patch.object(policy, "api", return_value=response), patch.object(policy, "pages", return_value=responses):
                with self.assertRaises(ValueError): policy.artifact_inventory(self.repository, self.run)

    def test_selector_reuses_original_only_when_failed_pr_merge_is_proven_unrelated(self):
        env = {"GITHUB_REPOSITORY": self.repository, "GITHUB_SHA": "8" * 40, "SOURCE_RUN": "99"}
        for matching in [False, True]:
            self.proof["tree_sha"] = self.commit["tree"]["sha"] = "c" * 40 if matching else "f" * 40
            def command(*args, **kwargs):
                if args[:2] == ("git", "rev-parse"): return "c" * 40 if args[-1] == "HEAD^{tree}" else "8" * 40
                return self.command(*args, **kwargs)
            def api(endpoint, *, timeout=45):
                return {"id": 7} if endpoint.endswith("/workflows/tests.yml") else self.api(endpoint)
            with self.subTest(matching=matching), patch.object(policy, "command", side_effect=command), patch.object(policy, "api", side_effect=api), patch.object(policy, "workflow_history", return_value=[self.run, self.source]), patch.object(policy, "validate_source"), patch.object(policy, "run_jobs", return_value=self.jobs):
                self.assertEqual(policy.reusable_run(env, "poc", with_attempt=True), ("", "") if matching else ("99", "2"))

    def test_preflight_mismatch_diagnostics_are_bounded_public_and_keep_the_refusal(self):
        with tempfile.TemporaryDirectory() as directory, contextlib.chdir(directory):
            root = Path(directory)
            pull = {"number": 326,
                    "head": {"sha": "e" * 40, "ref": "feature\n::error::" + "x" * 2000,
                             "repo": {"full_name": self.repository}},
                    "base": {"sha": "c" * 40, "ref": "dev", "repo": {"full_name": self.repository}},
                    "body": "PRIVATE_BODY_MUST_NOT_BE_LOGGED"}
            event = root / "event.json"
            event.write_text(json.dumps({"pull_request": pull, "token": "PRIVATE_EVENT_MUST_NOT_BE_LOGGED"}))
            env = {"GITHUB_EVENT_NAME": "pull_request", "PR_BASE": "dev", "PR_HEAD_REPOSITORY": self.repository,
                   "GITHUB_REPOSITORY": self.repository, "GITHUB_SHA": "b" * 40,
                   "GITHUB_RUN_ID": "LOCAL_MODELED_NOT_CI", "GITHUB_RUN_ATTEMPT": "0",
                   "GITHUB_EVENT_PATH": str(event), "GITHUB_OUTPUT": str(root / "output"),
                   "GH_TOKEN": "PRIVATE_TOKEN_MUST_NOT_BE_LOGGED"}

            def command(*args):
                if args == ("git", "rev-parse", "HEAD"): return "b" * 40
                if args == ("git", "rev-parse", "HEAD^{tree}"): return "f" * 40
                if args == ("git", "cat-file", "-p", "HEAD"):
                    return "tree " + "f" * 40 + "\nparent " + "d" * 40 + "\nparent " + "e" * 40 + "\n\nmerge"
                raise AssertionError(args)

            output = io.StringIO()
            with patch.object(policy, "command", side_effect=command), patch.dict(os.environ, env), contextlib.redirect_stderr(output):
                with self.assertRaises(policy.CoordinationRefusal) as refusal:
                    policy.record_coordination_identity(os.environ)
            self.assertEqual(str(refusal.exception), "preflight_original_pr_merge_mismatch")
            lines = output.getvalue().splitlines()
            self.assertEqual(len(lines), 1)
            self.assertLess(len(lines[0]), 8192)
            details = json.loads(lines[0].removeprefix("CI identity mismatch: "))
            self.assertEqual(details["checkout_parents"], ["d" * 40, "e" * 40])
            self.assertEqual(details["event_base_sha"], "c" * 40)
            self.assertEqual(details["event_head_sha"], "e" * 40)
            self.assertEqual(details["repository"], self.repository)
            self.assertEqual(len(details["event_head_ref"]), 256)
            self.assertNotIn("PRIVATE_", lines[0])
            self.assertFalse((root / "ci-coordination-identity").exists())

            broken = io.StringIO()
            broken.close()
            with patch.object(policy, "command", side_effect=command), contextlib.redirect_stderr(broken):
                with self.assertRaisesRegex(policy.CoordinationRefusal, "^preflight_original_pr_merge_mismatch$"):
                    policy.record_coordination_identity(env)

            pull["base"]["sha"] = "d" * 40
            event.write_text(json.dumps({"pull_request": pull}))
            with patch.object(policy, "command", side_effect=command), patch.object(policy, "identity_mismatch_diagnostic") as diagnostic:
                policy.record_coordination_identity(env)
                diagnostic.assert_not_called()
            self.assertTrue((root / "ci-coordination-identity/coordination-identity.json").exists())

    def test_writer_records_actual_shallow_merge_and_rejects_event_or_checkout_mismatch(self):
        script = str(Path(policy.__file__).resolve())
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            repo, checkout = root / "repo", root / "checkout"
            repo.mkdir()
            def git(*args, cwd=repo):
                return subprocess.check_output(["git", *args], cwd=cwd, text=True, stderr=subprocess.PIPE).strip()
            git("init", "-b", "base")
            git("config", "user.email", "test@example.invalid")
            git("config", "user.name", "Test")
            (repo / "base").write_text("base")
            git("add", ".")
            git("commit", "-m", "base")
            git("checkout", "-b", "feature")
            (repo / "feature").write_text("feature")
            git("add", ".")
            git("commit", "-m", "feature")
            head = git("rev-parse", "HEAD")
            git("checkout", "base")
            (repo / "advance").write_text("advance")
            git("add", ".")
            git("commit", "-m", "advance base")
            base = git("rev-parse", "HEAD")
            git("merge", "--no-ff", "feature", "-m", "test merge")
            tested = git("rev-parse", "HEAD")
            git("clone", "--depth", "1", repo.as_uri(), str(checkout))
            self.assertEqual(git("rev-parse", "--is-shallow-repository", cwd=checkout), "true")
            self.assertEqual(git("show", "-s", "--format=%P", "HEAD", cwd=checkout), "")
            event = {"pull_request": {"number": 246, "head": {"sha": head, "repo": {"full_name": self.repository}}, "base": {"sha": base, "repo": {"full_name": self.repository}}}}
            event_path = root / "event.json"
            env = dict(os.environ, GITHUB_EVENT_NAME="pull_request", GITHUB_EVENT_PATH=str(event_path), GITHUB_REPOSITORY=self.repository, GITHUB_RUN_ID="100", GITHUB_RUN_ATTEMPT="2", GITHUB_SHA=tested)
            preflight_event = copy.deepcopy(event)
            preflight_event["pull_request"]["base"]["ref"] = "dev"
            preflight_event["pull_request"]["head"]["ref"] = "feature"
            event_path.write_text(json.dumps(preflight_event))
            preflight_env = dict(env, PR_BASE="dev", PR_HEAD_REPOSITORY=self.repository, GITHUB_OUTPUT=str(root / "outputs"))
            preflight = subprocess.run(["python3", script, "record-coordination-identity"], cwd=checkout, env=preflight_env, capture_output=True, text=True, timeout=45)
            self.assertEqual(preflight.returncode, 0, preflight.stderr)
            identity = json.loads((checkout / "ci-coordination-identity/coordination-identity.json").read_text())
            self.assertEqual((identity["tested_sha"], identity["base_sha"], identity["head_sha"]), (tested, base, head))
            self.assertIn("coordinate=true", (root / "outputs").read_text())
            for scenario in ["good", "changed head", "changed base", "fork", "wrong checkout", "wrong event"]:
                current, current_env = copy.deepcopy(event), dict(env)
                if scenario == "changed head": current["pull_request"]["head"]["sha"] = "a" * 40
                if scenario == "changed base": current["pull_request"]["base"]["sha"] = "a" * 40
                if scenario == "fork": current["pull_request"]["head"]["repo"]["full_name"] = "fork/repo"
                if scenario == "wrong checkout": current_env["GITHUB_SHA"] = "a" * 40
                if scenario == "wrong event": current_env["GITHUB_EVENT_NAME"] = "push"
                event_path.write_text(json.dumps(current))
                result = subprocess.run(["python3", script, "record-merge-identity"], cwd=checkout, env=current_env, capture_output=True, text=True, timeout=45)
                with self.subTest(scenario=scenario):
                    self.assertEqual(result.returncode == 0, scenario == "good", result.stderr)
                    if scenario == "good":
                        proof = json.loads((checkout / "ci-merge-identity/merge-identity.json").read_text())
                        self.assertEqual((proof["tested_sha"], proof["tree_sha"], proof["base_sha"], proof["head_sha"]), (tested, git("rev-parse", "HEAD^{tree}", cwd=checkout), base, head))


class PreflightClassificationTests(unittest.TestCase):
    def setUp(self):
        self.repository = "rozine-rw/rozine"
        self.source = {"id": 99, "run_attempt": 2, "status": "completed", "conclusion": "success",
                       "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(), "event": "pull_request",
                       "head_sha": "a" * 40, "head_branch": "feature", "workflow_id": 7, "path": ".github/workflows/tests.yml",
                       "head_repository": {"full_name": self.repository}}
        self.run = dict(self.source, id=100, head_sha="e" * 40, conclusion="failure")
        self.proof = {"schema": 1, "protocol": 1, "kind": "poc-coordination-identity", "scope": "poc",
                      "repository": self.repository, "run_id": "100", "run_attempt": "2", "event": "pull_request",
                      "pull_number": "246", "tested_sha": "b" * 40, "tree_sha": "f" * 40,
                      "base_sha": "d" * 40, "head_sha": "e" * 40, "base_ref": "dev"}
        self.commit = {"sha": "b" * 40, "tree": {"sha": "f" * 40}, "parents": [{"sha": "d" * 40}, {"sha": "e" * 40}]}
        self.latest = copy.deepcopy(self.run)
        self.jobs = [{"name": policy.IDENTITY_JOB, "status": "completed", "conclusion": "success",
                      "steps": [{"name": name, "conclusion": "success"} for name in policy.IDENTITY_STEPS]}]
        self.artifacts = [{"id": 1, "name": "ci-coordination-identity-100-2", "expired": False, "size_in_bytes": 1024}]
        self.proofs = {"ci-coordination-identity": self.proof}
        self.download_error = None

    def api(self, endpoint, *, timeout=45):
        if endpoint.endswith("/workflows/tests.yml"): return {"id": 7}
        if "/artifacts?" in endpoint: return {"total_count": len(self.artifacts), "artifacts": self.artifacts}
        if endpoint.endswith("/100"): return self.latest
        if endpoint.endswith("e" * 40): return {"tree": {"sha": "9" * 40}}
        if endpoint.endswith("b" * 40): return self.commit
        raise AssertionError(endpoint)

    def command(self, *args, **kwargs):
        if args[:2] == ("git", "rev-parse"): return "c" * 40 if args[-1] == "HEAD^{tree}" else "8" * 40
        self.assertEqual(args[:2], ("gh", "api"))
        self.assertEqual(kwargs, {"binary": True})
        artifact_id = int(args[2].split("/artifacts/")[1].split("/")[0])
        if self.download_error: raise self.download_error
        prefix = next(item["name"] for item in self.artifacts if item["id"] == artifact_id).rsplit("-", 2)[0]
        filename = {"ci-coordination-identity": "coordination-identity.json", "pr-merge-identity": "merge-identity.json"}.get(prefix, "tested-tree.json")
        return zipped_proof(filename, self.proofs[prefix])

    @contextlib.contextmanager
    def server(self):
        with patch.object(policy, "api", side_effect=self.api), patch.object(policy, "command", side_effect=self.command), patch.object(policy, "run_jobs", return_value=self.jobs), patch.object(policy, "pages", return_value=[{"total_count": len(self.jobs), "jobs": self.jobs}]), patch.object(policy.time, "sleep"):
            yield

    def classify(self):
        with self.server():
            return policy.newer_run_blocks(self.repository, self.run, self.source, "c" * 40)

    def test_only_verified_different_trees_exclude_each_newer_pr_conclusion(self):
        for conclusion in ["failure", "cancelled", "skipped", "timed_out", None]:
            for matching in [False, True]:
                self.run.update(conclusion=conclusion, status="in_progress" if conclusion is None else "completed")
                self.latest = copy.deepcopy(self.run)
                self.proof["tree_sha"] = self.commit["tree"]["sha"] = "c" * 40 if matching else "f" * 40
                with self.subTest(conclusion=conclusion, matching=matching): self.assertEqual(self.classify(), matching)

    def test_preflight_never_counts_as_successful_test_evidence(self):
        with self.assertRaises(ValueError):
            policy.validate_proof(self.proof, self.run, self.jobs, self.commit, "f" * 40, self.repository, "poc")

    def test_absent_expired_duplicate_or_unreadable_preflight_never_excludes(self):
        for scenario in ["absent", "expired", "duplicate", "malformed", "download failure"]:
            original = copy.deepcopy((self.artifacts, self.proof))
            if scenario == "absent": self.artifacts = []
            if scenario == "expired": self.artifacts[0]["expired"] = True
            if scenario == "duplicate": self.artifacts.append(dict(self.artifacts[0], id=2))
            if scenario == "malformed": self.proofs["ci-coordination-identity"] = "not json"
            if scenario == "download failure": self.download_error = subprocess.CalledProcessError(1, "gh")
            with self.subTest(scenario=scenario), self.assertRaises((ValueError, subprocess.SubprocessError)): self.classify()
            self.artifacts, self.proof = original
            self.proofs["ci-coordination-identity"] = self.proof
            self.download_error = None

    def test_present_invalid_higher_priority_proof_never_falls_back(self):
        for prefix in ["validation-tree", "pr-merge-identity"]:
            for scenario in ["binding", "expired", "duplicate", "malformed", "download failure"]:
                later = {"id": 2, "name": prefix + "-100-2", "expired": scenario == "expired", "size_in_bytes": 1024}
                self.artifacts.append(later)
                if scenario == "duplicate": self.artifacts.append(dict(later, id=3))
                self.proofs[prefix] = "not json" if scenario == "malformed" else {"schema": "invalid"}
                self.download_error = subprocess.CalledProcessError(1, "gh") if scenario == "download failure" else None
                with self.subTest(prefix=prefix, scenario=scenario), self.server(), patch.object(policy, "preflight_merge_identity") as fallback, self.assertRaises((ValueError, subprocess.SubprocessError)):
                    policy.newer_run_blocks(self.repository, self.run, self.source, "c" * 40)
                fallback.assert_not_called()
                self.artifacts = self.artifacts[:1]
                self.download_error = None

    def test_binding_native_commit_and_publication_controls_cannot_be_bypassed(self):
        for scenario in ["schema", "protocol", "kind", "scope", "repository", "run_id", "run_attempt", "event", "head_sha", "pull_number", "tested_sha", "tree_sha", "base_sha", "base_ref", "native sha", "native tree", "parents", "duplicate job", "duplicate step", "failed upload", "pending upload", "fork", "wrong workflow"]:
            original = copy.deepcopy((self.proof, self.commit, self.jobs, self.run, self.latest))
            if scenario in self.proof: self.proof[scenario] = "invalid"
            elif scenario == "native sha": self.commit["sha"] = "9" * 40
            elif scenario == "native tree": self.commit["tree"]["sha"] = "9" * 40
            elif scenario == "parents": self.commit["parents"].reverse()
            elif scenario == "duplicate job": self.jobs *= 2
            elif scenario == "duplicate step": self.jobs[0]["steps"].append(self.jobs[0]["steps"][0])
            elif scenario == "failed upload": self.jobs[0]["steps"][1]["conclusion"] = "failure"
            elif scenario == "pending upload": self.jobs[0]["steps"][1]["conclusion"] = None
            elif scenario == "fork": self.run["head_repository"]["full_name"] = "fork/repo"
            elif scenario == "wrong workflow": self.run["path"] = "other.yml"
            with self.subTest(scenario=scenario), self.assertRaises(ValueError): self.classify()
            self.proof, self.commit, self.jobs, self.run, self.latest = original
            self.proofs["ci-coordination-identity"] = self.proof

    def test_pending_preflight_publication_never_excludes_a_live_run(self):
        self.run.update(status="in_progress", conclusion=None)
        self.latest = copy.deepcopy(self.run)
        self.jobs[0].update(status="in_progress", conclusion=None)
        self.jobs[0]["steps"][1]["conclusion"] = None
        with self.assertRaises(policy.PreflightPublicationPending): self.classify()

    def test_preflight_preserves_nonnegative_thirty_day_age_bound(self):
        now = datetime.datetime.now(datetime.timezone.utc)
        for age in [1, 29, 31, -1]:
            self.run.update(created_at=(now - datetime.timedelta(days=age)).isoformat(), updated_at=now.isoformat())
            self.latest = copy.deepcopy(self.run)
            with self.subTest(age=age):
                if 0 <= age <= 30: self.assertFalse(self.classify())
                else:
                    with self.assertRaisesRegex(ValueError, "stale"): self.classify()

    def test_later_publication_refuses_preflight_classification(self):
        for prefix in ["validation-tree", "pr-merge-identity"]:
            reads = []
            def api(endpoint, **kwargs):
                if "/artifacts?" in endpoint:
                    reads.append(endpoint)
                    artifacts = self.artifacts + ([{"id": 2, "name": prefix + "-100-2", "expired": True}] if len(reads) == 4 else [])
                    return {"total_count": len(artifacts), "artifacts": artifacts}
                return self.api(endpoint, **kwargs)
            with self.subTest(prefix=prefix), self.server(), patch.object(policy, "api", side_effect=api), self.assertRaisesRegex(ValueError, "appeared during"):
                policy.newer_run_blocks(self.repository, self.run, self.source, "c" * 40)
            self.assertEqual(len(reads), 4)

    def test_incomplete_inventory_never_proves_absence_before_or_after_preflight(self):
        for read in [1, 2, 4]:
            calls = []
            def api(endpoint, **kwargs):
                if "/artifacts?" in endpoint:
                    calls.append(endpoint)
                    if len(calls) == read: return {"total_count": 2, "artifacts": self.artifacts}
                return self.api(endpoint, **kwargs)
            with self.subTest(read=read), self.server(), patch.object(policy, "api", side_effect=api), patch.object(policy, "pages", return_value=[{"total_count": 2, "artifacts": self.artifacts}]), self.assertRaisesRegex(ValueError, "incomplete or changed"):
                policy.newer_run_blocks(self.repository, self.run, self.source, "c" * 40)

    def test_final_attempt_check_catches_changes_after_inventory(self):
        for key, value in [("run_attempt", 3), ("head_sha", "a" * 40), ("event", "push"), ("workflow_id", 8), ("path", "other.yml"), ("head_repository", {"full_name": "fork/repo"})]:
            reads = []
            def api(endpoint, **kwargs):
                if endpoint.endswith("/100"):
                    reads.append(endpoint)
                    return dict(self.run, **{key: value}) if len(reads) == 2 else self.run
                return self.api(endpoint, **kwargs)
            with self.subTest(key=key), self.server(), patch.object(policy, "api", side_effect=api), self.assertRaisesRegex(policy.CoordinationRefusal, "run_or_attempt_changed"):
                policy.newer_run_blocks(self.repository, self.run, self.source, "c" * 40)
            self.assertEqual(len(reads), 2)

    def test_selector_reuses_only_when_preflight_proves_failed_pr_unrelated(self):
        env = {"GITHUB_REPOSITORY": self.repository, "GITHUB_SHA": "8" * 40, "SOURCE_RUN": "99"}
        for matching in [False, True]:
            self.proof["tree_sha"] = self.commit["tree"]["sha"] = "c" * 40 if matching else "f" * 40
            with self.subTest(matching=matching), self.server(), patch.object(policy, "workflow_history", return_value=[self.run, self.source]), patch.object(policy, "validate_source"):
                self.assertEqual(policy.reusable_run(env, "poc", with_attempt=True), ("", "") if matching else ("99", "2"))


class NativeCoordinationFixture(unittest.TestCase):
    """A native API/artifact simulation; this does not simulate lock acquisition."""

    def setUp(self):
        getattr(policy, "_follower_publication_deadlines", {}).clear()
        self.repository = "rozine-rw/rozine"
        self.tree = "c" * 40
        now = datetime.datetime.now(datetime.timezone.utc)
        def run(number, event, sha, branch, seconds, status="in_progress", conclusion=None):
            stamp = (now - datetime.timedelta(seconds=seconds)).isoformat()
            return {"id": number, "run_attempt": 1, "created_at": stamp, "updated_at": stamp,
                    "status": status, "conclusion": conclusion, "event": event, "head_sha": sha,
                    "head_branch": branch, "workflow_id": 7, "path": ".github/workflows/tests.yml",
                    "head_repository": {"full_name": self.repository}}
        self.runs = {100: run(100, "pull_request", "a" * 40, "feature", 120, "completed", "success"),
                     200: run(200, "push", "d" * 40, "dev", 10),
                     201: run(201, "pull_request", "d" * 40, "dev", 6)}
        self.commits = {"b" * 40: {"sha": "b" * 40, "tree": {"sha": self.tree}, "parents": [{"sha": "9" * 40}, {"sha": "a" * 40}]},
                        "d" * 40: {"sha": "d" * 40, "tree": {"sha": self.tree}, "parents": [{"sha": "8" * 40}]},
                        "e" * 40: {"sha": "e" * 40, "tree": {"sha": self.tree}, "parents": [{"sha": "f" * 40}, {"sha": "d" * 40}]},
                        "a" * 40: {"sha": "a" * 40, "tree": {"sha": "7" * 40}}}
        self.artifacts = {number: {} for number in self.runs}
        self.jobs = {number: [] for number in self.runs}
        for number in self.runs:
            self.identity(number)
        self.publish(100, self.decision(100, "execute", 100, 100))
        self.complete_validation(100)
        self.jobs[200].append({"name": "Select CI scope", "status": "in_progress", "conclusion": None, "started_at": now.isoformat()})
        self.jobs[201].append({"name": "Select CI scope", "status": "queued", "conclusion": None, "started_at": now.isoformat()})
        self.current = 200

    def job(self, name, duration=20, steps=()):
        return {"name": name, "status": "completed", "conclusion": "success", "started_at": "2026-10-07T09:00:00Z",
                "completed_at": f"2026-10-07T09:00:{duration:02d}Z", "steps": [{"name": step, "conclusion": "success"} for step in steps]}

    def identity(self, number):
        run = self.runs[number]
        tested = {100: "b" * 40, 200: "d" * 40, 201: "e" * 40}.get(number, run["head_sha"])
        proof = {"schema": 1, "protocol": 1, "kind": "poc-coordination-identity", "scope": "poc",
                 "repository": self.repository, "run_id": str(number), "run_attempt": str(run["run_attempt"]),
                 "tested_sha": tested, "tree_sha": self.tree, "event": run["event"], "head_sha": run["head_sha"]}
        if run["event"] == "pull_request":
            proof.update(base_ref="dev" if number == 100 else "uat", pull_number="10" if number == 100 else "250", base_sha=self.commits[tested]["parents"][0]["sha"])
        self.artifacts[number]["ci-coordination-identity"] = proof
        self.jobs[number].append(self.job(policy.IDENTITY_JOB, steps=policy.IDENTITY_STEPS))
        return proof

    def decision(self, number, mode, owner, source):
        proof = {key: self.artifacts[number]["ci-coordination-identity"][key] for key in
                 ("schema", "protocol", "scope", "repository", "run_id", "run_attempt", "tested_sha", "tree_sha")}
        proof.update(kind="poc-coordination-decision", mode=mode, owner_run=str(owner), owner_attempt="1", source_run=str(source), source_attempt="1")
        return proof

    def publish(self, number, decision):
        self.artifacts[number]["ci-coordination-decision"] = decision
        self.jobs[number] = [job for job in self.jobs[number] if job["name"] != "Select CI scope"] + [self.job("Select CI scope", steps=policy.DECISION_STEPS)]

    def complete_validation(self, number):
        run = self.runs[number]
        identity = self.artifacts[number]["ci-coordination-identity"]
        self.artifacts[number]["validation-tree"] = {"schema": 2, "scope": "poc", "repository": self.repository,
            "tested_sha": identity["tested_sha"], "tree_sha": self.tree, "run_id": str(number), "run_attempt": str(run["run_attempt"]),
            "pull_number": identity.get("pull_number", ""), "required_jobs": policy.POC_JOBS, "required_steps": policy.POC_STEPS}
        self.jobs[number] += [poc_job(name, run, "2026-10-07T09:00:00Z", "2026-10-07T09:00:20Z") for name in policy.POC_JOBS]
        run.update(status="completed", conclusion="success")

    def env(self, number=None, **extra):
        number = self.current if number is None else number
        job_id = "reuse-poc" if extra.get("SOURCE_RUN") else "plan"
        if job_id == "reuse-poc" and not any(job["name"] == "Reuse POC validation evidence" for job in self.jobs[number]):
            self.jobs[number].append({"name": "Reuse POC validation evidence", "status": "in_progress", "conclusion": None,
                "started_at": datetime.datetime.now(datetime.timezone.utc).isoformat()})
        return {"GITHUB_REPOSITORY": self.repository, "GITHUB_SHA": self.artifacts[number]["ci-coordination-identity"]["tested_sha"],
                "GITHUB_RUN_ID": str(number), "GITHUB_RUN_ATTEMPT": str(self.runs[number]["run_attempt"]), "COORDINATION_ACTIVE": "true", "GITHUB_JOB": job_id, **extra}

    def api(self, endpoint, *, timeout=45):
        if endpoint.endswith("/workflows/tests.yml"): return {"id": 7}
        if "/workflows/tests.yml/runs?" in endpoint:
            page = int(endpoint.split("&page=", 1)[1]) if "&page=" in endpoint else 1
            runs = list(self.runs.values())
            return {"total_count": len(runs), "workflow_runs": runs[(page - 1) * 100:page * 100]}
        if "/git/commits/" in endpoint: return self.commits[endpoint.rsplit("/", 1)[-1]]
        if "/pulls/" in endpoint:
            return {"base": {"ref": "dev" if endpoint.endswith("/10") else "uat"}, "head": {"sha": "a" * 40 if endpoint.endswith("/10") else "d" * 40, "ref": "feature" if endpoint.endswith("/10") else "dev", "repo": {"full_name": self.repository}}}
        if endpoint.startswith(f"repos/{self.repository}/actions/artifacts?per_page=100"):
            artifacts = [{"id": number * 10 + index, "name": f"{prefix}-{number}-{self.runs[number]['run_attempt']}",
                          "workflow_run": {"id": number}, "expired": False, "size_in_bytes": 1024}
                         for number in self.artifacts for index, prefix in enumerate(self.artifacts[number])]
            if "&name=" in endpoint:
                name = endpoint.split("&name=", 1)[1].split("&", 1)[0]
                artifacts = [item for item in artifacts if item["name"] == name]
            page = int(endpoint.split("&page=", 1)[1].split("&", 1)[0]) if "&page=" in endpoint else 1
            return {"total_count": len(artifacts), "artifacts": artifacts[(page - 1) * 100:page * 100]}
        if "/artifacts?" in endpoint:
            number = int(endpoint.split("/runs/")[1].split("/")[0])
            artifacts = [{"id": number * 10 + index, "name": f"{prefix}-{number}-{self.runs[number]['run_attempt']}",
                          "workflow_run": {"id": number}, "expired": False, "size_in_bytes": 1024} for index, prefix in enumerate(self.artifacts[number])]
            page = int(endpoint.split("&page=", 1)[1]) if "&page=" in endpoint else 1
            return {"total_count": len(artifacts), "artifacts": artifacts[(page - 1) * 100:page * 100]}
        return self.runs[int(endpoint.rsplit("/", 1)[-1])]

    def pages(self, endpoint, *, timeout=45):
        if "/jobs?" in endpoint:
            number = int(endpoint.split("/runs/")[1].split("/")[0])
            return [{"jobs": self.jobs[number]}]
        return [self.api(endpoint)]

    def command(self, *args, timeout=45, **kwargs):
        if args[:2] == ("git", "rev-parse"):
            return self.tree if args[-1] == "HEAD^{tree}" else self.env()["GITHUB_SHA"]
        self.assertEqual(args[:2], ("gh", "api"))
        self.assertEqual(kwargs, {"binary": True})
        artifact_id = int(args[2].split("/artifacts/")[1].split("/")[0])
        number, index = divmod(artifact_id, 10)
        prefix = list(self.artifacts[number])[index]
        filename = {"ci-coordination-identity": "coordination-identity.json", "ci-coordination-decision": "coordination-decision.json"}.get(prefix, "tested-tree.json")
        return zipped_proof(filename, self.artifacts[number][prefix])

    @contextlib.contextmanager
    def server(self):
        with patch.object(policy, "api", side_effect=self.api), patch.object(policy, "pages", side_effect=self.pages), patch.object(policy, "command", side_effect=self.command), tempfile.TemporaryDirectory() as directory:
            previous = os.getcwd()
            try:
                os.chdir(directory)
                yield
            finally:
                os.chdir(previous)


class CanonicalCoordinationTests(NativeCoordinationFixture):
    def test_simultaneous_dev_promotion_reuse_one_original_and_pin_receipt_owner(self):
        with self.server():
            first = policy.canonical_selection(self.env())
            self.assertEqual((first["mode"], first["source_run"]), ("reuse", "100"))
            self.publish(200, first)
            self.current = 201
            second = policy.canonical_selection(self.env())
            self.assertEqual((second["mode"], second["owner_run"], second["source_run"]), ("await", "200", "100"))
            self.publish(201, second)
            self.current = 200
            self.assertEqual(policy.reusable_run(self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1"), "poc"), "100")
            self.current = 201
            with patch.object(policy.time, "sleep", side_effect=lambda _: self.runs[200].update(status="completed", conclusion="success")):
                policy.await_canonical_owner(self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1"))
            self.assertEqual(policy.reusable_run(self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1"), "poc"), "100")

    def test_simultaneous_runs_without_usable_proof_execute_only_one_owner(self):
        self.artifacts[100].pop("validation-tree")
        with self.server():
            first = policy.canonical_selection(self.env())
            self.assertEqual((first["mode"], first["source_run"]), ("execute", "200"))
            self.publish(200, first)
            self.current = 201
            second = policy.canonical_selection(self.env())
            self.assertEqual((second["mode"], second["owner_run"], second["source_run"]), ("await", "200", "200"))

    def test_no_source_selection_keeps_two_used_history_reads_and_fresh_own_identity(self):
        self.artifacts[100].pop("validation-tree")
        with self.server(), patch.object(policy, "workflow_history", wraps=policy.workflow_history) as history, patch.object(policy, "current_coordination_identity", wraps=policy.current_coordination_identity) as own:
            decision = policy.canonical_selection(self.env())
            self.assertEqual((decision["mode"], decision["owner_run"]), ("execute", "200"))
            self.assertEqual(history.call_count, 2)
            self.assertEqual(own.call_count, 2)

    def test_pending_followers_verify_own_identity_without_reading_unused_history(self):
        with self.server(), patch.object(policy, "workflow_history", side_effect=AssertionError("unused history retrieval")), patch.object(policy, "coordination_identity", wraps=policy.coordination_identity) as identity:
            self.assertEqual(policy.pending_follower_ids(self.env(), [self.runs[201]], self.tree), {201})
            self.assertEqual(identity.call_args_list[0].args[1]["id"], 200)

    def test_each_used_history_api_failure_still_refuses_selection(self):
        for failing_read in [1, 2]:
            reads = 0
            def api(endpoint, **kwargs):
                nonlocal reads
                if "/workflows/tests.yml/runs?" in endpoint:
                    reads += 1
                    if reads == failing_read:
                        raise subprocess.CalledProcessError(1, "gh api")
                return copy.deepcopy(self.api(endpoint, **kwargs))
            with self.subTest(history_read=failing_read), self.server(), patch.object(policy, "api", side_effect=api), self.assertRaises(subprocess.CalledProcessError):
                policy.canonical_selection(self.env())
            self.assertEqual(reads, failing_read)

    def test_second_history_observes_new_matching_failures_and_published_owner(self):
        original_runs, original_jobs, original_artifacts = copy.deepcopy((self.runs, self.jobs, self.artifacts))
        for transition in ["failure", "cancelled", "skipped", "owner"]:
            self.runs, self.jobs, self.artifacts = copy.deepcopy((original_runs, original_jobs, original_artifacts))
            reads = 0
            def api(endpoint, **kwargs):
                nonlocal reads
                if "/workflows/tests.yml/runs?" in endpoint:
                    reads += 1
                    if reads == 2:
                        if transition == "owner":
                            self.publish(201, self.decision(201, "execute", 201, 201))
                        else:
                            self.runs[202] = dict(self.runs[200], id=202, status="completed", conclusion=transition)
                return copy.deepcopy(self.api(endpoint, **kwargs))
            with self.subTest(transition=transition), self.server(), patch.object(policy, "api", side_effect=api):
                with self.assertRaisesRegex(policy.CoordinationRefusal, "newer_matching_run_blocks_reuse"):
                    policy.canonical_selection(self.env())
                self.assertEqual(reads, 2)
                self.assertFalse(Path("ci-coordination-decision/coordination-decision.json").exists())

    def test_follower_own_identity_is_fresh_after_second_history(self):
        original_runs, original_artifacts = copy.deepcopy((self.runs, self.artifacts))
        for transition in ["attempt", "workflow", "tree"]:
            self.runs, self.artifacts = copy.deepcopy((original_runs, original_artifacts))
            env = self.env()
            reads = 0
            def api(endpoint, **kwargs):
                nonlocal reads
                if "/workflows/tests.yml/runs?" in endpoint:
                    reads += 1
                    if reads == 2:
                        if transition == "tree":
                            self.artifacts[200]["ci-coordination-identity"]["tree_sha"] = "f" * 40
                        else:
                            self.runs[200]["run_attempt" if transition == "attempt" else "workflow_id"] = 2 if transition == "attempt" else 999
                return copy.deepcopy(self.api(endpoint, **kwargs))
            with self.subTest(transition=transition), self.server(), patch.object(policy, "api", side_effect=api), self.assertRaises(policy.CoordinationRefusal):
                policy.canonical_selection(env)
            self.assertEqual(reads, 2)

    def test_pending_follower_own_attempt_change_during_native_verification_refuses(self):
        env = self.env()
        def api(endpoint, **kwargs):
            if endpoint.endswith("/git/commits/" + "d" * 40):
                self.runs[200]["run_attempt"] = 2
            return copy.deepcopy(self.api(endpoint, **kwargs))
        with self.server(), patch.object(policy, "api", side_effect=api), self.assertRaisesRegex(policy.CoordinationRefusal, "run_or_attempt_changed"):
            policy.pending_follower_ids(env, [self.runs[201]], self.tree)

    def test_current_attempt_change_before_decision_publication_refuses(self):
        original = policy.reusable_run
        def change_after_selection(*args, **kwargs):
            result = original(*args, **kwargs)
            self.runs[200]["run_attempt"] = 2
            return result
        with self.server(), patch.object(policy, "api", side_effect=lambda endpoint, **kwargs: copy.deepcopy(self.api(endpoint, **kwargs))), patch.object(policy, "reusable_run", side_effect=change_after_selection):
            with self.assertRaisesRegex(policy.CoordinationRefusal, "run_or_attempt_changed"):
                policy.canonical_selection(self.env())
            self.assertFalse(Path("ci-coordination-decision/coordination-decision.json").exists())

    def test_ready_promotion_can_own_validation_for_earlier_queued_push(self):
        self.artifacts[100].pop("validation-tree")
        self.jobs[200][-1]["status"] = "queued"
        self.jobs[201][-1]["status"] = "in_progress"
        self.current = 201
        with self.server():
            first = policy.canonical_selection(self.env())
            self.assertEqual(first["mode"], "execute")
            self.publish(201, first)
            self.current = 200
            second = policy.canonical_selection(self.env())
            self.assertEqual((second["mode"], second["source_run"]), ("await", "201"))

    def test_missing_decision_from_started_or_completed_selector_is_not_no_owner(self):
        for status in ["in_progress", "completed"]:
            self.jobs[201][-1].update(status=status, conclusion="success" if status == "completed" else None)
            with self.subTest(status=status), self.server(), self.assertRaises(policy.CoordinationRefusal):
                policy.canonical_selection(self.env())

    def test_consumer_waits_for_follower_decision_publication_before_source_revalidation(self):
        self.publish(200, self.decision(200, "reuse", 200, 100))
        self.jobs[201][-1]["status"] = "in_progress"
        with self.server(), patch.object(policy.time, "sleep", side_effect=lambda _: self.publish(201, self.decision(201, "await", 200, 100))):
            self.assertEqual(policy.reusable_run(self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1"), "poc"), "100")

    @contextlib.contextmanager
    def publication_clock(self, advance):
        clock = [0]
        def sleep(seconds):
            self.assertGreater(seconds, 0)
            self.assertLessEqual(seconds, 3)
            clock[0] += seconds
            advance(clock[0])
        with self.server(), patch.object(policy, "api", side_effect=lambda endpoint, **kwargs: copy.deepcopy(self.api(endpoint, **kwargs))), patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), patch.object(policy.time, "sleep", side_effect=sleep):
            yield clock

    def test_consumer_accepts_verified_follower_publication_after_45_seconds_within_producer_cap(self):
        for delay in [48, 90, 297]:
            self.setUp()
            self.publish(200, self.decision(200, "reuse", 200, 100))
            self.jobs[201][-1]["status"] = "in_progress"
            def publish_after_delay(seconds):
                if seconds >= delay:
                    self.publish(201, self.decision(201, "await", 200, 100))
            with self.subTest(publication_seconds=delay), self.publication_clock(publish_after_delay) as clock, patch.object(policy, "validate_source", wraps=policy.validate_source) as verify:
                self.assertEqual(policy.reusable_run(self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1"), "poc"), "100")
                self.assertEqual(clock[0], delay)
                self.assertTrue(verify.called)
                self.assertEqual(self.artifacts[201]["ci-coordination-decision"]["source_run"], "100")
                self.assertNotIn("validation-tree", self.artifacts[200])
                self.assertNotIn("validation-tree", self.artifacts[201])

    def test_reuse_consumer_with_native_budget_still_refuses_at_300_second_wait_ceiling(self):
        self.publish(200, self.decision(200, "reuse", 200, 100))
        self.jobs[201][-1]["status"] = "in_progress"
        with self.publication_clock(lambda _: None) as clock, patch.object(policy, "validate_source", wraps=policy.validate_source) as verify:
            with self.assertRaisesRegex(policy.CoordinationRefusal, "follower_decision_publication_timeout"):
                policy.reusable_run(self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1"), "poc")
            self.assertEqual(clock[0], 300)
            verify.assert_not_called()
            self.assertNotIn("ci-coordination-decision", self.artifacts[201])
            self.assertFalse(Path("ci-evidence/tested-tree.json").exists())

    def test_selector_with_150_seconds_spent_refuses_60_seconds_before_native_cap(self):
        now = datetime.datetime.now(datetime.timezone.utc)
        self.jobs[200][-1]["started_at"] = (now - datetime.timedelta(seconds=150)).isoformat()
        self.jobs[201][-1]["status"] = "in_progress"
        with self.publication_clock(lambda _: None) as clock, patch.object(policy.datetime, "datetime", wraps=datetime.datetime) as dates, patch.object(policy, "validate_source", wraps=policy.validate_source) as verify:
            dates.now.return_value = now
            with self.assertRaisesRegex(policy.CoordinationRefusal, "follower_decision_publication_timeout"):
                policy.reusable_run(self.env(), "poc")
            self.assertEqual(clock[0], 90)
            self.assertEqual(150 + clock[0], 240)
            verify.assert_not_called()
            self.assertFalse(Path("ci-coordination-decision/coordination-decision.json").exists())

    def test_reuse_wait_uses_current_job_and_remaining_combined_budget(self):
        now = datetime.datetime.now(datetime.timezone.utc)
        def completed(name, seconds):
            return {"name": name, "status": "completed", "conclusion": "success", "started_at": (now - datetime.timedelta(seconds=1000)).isoformat(),
                "completed_at": (now - datetime.timedelta(seconds=1000 - seconds)).isoformat()}
        jobs = [completed(policy.IDENTITY_JOB, 10), completed("Select CI scope", 150),
            {"name": "Reuse POC validation evidence", "status": "in_progress", "started_at": (now - datetime.timedelta(seconds=120)).isoformat()}]
        with patch.object(policy, "run_jobs", return_value=jobs), patch.object(policy.time, "monotonic", return_value=0), patch.object(policy.datetime, "datetime", wraps=datetime.datetime) as dates:
            dates.now.return_value = now
            self.assertEqual(policy.follower_publication_deadline(self.env(SOURCE_RUN="100"), self.runs[200]), 260)

    def test_unverifiable_native_current_job_cannot_grant_a_fresh_wait(self):
        now = datetime.datetime.now(datetime.timezone.utc)
        job = {"name": "Select CI scope", "status": "in_progress", "started_at": (now + datetime.timedelta(seconds=30)).isoformat()}
        for jobs in ([], [job, job], [job], [{**job, "started_at": None}], [{**job, "status": "completed"}]):
            with self.subTest(jobs=jobs), patch.object(policy, "run_jobs", return_value=jobs), self.assertRaisesRegex(policy.CoordinationRefusal, "follower_publication_job_budget_unverifiable"):
                policy.follower_publication_deadline(self.env(), self.runs[200])

    def test_slow_successful_follower_read_after_deadline_is_not_accepted(self):
        self.publish(200, self.decision(200, "reuse", 200, 100))
        self.jobs[201][-1]["status"] = "in_progress"
        native = policy.pending_participants
        with self.publication_clock(lambda _: self.publish(201, self.decision(201, "await", 200, 100))) as clock:
            def slow_read(*args):
                result = native(*args)
                clock[0] = 301
                return result
            with patch.object(policy, "pending_participants", side_effect=slow_read), patch.object(policy, "validate_source", wraps=policy.validate_source) as verify:
                with self.assertRaisesRegex(policy.CoordinationRefusal, "follower_decision_publication_timeout"):
                    policy.reusable_run(self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1"), "poc")
                verify.assert_not_called()
        self.assertIsNone(policy._follower_read_deadline.get())

    def test_later_follower_recheck_does_not_restart_its_wait_allowance(self):
        self.publish(200, self.decision(200, "reuse", 200, 100))
        self.jobs[201][-1]["status"] = "in_progress"
        published = [False]
        def publish_once(seconds):
            if seconds >= 48 and not published[0]:
                self.publish(201, self.decision(201, "await", 200, 100))
        with self.publication_clock(publish_once) as clock:
            env = self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1")
            self.assertEqual(policy.reusable_run(env, "poc"), "100")
            published[0] = True
            self.artifacts[201].pop("ci-coordination-decision")
            self.jobs[201][-1].update(status="in_progress", conclusion=None)
            clock[0] = 150
            with self.assertRaisesRegex(policy.CoordinationRefusal, "follower_decision_publication_timeout"):
                policy.reusable_run(env, "poc")
            self.assertEqual(clock[0], 300)

    def test_follower_native_read_timeout_is_clipped_and_expires_closed(self):
        token = policy._follower_read_deadline.set(10)
        try:
            for late_success in (False, True):
                clock = [7]
                def read(*args, **kwargs):
                    self.assertEqual(kwargs["timeout"], 3)
                    clock[0] = 10
                    if late_success:
                        return "valid but late"
                    raise subprocess.TimeoutExpired("gh", kwargs["timeout"])
                with self.subTest(late_success=late_success), patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), patch.object(policy.subprocess, "check_output", side_effect=read), self.assertRaisesRegex(policy.CoordinationRefusal, "follower_decision_publication_timeout"):
                    policy.command("gh", "api", "native-evidence")
        finally:
            policy._follower_read_deadline.reset(token)

    def test_publication_wait_preserves_native_failure_attempt_and_decision_refusals(self):
        for transition in ["failure", "cancelled", "attempt", "malformed tree", "another owner", "another source"]:
            self.setUp()
            self.publish(200, self.decision(200, "reuse", 200, 100))
            self.jobs[201][-1]["status"] = "in_progress"
            def change_while_waiting(seconds):
                if seconds != 6:
                    return
                if transition in ("failure", "cancelled"):
                    self.runs[201].update(status="completed", conclusion=transition)
                    self.jobs[201][-1].update(status="completed", conclusion=transition)
                elif transition == "attempt":
                    self.runs[201]["run_attempt"] = 2
                else:
                    decision = self.decision(201, "execute", 201, 201) if transition == "another owner" else self.decision(201, "await", 200, 100)
                    if transition == "malformed tree": decision["tree_sha"] = "f" * 40
                    if transition == "another source": decision["source_run"] = "999"
                    self.publish(201, decision)
            with self.subTest(transition=transition), self.publication_clock(change_while_waiting) as clock:
                with self.assertRaises(policy.CoordinationRefusal):
                    policy.reusable_run(self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1"), "poc")
                self.assertEqual(clock[0], 6)
                self.assertFalse(Path("ci-evidence/tested-tree.json").exists())

    def test_consumer_timeout_cascades_into_peer_terminal_transition_without_takeover(self):
        self.publish(200, self.decision(200, "reuse", 200, 100))
        self.jobs[201][-1]["status"] = "in_progress"
        self.current = 201
        consumer = self.env(200, SOURCE_RUN="100", SOURCE_ATTEMPT="1")
        selector = self.env(201)
        native_decision = policy.coordination_decision
        refusals = []
        def consumer_finishes_before_peer_latest_read(repository, run, identity):
            decision = native_decision(repository, run, identity)
            if run["id"] == 200 and not refusals:
                refusals.append("consumer started")
                self.current = 200
                try:
                    policy.reusable_run(consumer, "poc")
                except policy.CoordinationRefusal as error:
                    refusals.append(str(error))
                finally:
                    self.current = 201
                self.runs[200].update(status="completed", conclusion="failure")
            return decision
        with self.publication_clock(lambda _: None) as clock, patch.object(policy, "coordination_decision", side_effect=consumer_finishes_before_peer_latest_read):
            with self.assertRaisesRegex(policy.CoordinationRefusal, "participant_became_terminal_during_selection"):
                policy.canonical_selection(selector)
            self.assertEqual(refusals, ["consumer started", "follower_decision_publication_timeout"])
            self.assertGreaterEqual(clock[0], 45)
            self.assertNotIn("ci-coordination-decision", self.artifacts[201])
            self.assertFalse(Path("ci-coordination-decision/coordination-decision.json").exists())

    def test_publication_deadlines_preserve_native_caps_and_combined_budget(self):
        lines = Path(__file__).resolve().parents[1].joinpath("workflows/tests.yml").read_text().splitlines()
        for job, minutes in [("plan", 5), ("reuse-poc", 10)]:
            start = lines.index(f"  {job}:")
            end = next((index for index in range(start + 1, len(lines)) if lines[index].startswith("  ") and not lines[index].startswith("   ") and lines[index].strip()), len(lines))
            self.assertIn(f"    timeout-minutes: {minutes}", lines[start:end])
        start_at = datetime.datetime(2026, 10, 16, tzinfo=datetime.timezone.utc)
        for seconds in [600, 601]:
            jobs = []
            for name in [policy.IDENTITY_JOB, "Select CI scope", *policy.POC_JOBS]:
                duration = seconds - 20 if name == "POC PHP safety and static checks" else (20 if name == "Select CI scope" else 0 if name == policy.IDENTITY_JOB else 1)
                jobs.append({"name": name, "status": "completed", "conclusion": "success", "started_at": start_at.isoformat(), "completed_at": (start_at + datetime.timedelta(seconds=duration)).isoformat()})
            with self.subTest(combined_seconds=seconds):
                if seconds == 600:
                    policy.validate_completed_budget(jobs)
                else:
                    with self.assertRaisesRegex(ValueError, "ten minutes"):
                        policy.validate_completed_budget(jobs)

    def test_failed_cancelled_skipped_owner_makes_consumer_fail_without_takeover(self):
        self.publish(200, self.decision(200, "execute", 200, 200))
        self.publish(201, self.decision(201, "await", 200, 200))
        self.current = 201
        for conclusion in ["failure", "cancelled", "skipped", "timed_out"]:
            self.runs[200].update(status="completed", conclusion=conclusion, updated_at=self.runs[201]["created_at"])
            with self.subTest(conclusion=conclusion), self.server():
                with self.assertRaisesRegex(policy.CoordinationRefusal, "owner_unsuccessful"):
                    policy.await_canonical_owner(self.env(SOURCE_RUN="200", SOURCE_ATTEMPT="1"))
                with self.assertRaisesRegex(policy.CoordinationRefusal, "no_takeover"):
                    policy.canonical_selection(self.env())

    def test_owner_attempt_change_and_pinned_source_change_are_refused(self):
        self.publish(200, self.decision(200, "execute", 200, 200))
        self.publish(201, self.decision(201, "await", 200, 200))
        self.current = 201
        with self.server():
            with self.assertRaisesRegex(policy.CoordinationRefusal, "source_pin_changed"):
                policy.await_canonical_owner(self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1"))
            self.runs[200]["run_attempt"] = 2
            with self.assertRaisesRegex(policy.CoordinationRefusal, "attempt_or_workflow_changed"):
                policy.await_canonical_owner(self.env(SOURCE_RUN="200", SOURCE_ATTEMPT="1"))

    def test_owner_wait_is_bounded_and_timeout_never_executes_tests(self):
        self.publish(200, self.decision(200, "execute", 200, 200))
        self.publish(201, self.decision(201, "await", 200, 200))
        self.current = 201
        with self.server(), patch.object(policy.time, "monotonic", side_effect=[0, 0, 0, 0, 511]), self.assertRaisesRegex(policy.CoordinationRefusal, "wait_timeout"):
            policy.await_canonical_owner(self.env(SOURCE_RUN="200", SOURCE_ATTEMPT="1"))
        self.assertNotIn("validation-tree", self.artifacts[201])

    def test_waiter_cannot_target_another_waiter_or_a_different_tree(self):
        self.publish(200, self.decision(200, "await", 201, 100))
        self.publish(201, self.decision(201, "await", 200, 100))
        self.current = 201
        with self.server(), self.assertRaisesRegex(policy.CoordinationRefusal, "cycle_mismatch"):
            policy.await_canonical_owner(self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1"))

    def test_terminal_failed_follower_still_blocks_original_proof(self):
        self.publish(200, self.decision(200, "reuse", 200, 100))
        self.publish(201, self.decision(201, "await", 200, 100))
        self.runs[201].update(status="completed", conclusion="failure")
        with self.server(), self.assertRaisesRegex(policy.CoordinationRefusal, "newer_matching_run_blocks_reuse"):
            policy.reusable_run(self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1"), "poc")

    def test_unknown_matching_executing_peer_never_becomes_a_second_owner(self):
        self.artifacts[201].clear()
        self.jobs[201] = [self.job("POC PHP safety and static checks")]
        for usable in [True, False]:
            if not usable:
                self.artifacts[100].pop("validation-tree")
            with self.subTest(usable_source=usable), self.server(), self.assertRaisesRegex(policy.CoordinationRefusal, "unknown_matching_pending_peer"):
                policy.canonical_selection(self.env())
            self.assertNotIn("ci-coordination-decision", self.artifacts[200])

    def test_follower_failure_cancellation_and_attempt_change_during_source_verification_refuse(self):
        self.publish(200, self.decision(200, "reuse", 200, 100))
        self.publish(201, self.decision(201, "await", 200, 100))
        original = policy.validate_source
        for transition in ["failure", "cancelled", "attempt"]:
            self.runs[201].update(status="in_progress", conclusion=None, run_attempt=1)
            def change_after_source(*args):
                proof = original(*args)
                if transition == "attempt":
                    self.runs[201]["run_attempt"] = 2
                else:
                    self.runs[201].update(status="completed", conclusion=transition)
                return proof
            with self.subTest(transition=transition), self.server(), patch.object(policy, "validate_source", side_effect=change_after_source), self.assertRaises(policy.CoordinationRefusal):
                policy.reusable_run(self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1"), "poc")

    def test_selector_waits_bounded_for_independent_preflight_to_finish(self):
        self.jobs[201][0].update(status="in_progress", conclusion=None)
        with self.server(), patch.object(policy.time, "sleep", side_effect=lambda _: self.jobs[201][0].update(status="completed", conclusion="success")):
            self.assertEqual(policy.canonical_selection(self.env())["mode"], "reuse")

    def test_receipt_owner_failure_cannot_be_hidden_by_original_source_success(self):
        self.publish(200, self.decision(200, "reuse", 200, 100))
        self.publish(201, self.decision(201, "await", 200, 100))
        self.runs[200].update(status="completed", conclusion="failure")
        self.current = 201
        with self.server(), self.assertRaisesRegex(policy.CoordinationRefusal, "owner_unsuccessful"):
            policy.await_canonical_owner(self.env(SOURCE_RUN="100", SOURCE_ATTEMPT="1"))

    def test_future_number_owner_produces_original_proof_and_consumer_receipt(self):
        self.publish(201, self.decision(201, "execute", 201, 201))
        self.complete_validation(201)
        self.publish(200, self.decision(200, "await", 201, 201))
        self.current = 200
        with self.server():
            env = self.env(SOURCE_RUN="201", SOURCE_ATTEMPT="1")
            policy.await_canonical_owner(env)
            policy.record_reuse(env)
            receipt = json.loads(Path("ci-evidence/tested-tree.json").read_text())
            self.assertEqual((receipt["source_run"], receipt["canonical_owner_run"]), ("201", "201"))
            self.assertEqual(receipt["coordination_protocol"], 1)

    def test_malformed_decision_pins_and_cycles_refuse_ownership(self):
        original = copy.deepcopy(self.artifacts)
        for field, value in [("tree_sha", "f" * 40), ("protocol", 2), ("owner_attempt", "0"), ("source_run", ""), ("owner_run", "201")]:
            self.publish(201, self.decision(201, "await", 200, 100))
            self.artifacts[201]["ci-coordination-decision"][field] = value
            with self.subTest(field=field), self.server(), self.assertRaises(policy.CoordinationRefusal):
                policy.canonical_selection(self.env())
            self.artifacts = copy.deepcopy(original)

    def test_artifact_index_requires_complete_stable_unique_run_bound_inventory(self):
        artifacts = [{"id": n, "name": "ci-coordination-identity-200-1" if n == 1 else f"unrelated-{n}", "workflow_run": {"id": 200}} for n in range(1, 102)]
        for scenario in ["complete", "missing page", "changed count", "duplicate id", "duplicate identity", "invalid name"]:
            first = {"total_count": 101, "artifacts": copy.deepcopy(artifacts[:100])}
            second = {"total_count": 101, "artifacts": copy.deepcopy(artifacts[100:])}
            if scenario == "missing page": second["artifacts"] = []
            if scenario == "changed count": second["total_count"] = 102
            if scenario == "duplicate id": second["artifacts"][0]["id"] = 1
            if scenario == "duplicate identity": second["artifacts"][0]["name"] = artifacts[0]["name"]
            if scenario == "invalid name": second["artifacts"][0]["name"] = []
            def api(endpoint, **kwargs):
                return second if "&page=2" in endpoint else first
            with self.subTest(scenario=scenario), patch.object(policy, "api", side_effect=api), patch.object(policy.time, "sleep"):
                if scenario == "complete":
                    self.assertEqual(policy.coordination_artifact_index(self.repository, [self.runs[200], self.runs[201]]), {artifacts[0]["name"]: artifacts[0]})
                else:
                    with self.assertRaises(policy.CoordinationRefusal): policy.coordination_artifact_index(self.repository, [self.runs[200], self.runs[201]])

    def test_artifact_index_restarts_complete_read_after_concurrent_publication(self):
        old = [{"id": n, "name": f"output-{n}"} for n in range(1, 306)]
        new = [{"id": 306, "name": "new-output"}, *old]
        for scenario in ["upload after first read", "upload between pages", "overlapping page IDs"]:
            base_reads = []
            def api(endpoint, **kwargs):
                if "&page=" not in endpoint:
                    base_reads.append(endpoint)
                    items = old if len(base_reads) == 1 else new
                    return {"total_count": len(items), "artifacts": items[:100]}
                page = int(endpoint.rsplit("=", 1)[-1])
                items = new if len(base_reads) > 1 or scenario == "upload after first read" else old
                response = {"total_count": len(items), "artifacts": copy.deepcopy(items[(page - 1) * 100:page * 100])}
                if len(base_reads) == 1 and scenario == "upload between pages" and page == 2:
                    response["total_count"] += 1
                if len(base_reads) == 1 and scenario == "overlapping page IDs" and page == 2:
                    response["artifacts"][0] = old[0]
                return response
            with self.subTest(scenario=scenario), patch.object(policy, "api", side_effect=api), patch.object(policy.time, "sleep"):
                self.assertEqual(policy.stable_coordination_artifacts("run-scope?per_page=100", 1000, lambda: 45), new)
                self.assertEqual(len(base_reads), 3)  # discarded pass, fresh pass, anchor

    def test_stable_single_page_inventory_needs_no_retry_or_pagination(self):
        artifact = {"id": 1, "name": "ci-coordination-identity-200-1", "workflow_run": {"id": 200}}
        with patch.object(policy, "api", return_value={"total_count": 1, "artifacts": [artifact]}) as api, patch.object(policy, "pages") as pages, patch.object(policy.time, "sleep") as sleep:
            self.assertEqual(policy.coordination_artifact_index(self.repository, [self.runs[200]]), {artifact["name"]: artifact})
        self.assertEqual(api.call_count, 1)
        pages.assert_not_called()
        sleep.assert_not_called()

    def test_history_instability_cannot_publish_a_decision_or_claim_ownership(self):
        reads = []
        def api(endpoint, **kwargs):
            if "/workflows/tests.yml/runs?" in endpoint:
                reads.append(endpoint)
                return {"total_count": len(self.runs) + 1, "workflow_runs": list(self.runs.values())}
            return self.api(endpoint, **kwargs)
        with self.server(), patch.object(policy, "api", side_effect=api), patch.object(policy.time, "sleep"):
            with self.assertRaisesRegex(policy.CoordinationRefusal, "workflow_history_incomplete_or_changed"):
                policy.canonical_selection(self.env())
            self.assertFalse(Path("ci-coordination-decision/coordination-decision.json").exists())
        self.assertEqual(len(reads), 3)
        self.assertNotIn("ci-coordination-decision", self.artifacts[200])

    def test_artifact_index_persistent_instability_is_bounded_and_cannot_claim_ownership(self):
        self.failed_peer(300)
        reads = []
        def api(endpoint, **kwargs):
            if endpoint.endswith("actions/artifacts?per_page=100"):
                return {"total_count": 4800, "artifacts": []}  # estimate only
            result = copy.deepcopy(self.api(endpoint, **kwargs))
            if "/runs/300/artifacts?" in endpoint:
                reads.append(endpoint)
                result["total_count"] += 1
            return result
        with self.server(), patch.object(policy, "api", side_effect=api), patch.object(policy.time, "sleep"), self.assertRaisesRegex(policy.CoordinationRefusal, "inventory_incomplete_or_changed"):
            policy.canonical_selection(self.env())
        self.assertEqual(len(reads), 3)
        self.assertFalse(Path("ci-coordination-decision/coordination-decision.json").exists())

    def test_artifact_index_uses_one_deadline_for_both_native_commands(self):
        artifacts = [{"id": n, "name": "unrelated"} for n in range(101)]
        first = {"total_count": 101, "artifacts": artifacts[:100]}
        last = {"total_count": 101, "artifacts": artifacts[100:]}
        clock = [0]
        def command(*args, **kwargs):
            if "&page=2" in args[0][-1]:
                clock[0] = 46
                return json.dumps(last)
            clock[0] = 20
            return json.dumps(first)
        with patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), patch.object(policy.subprocess, "check_output", side_effect=command) as calls, self.assertRaisesRegex(policy.CoordinationRefusal, "inventory_incomplete_or_changed"):
            policy.coordination_artifact_index(self.repository, [self.runs[200], self.runs[201]])
        self.assertEqual([call.kwargs["timeout"] for call in calls.call_args_list], [45, 25])

    def test_artifact_index_hard_failures_are_not_retried(self):
        artifact = {"id": 1, "name": "ci-coordination-identity-200-1", "workflow_run": {"id": 200}}
        for scenario in ["exceeds bound", "invalid name", "duplicate identity", "API failure", "API timeout"]:
            response = {"total_count": 1, "artifacts": [copy.deepcopy(artifact)]}
            error = None
            if scenario == "exceeds bound": response["total_count"] = 10001
            if scenario == "invalid name": response["artifacts"][0]["name"] = []
            if scenario == "duplicate identity": response = {"total_count": 2, "artifacts": [artifact, dict(artifact, id=2)]}
            if scenario == "API failure": error = subprocess.CalledProcessError(1, "gh api")
            if scenario == "API timeout": error = subprocess.TimeoutExpired("gh api", 45)
            with self.subTest(scenario=scenario), patch.object(policy, "api", return_value=response, side_effect=error) as api, patch.object(policy.time, "sleep") as sleep, self.assertRaises((policy.CoordinationRefusal, subprocess.CalledProcessError, subprocess.TimeoutExpired)):
                policy.coordination_artifact_index(self.repository, [self.runs[200]])
            self.assertEqual(api.call_count, 2 if scenario == "exceeds bound" else 1)
            sleep.assert_not_called()

    def test_artifact_retry_cannot_publish_for_a_changed_run_attempt(self):
        self.failed_peer(300)
        reads = []
        def api(endpoint, **kwargs):
            if endpoint.endswith("actions/artifacts?per_page=100"):
                return {"total_count": 4800, "artifacts": []}
            result = copy.deepcopy(self.api(endpoint, **kwargs))
            if "/runs/300/artifacts?" in endpoint:
                reads.append(endpoint)
                if len(reads) == 1:
                    result["total_count"] += 1
                else:
                    self.runs[200]["run_attempt"] = 2
            return result
        with self.server(), patch.object(policy, "api", side_effect=api), patch.object(policy.time, "sleep"), self.assertRaisesRegex(policy.CoordinationRefusal, "current_run_is_not_trusted_attempt"):
            policy.canonical_selection(self.env())
        self.assertEqual(len(reads), 2)
        self.assertFalse(Path("ci-coordination-decision/coordination-decision.json").exists())

    def test_artifact_index_timeout_never_grants_execute_ownership(self):
        with self.server(), patch.object(policy, "coordination_artifact_index", side_effect=subprocess.TimeoutExpired("gh api", 45)), self.assertRaises(subprocess.TimeoutExpired):
            policy.canonical_selection(self.env())
        self.assertNotIn("ci-coordination-decision", self.artifacts[200])

    def test_failed_peer_without_identity_avoids_serial_per_run_artifact_lookup(self):
        self.runs[100]["conclusion"] = "failure"
        self.artifacts[100].clear()
        calls = []
        native_api = self.api
        def record(endpoint, **kwargs):
            calls.append(endpoint)
            return native_api(endpoint, **kwargs)
        with self.server(), patch.object(policy, "api", side_effect=record):
            self.assertEqual(policy.canonical_selection(self.env())["mode"], "execute")
        self.assertFalse(any("/runs/100/artifacts?" in endpoint for endpoint in calls))

    def test_indexed_failed_peer_identity_disappearing_refuses_new_ownership(self):
        self.runs[100]["conclusion"] = "failure"
        original = policy.coordination_identity
        def disappearance(repository, run, **kwargs):
            if run["id"] == 100:
                raise policy.MissingEvidence("identity absent from now-complete per-run inventory")
            return original(repository, run, **kwargs)
        with self.server(), patch.object(policy, "coordination_identity", side_effect=disappearance), self.assertRaisesRegex(policy.CoordinationRefusal, "coordination_index_changed"):
            policy.canonical_selection(self.env())
        self.assertNotIn("ci-coordination-decision", self.artifacts[200])

    def failed_peer(self, number, *, matching=False):
        run = copy.deepcopy(self.runs[100])
        sha = f"{number:040x}"
        run.update(id=number, event="push", head_branch="dev", head_sha=sha, conclusion="failure")
        self.runs[number] = run
        self.artifacts[number] = {}
        self.jobs[number] = []
        tree = self.tree if matching else "7" * 40
        self.commits[sha] = {"sha": sha, "tree": {"sha": tree}, "parents": [{"sha": "8" * 40}]}
        self.identity(number)["tree_sha"] = tree

    def test_historical_peer_reads_overlap_with_a_fixed_bound_and_validate_every_identity(self):
        peers = list(range(300, 308))
        for number in peers:
            self.failed_peer(number)
        original = policy.coordination_identity
        lock = threading.Lock()
        ready = threading.Event()
        active = peak = 0
        checked = []

        def identity(repository, run, **kwargs):
            nonlocal active, peak
            if run["id"] not in peers:
                return original(repository, run, **kwargs)
            with lock:
                active += 1
                peak = max(peak, active)
                if active == 4:
                    ready.set()
            try:
                self.assertTrue(ready.wait(3), "historical reads were serialized")
                result = original(repository, run, **kwargs)
                with lock:
                    checked.append(run["id"])
                return result
            finally:
                with lock:
                    active -= 1

        with self.server(), patch.object(policy, "coordination_identity", side_effect=identity):
            self.assertEqual(policy.canonical_selection(self.env())["mode"], "reuse")
        self.assertEqual(peak, 4)
        self.assertCountEqual(checked, peers)

    def test_matching_failed_peer_outside_the_scan_window_is_not_read(self):
        old = (datetime.datetime.now(datetime.timezone.utc) - policy.FAILED_PEER_WINDOW
               - datetime.timedelta(minutes=5)).isoformat()
        self.failed_peer(307, matching=True)
        self.runs[307].update(created_at=old, updated_at=old, run_started_at=old)
        downloads = []
        real = policy.coordination_identity
        def identity(repository, run, **kwargs):
            downloads.append(run["id"])
            return real(repository, run, **kwargs)
        with self.server(), patch.object(policy, "coordination_identity", side_effect=identity):
            self.assertNotEqual(policy.canonical_selection(self.env())["mode"], "refusal")
        self.assertNotIn(307, downloads)

    def test_matching_failed_peer_inside_the_scan_window_still_refuses(self):
        recent = (datetime.datetime.now(datetime.timezone.utc) - policy.FAILED_PEER_WINDOW
                  + datetime.timedelta(minutes=5)).isoformat()
        self.failed_peer(307, matching=True)
        self.runs[307].update(created_at=recent, updated_at=recent, run_started_at=recent)
        with self.server(), self.assertRaisesRegex(policy.CoordinationRefusal, "canonical_peer_unsuccessful_no_takeover"):
            policy.canonical_selection(self.env())

    def test_matching_failed_rerun_of_an_old_run_inside_the_scan_window_still_refuses(self):
        now = datetime.datetime.now(datetime.timezone.utc)
        old = (now - policy.FAILED_PEER_WINDOW - datetime.timedelta(days=1)).isoformat()
        for key in ("run_started_at", "updated_at"):
            with self.subTest(recent=key):
                self.setUp()
                self.failed_peer(307, matching=True)
                self.runs[307].update(created_at=old, run_started_at=old, updated_at=old)
                self.runs[307][key] = (now - datetime.timedelta(minutes=5)).isoformat()
                with self.server(), self.assertRaisesRegex(policy.CoordinationRefusal, "canonical_peer_unsuccessful_no_takeover"):
                    policy.canonical_selection(self.env())

    def test_parallel_historical_reads_still_refuse_a_matching_failed_peer(self):
        for number in range(300, 308):
            self.failed_peer(number, matching=number == 307)
        with self.server(), self.assertRaisesRegex(policy.CoordinationRefusal, "canonical_peer_unsuccessful_no_takeover"):
            policy.canonical_selection(self.env())
        self.assertNotIn("ci-coordination-decision", self.artifacts[200])

    def test_parallel_historical_reads_cannot_ignore_failed_identity_publication(self):
        for number in range(300, 308):
            self.failed_peer(number, matching=number == 307)
        self.jobs[307][0]["steps"][-1]["conclusion"] = "failure"
        with self.server(), self.assertRaisesRegex(policy.CoordinationRefusal, "identity_or_decision_step_not_successful"):
            policy.canonical_selection(self.env())
        self.assertNotIn("ci-coordination-decision", self.artifacts[200])

    def test_historical_refusal_does_not_submit_later_batches(self):
        peers = list(range(300, 340))
        for number in peers:
            self.failed_peer(number, matching=number == 300)
        original = policy.coordination_identity
        checked = []

        def identity(repository, run, **kwargs):
            checked.append(run["id"])
            return original(repository, run, **kwargs)

        with self.server(), patch.object(policy, "coordination_identity", side_effect=identity), self.assertRaisesRegex(policy.CoordinationRefusal, "canonical_peer_unsuccessful_no_takeover"):
            policy.canonical_selection(self.env())
        self.assertTrue(set(checked).intersection(peers))
        self.assertFalse(set(checked).intersection(peers[4:]))
        self.assertNotIn("ci-coordination-decision", self.artifacts[200])

    def test_current_identity_contradiction_rechecks_before_selecting(self):
        self.jobs[200][0].update(status="in_progress", conclusion="success")
        with self.server(), patch.object(policy.time, "sleep", side_effect=lambda _: self.jobs[200][0].update(status="completed")) as sleep:
            self.assertEqual(policy.canonical_selection(self.env())["mode"], "reuse")
        self.assertEqual(sleep.call_count, 1)

    def test_completed_identity_with_unsettled_step_records_selects_without_waiting(self):
        for status in ["pending", "in_progress"]:
            self.jobs[200][0]["steps"][0].update(status=status, conclusion=None)
            with self.subTest(status=status), self.server(), patch.object(policy.time, "sleep") as sleep:
                self.assertEqual(policy.canonical_selection(self.env())["mode"], "reuse")
            sleep.assert_not_called()

    def test_completed_identity_still_refuses_missing_or_explicitly_unsuccessful_steps(self):
        for scenario in ["missing", "skipped", "unsettled but terminal"]:
            self.jobs[200][0] = self.job(policy.IDENTITY_JOB, steps=policy.IDENTITY_STEPS)
            if scenario == "missing": self.jobs[200][0]["steps"].pop()
            if scenario == "skipped": self.jobs[200][0]["steps"][-1]["conclusion"] = "skipped"
            if scenario == "unsettled but terminal": self.jobs[200][0]["steps"][-1].update(status="completed", conclusion=None)
            with self.subTest(scenario=scenario), self.server(), patch.object(policy.time, "sleep") as sleep, self.assertRaisesRegex(policy.CoordinationRefusal, "identity_or_decision_step_not_successful"):
                policy.canonical_selection(self.env())
            self.assertNotIn("ci-coordination-decision", self.artifacts[200])
            # A missing or unconcluded step is re-read for a bounded minute; an explicit outcome is final at once.
            self.assertEqual(sleep.call_count, 0 if scenario == "skipped" else policy.STEP_SETTLE_READS - 1)

    def test_completed_identity_whose_step_record_appears_on_a_later_read_selects(self):
        # 8 Dec 2026: GitHub listed the finished identity job without its "Record" step for about a minute.
        self.jobs[200][0] = self.job(policy.IDENTITY_JOB, steps=policy.IDENTITY_STEPS)
        recorded = self.jobs[200][0]["steps"].pop(0)
        with self.server(), patch.object(policy.time, "sleep", side_effect=lambda _: self.jobs[200][0]["steps"].insert(0, recorded)) as sleep:
            self.assertEqual(policy.canonical_selection(self.env())["mode"], "reuse")
        self.assertEqual(sleep.call_count, 1)

    def test_decision_steps_are_re_read_until_settled_but_explicit_outcomes_refuse_at_once(self):
        settled = [self.job("Select CI scope", steps=policy.DECISION_STEPS)]
        missing = copy.deepcopy(settled)
        missing[0]["steps"].pop()
        pending = copy.deepcopy(settled)
        pending[0]["steps"][-1].update(status="completed", conclusion=None)
        failed = copy.deepcopy(settled)
        failed[0]["steps"][-1]["conclusion"] = "failure"
        run = {"id": 1, "run_attempt": 1}
        for unsettled in (missing, pending):
            with self.subTest(unsettled=unsettled[0]["steps"][-1:]), patch.object(policy, "run_jobs", side_effect=[unsettled, settled]) as reads, patch.object(policy.time, "sleep") as sleep:
                self.assertEqual(policy.settled_steps("rozine-rw/rozine", run, "Select CI scope", policy.DECISION_STEPS), settled)
            self.assertEqual((reads.call_count, sleep.call_count), (2, 1))
        with patch.object(policy, "run_jobs", return_value=missing) as reads, patch.object(policy.time, "sleep") as sleep, self.assertRaisesRegex(policy.StepsUnsettled, "identity_or_decision_step_not_successful"):
            policy.settled_steps("rozine-rw/rozine", run, "Select CI scope", policy.DECISION_STEPS)
        self.assertEqual((reads.call_count, sleep.call_count), (policy.STEP_SETTLE_READS, policy.STEP_SETTLE_READS - 1))
        with patch.object(policy, "run_jobs", return_value=failed) as reads, patch.object(policy.time, "sleep") as sleep, self.assertRaisesRegex(policy.CoordinationRefusal, "identity_or_decision_step_not_successful") as error:
            policy.settled_steps("rozine-rw/rozine", run, "Select CI scope", policy.DECISION_STEPS)
        self.assertNotIsInstance(error.exception, policy.StepsUnsettled)
        sleep.assert_not_called()

    def test_unsettled_decision_steps_are_not_treated_as_successful(self):
        jobs = [self.job("Select CI scope", steps=policy.DECISION_STEPS)]
        jobs[0]["steps"][-1].update(status="in_progress", conclusion=None)
        with self.assertRaisesRegex(policy.CoordinationRefusal, "identity_or_decision_step_not_successful"):
            policy.successful_steps(jobs, "Select CI scope", policy.DECISION_STEPS)

    def test_persistent_current_identity_contradiction_is_bounded_and_refuses(self):
        self.jobs[200][0].update(status="in_progress", conclusion="success")
        with self.server(), patch.object(policy.time, "sleep") as sleep, self.assertRaisesRegex(policy.CoordinationRefusal, "identity_job_status_inconsistent") as error:
            policy.canonical_selection(self.env())
        self.assertNotIsInstance(error.exception, policy.PublicationPending)
        self.assertEqual(sleep.call_count, 2)
        self.assertNotIn("ci-coordination-decision", self.artifacts[200])

    def test_terminal_historical_identity_job_cannot_escape_as_pending(self):
        self.runs[100]["conclusion"] = "failure"
        self.jobs[100][0].update(status="in_progress", conclusion=None)
        with self.server(), patch.object(policy.time, "sleep") as sleep, self.assertRaisesRegex(policy.CoordinationRefusal, "identity_job_status_inconsistent") as error:
            policy.canonical_selection(self.env())
        self.assertNotIsInstance(error.exception, policy.PublicationPending)
        self.assertEqual(sleep.call_count, 2)
        self.assertNotIn("ci-coordination-decision", self.artifacts[200])

    def test_historical_identity_recovery_still_blocks_matching_failed_peer(self):
        self.runs[100]["conclusion"] = "failure"
        self.jobs[100][0].update(status="in_progress", conclusion="success")
        with self.server(), patch.object(policy.time, "sleep", side_effect=lambda _: self.jobs[100][0].update(status="completed")), self.assertRaisesRegex(policy.CoordinationRefusal, "canonical_peer_unsuccessful_no_takeover"):
            policy.canonical_selection(self.env())
        self.assertNotIn("ci-coordination-decision", self.artifacts[200])

    def test_identity_status_retry_preserves_attempt_and_step_provenance(self):
        for scenario in ["attempt changed", "failed upload"]:
            self.runs[200]["run_attempt"] = 1
            self.jobs[200][0] = self.job(policy.IDENTITY_JOB, steps=policy.IDENTITY_STEPS)
            self.jobs[200][0].update(status="in_progress", conclusion="success")
            def transition(_):
                self.jobs[200][0]["status"] = "completed"
                if scenario == "attempt changed":
                    self.runs[200]["run_attempt"] = 2
                else:
                    self.jobs[200][0]["steps"][-1]["conclusion"] = "failure"
            reason = "run_or_attempt_changed" if scenario == "attempt changed" else "identity_or_decision_step_not_successful"
            with self.subTest(scenario=scenario), self.server(), patch.object(policy, "api", side_effect=lambda endpoint, **kwargs: copy.deepcopy(self.api(endpoint, **kwargs))), patch.object(policy.time, "sleep", side_effect=transition), self.assertRaisesRegex(policy.CoordinationRefusal, reason):
                policy.canonical_selection(self.env())
            self.assertNotIn("ci-coordination-decision", self.artifacts[200])

    def test_contradictory_status_never_retries_a_failed_publication_step(self):
        self.jobs[200][0].update(status="in_progress", conclusion="success")
        self.jobs[200][0]["steps"][-1]["conclusion"] = "failure"
        with self.server(), patch.object(policy.time, "sleep") as sleep, self.assertRaisesRegex(policy.CoordinationRefusal, "identity_or_decision_step_not_successful"):
            policy.canonical_selection(self.env())
        sleep.assert_not_called()
        self.assertNotIn("ci-coordination-decision", self.artifacts[200])

    def test_nonterminal_identity_with_failed_conclusion_never_waits_or_succeeds(self):
        for conclusion in ["failure", "cancelled", "skipped", "timed_out"]:
            self.jobs[200][0].update(status="in_progress", conclusion=conclusion)
            with self.subTest(conclusion=conclusion), self.server(), patch.object(policy.time, "sleep") as sleep, self.assertRaisesRegex(policy.CoordinationRefusal, "identity_or_decision_job_not_successful"):
                policy.canonical_selection(self.env())
            sleep.assert_not_called()

    def test_protocol_scope_native_tree_parents_and_publication_provenance_controls(self):
        original = copy.deepcopy((self.artifacts, self.commits, self.jobs))
        for scenario in ["scope", "protocol", "attempt", "repository", "native tree", "native parents", "failed identity upload", "malformed identity"]:
            identity = self.artifacts[201]["ci-coordination-identity"]
            if scenario == "scope": identity["scope"] = "full"
            if scenario == "protocol": identity["protocol"] = 2
            if scenario == "attempt": identity["run_attempt"] = "2"
            if scenario == "repository": identity["repository"] = "fork/repo"
            if scenario == "native tree": self.commits["e" * 40]["tree"]["sha"] = "f" * 40
            if scenario == "native parents": self.commits["e" * 40]["parents"].reverse()
            if scenario == "failed identity upload": self.jobs[201][0]["steps"][-1]["conclusion"] = "failure"
            if scenario == "malformed identity": self.artifacts[201]["ci-coordination-identity"] = []
            with self.subTest(scenario=scenario), self.server(), self.assertRaises((ValueError, TypeError)):
                policy.canonical_selection(self.env())
            self.artifacts, self.commits, self.jobs = copy.deepcopy(original)

    def test_refusal_diagnostics_do_not_emit_api_error_text_or_secrets(self):
        output = io.StringIO()
        with contextlib.redirect_stderr(output):
            policy.diagnostic("source_proof_not_usable", self.runs[100])
        self.assertEqual(output.getvalue(), "CI coordination: source_proof_not_usable run=100 attempt=1\n")

    def test_budget_includes_identity_and_consumer_wait_execution(self):
        jobs = [self.job(name) for name in [policy.IDENTITY_JOB, *policy.REUSE_JOBS]]
        self.assertEqual(budget.measure(jobs), (60, 20, 80))
        jobs[-1]["completed_at"] = "2026-10-07T09:09:40Z"
        with self.assertRaises(ValueError): policy.validate_completed_budget(jobs, reused=True)


    def test_matching_prefetched_hint_still_needs_fresh_source_validation(self):
        with self.server(), patch.object(policy, "validate_source", side_effect=ValueError("source changed after hint")) as fresh:
            self.assertEqual(policy.canonical_selection(self.env())["mode"], "execute")
        fresh.assert_called_once_with(self.repository, self.runs[100], self.tree, "poc")

    def test_pinned_and_full_source_reads_do_not_prefetch(self):
        for scope, extra in [("poc", {"SOURCE_RUN": "100", "SOURCE_ATTEMPT": "1"}), ("full", {})]:
            with self.subTest(scope=scope), self.server(), patch.object(policy, "source_proof_hints") as hints:
                self.assertEqual(policy.reusable_run(self.env(**extra), scope), "100" if scope == "poc" else "")
                hints.assert_not_called()

    def test_parallel_inventory_reanchors_all_metadata_even_when_count_and_ids_are_unchanged(self):
        artifacts = [{"id": n, "name": f"ci-coordination-identity-{n}-1", "workflow_run": {"id": n}} for n in range(1, 102)]
        base_reads = []
        def api(endpoint, **kwargs):
            if "&page=" in endpoint:
                return {"total_count": 101, "artifacts": copy.deepcopy(artifacts[100:])}
            base_reads.append(endpoint)
            first = copy.deepcopy(artifacts[:100])
            if len(base_reads) == 2:
                first[0]["workflow_run"]["id"] = 999
            return {"total_count": 101, "artifacts": first}
        with patch.object(policy, "api", side_effect=api):
            first = api("root")
            self.assertIsNone(policy.complete_global_coordination_artifacts(self.repository, first, lambda: 45))
        self.assertEqual(len(base_reads), 2)

    def test_parallel_inventory_covers_49_pages_with_at_most_four_readers(self):
        artifacts = [{"id": n, "name": f"ci-coordination-identity-{n}-1", "workflow_run": {"id": n}} for n in range(1, 4829)]
        barrier, lock = threading.Barrier(4), threading.Lock()
        active, peak, pages = [0], [0], []
        def api(endpoint, **kwargs):
            if "&page=" not in endpoint:
                return {"total_count": len(artifacts), "artifacts": artifacts[:100]}
            page = int(endpoint.rsplit("=", 1)[-1])
            with lock:
                active[0] += 1
                peak[0] = max(peak[0], active[0])
                pages.append(page)
            try:
                if page <= 5: barrier.wait(timeout=3)
                return {"total_count": len(artifacts), "artifacts": artifacts[(page - 1) * 100:page * 100]}
            finally:
                with lock: active[0] -= 1
        with patch.object(policy, "api", side_effect=api) as calls:
            result = policy.coordination_artifact_index(self.repository, [{"id": a["workflow_run"]["id"], "run_attempt": 1} for a in artifacts])
        self.assertEqual(result, {a["name"]: a for a in artifacts})
        self.assertEqual(sorted(pages), list(range(2, 50)))
        self.assertEqual((peak[0], active[0], calls.call_count), (4, 0, 50))


    def test_matching_hint_never_bypasses_the_newer_failed_run_guard(self):
        self.runs[202] = dict(self.runs[100], id=202, conclusion="failure")
        with self.server(), patch.object(policy, "validate_source") as fresh, patch.object(policy, "newer_run_blocks", side_effect=lambda repository, run, source, tree: run["id"] == 202) as newer, self.assertRaisesRegex(policy.CoordinationRefusal, "^newer_matching_run_blocks_reuse$"):
            policy.reusable_run(self.env(), "poc")
        fresh.assert_called_once_with(self.repository, self.runs[100], self.tree, "poc")
        self.assertTrue(any(call.args[1]["id"] == 202 for call in newer.call_args_list))

    def test_inventory_keeps_an_expired_real_parent_deadline_a_hard_refusal(self):
        token = policy._follower_read_deadline.set(99)
        try:
            with patch.object(policy.time, "monotonic", return_value=100), patch.object(policy, "api") as api, self.assertRaisesRegex(policy.CoordinationRefusal, "^follower_decision_publication_timeout$"):
                policy.coordination_artifact_index(self.repository, [self.runs[200], self.runs[201]])
            api.assert_not_called()
        finally:
            policy._follower_read_deadline.reset(token)

    def busy_repository_artifacts(self, *, unrelated=4800, uploads=True):
        """Native exact-name filtering, with unrelated newest-first pages moving."""
        endpoint = f"repos/{self.repository}/actions/artifacts?per_page=100"
        first = self.api(endpoint)
        base = copy.deepcopy(first["artifacts"])
        for page in range(2, (first["total_count"] + 99) // 100 + 1):
            base.extend(copy.deepcopy(self.api(f"{endpoint}&page={page}")["artifacts"]))
        self.assertEqual(len(base), first["total_count"])
        extra = [{"id": 10000 + n, "name": f"coverage-{n}", "workflow_run": {"id": 999}} for n in range(unrelated)]
        calls, epoch, lock = [], [0], threading.Lock()
        def api(endpoint, **kwargs):
            with lock:
                calls.append(endpoint)
                if "/actions/artifacts?" in endpoint and "&name=" not in endpoint:
                    epoch[0] += int(uploads)
                    revision = epoch[0]
                else:
                    revision = None
            if revision is not None:
                rows = ([{"id": 900000 + n, "name": f"new-coverage-{n}", "workflow_run": {"id": 999}} for n in range(revision)]
                        + base + extra)
                page = int(endpoint.split("&page=", 1)[1]) if "&page=" in endpoint else 1
                return {"total_count": len(rows), "artifacts": copy.deepcopy(rows[(page - 1) * 100:page * 100])}
            return copy.deepcopy(self.api(endpoint, **kwargs))
        return api, calls

    def test_busy_unrelated_uploads_leave_cli_selection_reuse_and_receipt_unchanged(self):
        for number in range(300, 318):
            self.failed_peer(number)
        api, calls = self.busy_repository_artifacts()
        with self.server(), patch.object(policy, "api", side_effect=api), patch.dict(policy.os.environ, self.env(
                GITHUB_EVENT_NAME="push", GITHUB_REF="refs/heads/dev", GITHUB_OUTPUT="scope-output"), clear=True), \
                patch.object(policy.sys, "argv", ["select-validation-scope.py"]), contextlib.redirect_stdout(io.StringIO()):
            policy.main()
            output = Path("scope-output").read_text()
            self.assertIn("scope=poc\nreused=true\nsource_run=100\nsource_attempt=1\n", output)
            decision = json.loads(Path("ci-coordination-decision/coordination-decision.json").read_text())
            self.assertEqual((decision["mode"], decision["source_run"], decision["run_id"]), ("reuse", "100", "200"))
        inventories = [e for e in calls if "/artifacts?" in e]
        scoped = [e for e in inventories if any(f"/runs/{n}/artifacts?" in e or f"&name=ci-coordination-identity-{n}-1" in e for n in range(300, 318))]
        self.assertEqual(len(scoped), 72)  # 18 runs × run/name × discovery/final refresh
        self.assertEqual(sum(e.endswith("actions/artifacts?per_page=100") for e in calls), 2)
        self.assertFalse(any("/actions/artifacts?" in e and "&page=" in e for e in calls))
        print("Busy CLI fixture: " + json.dumps({"failed_peers": 18, "unrelated_artifacts": 4800, "coordination_inventory_commands": len(scoped) + 2}))

    def test_busy_repository_request_bound_at_current_and_dense_scale(self):
        for peers in (0, 1, 18, 192):
            self.setUp()
            for number in range(300, 300 + peers):
                self.failed_peer(number)
            api, calls = self.busy_repository_artifacts(uploads=False)
            result, counts = self.measured_historical_selection(api_override=api)
            # The existing 100-source search horizon excludes the old success in
            # dense history; execution rather than stale reuse is mandatory.
            self.assertEqual((result[0], result[1]["mode"]), ("decision", "execute" if peers >= 100 else "reuse"))
            repository_total = self.api(f"repos/{self.repository}/actions/artifacts?per_page=100")["total_count"] + 4800
            pages = (repository_total + 99) // 100
            selected_cost = min(pages + int(pages > 1), 1 + 2 * peers) if peers else 0
            inventory_calls = [e for e in calls if "/artifacts?" in e and ("/runs/3" in e or "/runs/4" in e or "/actions/artifacts?" in e)]
            self.assertEqual(len(inventory_calls), 2 * selected_cost)
            self.assertLess(counts["total"], 700)
            self.assertGreaterEqual(counts["archives"], peers)
            print("Busy repository benchmark: " + json.dumps({"peers": peers, "repository_artifacts": repository_total, "coordination_inventory_commands": len(inventory_calls), **counts}, sort_keys=True))

    def test_scoped_filter_refuses_cross_run_duplicates_wrong_names_and_misbound_absence(self):
        for case in ("duplicate elsewhere", "wrong run", "wrong name", "missing run binding", "misbound absent identity"):
            self.setUp()
            self.failed_peer(300)
            if case == "misbound absent identity": self.artifacts[300].clear()
            native, _ = self.busy_repository_artifacts()
            def api(endpoint, **kwargs):
                result = native(endpoint, **kwargs)
                if "&name=ci-coordination-identity-300-1" in endpoint:
                    if case == "misbound absent identity":
                        result["artifacts"] = [{"id": 8888, "name": "ci-coordination-identity-300-1", "workflow_run": {"id": 301}}]
                    elif case == "duplicate elsewhere":
                        result["artifacts"].append(dict(result["artifacts"][0], id=8888, workflow_run={"id": 301}))
                    elif case == "wrong run": result["artifacts"][0]["workflow_run"]["id"] = 301
                    elif case == "wrong name": result["artifacts"][0]["name"] = "ci-coordination-identity-300-2"
                    else: result["artifacts"][0].pop("workflow_run")
                    result["total_count"] = len(result["artifacts"])
                return result
            with self.subTest(case=case), self.server(), patch.object(policy, "api", side_effect=api):
                with self.assertRaises(policy.CoordinationRefusal):
                    policy.canonical_selection(self.env())
                self.assertFalse(Path("ci-coordination-decision/coordination-decision.json").exists())

    def test_scoped_final_refresh_refuses_relevant_insert_remove_descriptor_and_run_size_changes(self):
        for case in ("publish absent", "delete", "replace id", "expiry", "size", "metadata", "run binding", "duplicate", "run inventory grows", "absent run inventory grows"):
            self.setUp()
            self.failed_peer(300)
            if case in ("publish absent", "absent run inventory grows"): self.artifacts[300].clear()
            native, _ = self.busy_repository_artifacts()
            reads = []
            def api(endpoint, **kwargs):
                result = native(endpoint, **kwargs)
                if "/runs/300/artifacts?" in endpoint: reads.append(endpoint)
                if len(reads) >= 2 and ("/runs/300/artifacts?" in endpoint or "&name=ci-coordination-identity-300-1" in endpoint):
                    row = next((a for a in result["artifacts"] if a["name"] == "ci-coordination-identity-300-1"), None)
                    if case == "publish absent": result["artifacts"].append({"id": 3000, "name": "ci-coordination-identity-300-1", "workflow_run": {"id": 300}, "expired": False, "size_in_bytes": 1024})
                    elif case == "delete": result["artifacts"].remove(row)
                    elif case == "replace id": row["id"] += 1
                    elif case == "expiry": row["expired"] = True
                    elif case == "size": row["size_in_bytes"] += 1
                    elif case == "metadata": row["updated_at"] = "changed"
                    elif case == "run binding": row["workflow_run"]["id"] = 301
                    elif case == "duplicate": result["artifacts"].append(dict(row, id=8888))
                    elif "/runs/300/artifacts?" in endpoint: result["artifacts"].append({"id": 8888, "name": "new-output", "workflow_run": {"id": 300}})
                    result["total_count"] = len(result["artifacts"])
                return result
            with self.subTest(case=case), self.server(), patch.object(policy, "api", side_effect=api):
                with self.assertRaises(policy.CoordinationRefusal):
                    policy.canonical_selection(self.env())
                self.assertFalse(Path("ci-coordination-decision/coordination-decision.json").exists())

    def test_scoped_reads_above_repository_bound_still_require_complete_run_scope(self):
        self.failed_peer(300)
        native, calls = self.busy_repository_artifacts(unrelated=20000)
        result, _ = self.measured_historical_selection(api_override=native)
        self.assertEqual((result[0], result[1]["mode"]), ("decision", "reuse"))
        self.assertFalse(any("/actions/artifacts?" in e and "&page=" in e for e in calls))

    def test_zero_failed_scope_reads_no_artifacts_and_rejects_invalid_scope_without_network(self):
        with patch.object(policy, "api") as api:
            self.assertEqual(policy.coordination_artifact_index(self.repository, []), {})
            for scope in ([{"id": True, "run_attempt": 1}], [{"id": 300, "run_attempt": 0}], [{"id": 300, "run_attempt": 1}] * 2):
                with self.assertRaisesRegex(policy.CoordinationRefusal, "invalid_run_scope"):
                    policy.coordination_artifact_index(self.repository, scope)
        api.assert_not_called()

    def test_scoped_inventory_keeps_four_readers_and_copies_parent_context(self):
        peers = list(range(300, 308))
        for number in peers: self.failed_peer(number)
        native, _ = self.busy_repository_artifacts()
        barrier, lock = threading.Barrier(4), threading.Lock()
        active, peak, calls = [0], [0], []
        def api(endpoint, **kwargs):
            self.assertEqual(policy._follower_read_deadline.get(), 500)
            with lock:
                calls.append(endpoint)
                active[0] += 1
                peak[0] = max(peak[0], active[0])
            try:
                if any(f"/runs/{n}/artifacts?" in endpoint for n in peers[:4]): barrier.wait(timeout=3)
                return native(endpoint, **kwargs)
            finally:
                with lock: active[0] -= 1
        token = policy._follower_read_deadline.set(500)
        try:
            with patch.object(policy.time, "monotonic", return_value=0), patch.object(policy, "api", side_effect=api):
                result = policy.coordination_artifact_index(self.repository, [self.runs[n] for n in peers])
            self.assertEqual(len(result), 8)
            self.assertEqual((peak[0], active[0], len(calls)), (4, 0, 17))
        finally:
            policy._follower_read_deadline.reset(token)

    def test_scoped_deadline_includes_estimate_run_and_exact_name_reads(self):
        descriptor = {"id": 1, "name": "ci-coordination-identity-200-1", "workflow_run": {"id": 200}}
        for parent, timeouts, reason in ((None, [45, 35, 10], "inventory_incomplete_or_changed"),
                                         (37, [37, 27, 2], "follower_decision_publication_timeout")):
            clock = [0]
            def command(*args, **kwargs):
                endpoint = args[0][-1]
                if "&name=" in endpoint:
                    clock[0] = 46
                    return json.dumps({"total_count": 1, "artifacts": [descriptor]})
                if "/runs/" in endpoint:
                    clock[0] = 35
                    return json.dumps({"total_count": 1, "artifacts": [descriptor]})
                clock[0] = 10
                return json.dumps({"total_count": 4800, "artifacts": []})
            token = policy._follower_read_deadline.set(parent)
            try:
                with self.subTest(parent=parent), patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), \
                        patch.object(policy.subprocess, "check_output", side_effect=command) as calls, \
                        self.assertRaisesRegex(policy.CoordinationRefusal, reason):
                    policy.coordination_artifact_index(self.repository, [self.runs[200]])
                self.assertEqual([call.kwargs["timeout"] for call in calls.call_args_list], timeouts)
            finally:
                policy._follower_read_deadline.reset(token)

    def test_scoped_fallback_cannot_restart_deadline_after_unstable_global_read(self):
        clock, scoped_timeouts = [0], []
        first = [{"id": n, "name": f"output-{n}", "workflow_run": {"id": 999}} for n in range(1, 101)]
        def api(endpoint, **kwargs):
            if "/runs/" in endpoint:
                scoped_timeouts.append(kwargs["timeout"])
                clock[0] = 46
                return {"total_count": 0, "artifacts": []}
            if "&page=" in endpoint:
                clock[0] = 40
                return {"total_count": 102, "artifacts": [{"id": 101, "name": "new-output", "workflow_run": {"id": 999}}]}
            clock[0] = 5
            return {"total_count": 101, "artifacts": first}
        with patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), patch.object(policy, "api", side_effect=api), \
                self.assertRaisesRegex(policy.CoordinationRefusal, "inventory_incomplete_or_changed"):
            policy.coordination_artifact_index(self.repository, [self.runs[200], self.runs[201]])
        self.assertTrue(scoped_timeouts)
        self.assertTrue(all(timeout <= 5 for timeout in scoped_timeouts))

    def test_unstable_cheaper_global_read_discards_descriptors_before_scoped_fallback(self):
        self.failed_peer(300)
        self.failed_peer(301)
        native = self.api
        global_reads = []
        def api(endpoint, **kwargs):
            if "/actions/artifacts?" in endpoint and "&name=" not in endpoint:
                global_reads.append(endpoint)
                if "&page=" in endpoint:
                    return {"total_count": 102, "artifacts": [{"id": 9999, "name": "moving-unrelated-output", "workflow_run": {"id": 999}}]}
                bad = {"id": 9998, "name": "ci-coordination-identity-300-1", "workflow_run": {"id": 300}, "expired": True}
                return {"total_count": 101, "artifacts": [bad, *[{"id": 10000 + n, "name": f"output-{n}", "workflow_run": {"id": 999}} for n in range(99)]]}
            return copy.deepcopy(native(endpoint, **kwargs))
        result, _ = self.measured_historical_selection(api_override=api)
        self.assertEqual((result[0], result[1]["mode"]), ("decision", "reuse"))
        self.assertEqual(len(global_reads), 4)  # one discarded two-page pass per snapshot

    def measured_historical_selection(self, *, legacy=False, api_override=None):
        """Compare the old per-peer read strategy against indexed reads."""
        counts = {"json": 0, "job_pages": 0, "archives": 0, "run_inventories": 0, "repository_pages": 0}
        lock = threading.Lock()
        native_identity = policy.coordination_identity

        def api(endpoint, **kwargs):
            with lock:
                counts["json"] += 1
                counts["run_inventories"] += int("/runs/" in endpoint and "/artifacts?" in endpoint)
                counts["repository_pages"] += int("/actions/artifacts?" in endpoint)
            result = api_override(endpoint, **kwargs) if api_override else self.api(endpoint, **kwargs)
            return copy.deepcopy(result)

        def pages(endpoint, **kwargs):
            result = self.pages(endpoint, **kwargs)
            with lock:
                counts["job_pages"] += len(result)
            return copy.deepcopy(result)

        def command(*args, **kwargs):
            if args[:2] == ("gh", "api"):
                with lock:
                    counts["archives"] += 1
            return self.command(*args, **kwargs)

        def identity(repository, run, **kwargs):
            return native_identity(repository, run, **({} if legacy else kwargs))

        final_read = contextlib.nullcontext() if not legacy else patch.object(policy, "revalidate_historical_inventory")
        with self.server(), patch.object(policy, "api", side_effect=api), patch.object(policy, "pages", side_effect=pages), patch.object(policy, "command", side_effect=command), patch.object(policy, "coordination_identity", side_effect=identity), final_read:
            try:
                result = ("decision", policy.canonical_selection(self.env()))
            except (ValueError, KeyError, TypeError, subprocess.SubprocessError) as error:
                self.assertFalse(Path("ci-coordination-decision/coordination-decision.json").exists())
                result = ("refusal", type(error).__name__, str(error))
        counts["total"] = counts["json"] + counts["job_pages"] + counts["archives"]
        return result, counts

    def test_historical_snapshot_measured_request_savings_and_small_history_cost(self):
        for peers in (0, 1, 8, 200):
            self.setUp()
            for number in range(300, 300 + peers):
                self.failed_peer(number)
            old, before = self.measured_historical_selection(legacy=True)
            new, after = self.measured_historical_selection()
            self.assertEqual(old, new)
            final_pages = after["repository_pages"] - before["repository_pages"]
            self.assertEqual(after["run_inventories"], before["run_inventories"] - peers)
            # Each unrelated peer also skips its jobs and attempt reads (#549).
            self.assertEqual(after["total"], before["total"] - 3 * peers + final_pages)
            self.assertEqual(after["archives"], before["archives"])
            print("Historical request fixture: " + json.dumps({"peers": peers, "old": before, "new": after}, sort_keys=True))

    def test_absent_historical_identity_costs_one_final_read_and_no_peer_download(self):
        self.failed_peer(300)
        self.artifacts[300].clear()
        old, before = self.measured_historical_selection(legacy=True)
        new, after = self.measured_historical_selection()
        self.assertEqual(old, new)
        self.assertEqual(after["total"], before["total"] + 1)
        self.assertEqual(after["archives"], before["archives"])

    def test_small_peer_set_with_large_inventory_reports_the_extra_final_page_cost(self):
        self.failed_peer(300)
        base = self.api(f"repos/{self.repository}/actions/artifacts?per_page=100")["artifacts"]
        rows = base + [{"id": 10000 + n, "name": f"unrelated-{n}", "workflow_run": {"id": 999}} for n in range(4800)]
        calls = []
        def api(endpoint, **kwargs):
            calls.append(endpoint)
            if endpoint.endswith("actions/artifacts?per_page=100"):
                return {"total_count": len(rows), "artifacts": rows[:100]}
            return self.api(endpoint, **kwargs)
        old, before = self.measured_historical_selection(legacy=True, api_override=api)
        calls.clear()
        new, after = self.measured_historical_selection(api_override=api)
        self.assertEqual(old, new)
        self.assertEqual((new[0], new[1]["mode"]), ("decision", "reuse"))
        self.assertEqual(after["total"], before["total"])
        self.assertFalse(any("/actions/artifacts?" in endpoint and "&page=" in endpoint for endpoint in calls))
        self.assertEqual(after["repository_pages"], 4)  # two estimates, two exact names
        print("Small-peer scoped fixture: " + json.dumps({"old": before, "new": after}, sort_keys=True))

    def test_indexed_reads_retain_the_original_per_run_thousand_artifact_bound(self):
        self.failed_peer(300)
        def api(endpoint, **kwargs):
            if endpoint.endswith("actions/artifacts?per_page=100"):
                return {"total_count": 4800, "artifacts": []}
            if "/runs/300/artifacts?" in endpoint:
                return {"total_count": 1001, "artifacts": []}
            return self.api(endpoint, **kwargs)
        result, _ = self.measured_historical_selection(api_override=api)
        self.assertEqual(result[0], "refusal")
        self.assertIn("coordination_artifact_inventory_exceeds_bound", result[2])

    def test_snapshot_static_decision_and_refusal_equivalence(self):
        cases = ("reuse", "execute", "matching tree", "wrong repository", "wrong run", "wrong attempt", "wrong sha",
                 "wrong native tree", "wrong native parents", "malformed", "missing job", "failed job", "skipped job",
                 "cancelled job", "pending job", "failed upload", "legacy source")
        for case in cases:
            self.setUp()
            # Job and attempt reads now run only for a peer on the same native tree
            # (#549): those cases use a matching peer so both paths still refuse.
            job_case = case in ("missing job", "failed job", "skipped job", "cancelled job", "pending job", "failed upload")
            self.failed_peer(300, matching=case == "matching tree" or job_case)
            proof = self.artifacts[300]["ci-coordination-identity"]
            if case == "execute": self.artifacts[100].pop("validation-tree")
            if case == "wrong repository": proof["repository"] = "fork/repo"
            if case == "wrong run": proof["run_id"] = "301"
            if case == "wrong attempt": proof["run_attempt"] = "2"
            if case == "wrong sha": proof["head_sha"] = "f" * 40
            if case == "wrong native tree": self.commits[proof["tested_sha"]]["tree"]["sha"] = "8" * 40
            if case == "wrong native parents":
                proof.update(tested_sha="6" * 40, base_sha="8" * 40, base_ref="dev", pull_number="300", event="pull_request")
                self.runs[300].update(event="pull_request", head_branch="feature")
                self.commits["6" * 40] = {"sha": "6" * 40, "tree": {"sha": proof["tree_sha"]}, "parents": [{"sha": proof["head_sha"]}, {"sha": proof["base_sha"]}]}
            if case == "malformed": self.artifacts[300]["ci-coordination-identity"] = {}
            if case == "missing job": self.jobs[300].clear()
            if case in ("failed job", "skipped job", "cancelled job"):
                self.jobs[300][0]["conclusion"] = {"failed job": "failure", "skipped job": "skipped", "cancelled job": "cancelled"}[case]
            if case == "pending job": self.jobs[300][0].update(status="in_progress", conclusion=None)
            if case == "failed upload": self.jobs[300][0]["steps"][-1]["conclusion"] = "failure"
            if case == "legacy source":
                self.artifacts[100]["validation-tree"]["required_jobs"] = [name for name in policy.POC_JOBS if name != policy.STATIC_JOB]
            with self.subTest(case=case):
                old, _ = self.measured_historical_selection(legacy=True)
                new, _ = self.measured_historical_selection()
                self.assertEqual(old, new)
                self.assertEqual(new[0], "decision" if case in ("reuse", "execute", "legacy source") else "refusal")

    def test_final_complete_inventory_detects_relevant_changes_with_stable_count(self):
        for case in ("delete", "replace id", "expire", "resize", "metadata", "run binding", "duplicate", "publish absent", "run inventory grows"):
            self.setUp()
            self.failed_peer(300)
            if case == "publish absent": self.artifacts[300].clear()
            reads = 0
            def api(endpoint, **kwargs):
                nonlocal reads
                result = copy.deepcopy(self.api(endpoint, **kwargs))
                if "/actions/artifacts?" in endpoint:
                    reads += 1
                    if reads > 1:
                        name = "ci-coordination-identity-300-1"
                        row = next((a for a in result["artifacts"] if a["name"] == name), None)
                        if case == "delete": result["artifacts"].remove(row)
                        if case == "replace id": row["id"] += 1
                        if case == "expire": row["expired"] = True
                        if case == "resize": row["size_in_bytes"] += 1
                        if case == "metadata": row["updated_at"] = "changed"
                        if case == "run binding": row["workflow_run"]["id"] = 301
                        if case == "duplicate": result["artifacts"].append(dict(row, id=9999))
                        if case == "publish absent": result["artifacts"].append({"id": 3000, "name": name, "workflow_run": {"id": 300}, "expired": False, "size_in_bytes": 1024})
                        if case == "run inventory grows": result["artifacts"].append({"id": 9999, "name": "unrelated-historical-artifact", "workflow_run": {"id": 300}})
                        result["total_count"] = len(result["artifacts"])
                return result
            with self.subTest(case=case):
                result, _ = self.measured_historical_selection(api_override=api)
                self.assertEqual(result[0], "refusal")
                self.assertEqual(reads, 2)

    def test_final_inventory_does_not_invalidate_unrelated_publication(self):
        self.failed_peer(300)
        reads = 0
        def api(endpoint, **kwargs):
            nonlocal reads
            result = copy.deepcopy(self.api(endpoint, **kwargs))
            if "/actions/artifacts?" in endpoint and "&name=" not in endpoint:
                reads += 1
                if reads > 1:
                    result["artifacts"].append({"id": 9999, "name": "unrelated-new-publication", "workflow_run": {"id": 999}})
                    result["total_count"] += 1
            return result
        result, _ = self.measured_historical_selection(api_override=api)
        self.assertEqual(result[0], "decision")

    def test_indexed_descriptor_still_rejects_expiry_invalid_id_size_and_run_binding(self):
        for key, value in (("expired", True), ("id", 0), ("id", True), ("size_in_bytes", 0), ("size_in_bytes", 1024 * 1024 + 1), ("workflow_run", {"id": 301})):
            self.setUp()
            self.failed_peer(300)
            def api(endpoint, **kwargs):
                result = copy.deepcopy(self.api(endpoint, **kwargs))
                if "/actions/artifacts?" in endpoint:
                    next(a for a in result["artifacts"] if a["name"] == "ci-coordination-identity-300-1")[key] = value
                return result
            with self.subTest(key=key, value=value):
                result, _ = self.measured_historical_selection(api_override=api)
                self.assertEqual(result[0], "refusal")

    def test_final_inventory_hard_errors_are_not_retried_or_converted_to_execution(self):
        for error in (subprocess.CalledProcessError(1, "gh api", stderr="HTTP 403 rate limit"),
                      subprocess.CalledProcessError(1, "gh api", stderr="HTTP 503"), subprocess.TimeoutExpired("gh api", 45)):
            self.setUp()
            self.failed_peer(300)
            reads = 0
            def api(endpoint, **kwargs):
                nonlocal reads
                if "/actions/artifacts?" in endpoint:
                    reads += 1
                    if reads == 2: raise error
                return self.api(endpoint, **kwargs)
            with self.subTest(error=type(error).__name__):
                result, _ = self.measured_historical_selection(api_override=api)
                self.assertEqual(result[0], "refusal")
                self.assertEqual(reads, 2)

    def test_historical_native_attempt_and_jobs_are_still_read_fresh(self):
        for case in ("attempt", "jobs"):
            self.setUp()
            self.failed_peer(300, matching=True)
            def api(endpoint, **kwargs):
                result = copy.deepcopy(self.api(endpoint, **kwargs))
                if endpoint.endswith("/runs/300") and case == "attempt": result["run_attempt"] = 2
                return result
            if case == "jobs": self.jobs[300][0]["steps"][-1]["conclusion"] = "failure"
            with self.subTest(case=case):
                result, _ = self.measured_historical_selection(api_override=api)
                self.assertEqual(result[0], "refusal")
                self.assertNotIn("canonical_peer_unsuccessful", result[2])

    def test_failed_peer_on_another_native_tree_skips_job_and_attempt_reads(self):
        for case in ("attempt", "jobs", "valid"):
            self.setUp()
            self.failed_peer(300)
            reads = []
            def api(endpoint, **kwargs):
                if endpoint.endswith("/runs/300") or "/runs/300/attempts/" in endpoint: reads.append(endpoint)
                result = copy.deepcopy(self.api(endpoint, **kwargs))
                if endpoint.endswith("/runs/300") and case == "attempt": result["run_attempt"] = 2
                return result
            if case == "jobs": self.jobs[300][0]["steps"][-1]["conclusion"] = "failure"
            with self.subTest(case=case):
                result, counts = self.measured_historical_selection(api_override=api)
                self.assertEqual(result[0], "decision")
                self.assertEqual(reads, [])

    def test_failed_peer_with_a_forged_native_tree_still_refuses(self):
        self.failed_peer(300)
        proof = self.artifacts[300]["ci-coordination-identity"]
        proof["tree_sha"] = self.tree
        result, _ = self.measured_historical_selection()
        self.assertEqual(result[0], "refusal")
        self.assertIn("coordination_identity_native_tree_mismatch", result[2])

    def test_final_multipage_comparison_detects_changed_metadata_off_first_page(self):
        for number in range(300, 500):
            self.failed_peer(number)
        base_reads = 0
        def api(endpoint, **kwargs):
            nonlocal base_reads
            result = copy.deepcopy(self.api(endpoint, **kwargs))
            if "/actions/artifacts?" in endpoint:
                if "&page=" not in endpoint: base_reads += 1
                if base_reads >= 3:
                    for item in result["artifacts"]:
                        if item["name"] == "ci-coordination-identity-499-1":
                            item["size_in_bytes"] += 1
            return result
        result, counts = self.measured_historical_selection(api_override=api)
        self.assertEqual(result[0], "refusal")
        self.assertIn("coordination_inventory_changed_before_decision", result[2])
        self.assertEqual(counts["repository_pages"], 8)
        self.assertEqual(base_reads, 4)

    def test_incomplete_final_inventory_cannot_prove_unchanged_absence(self):
        self.failed_peer(300)
        self.artifacts[300].clear()
        reads = 0
        def api(endpoint, **kwargs):
            nonlocal reads
            result = copy.deepcopy(self.api(endpoint, **kwargs))
            if "/actions/artifacts?" in endpoint:
                reads += 1
                if reads > 1: result["total_count"] += 1
            return result
        with patch.object(policy.time, "sleep"):
            result, _ = self.measured_historical_selection(api_override=api)
        self.assertEqual(result[0], "refusal")
        self.assertEqual(reads, 5)  # Initial global read, discarded final global read, three scoped name attempts.

    def test_final_comparison_keeps_current_attempt_recheck_after_inventory(self):
        self.failed_peer(300)
        inventory_reads = 0
        def api(endpoint, **kwargs):
            nonlocal inventory_reads
            result = copy.deepcopy(self.api(endpoint, **kwargs))
            if "/actions/artifacts?" in endpoint: inventory_reads += 1
            if endpoint.endswith("/runs/200") and inventory_reads >= 2: result["run_attempt"] = 2
            return result
        result, _ = self.measured_historical_selection(api_override=api)
        self.assertEqual(result[0], "refusal")
        self.assertIn("run_or_attempt_changed", result[2])

    def test_historical_archive_http_failures_remain_hard_refusals_without_retry(self):
        self.failed_peer(300)
        for error in (subprocess.CalledProcessError(1, "gh api", stderr="HTTP 403 rate limit PRIVATE"),
                      subprocess.CalledProcessError(1, "gh api", stderr="HTTP 503 PRIVATE"), subprocess.TimeoutExpired("gh api", 45)):
            calls = []
            def command(*args, **kwargs):
                if args[:2] == ("gh", "api") and "/artifacts/3000/zip" in args[2]:
                    calls.append(args)
                    raise error
                return self.command(*args, **kwargs)
            with self.subTest(error=type(error).__name__), self.server(), patch.object(policy, "command", side_effect=command), self.assertRaises(type(error)):
                policy.canonical_selection(self.env())
            self.assertEqual(len(calls), 1)

    def test_descriptor_index_is_an_independent_snapshot_of_response_metadata(self):
        row = {"id": 1, "name": "ci-coordination-identity-300-1", "workflow_run": {"id": 300}, "expired": False, "size_in_bytes": 1024}
        with patch.object(policy, "api", return_value={"total_count": 1, "artifacts": [row]}):
            index = policy.coordination_artifact_index(self.repository, [{"id": 300, "run_attempt": 1}])
        row["workflow_run"]["id"] = 301
        row["size_in_bytes"] = 0
        self.assertEqual(index[row["name"]]["workflow_run"]["id"], 300)
        self.assertEqual(index[row["name"]]["size_in_bytes"], 1024)


class LookupCounterTests(unittest.TestCase):
    def test_numeric_metrics_distinguish_commands_pages_archives_and_failures(self):
        secret = "PRIVATE_SIGNED_URL_TOKEN"
        error = subprocess.CalledProcessError(1, ["gh", "api", secret], stderr=f"rate limit {secret} (HTTP 403)")
        output = io.StringIO()
        with patch.dict(policy._lookup_counts, {}, clear=True), patch.object(policy.subprocess, "check_output", side_effect=['{}', '[{}, {}]', b'zip', error]), contextlib.redirect_stderr(output):
            self.assertEqual(policy.api(secret), {})
            self.assertEqual(policy.pages(secret), [{}, {}])
            self.assertEqual(policy.command("gh", "api", secret, binary=True), b'zip')
            with patch.object(policy, "select_scope", side_effect=lambda: policy.api(secret)), self.assertRaises(subprocess.CalledProcessError):
                policy.main()
            self.assertEqual(policy._lookup_counts, {"api_commands": 4, "json_response_pages": 3, "archive_commands": 1})
        self.assertNotIn(secret, output.getvalue())
        metrics = json.loads(output.getvalue().split("CI lookup counts: ")[1])
        self.assertTrue(all(type(value) is int and value >= 0 for value in metrics.values()))

    def test_concurrent_counters_are_exact_and_emit_only_fixed_numeric_fields(self):
        with patch.dict(policy._lookup_counts, {}, clear=True):
            threads = [threading.Thread(target=lambda: [policy.count_lookup("api_commands") for _ in range(1000)]) for _ in range(4)]
            for thread in threads: thread.start()
            for thread in threads: thread.join()
            self.assertEqual(policy._lookup_counts, {"api_commands": 4000})


class ArtifactIdDownloadTests(unittest.TestCase):
    repository = "rozine-rw/rozine"
    source_run = {"id": 123, "run_attempt": 2}

    def inventory(self, prefix="validation-tree"):
        return {"total_count": 1, "artifacts": [
            {"id": 456, "name": f"{prefix}-123-2", "expired": False, "size_in_bytes": 1024}
        ]}

    def test_each_proof_kind_downloads_the_inventoried_id_without_a_name_lookup(self):
        cases = {"validation-tree": "tested-tree.json", "pr-merge-identity": "merge-identity.json",
                 "ci-coordination-identity": "coordination-identity.json", "ci-coordination-decision": "coordination-decision.json"}
        proof = {"repository": self.repository, "run_id": "123", "run_attempt": "2"}
        for prefix, filename in cases.items():
            with self.subTest(prefix=prefix), patch.object(policy, "api", return_value=self.inventory(prefix)) as inventory, patch.object(policy, "command", return_value=zipped_proof(filename, proof)) as transport:
                self.assertEqual(policy.download_evidence(self.repository, self.source_run, prefix), proof)
            inventory.assert_called_once_with("repos/rozine-rw/rozine/actions/runs/123/artifacts?per_page=100")
            transport.assert_called_once_with("gh", "api", "repos/rozine-rw/rozine/actions/artifacts/456/zip", binary=True)

    def test_absent_duplicate_expired_or_invalid_id_never_starts_archive_download(self):
        for scenario in ["absent", "duplicate", "expired", "zero", "negative", "boolean", "string"]:
            inventory = self.inventory()
            if scenario == "absent": inventory = {"total_count": 0, "artifacts": []}
            if scenario == "duplicate":
                inventory["artifacts"].append(dict(inventory["artifacts"][0], id=457))
                inventory["total_count"] = 2
            if scenario == "expired": inventory["artifacts"][0]["expired"] = True
            values = {"zero": 0, "negative": -1, "boolean": True, "string": "456/../../other"}
            if scenario in values: inventory["artifacts"][0]["id"] = values[scenario]
            with self.subTest(scenario=scenario), patch.object(policy, "api", return_value=inventory), patch.object(policy, "command") as transport, self.assertRaises(ValueError):
                policy.download_evidence(self.repository, self.source_run)
            transport.assert_not_called()

    def test_unreadable_missing_duplicate_malformed_and_nonobject_proofs_refuse(self):
        duplicate = io.BytesIO()
        with zipfile.ZipFile(duplicate, "w") as archive:
            archive.writestr("tested-tree.json", "{}")
            with self.assertWarns(UserWarning): archive.writestr("tested-tree.json", "{}")
        cases = {"not zip": b"not a zip", "missing": zipped_proof("other.json", {}),
                 "duplicate": duplicate.getvalue(), "bad json": zipped_proof("tested-tree.json", "not json"),
                 "nonobject": zipped_proof("tested-tree.json", []), "bad utf8": zipped_proof("tested-tree.json", b"\xff")}
        for scenario, body in cases.items():
            with self.subTest(scenario=scenario), patch.object(policy, "api", return_value=self.inventory()), patch.object(policy, "command", return_value=body), self.assertRaises(ValueError):
                policy.download_evidence(self.repository, self.source_run)

    def test_archive_and_uncompressed_file_sizes_are_bounded(self):
        for size in [None, 0, -1, True, "1024", policy.MAX_EVIDENCE_BYTES + 1]:
            inventory = self.inventory()
            inventory["artifacts"][0]["size_in_bytes"] = size
            with self.subTest(size=size), patch.object(policy, "api", return_value=inventory), patch.object(policy, "command") as transport, self.assertRaisesRegex(ValueError, "bounded proof size"):
                policy.download_evidence(self.repository, self.source_run)
            transport.assert_not_called()
        inflated = io.BytesIO()
        with zipfile.ZipFile(inflated, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            archive.writestr("tested-tree.json", " " * (policy.MAX_EVIDENCE_BYTES + 1))
        for body in [b"x" * (policy.MAX_EVIDENCE_BYTES + 1), inflated.getvalue()]:
            with self.subTest(length=len(body)), patch.object(policy, "api", return_value=self.inventory()), patch.object(policy, "command", return_value=body), self.assertRaisesRegex(ValueError, "bounded proof size"):
                policy.download_evidence(self.repository, self.source_run)

    def test_archive_is_read_in_memory_without_extracting_other_members(self):
        output = io.BytesIO()
        with zipfile.ZipFile(output, "w") as archive:
            archive.writestr("../unexpected", "must not be extracted")
            archive.writestr("tested-tree.json", '{"run_id":"123"}')
        with patch.object(policy, "api", return_value=self.inventory()), patch.object(policy, "command", return_value=output.getvalue()), patch.object(policy.zipfile.ZipFile, "extractall", side_effect=AssertionError("must not extract")), patch.object(policy.zipfile.ZipFile, "extract", side_effect=AssertionError("must not extract")):
            self.assertEqual(policy.download_evidence(self.repository, self.source_run), {"run_id": "123"})

    def test_archive_transport_failure_remains_a_failure(self):
        for error in [subprocess.CalledProcessError(1, "gh api"), subprocess.TimeoutExpired("gh api", 2)]:
            with self.subTest(error=type(error).__name__), patch.object(policy, "api", return_value=self.inventory()), patch.object(policy, "command", side_effect=error), self.assertRaises(type(error)):
                policy.download_evidence(self.repository, self.source_run)

    def test_binary_native_command_preserves_bytes_and_parent_deadline(self):
        payload = b"  PK\x00\xff\n"
        token = policy._follower_read_deadline.set(103)
        try:
            with patch.object(policy.time, "monotonic", return_value=100), patch.object(policy.subprocess, "check_output", return_value=payload) as native:
                self.assertEqual(policy.command("gh", "api", "archive", binary=True), payload)
            self.assertFalse(native.call_args.kwargs["text"])
            self.assertEqual(native.call_args.kwargs["timeout"], 3)
        finally:
            policy._follower_read_deadline.reset(token)

    def test_binary_native_timeout_and_late_success_cannot_escape_parent_cap(self):
        clock = [100]
        def native(*args, **kwargs):
            self.assertEqual(kwargs["timeout"], 3)
            clock[0] = 104
            return b"PK"
        token = policy._follower_read_deadline.set(103)
        try:
            with patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), patch.object(policy.subprocess, "check_output", side_effect=native), self.assertRaisesRegex(policy.CoordinationRefusal, "follower_decision_publication_timeout"):
                policy.command("gh", "api", "archive", binary=True)
        finally:
            policy._follower_read_deadline.reset(token)

    def test_binary_api_errors_keep_safe_classification_without_secret_output(self):
        error = subprocess.CalledProcessError(1, "gh api", stderr=b"Authorization: Bearer private_secret rate limit (HTTP 403)")
        output = io.StringIO()
        with patch.object(policy.subprocess, "check_output", side_effect=error), contextlib.redirect_stderr(output), self.assertRaises(subprocess.CalledProcessError):
            policy.command("gh", "api", "archive", binary=True)
        self.assertIn('"classification": "rate_limit"', output.getvalue())
        self.assertNotIn("private_secret", output.getvalue())


class SourceProofHintTests(unittest.TestCase):
    def test_positive_source_cannot_return_after_cleanup_expires_real_parent(self):
        clock = [0]
        class SlowCleanupExecutor(policy.ThreadPoolExecutor):
            def shutdown(self, wait=True, *, cancel_futures=False):
                super().shutdown(wait=wait, cancel_futures=cancel_futures)
                clock[0] = 31
        runs = [{"id": n, "status": "completed", "conclusion": "success", "run_attempt": 1,
                 "created_at": "2026-10-17T00:00:00Z"} for n in range(4)]
        env = {"GITHUB_REPOSITORY": "rozine-rw/rozine", "GITHUB_SHA": "c" * 40, "GITHUB_RUN_ID": "999"}
        token = policy._follower_read_deadline.set(30)
        try:
            with patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), patch.object(policy, "ThreadPoolExecutor", SlowCleanupExecutor), patch.object(policy, "command", side_effect=lambda *args: "d" * 40 if args[-1] == "HEAD^{tree}" else "c" * 40), patch.object(policy, "api", return_value={"id": 7}), patch.object(policy, "workflow_history", return_value=runs), patch.object(policy, "trusted_run", return_value=True), patch.object(policy, "pending_follower_ids", return_value=set()), patch.object(policy, "download_evidence", return_value={"tree_sha": "d" * 40, "scope": "poc"}), patch.object(policy, "newer_run_blocks", return_value=False), patch.object(policy, "validate_source") as fresh, self.assertRaisesRegex(policy.CoordinationRefusal, "^follower_decision_publication_timeout$"):
                policy.reusable_run(env, "poc")
            fresh.assert_called_once()
            self.assertEqual(policy._follower_read_deadline.get(), 30)
        finally:
            policy._follower_read_deadline.reset(token)

    def test_original_hundred_run_window_is_not_widened_when_failures_are_filtered(self):
        repository = "rozine-rw/rozine"
        runs = [{"id": n, "status": "completed", "conclusion": "failure" if n == 10 else "success", "run_attempt": 1,
                 "workflow_id": 7, "path": ".github/workflows/tests.yml", "head_repository": {"full_name": repository},
                 "event": "push", "created_at": "2026-10-17T00:00:00Z"} for n in range(105)]
        seen = []
        def hints(repository, candidates, deadline):
            seen.extend(source["id"] for source in candidates)
            return ((source, {"tree_sha": "e" * 40, "scope": "poc"}) for source in candidates)
        env = {"GITHUB_REPOSITORY": repository, "GITHUB_SHA": "c" * 40, "GITHUB_RUN_ID": "999"}
        with patch.object(policy, "command", side_effect=lambda *args: "d" * 40 if args[-1] == "HEAD^{tree}" else "c" * 40), patch.object(policy, "api", return_value={"id": 7}), patch.object(policy, "workflow_history", return_value=runs), patch.object(policy, "source_proof_hints", side_effect=hints), patch.object(policy, "validate_source") as fresh:
            self.assertEqual(policy.reusable_run(env, "poc"), "")
        self.assertEqual(seen, [n for n in range(104, 4, -1) if n != 10])
        fresh.assert_not_called()

    def test_four_bounded_readers_preserve_candidate_order_despite_completion_order(self):
        barrier, lock = threading.Barrier(4), threading.Lock()
        active, peak = [0], [0]
        candidates = [{"id": n} for n in range(12)]
        def download(repository, run):
            with lock:
                active[0] += 1
                peak[0] = max(peak[0], active[0])
            try:
                if run["id"] < 4: barrier.wait(timeout=3)
                return {"run_id": str(run["id"])}
            finally:
                with lock: active[0] -= 1
        with patch.object(policy, "download_evidence", side_effect=download):
            result = list(policy.source_proof_hints("repo", candidates, policy.time.monotonic() + 5))
        self.assertEqual([source["id"] for source, _ in result], list(range(12)))
        self.assertEqual([proof["run_id"] for _, proof in result], list(map(str, range(12))))
        self.assertEqual((peak[0], active[0]), (4, 0))

    def test_hint_errors_are_only_unusable_positives_and_do_not_leak_context(self):
        errors = [OSError("offline"), subprocess.TimeoutExpired("gh", 1), ValueError("malformed"), KeyError("missing"), TypeError("bad"), AttributeError("bad")]
        def download(repository, run):
            if run["id"] < len(errors): raise errors[run["id"]]
            return {"run_id": "valid hint"}
        with patch.object(policy, "download_evidence", side_effect=download):
            result = list(policy.source_proof_hints("repo", [{"id": n} for n in range(7)], policy.time.monotonic() + 5))
        self.assertEqual([hint for _, hint in result], [None] * 6 + [{"run_id": "valid hint"}])
        self.assertIsNone(policy._follower_read_deadline.get())

    def test_shorter_parent_deadline_is_inherited_per_worker_and_reset_in_caller(self):
        parent = policy.time.monotonic() + 4
        caps, lock = [], threading.Lock()
        def download(repository, run):
            with lock: caps.append(policy._follower_read_deadline.get())
            return {"run_id": str(run["id"])}
        token = policy._follower_read_deadline.set(parent)
        try:
            with patch.object(policy, "download_evidence", side_effect=download):
                self.assertEqual(len(list(policy.source_proof_hints("repo", [{"id": n} for n in range(8)], parent + 10))), 8)
            self.assertEqual(caps, [parent] * 8)
            self.assertEqual(policy._follower_read_deadline.get(), parent)
        finally:
            policy._follower_read_deadline.reset(token)

    def test_expired_real_parent_deadline_cannot_become_execute_fallback(self):
        token = policy._follower_read_deadline.set(99)
        try:
            with patch.object(policy.time, "monotonic", return_value=100), patch.object(policy, "download_evidence", return_value={}), self.assertRaisesRegex(policy.CoordinationRefusal, "^follower_decision_publication_timeout$"):
                list(policy.source_proof_hints("repo", [{"id": 1}], 145))
            self.assertEqual(policy._follower_read_deadline.get(), 99)
        finally:
            policy._follower_read_deadline.reset(token)

    def test_shared_lookup_cap_bounds_native_command_and_rejects_late_success(self):
        clock, timeouts = [0], []
        def command(*args, **kwargs):
            timeouts.append(kwargs["timeout"])
            clock[0] = 46
            return "{}"
        def download(repository, run):
            return json.loads(policy.command("gh", "api", "positive-proof"))
        with patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), patch.object(policy.subprocess, "check_output", side_effect=command), patch.object(policy, "download_evidence", side_effect=download):
            self.assertEqual(list(policy.source_proof_hints("repo", [{"id": 1}], 45)), [])
        self.assertEqual(timeouts, [45])
        self.assertIsNone(policy._follower_read_deadline.get())

    def test_early_consumer_close_stops_prefetch_and_joins_all_started_readers(self):
        calls, lock = [], threading.Lock()
        def download(repository, run):
            with lock: calls.append(run["id"])
            return {"run_id": str(run["id"])}
        with patch.object(policy, "download_evidence", side_effect=download):
            hints = policy.source_proof_hints("repo", [{"id": n} for n in range(100)], policy.time.monotonic() + 5)
            self.assertEqual(next(hints)[0]["id"], 0)
            hints.close()
            stopped = len(calls)
        self.assertLessEqual(stopped, 4)
        self.assertEqual(len(calls), stopped)


class WorkflowQueueCompatibilityTests(unittest.TestCase):
    def test_only_documented_queue_nodes_can_resolve_old_actionlint_diagnostic(self):
        path = Path('.github/workflows/tests.yml')
        lines = path.read_text().splitlines()
        numbers = [index + 1 for index, line in enumerate(lines) if line.strip() == 'queue: max']
        self.assertEqual(len(numbers), 2)
        errors = [{"filepath": str(path), "line": number, "kind": "syntax-check", "message": lint.QUEUE_ERROR} for number in numbers]
        self.assertEqual(lint.remaining_errors(json.dumps(errors), 1, path), [])
        for scenario in ["other diagnostic", "other file", "wrong position", "other error kind"]:
            error = dict(errors[0])
            if scenario == "other diagnostic": error['message'] = 'invalid expression or unknown action'
            if scenario == "other file": error['filepath'] = '.github/workflows/deploy-prod.yml'
            if scenario == "wrong position": error['line'] = 1
            if scenario == "other error kind": error['kind'] = 'expression'
            with self.subTest(scenario=scenario):
                self.assertEqual(lint.remaining_errors(json.dumps([error]), 1, path), [error])

    def test_canceling_invalid_value_and_unexpected_context_are_never_accepted(self):
        for block in ['concurrency:\n  group: x\n  cancel-in-progress: true\n  queue: max',
                      'concurrency:\n  group: x\n  cancel-in-progress: false\n  queue: invalid',
                      'jobs:\n  unrelated:\n    concurrency:\n      group: x\n      cancel-in-progress: false\n      queue: max']:
            with self.subTest(block=block):
                self.assertFalse(lint.valid_queue_node(block.splitlines(), len(block.splitlines())))

    def test_malformed_output_or_tool_failure_cannot_become_lint_success(self):
        for output, code in [('not json', 1), ('{}', 1), ('[]', 1), ('[]', 2), ('[{}]', 1)]:
            with self.subTest(output=output, code=code), self.assertRaises(ValueError):
                lint.remaining_errors(output, code, Path('.github/workflows/tests.yml'))



class FreshCompleteRecoveryTests(NativeCoordinationFixture):
    def setUp(self):
        super().setUp()
        now = datetime.datetime.now(datetime.timezone.utc)
        self.started = (now - datetime.timedelta(seconds=5)).isoformat()
        self.runs[200].update(event="workflow_dispatch", run_started_at=self.started)
        self.artifacts[200]["ci-coordination-identity"].update(event="workflow_dispatch",
            recovery_intent={"contract": 1, "expected_sha": "d" * 40})
        old = (now - datetime.timedelta(seconds=30)).isoformat()
        for number, event in [(190, "push"), (191, "workflow_dispatch"), (201, "pull_request")]:
            if number != 201:
                self.runs[number] = dict(self.runs[200], id=number, event=event)
                self.artifacts[number], self.jobs[number] = {}, []
                self.identity(number)
            self.runs[number].update(status="completed", conclusion="failure", created_at=old, updated_at=old, run_started_at=old)
            self.jobs[number] = [self.job(policy.IDENTITY_JOB, steps=policy.IDENTITY_STEPS),
                                 dict(self.job("Select CI scope"), conclusion="failure")]
        self.tip = "d" * 40

    def api(self, endpoint, **kwargs):
        if endpoint.endswith("/git/ref/heads/dev"):
            return {"object": {"sha": self.tip}}
        return super().api(endpoint, **kwargs)

    def fresh_env(self, **extra):
        inputs = {"validation": "poc", "recovery": "fresh-complete-poc", "expected_sha": "d" * 40}
        Path("event.json").write_text(json.dumps({"inputs": inputs}))
        return self.env(GITHUB_EVENT_NAME="workflow_dispatch", GITHUB_REF="refs/heads/dev", VALIDATION="poc",
            POC_RECOVERY="fresh-complete-poc", EXPECTED_CANDIDATE_SHA="d" * 40, GITHUB_EVENT_PATH=str(Path("event.json").resolve()), **extra)

    def finish_recovery(self):
        decision = policy.canonical_selection(self.fresh_env())
        self.publish(200, decision)
        self.complete_validation(200)
        self.runs[200]["updated_at"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
        return decision

    def consumer(self, event="push"):
        self.runs[300] = dict(self.runs[200], id=300, status="in_progress", conclusion=None, event=event,
            created_at=datetime.datetime.now(datetime.timezone.utc).isoformat())
        self.artifacts[300], self.jobs[300] = {}, []
        self.identity(300)
        self.jobs[300].append(dict(self.job("Select CI scope"), status="in_progress", conclusion=None))
        self.current = 300
        return self.env()

    def test_fresh_execution_pins_terminal_cycle_without_reusing_failed_or_successful_proof(self):
        with self.server(), patch.object(policy, "reusable_run", side_effect=AssertionError("fresh recovery must execute")):
            result = policy.canonical_selection(self.fresh_env())
            self.assertEqual((result["mode"], result["source_run"], result["source_attempt"]), ("execute", "200", "1"))
            self.assertEqual({pin["id"] for pin in result["recovery"]["covered"]}, {190, 191, 201})
            self.assertEqual(result["recovery"]["started_at"], self.started)
            self.assertNotIn("validation-tree", self.artifacts[200])

    def test_ordinary_run_still_refuses_cycle_without_explicit_recovery(self):
        self.runs[200]["event"] = "push"
        self.artifacts[200]["ci-coordination-identity"].update(event="push")
        del self.artifacts[200]["ci-coordination-identity"]["recovery_intent"]
        with self.server(), self.assertRaisesRegex(policy.CoordinationRefusal, "canonical_peer_unsuccessful_no_takeover"):
            policy.canonical_selection(self.env())

    def test_only_explicit_first_attempt_dev_poc_input_is_eligible(self):
        changes = [{"POC_RECOVERY": "unknown"}, {"GITHUB_EVENT_NAME": "push"}, {"GITHUB_REF": "refs/heads/uat"},
                   {"GITHUB_REF": "refs/heads/main"}, {"VALIDATION": "full"}, {"GITHUB_RUN_ATTEMPT": "2"},
                   {"EXPECTED_CANDIDATE_SHA": ""}, {"EXPECTED_CANDIDATE_SHA": "a" * 40}, {"GITHUB_SHA": "a" * 40}]
        with self.server():
            for change in changes:
                with self.subTest(change=change), self.assertRaises(policy.CoordinationRefusal):
                    policy.recovery_intent(dict(self.fresh_env(), **change))
            for key in ("validation", "recovery", "expected_sha"):
                env = self.fresh_env()
                event = json.loads(Path("event.json").read_text())
                event["inputs"][key] = "different"
                Path("event.json").write_text(json.dumps(event))
                with self.subTest(payload=key), self.assertRaises(policy.CoordinationRefusal):
                    policy.recovery_intent(env)

    def test_identity_producer_records_bound_intent_and_default_full_remains_full(self):
        with self.server():
            env = self.fresh_env(GITHUB_OUTPUT="output")
            policy.record_coordination_identity(env)
            proof = json.loads(Path("ci-coordination-identity/coordination-identity.json").read_text())
            self.assertEqual(proof["recovery_intent"], {"contract": 1, "expected_sha": "d" * 40})
            self.assertEqual(policy.requested_scope(dict(env, VALIDATION="full", POC_RECOVERY="none")), "full")
            self.assertIsNone(policy.recovery_intent({"POC_RECOVERY": "none"}))

    def test_current_tip_and_preflight_input_drift_refuse(self):
        for change in ("tip", "intent", "identity attempt"):
            self.setUp()
            if change == "tip": self.tip = "f" * 40
            if change == "intent": del self.artifacts[200]["ci-coordination-identity"]["recovery_intent"]
            if change == "identity attempt": self.artifacts[200]["ci-coordination-identity"]["run_attempt"] = "2"
            with self.subTest(change=change), self.server(), self.assertRaises(policy.CoordinationRefusal):
                policy.canonical_selection(self.fresh_env())

    def test_active_and_unknown_peers_never_lose_ownership(self):
        for state in ("queued", "owner", "unknown", "preflight"):
            self.setUp()
            self.runs[201].update(status="in_progress", conclusion=None)
            if state == "owner": self.publish(201, self.decision(201, "execute", 201, 201))
            elif state == "unknown": self.artifacts[201].clear(); self.jobs[201] = []
            elif state == "preflight": self.artifacts[201].clear(); self.jobs[201] = [dict(self.job(policy.IDENTITY_JOB), status="queued", conclusion=None)]
            else: self.jobs[201][-1].update(status="queued", conclusion=None)
            with self.subTest(state=state), self.server(), self.assertRaises(policy.CoordinationRefusal):
                policy.canonical_selection(self.fresh_env())

    def test_terminal_failures_must_predate_start_and_have_completed_jobs(self):
        for change in ("equal", "later", "active job", "rerun", "missing time"):
            self.setUp()
            if change in ("equal", "later"): self.runs[190]["updated_at"] = self.started if change == "equal" else datetime.datetime.now(datetime.timezone.utc).isoformat()
            if change == "active job": self.jobs[190][-1]["status"] = "in_progress"
            if change == "rerun": self.runs[190]["run_attempt"] = 2; self.runs[190]["updated_at"] = self.started
            if change == "missing time": self.runs[190].pop("updated_at")
            with self.subTest(change=change), self.server(), self.assertRaises((ValueError, KeyError)):
                policy.canonical_selection(self.fresh_env())

    def test_same_tree_different_head_failure_is_not_blanket_superseded(self):
        self.runs[201]["head_sha"] = "a" * 40
        self.artifacts[201]["ci-coordination-identity"].update(head_sha="a" * 40, tested_sha="b" * 40, base_sha="9" * 40)
        with self.server(), self.assertRaisesRegex(policy.CoordinationRefusal, "canonical_peer_unsuccessful_no_takeover"):
            policy.canonical_selection(self.fresh_env())

    def test_original_success_unlocks_normal_consumer_and_receipt(self):
        with self.server():
            result = self.finish_recovery()
            self.assertEqual(policy.successful_recovery(self.repository, self.runs[200], self.tree), result["recovery"])
            env = self.consumer()
            decision = policy.canonical_selection(env)
            self.assertEqual((decision["mode"], decision["source_run"]), ("reuse", "200"))
            self.assertNotIn("recovery", decision)
            self.publish(300, decision)
            policy.record_reuse(self.env(SOURCE_RUN="200", SOURCE_ATTEMPT="1"))
            receipt = json.loads(Path("ci-evidence/tested-tree.json").read_text())
            self.assertEqual((receipt["source_run"], receipt["source_attempt"]), ("200", "1"))

    def test_exact_uat_reuse_receipt_consumes_verified_original_recovery(self):
        with self.server():
            self.finish_recovery()
            env = self.consumer()
            self.runs[300]["head_branch"] = "uat"
            decision = policy.canonical_selection(env)
            self.publish(300, decision)
            policy.record_reuse(self.env(SOURCE_RUN="200", SOURCE_ATTEMPT="1"))
            receipt = json.loads(Path("ci-evidence/tested-tree.json").read_text())
            self.artifacts[300]["poc-reuse"] = receipt
            self.jobs[300] = [job for job in self.jobs[300] if job["name"] != "Reuse POC validation evidence"]
            self.jobs[300] += [self.job("Reuse POC validation evidence", steps=policy.REUSE_STEPS), self.job("Board sync offline tests")]
            self.runs[300].update(status="completed", conclusion="success")
            result = policy.staging_evidence(dict(env, COORDINATION_ACTIVE="false", CANDIDATE_SHA="d" * 40, EVIDENCE_RUN="300"))
            self.assertEqual((result["scope"], result["source_run"], result["source_attempt"]), ("poc", "200", "1"))
            self.assertEqual(result["required_jobs"], policy.POC_JOBS)
            self.runs[190]["run_attempt"] = 2
            with self.assertRaises(ValueError): policy.staging_evidence(dict(env, COORDINATION_ACTIVE="false", CANDIDATE_SHA="d" * 40, EVIDENCE_RUN="300"))

    def test_marker_alone_and_unsuccessful_native_jobs_never_certify_recovery(self):
        for change in ("missing proof", "failed", "cancelled", "skipped", "pending", "identity", "selector", "static", "catalog", "budget", "legacy proof"):
            self.setUp()
            with self.subTest(change=change), self.server():
                self.finish_recovery()
                if change == "missing proof": del self.artifacts[200]["validation-tree"]
                elif change in ("failed", "cancelled", "skipped", "pending"):
                    self.runs[200].update(status="in_progress" if change == "pending" else "completed", conclusion=None if change == "pending" else change)
                elif change in ("identity", "selector", "static", "catalog"):
                    name = {"identity": policy.IDENTITY_JOB, "selector": "Select CI scope", "static": poc.STATIC_JOB, "catalog": poc.CATALOG_JOB}[change]
                    next(job for job in self.jobs[200] if job["name"] == name)["conclusion"] = "skipped"
                elif change == "budget":
                    next(job for job in self.jobs[200] if job["name"] == poc.STATIC_JOB)["completed_at"] = "2026-10-07T09:10:01Z"
                elif change == "legacy proof": self.artifacts[200]["validation-tree"]["required_jobs"] = policy.POC_JOBS[:-1]
                with self.assertRaises(ValueError): policy.successful_recovery(self.repository, self.runs[200], self.tree)
                self.assertIsNone(policy.completed_recovery(self.consumer(), self.tree, list(self.runs.values())))

    def test_proof_and_native_provenance_bind_every_recovery_source(self):
        for location, key, value in [("proof", "repository", "other/repo"), ("proof", "run_attempt", "2"),
                                    ("proof", "run_id", "999"), ("proof", "tested_sha", "e" * 40),
                                    ("proof", "tree_sha", "f" * 40), ("identity", "head_sha", "a" * 40),
                                    ("identity", "run_attempt", "2"), ("intent", "expected_sha", "a" * 40),
                                    ("decision", "mode", "reuse"), ("decision", "source_run", "100"),
                                    ("decision", "owner_run", "100"), ("static", "run_attempt", 2),
                                    ("static", "head_sha", "a" * 40)]:
            self.setUp()
            with self.subTest(location=location, key=key), self.server():
                self.finish_recovery()
                target = {"proof": self.artifacts[200]["validation-tree"], "identity": self.artifacts[200]["ci-coordination-identity"],
                          "intent": self.artifacts[200]["ci-coordination-identity"]["recovery_intent"],
                          "decision": self.artifacts[200]["ci-coordination-decision"],
                          "static": next(job for job in self.jobs[200] if job["name"] == poc.STATIC_JOB)}[location]
                target[key] = value
                with self.assertRaises(ValueError): policy.successful_recovery(self.repository, self.runs[200], self.tree)

    def test_pinned_failure_rerun_metadata_or_deletion_invalidates_exception(self):
        for change in ("attempt", "time", "sha", "repository", "workflow", "delete", "duplicate", "unpin"):
            self.setUp()
            with self.subTest(change=change), self.server():
                decision = self.finish_recovery()
                if change == "attempt": self.runs[190]["run_attempt"] = 2
                if change == "time": self.runs[190]["updated_at"] = self.started
                if change == "sha": self.runs[190]["head_sha"] = "a" * 40
                if change == "repository": self.runs[190]["head_repository"] = {"full_name": "other/repo"}
                if change == "workflow": self.runs[190]["workflow_id"] = 99
                if change == "delete": del self.runs[190]
                if change == "duplicate": decision["recovery"]["covered"].append(decision["recovery"]["covered"][0])
                if change == "unpin": decision["recovery"]["covered"][0].pop("run_attempt")
                with self.assertRaises((ValueError, KeyError)): policy.successful_recovery(self.repository, self.runs[200], self.tree)

    def test_later_failed_and_during_execution_failed_runs_still_block(self):
        for conclusion in ("failure", "cancelled", "skipped", "timed_out"):
            self.setUp()
            with self.subTest(conclusion=conclusion), self.server():
                self.finish_recovery()
                middle = (datetime.datetime.fromisoformat(self.started) + datetime.timedelta(seconds=1)).isoformat()
                self.runs[250] = dict(self.runs[190], id=250, created_at=middle, updated_at=middle, run_started_at=middle, conclusion=conclusion)
                self.artifacts[250], self.jobs[250] = {}, []
                self.identity(250)
                env = self.consumer()
                with self.assertRaisesRegex(policy.CoordinationRefusal, "newer_matching_run_blocks_reuse"):
                    policy.reusable_run(dict(env, SOURCE_RUN="200", SOURCE_ATTEMPT="1"), "poc")

    def test_legacy_success_never_receives_recovery_exception(self):
        with self.server():
            self.finish_recovery()
            del self.artifacts[200]["ci-coordination-identity"]["recovery_intent"]
            self.assertIsNone(policy.successful_recovery(self.repository, self.runs[200], self.tree))
            with self.assertRaisesRegex(policy.CoordinationRefusal, "canonical_peer_unsuccessful_no_takeover"):
                policy.canonical_selection(self.consumer())

    def test_snapshot_size_schema_and_timezone_are_bounded(self):
        with self.server():
            decision = self.finish_recovery()
            original = decision["recovery"]
            for change in ({**original, "contract": True}, {**original, "covered": original["covered"] * 2000},
                           {**original, "started_at": "2026-10-23T12:00:00"}, {**original, "unexpected": 1}):
                with self.subTest(keys=list(change)), self.assertRaises(ValueError):
                    policy.validate_recovery_failures(self.repository, self.runs[200], change)

    def test_selection_rechecks_tip_and_historical_snapshot_before_publication(self):
        for change in ("tip", "attempt", "new failure", "active peer"):
            self.setUp()
            reads = 0
            original = self.api
            def changing(endpoint, **kwargs):
                nonlocal reads
                if "/workflows/tests.yml/runs?" in endpoint:
                    reads += 1
                    if reads == 2:
                        if change == "tip": self.tip = "f" * 40
                        elif change == "attempt": self.runs[190]["run_attempt"] = 2
                        else:
                            self.runs[250] = dict(self.runs[190], id=250)
                            self.artifacts[250], self.jobs[250] = {}, []
                            self.identity(250)
                            if change == "active peer": self.runs[250].update(status="queued", conclusion=None)
                return copy.deepcopy(original(endpoint, **kwargs))
            with self.subTest(change=change), self.server(), patch.object(policy, "api", side_effect=changing), self.assertRaises(ValueError):
                policy.canonical_selection(self.fresh_env())
                self.fail("a changed snapshot was published")
            self.assertEqual(reads, 2)

    def test_consumer_rechecks_complete_history_after_source_verification(self):
        with self.server():
            self.finish_recovery()
            env = self.consumer()
            original = policy.verify_recovery_source
            changed = False
            def after_source(*args):
                nonlocal changed
                result = original(*args)
                if not changed:
                    changed = True
                    now = datetime.datetime.now(datetime.timezone.utc).isoformat()
                    self.runs[250] = dict(self.runs[190], id=250, created_at=now, updated_at=now)
                    self.artifacts[250], self.jobs[250] = {}, []
                    self.identity(250)
                return result
            with patch.object(policy, "verify_recovery_source", side_effect=after_source), self.assertRaisesRegex(policy.CoordinationRefusal, "newer_matching_run_blocks_reuse"):
                policy.reusable_run(dict(env, SOURCE_RUN="200", SOURCE_ATTEMPT="1"), "poc")

    def test_mandatory_static_and_catalog_steps_cannot_be_missing_or_pending(self):
        for name, step in [(poc.STATIC_JOB, poc.STATIC_STEPS[1]), (poc.CATALOG_JOB, poc.CATALOG_STEPS[0]),
                           (poc.STATIC_JOB, poc.POC_STEPS[-1])]:
            for state in ("missing", "pending", "failed", "duplicate"):
                self.setUp()
                with self.subTest(name=name, step=step, state=state), self.server():
                    self.finish_recovery()
                    job = next(job for job in self.jobs[200] if job["name"] == name)
                    target = next(item for item in job["steps"] if item["name"] == step)
                    if state == "missing": job["steps"].remove(target)
                    elif state == "duplicate": job["steps"].append(copy.deepcopy(target))
                    else: target.update(status="in_progress" if state == "pending" else "completed", conclusion=None if state == "pending" else "failure")
                    with self.assertRaises(ValueError): policy.successful_recovery(self.repository, self.runs[200], self.tree)

    def test_native_attempt_changes_and_artifact_expiry_do_not_certify(self):
        for change in ("attempt", "source time", "expired", "duplicate"):
            self.setUp()
            with self.subTest(change=change), self.server():
                self.finish_recovery()
                if change == "attempt": self.runs[200]["run_attempt"] = 2
                if change == "source time": self.runs[200]["created_at"] = "2000-01-01T00:00:00Z"
                original = self.api
                def changed(endpoint, **kwargs):
                    result = copy.deepcopy(original(endpoint, **kwargs))
                    if "/runs/200/artifacts?" in endpoint:
                        if change == "expired":
                            for artifact in result["artifacts"]: artifact["expired"] = True
                        if change == "duplicate": result["artifacts"].append(dict(result["artifacts"][0], id=999999)); result["total_count"] += 1
                    return result
                with patch.object(policy, "api", side_effect=changed), self.assertRaises(ValueError):
                    policy.successful_recovery(self.repository, self.runs[200], self.tree)

    def test_normal_consumer_does_not_retry_failed_recovery_candidate_read(self):
        for error in (subprocess.CalledProcessError(1, "gh api", stderr="HTTP 403 rate limit"),
                      subprocess.CalledProcessError(1, "gh api", stderr="HTTP 503"), subprocess.TimeoutExpired("gh api", 45),
                      OSError("connection unavailable")):
            self.setUp()
            with self.subTest(error=type(error).__name__), self.server():
                self.finish_recovery()
                # The matching failed peer requires the exceptional probe.
                env = self.consumer()
                original = self.api
                reads = []
                def failing(endpoint, **kwargs):
                    if "/runs/200/artifacts?" in endpoint:
                        reads.append(endpoint)
                        if len(reads) == 1: raise error
                    return original(endpoint, **kwargs)
                with patch.object(policy, "api", side_effect=failing), self.assertRaises(type(error)) as caught:
                    policy.canonical_selection(env)
                self.assertIs(caught.exception, error)
                self.assertEqual(len(reads), 1)
                self.assertFalse(Path("ci-coordination-decision/coordination-decision.json").read_text().find('"run_id": "300"') >= 0)

    def test_ordinary_success_history_does_not_trigger_recovery_probe(self):
        with self.server():
            for number in (190, 191, 201):
                del self.runs[number], self.artifacts[number], self.jobs[number]
            self.runs[200]["event"] = "push"
            self.artifacts[200]["ci-coordination-identity"].update(event="push")
            del self.artifacts[200]["ci-coordination-identity"]["recovery_intent"]
            with patch.object(policy, "completed_recovery", side_effect=AssertionError("ordinary history must not probe")):
                self.assertEqual(policy.canonical_selection(self.env())["source_run"], "100")

    def test_recovery_probe_has_one_shared_deadline_and_restores_context(self):
        clock = [0]
        self.runs[200].update(status="completed", conclusion="success")
        with self.server(), patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]):
            def slow(*args):
                self.assertEqual(policy._recovery_read_deadline.get(), 45)
                clock[0] = 46
                return None
            with patch.object(policy, "verify_recovery_source", side_effect=slow), self.assertRaisesRegex(policy.CoordinationRefusal, "recovery_evidence_lookup_timeout"):
                policy.completed_recovery(self.consumer(), self.tree, list(self.runs.values()))
            self.assertIsNone(policy._recovery_read_deadline.get())
        with patch.object(policy.time, "monotonic", return_value=40), patch.object(policy.subprocess, "check_output", return_value="{}") as execute:
            token = policy._recovery_read_deadline.set(45)
            try:
                policy.command("gh", "api", "fixture")
                self.assertEqual(execute.call_args.kwargs["timeout"], 5)
            finally:
                policy._recovery_read_deadline.reset(token)

    @contextlib.contextmanager
    def delayed_recovery_reads(self, delay):
        clock, calls = [0], []
        lock = threading.Lock()
        def tick(kind, target):
            with lock:
                limit = policy._recovery_read_deadline.get()
                calls.append((kind, target))
                if limit is not None and clock[0] + delay >= limit:
                    clock[0] = limit
                    raise policy.CoordinationRefusal("recovery_evidence_lookup_timeout")
                clock[0] += delay
        def api(endpoint, **kwargs):
            tick("api", endpoint)
            return self.api(endpoint, **kwargs)
        def pages(endpoint, **kwargs):
            tick("pages", endpoint)
            return self.pages(endpoint, **kwargs)
        def command(*args, **kwargs):
            if args[:2] == ("gh", "api"):
                tick("archive", args[2])
            return self.command(*args, **kwargs)
        with patch.object(policy, "api", side_effect=api), patch.object(policy, "pages", side_effect=pages), patch.object(policy, "command", side_effect=command), patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]):
            yield clock, calls

    def test_delayed_recovery_reads_fit_original_deadline_without_duplicate_archives(self):
        for delay in (0, 0.75, 1):
            self.setUp()
            for number in (191, 201):
                del self.runs[number], self.artifacts[number], self.jobs[number]
            with self.subTest(delay=delay), self.server():
                self.finish_recovery()
                env = self.consumer()
                with self.delayed_recovery_reads(delay) as (clock, calls):
                    result = policy.completed_recovery(env, self.tree, list(self.runs.values()))
                self.assertEqual(result[0]["id"], 200)
                self.assertEqual(len(calls), 31)
                self.assertEqual(clock[0], 31 * delay)
                for index in (0, 1, 2):
                    endpoint = f"repos/{self.repository}/actions/artifacts/{2000 + index}/zip"
                    self.assertEqual(calls.count(("archive", endpoint)), 1)
                self.assertIsNone(policy._recovery_read_deadline.get())

    def test_excessive_latency_still_refuses_at_unchanged_45_second_cap(self):
        for number in (191, 201):
            del self.runs[number], self.artifacts[number], self.jobs[number]
        with self.server():
            self.finish_recovery()
            env = self.consumer()
            with self.delayed_recovery_reads(1.5) as (clock, calls), self.assertRaisesRegex(policy.CoordinationRefusal, "recovery_evidence_lookup_timeout"):
                policy.completed_recovery(env, self.tree, list(self.runs.values()))
            self.assertEqual(clock[0], 45)
            self.assertEqual(len(calls), 30)
            self.assertIsNone(policy._recovery_read_deadline.get())

    def test_canonical_selection_uses_one_verified_recovery_transaction(self):
        with self.server():
            self.finish_recovery()
            env = self.consumer()
            with patch.object(policy, "reusable_run", wraps=policy.reusable_run) as lookup:
                result = policy.canonical_selection(env)
            self.assertEqual((result["mode"], result["source_run"]), ("reuse", "200"))
            self.assertEqual(lookup.call_count, 1)
            self.assertTrue(lookup.call_args.kwargs["recovery_only"])

    def measured_snapshot_selection(self, peers, *, legacy=False, delay=0):
        """Count simulated API commands; synthetic delay is not hosted timing."""
        counts = {"json": 0, "jobs": 0, "archives": 0, "history_pages": 0}
        clock, entered, exited = [0], [], []
        lock = threading.Lock()
        original_lookup, original_probe = policy.reusable_run, policy.completed_recovery

        def tick(kind, endpoint):
            with lock:
                counts[kind] += 1
                if "/workflows/tests.yml/runs?" in endpoint:
                    counts["history_pages"] += 1
                limit = policy._recovery_read_deadline.get()
                if limit is not None and clock[0] + delay >= limit:
                    clock[0] = limit
                    raise policy.CoordinationRefusal("recovery_evidence_lookup_timeout")
                clock[0] += delay

        def api(endpoint, **kwargs):
            tick("json", endpoint)
            return copy.deepcopy(self.api(endpoint, **kwargs))

        def pages(endpoint, **kwargs):
            tick("jobs", endpoint)
            return copy.deepcopy(self.pages(endpoint, **kwargs))

        def command(*args, **kwargs):
            if args[:2] == ("gh", "api"):
                tick("archives", args[2])
            return self.command(*args, **kwargs)

        def lookup(*args, **kwargs):
            if legacy:
                kwargs.pop("recovery_runs", None)
            return original_lookup(*args, **kwargs)

        def probe(*args, **kwargs):
            entered.append(clock[0])
            try:
                return original_probe(*args, **kwargs)
            finally:
                exited.append(clock[0])

        with self.server():
            self.finish_recovery()
            env = self.consumer()
            for number in range(400, 400 + peers):
                CanonicalCoordinationTests.failed_peer(self, number)
            with patch.object(policy, "api", side_effect=api), patch.object(policy, "pages", side_effect=pages), patch.object(policy, "command", side_effect=command), patch.object(policy, "reusable_run", side_effect=lookup), patch.object(policy, "completed_recovery", side_effect=probe), patch.object(policy.time, "monotonic", side_effect=lambda: clock[0]), contextlib.redirect_stderr(io.StringIO()):
                try:
                    result = ("decision", policy.canonical_selection(env))
                except (ValueError, KeyError, subprocess.SubprocessError) as error:
                    result = ("refusal", type(error).__name__, str(error))
            self.assertIsNone(policy._recovery_read_deadline.get())
        self.assertEqual((len(entered), len(exited)), (1, 1))
        counts["total"] = counts["json"] + counts["jobs"] + counts["archives"]
        return result, counts, exited[0] - entered[0]

    def test_snapshot_discovery_matches_legacy_selection_with_measured_savings(self):
        for peers in (0, 189):
            self.setUp()
            old, before, _ = self.measured_snapshot_selection(peers, legacy=True)
            self.setUp()
            new, after, _ = self.measured_snapshot_selection(peers)
            self.assertEqual(old, new)
            self.assertEqual((new[0], new[1]["mode"], new[1]["source_run"]), ("decision", "reuse", "200"))
            pages = (6 + peers + 99) // 100
            saved = pages + int(pages > 1)
            self.assertEqual(before["history_pages"] - after["history_pages"], saved)
            self.assertEqual(before["total"] - after["total"], saved)
            self.assertEqual((before["archives"], before["jobs"]), (after["archives"], after["jobs"]))
            print("Recovery snapshot fixture: " + json.dumps({"historical_peers": peers + 3, "old": before, "new": after}, sort_keys=True))

    def test_delayed_192_peer_multipage_discovery_keeps_final_guards_within_cap(self):
        # Conservative serialized synthetic command latency; no live API timing.
        # Immutable commit reuse saves another three commands in both paths.
        # At 1.1s per command the legacy extra history read still exceeds the
        # unchanged deadline, while the complete shared snapshot fits.
        old, before, old_seconds = self.measured_snapshot_selection(189, legacy=True, delay=1.1)
        self.setUp()
        new, after, new_seconds = self.measured_snapshot_selection(189, delay=1.1)
        self.assertEqual(old[0], "refusal")
        self.assertEqual(old_seconds, 45)
        self.assertEqual((new[0], new[1]["source_run"]), ("decision", "200"))
        self.assertLess(new_seconds, 45)
        self.assertEqual(after["history_pages"], 6)  # Initial and final complete two-page reads, both reanchored.
        print("Delayed recovery snapshot fixture: " + json.dumps({"old_probe_seconds": old_seconds, "new_probe_seconds": new_seconds, "old": before, "new": after}, sort_keys=True))

    def test_snapshot_cannot_change_normal_or_full_lookup_semantics(self):
        for scope, recovery_only in (("full", False), ("full", True), ("poc", False)):
            with self.subTest(scope=scope, recovery_only=recovery_only), patch.object(policy, "command") as command, self.assertRaisesRegex(ValueError, "snapshot is restricted"):
                policy.reusable_run({}, scope, recovery_only=recovery_only, recovery_runs=[])
            command.assert_not_called()

    def test_discovery_snapshot_does_not_mask_live_attempt_drift_or_mutate_caller(self):
        with self.server():
            self.finish_recovery()
            env = self.consumer()
            snapshot = copy.deepcopy(list(self.runs.values()))
            original = copy.deepcopy(snapshot)
            self.runs[200]["run_attempt"] = 2
            self.assertIsNone(policy.completed_recovery(env, self.tree, snapshot))
            self.assertEqual(snapshot, original)

    def test_snapshot_never_substitutes_for_complete_final_history_or_retries_errors(self):
        errors = [subprocess.CalledProcessError(1, "gh api", stderr="HTTP 403 rate limit"),
                  subprocess.CalledProcessError(1, "gh api", stderr="HTTP 503"),
                  subprocess.TimeoutExpired("gh api", 45)]
        for error in errors:
            self.setUp()
            with self.subTest(error=type(error).__name__), self.server():
                self.finish_recovery()
                env = self.consumer()
                with patch.object(policy, "workflow_history", side_effect=error) as history, self.assertRaises(type(error)) as caught:
                    policy.completed_recovery(env, self.tree, copy.deepcopy(list(self.runs.values())))
                self.assertIs(caught.exception, error)
                self.assertEqual(history.call_count, 1)

    def test_snapshot_recovery_refuses_incomplete_final_pagination(self):
        with self.server():
            self.finish_recovery()
            env = self.consumer()
            for number in range(400, 589):
                CanonicalCoordinationTests.failed_peer(self, number)
            original = self.api
            def incomplete(endpoint, **kwargs):
                result = copy.deepcopy(original(endpoint, **kwargs))
                if "/workflows/tests.yml/runs?" in endpoint and "&page=2" in endpoint:
                    result["workflow_runs"].pop()
                return result
            with patch.object(policy, "api", side_effect=incomplete), patch.object(policy.time, "sleep"), self.assertRaisesRegex(policy.CoordinationRefusal, "workflow_history_incomplete_or_changed"):
                policy.completed_recovery(env, self.tree, copy.deepcopy(list(self.runs.values())))

    def test_covered_failed_identities_keep_original_binding_and_step_refusals(self):
        for change in ("repository", "run attempt", "identity job", "identity step", "native tree"):
            self.setUp()
            with self.subTest(change=change), self.server():
                self.finish_recovery()
                env = self.consumer()
                if change == "repository": self.artifacts[191]["ci-coordination-identity"]["repository"] = "other/repo"
                if change == "run attempt": self.artifacts[191]["ci-coordination-identity"]["run_attempt"] = "2"
                if change == "identity job": self.jobs[191][0]["conclusion"] = "failure"
                if change == "identity step": self.jobs[191][0]["steps"][0]["conclusion"] = "failure"
                if change == "native tree": self.artifacts[191]["ci-coordination-identity"]["tree_sha"] = "f" * 40
                with self.assertRaises(policy.CoordinationRefusal): policy.canonical_selection(env)
                self.assertNotEqual(json.loads(Path("ci-coordination-decision/coordination-decision.json").read_text())["run_id"], "300")

    def test_unrelated_history_classification_stays_outside_certificate_deadline(self):
        with self.server():
            self.finish_recovery()
            env = self.consumer()
            # Old unrelated failures must still get full identity validation;
            # their classification cannot consume the source-lookup deadline.
            for number in range(400, 408):
                CanonicalCoordinationTests.failed_peer(self, number)
            original = policy.coordination_identity
            seen = []
            def identity(repository, run, **kwargs):
                if run["id"] >= 400:
                    self.assertIsNone(policy._recovery_read_deadline.get())
                    seen.append(run["id"])
                return original(repository, run, **kwargs)
            with patch.object(policy, "coordination_identity", side_effect=identity):
                self.assertEqual(policy.canonical_selection(env)["source_run"], "200")
            self.assertEqual(set(seen), set(range(400, 408)))

    def test_historical_inventory_refresh_precedes_final_recovery_history_and_source_checks(self):
        with self.server():
            self.finish_recovery()
            env = self.consumer()
            events = []
            inventory, history, refresh = policy.coordination_artifact_index, policy.workflow_history, policy.refresh_recovery_source
            def read_inventory(repository, runs):
                events.append(("inventory", policy._recovery_read_deadline.get()))
                return inventory(repository, runs)
            def read_history(repository):
                events.append(("history", policy._recovery_read_deadline.get()))
                return history(repository)
            def refresh_source(*args):
                events.append(("source", policy._recovery_read_deadline.get()))
                return refresh(*args)
            with patch.object(policy, "coordination_artifact_index", side_effect=read_inventory), patch.object(policy, "workflow_history", side_effect=read_history), patch.object(policy, "refresh_recovery_source", side_effect=refresh_source):
                self.assertEqual(policy.canonical_selection(env)["source_run"], "200")
            indices = [n for n, (kind, _) in enumerate(events) if kind == "inventory"]
            self.assertEqual(len(indices), 2)
            self.assertIsNotNone(events[indices[-1]][1])
            self.assertIn("history", [kind for kind, _ in events[indices[-1] + 1:]])
            self.assertEqual(events[-1][0], "source")
            self.assertIsNone(policy._recovery_read_deadline.get())

    def test_recovery_refuses_changes_during_final_historical_inventory(self):
        for change in ("source attempt", "static job", "new failure", "unknown active"):
            self.setUp()
            with self.subTest(change=change), self.server():
                self.finish_recovery()
                env = self.consumer()
                original = policy.coordination_artifact_index
                reads = 0
                def inventory(repository, runs):
                    nonlocal reads
                    result = original(repository, runs)
                    reads += 1
                    if reads == 2:
                        if change == "source attempt": self.runs[200]["run_attempt"] = 2
                        elif change == "static job": next(job for job in self.jobs[200] if job["name"] == poc.STATIC_JOB)["conclusion"] = "skipped"
                        else:
                            now = datetime.datetime.now(datetime.timezone.utc).isoformat()
                            self.runs[250] = dict(self.runs[190], id=250, created_at=now, updated_at=now)
                            self.artifacts[250], self.jobs[250] = {}, []
                            if change == "new failure": self.identity(250)
                            else: self.runs[250].update(status="in_progress", conclusion=None)
                    return result
                with patch.object(policy, "coordination_artifact_index", side_effect=inventory), self.assertRaises((ValueError, KeyError)):
                    policy.canonical_selection(env)
                self.assertEqual(reads, 2)
                self.assertIsNone(policy._recovery_read_deadline.get())

    def test_final_historical_inventory_cannot_restart_recovery_lookup_deadline(self):
        with self.server():
            self.finish_recovery()
            env = self.consumer()
            original = policy.coordination_artifact_index
            reads = 0
            expiry = []
            with self.delayed_recovery_reads(1) as (clock, calls):
                def inventory(repository, runs):
                    nonlocal reads
                    reads += 1
                    if reads == 2:
                        expiry.append(policy._recovery_read_deadline.get())
                        self.assertIsNotNone(expiry[-1])
                        clock[0] = expiry[-1] - 0.25
                    return original(repository, runs)
                with patch.object(policy, "coordination_artifact_index", side_effect=inventory), patch.object(policy, "refresh_recovery_source") as refresh, self.assertRaises(policy.CoordinationRefusal):
                    policy.canonical_selection(env)
                self.assertEqual(clock[0], expiry[0])
                refresh.assert_not_called()
            self.assertIsNone(policy._recovery_read_deadline.get())

    def test_final_refresh_refuses_evidence_changing_during_history_verification(self):
        changes = ("expiry", "delete", "duplicate", "metadata", "source attempt", "source failure", "static job", "static SHA", "identity step", "selector step", "covered attempt", "new failure", "unknown active")
        for change in changes:
            self.setUp()
            with self.subTest(change=change), self.server():
                self.finish_recovery()
                env = self.consumer()
                original = self.api
                history_reads = 0
                changed = False
                def api(endpoint, **kwargs):
                    nonlocal history_reads, changed
                    if "/workflows/tests.yml/runs?" in endpoint:
                        history_reads += 1
                        if history_reads == 1:
                            changed = True
                            if change == "source attempt": self.runs[200]["run_attempt"] = 2
                            if change == "source failure": self.runs[200]["conclusion"] = "failure"
                            if change == "static job": next(job for job in self.jobs[200] if job["name"] == poc.STATIC_JOB)["conclusion"] = "skipped"
                            if change == "static SHA": next(job for job in self.jobs[200] if job["name"] == poc.STATIC_JOB)["head_sha"] = "f" * 40
                            if change in ("identity step", "selector step"):
                                name = policy.IDENTITY_JOB if change == "identity step" else "Select CI scope"
                                next(job for job in self.jobs[200] if job["name"] == name)["steps"][0]["conclusion"] = "failure"
                            if change == "covered attempt": self.runs[190]["run_attempt"] = 2
                            if change in ("new failure", "unknown active"):
                                now = datetime.datetime.now(datetime.timezone.utc).isoformat()
                                self.runs[250] = dict(self.runs[190], id=250, created_at=now, updated_at=now)
                                self.artifacts[250], self.jobs[250] = {}, []
                                if change == "new failure": self.identity(250)
                                else: self.runs[250].update(status="in_progress", conclusion=None)
                    result = copy.deepcopy(original(endpoint, **kwargs))
                    if changed and "/runs/200/artifacts?" in endpoint:
                        if change == "expiry": result["artifacts"][0]["expired"] = True
                        if change == "delete": result["artifacts"].pop(0); result["total_count"] -= 1
                        if change == "duplicate": result["artifacts"].append(dict(result["artifacts"][0], id=999999)); result["total_count"] += 1
                        if change == "metadata": result["artifacts"][0]["size_in_bytes"] += 1
                    return result
                with patch.object(policy, "api", side_effect=api), self.assertRaises((ValueError, KeyError)):
                    policy.completed_recovery(env, self.tree, list(self.runs.values()))
                self.assertEqual(history_reads, 1)

    def test_final_multipage_inventory_compares_relevant_metadata_off_page_one(self):
        with self.server():
            self.finish_recovery()
            env = self.consumer()
            original_api, original_pages = self.api, self.pages
            reads = 0
            def inventory():
                real = copy.deepcopy(original_api(f"repos/{self.repository}/actions/runs/200/artifacts?per_page=100")["artifacts"])
                other = [{"id": 900000 + n, "name": f"unrelated-{n}", "expired": False, "size_in_bytes": 100} for n in range(98)]
                rows = real[:2] + other + real[2:]
                if reads >= 4: rows[-1]["size_in_bytes"] += 1
                return [{"total_count": 101, "artifacts": rows[:100]}, {"total_count": 101, "artifacts": rows[100:]}]
            def api(endpoint, **kwargs):
                nonlocal reads
                if "/runs/200/artifacts?" in endpoint:
                    reads += 1
                    return inventory()[0]
                return original_api(endpoint, **kwargs)
            def pages(endpoint, **kwargs):
                return inventory() if "/runs/200/artifacts?" in endpoint else original_pages(endpoint, **kwargs)
            with patch.object(policy, "api", side_effect=api), patch.object(policy, "pages", side_effect=pages), self.assertRaisesRegex(policy.CoordinationRefusal, "recovery_source_artifact_changed"):
                policy.completed_recovery(env, self.tree, list(self.runs.values()))
            self.assertEqual(reads, 4)

    def test_a_later_transaction_cannot_reuse_cached_native_success(self):
        with self.server():
            self.finish_recovery()
            env = self.consumer()
            self.assertIsNotNone(policy.completed_recovery(env, self.tree, list(self.runs.values())))
            self.runs[200]["run_attempt"] = 2
            self.assertIsNone(policy.completed_recovery(env, self.tree, list(self.runs.values())))

    def test_recovery_deadline_reaches_parallel_history_commands(self):
        calls = []
        def execute(arguments, **kwargs):
            endpoint = arguments[-1]
            calls.append((policy._recovery_read_deadline.get(), kwargs["timeout"]))
            rows = [{"id": 101}] if "&page=2" in endpoint else [{"id": number} for number in range(1, 101)]
            return json.dumps({"total_count": 101, "workflow_runs": rows})
        with patch.object(policy.time, "monotonic", return_value=40), patch.object(policy.subprocess, "check_output", side_effect=execute):
            token = policy._recovery_read_deadline.set(45)
            try:
                self.assertEqual(len(policy.workflow_history(self.repository)), 101)
            finally:
                policy._recovery_read_deadline.reset(token)
        self.assertEqual(calls, [(45, 5), (45, 5), (45, 5)])
        self.assertIsNone(policy._recovery_read_deadline.get())

    def test_unknown_terminal_conclusions_are_not_recovery_failures(self):
        for conclusion in ("mystery", "", None, True, 7):
            self.setUp()
            self.runs[190]["conclusion"] = conclusion
            with self.subTest(conclusion=conclusion), self.server(), self.assertRaises(policy.CoordinationRefusal):
                policy.canonical_selection(self.fresh_env())

    def test_api_failure_remains_failure_without_retry(self):
        for error in (subprocess.CalledProcessError(1, "gh api", stderr="HTTP 403 rate limit"),
                      subprocess.CalledProcessError(1, "gh api", stderr="HTTP 503"), subprocess.TimeoutExpired("gh api", 45)):
            self.setUp()
            with self.subTest(error=type(error).__name__), self.server():
                original = self.api
                reads = []
                def failing(endpoint, **kwargs):
                    if endpoint.endswith("/actions/runs/190"):
                        reads.append(endpoint)
                        raise error
                    return original(endpoint, **kwargs)
                with patch.object(policy, "api", side_effect=failing), self.assertRaises(type(error)):
                    policy.canonical_selection(self.fresh_env())
                self.assertEqual(len(reads), 1)


if __name__ == "__main__":
    unittest.main()
