# Areas

| Area | Check |
|---|---|
| Authn and authz | Login, sessions, roles, object access. Try another user's data and skipped checks. ASVS, OWASP Top 10. |
| Input and injection | Every external input reaching a shell, query, path, parser, or template. Send hostile payloads. |
| Secrets | Keys, tokens, passwords in code, history, logs, or config. Run gitleaks (install if missing). |
| Supply chain | New or updated dependencies and build inputs. Run npm audit or OSV scanner (install if missing). Check provenance, SLSA level, lockfile pins. |
| Infra and CI | Workflow token permissions least-privilege, actions pinned by SHA, untrusted PR input not run with secrets. |
| Data and privacy | Personal data collected, stored, logged, or shared. Check retention, deletion, encryption, and minimal exposure. |
| LLM and agent | Prompt injection from tool or web content, over-broad tool permissions, data exfiltration. OWASP LLM Top 10. |
| Web client | Content Security Policy, cookie flags, CORS origins, security headers, output escaping. Inspect real responses. |
