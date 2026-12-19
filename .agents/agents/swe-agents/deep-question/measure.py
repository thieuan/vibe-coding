#!/usr/bin/env python3
"""Percentiles of Claude Code subagent runs over the last N days (default 30).

Counts tool calls, words in the final text, and peak context tokens per subagent
transcript under ~/.claude/projects/*/*/subagents/. Source of the limits in SKILL.md.
Usage: python3 -I measure.py [days]
"""
import glob, json, os, sys, time

days = int(sys.argv[1]) if len(sys.argv) > 1 else 30
cut = time.time() - days * 86400
calls, words, ctx = [], [], []
for p in glob.glob(os.path.expanduser('~/.claude/projects/*/*/subagents/*.jsonl')):
    if os.stat(p).st_mtime < cut:
        continue
    n, last, peak = 0, '', 0
    for line in open(p, errors='replace'):
        try:
            m = json.loads(line).get('message') or {}
        except ValueError:
            continue
        if m.get('role') != 'assistant':
            continue
        u = m.get('usage') or {}
        peak = max(peak, sum(u.get(k, 0) for k in ('input_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens')))
        for b in m.get('content') if isinstance(m.get('content'), list) else []:
            if b.get('type') == 'tool_use':
                n += 1
            elif b.get('type') == 'text' and b.get('text'):
                last = b['text']
    if n or last:
        calls.append(n); words.append(len(last.split())); ctx.append(peak)

def pct(a, f):
    a = sorted(a)
    return a[min(len(a) - 1, int(f * len(a)))]

print(f'subagent runs: {len(calls)}')
for name, a in (('tool calls', calls), ('final words', words), ('peak context tokens', ctx)):
    print(f'{name}: p50 {pct(a, .5)}  p75 {pct(a, .75)}  p90 {pct(a, .9)}')
