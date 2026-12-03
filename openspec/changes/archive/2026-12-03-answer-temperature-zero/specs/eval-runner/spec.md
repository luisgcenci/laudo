## MODIFIED Requirements

### Requirement: Ask every eval question
The runner SHALL read `evals/questions.csv` and ask each question with Bedrock RetrieveAndGenerate, using the Knowledge Base and model from `LAUDO_KB_ID` and `LAUDO_MODEL_ARN`, 10 retrieved chunks, the answer prompt from ADR 0015 and temperature 0, with credentials from the `laudo-eval` AWS profile.

#### Scenario: Run from the repo root
- **WHEN** the user runs `uv run --env-file .env --with boto3 python evals/run.py`
- **THEN** every question in `evals/questions.csv` is sent once, and its id and question are printed as progress
