# Areas

Find the area and read its row. A user's target replaces any reference.

| Area | Measure | Tool | Reference target | Hand-off |
|---|---|---|---|---|
| Frontend speed | LCP, INP, CLS, page weight, requests | Lighthouse, Playwright, DevTools trace | LCP 2.5s, INP 200ms, CLS 0.1 | `ui` if installed |
| SEO | SEO score, metadata, sitemap, structured data, server-rendered content | Lighthouse, curl | Score 100, no audit failures | Frontend speed row |
| AI-crawler readability | Robots rules, llms.txt, content without JavaScript | curl, no-JS fetch | No settled standard; report findings | SEO row |
| Backend | p50, p95, p99, throughput, N+1 queries | Load generator, query log, profiler | User's SLO, else probe flags over 10% worse than baseline; tuning uses the stricter acceptance rule | Time and space complexity row |
| Time and space complexity | n, 2n, 4n, 8n; log-log slope versus expected big-O | Timers, memory profiler | Expected order | Code owner |
| ML training | Samples per second, GPU use, time to target quality, peak memory | Framework profiler, nvidia-smi | Same final quality in less time | ML inference row for quality gate |
| ML inference | p95 latency, tokens per second, batch throughput, frozen-set quality | Benchmark script, profiler | Quality gate passes, then fastest | Runtime-specific skill if installed |
| Build and CI | Cold and warm build time, cache hit rate, runner minutes | Build timings, CI logs | No more than 10% slower than baseline | Code owner |
| Worktree builds | Cold and warm build time, local and shared disk | Build timings, disk usage | Correctness gate passes and improvements meet the keep rule | `build-speed` if installed |
| UI action latency | Input to feedback and real result | Playwright or platform tools (`ui/testing.md` if installed) | Pressed state within 400ms; real result within user's target, else compare baseline | `ui` if installed |
| Memory | Peak and steady memory across runs, growth | Heap profiler, /usr/bin/time -v | No steady growth; no more than 10% above baseline | Code owner |
| Cost | Calls, tokens, compute time, storage per run | Provider usage logs, counters | At most baseline or user's budget; ask if unknown | Code owner |
