## MODIFIED Requirements

### Requirement: One results row per question
The runner SHALL write `evals/results/<YYYY-MM-DD_HHMMSS>.csv` (UTF-8 with BOM) with the columns `id, question, rewritten, answer, citations` and exactly one row per question.

#### Scenario: Results file written
- **WHEN** the run finishes
- **THEN** a new timestamped CSV exists in `evals/results/` and its path is printed

## ADDED Requirements

### Requirement: Follow-up eval questions
A row of `evals/questions.csv` with an id in `follows` SHALL be asked as a follow-up: the runner SHALL first rewrite
its question with one Bedrock `Converse` call to the model in `LAUDO_MODEL_ARN`, using the rewrite prompt from ADR 0014
at temperature 0 and the earlier row's question and answer from the same run as history, then ask the rewritten
question. The rewritten question SHALL be written in the `rewritten` column; standalone rows leave it empty.

#### Scenario: Follow-up row
- **WHEN** row 15 ("e qual norma eles devem atender se forem de concreto?") follows row 3
- **THEN** `rewritten` is a full question about the norm for concrete structural components, and the answer comes from asking it

#### Scenario: Standalone row
- **WHEN** a row has no `follows`
- **THEN** no `Converse` call is made and `rewritten` is empty
