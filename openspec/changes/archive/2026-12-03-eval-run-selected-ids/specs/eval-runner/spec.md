## MODIFIED Requirements

### Requirement: Ask every eval question
The runner SHALL read `evals/questions.csv` and ask each question with Bedrock RetrieveAndGenerate, using the Knowledge Base and model from `LAUDO_KB_ID` and `LAUDO_MODEL_ARN`, 10 retrieved chunks, the answer prompt from ADR 0015 and temperature 0, with credentials from the `laudo-eval` AWS profile. With `--ids`, it SHALL ask only the listed rows plus any row a listed follow-up follows.

#### Scenario: Run from the repo root
- **WHEN** the user runs `uv run --env-file .env --with boto3 python evals/run.py`
- **THEN** every question in `evals/questions.csv` is sent once, and its id and question are printed as progress

#### Scenario: Run selected rows
- **WHEN** the user runs `evals/run.py --ids 1,16`
- **THEN** rows 1, 8 and 16 are asked (8 because 16 follows it), and the results file has only those rows
