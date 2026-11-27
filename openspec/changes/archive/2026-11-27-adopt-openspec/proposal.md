## Why

Our specs were plans for one change each. Once a change was done, nothing described how the system behaves now.

## What Changes

- OpenSpec CLI installed globally; `openspec init --tools claude` run in the repo (skills stay global, in `~/.agents/skills/`).
- Old specs 000 and 001 moved into archived changes; this change archived too.
- First living spec: `openspec/specs/eval-runner/spec.md`, describing what `evals/run.py` does today.
- Old `specs/` folder removed. AGENTS.md and README describe the flow: proposal → approve → implement → archive.
- Out of scope: new features, CI, a spec for the AWS setup itself (account config, not system behavior).
