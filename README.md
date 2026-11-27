# laudo

An AI document assistant for a civil engineer working as a *perito*. It answers
questions in Portuguese **only from his own files**, cites every claim (file +
page), and says **"Não encontrado nos seus arquivos."** when the answer isn't there.
The goal isn't "100% confident", it's "100% checkable".

Built feature by feature with [OpenSpec](https://github.com/Fission-AI/OpenSpec): each change is proposed and approved before any code, and [openspec/specs/](openspec/specs/) describes how the system behaves now.
Decisions so far are in [docs/adr/](docs/adr/README.md).

| path | what |
|---|---|
| `openspec/` | living specs (`specs/`) and changes, active and archived (`changes/`) |
| `docs/adr/` | architecture decisions + current setup |
| `evals/` | eval questions, `run.py`, and the first manual baseline (Haiku 4.5 vs Nova Pro) |
| `AGENTS.md` | how we work (`CLAUDE.md` imports it) |

## Run the evals

Needs the `laudo` AWS profile ([setup](openspec/changes/archive/2026-11-27-local-aws-credentials/proposal.md)) and a `.env` in the repo root:

```
LAUDO_KB_ID=<your Knowledge Base id>
LAUDO_MODEL_ARN=<your Haiku 4.5 inference profile ARN>
```

Then, from the repo root:

```bash
aws sso login --profile laudo
uv run --env-file .env --with boto3 python evals/run.py
```

It writes `evals/results/<date_time>.csv` (one row per question, with citations) to compare against `evals/baselines/`.
