# Codex code-mode wait

When `functions.exec` exposes `tools.exec_command` and `tools.write_stdin`, run the command and its session waits in one cell. Redirect output to a unique log so the final cell output is small. Adapt the command and working directory; never interpolate untrusted text into shell code.

```js
let result = await tools.exec_command({
  cmd: "{ <command>; } > <unique-log> 2>&1",
  workdir: "<working-directory>",
  yield_time_ms: 1000
});
if (result.session_id != null) notify(`Command session: ${result.session_id}`);
let diagnostics = result.output;
while (result.session_id != null) {
  result = await tools.write_stdin({
    session_id: result.session_id,
    chars: "",
    yield_time_ms: 60000
  });
  diagnostics += result.output;
}
text(JSON.stringify({exit_code: result.exit_code, diagnostics}));
```

The cell can yield its own ID before the command finishes. Use `functions.wait` on that cell ID until completion, respecting the harness's wait limits. The cell ID is not the command session ID. A missing exit code, interruption, or wait error is an unknown outcome, not success. Do not start a second copy without checking the first. Only read the log after exit or when diagnosing an actual failure.
