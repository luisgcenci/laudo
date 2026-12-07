# eval-runner Specification

## Purpose
Run the eval questions against the Knowledge Base and write each answer with its citations (file, page, quoted excerpt) to a CSV, so results can be compared with the baseline without screenshots.

## Requirements

### Requirement: Ask every eval question
The runner SHALL read `evals/questions.csv` and ask each question with Bedrock RetrieveAndGenerate, using the Knowledge Base and model from `LAUDO_KB_ID` and `LAUDO_MODEL_ARN`, 10 retrieved chunks, the answer prompt from ADR 0015 and temperature 0, with credentials from the `laudo-eval` AWS profile. With `--ids`, it SHALL ask only the listed rows plus any row a listed follow-up follows.

#### Scenario: Run from the repo root
- **WHEN** the user runs `uv run --env-file backend/.env.local --with boto3 python evals/run.py`
- **THEN** every question in `evals/questions.csv` is sent once, and its id and question are printed as progress

#### Scenario: Run selected rows
- **WHEN** the user runs `evals/run.py --ids 1,16`
- **THEN** rows 1, 8 and 16 are asked (8 because 16 follows it), and the results file has only those rows

### Requirement: One results row per question
The runner SHALL write `evals/results/<YYYY-MM-DD_HHMMSS>.csv` (UTF-8 with BOM) with the columns `id, question, rewritten, answer, citations` and exactly one row per question.

#### Scenario: Results file written
- **WHEN** the run finishes
- **THEN** a new timestamped CSV exists in `evals/results/` and its path is printed

### Requirement: Citations with file, page and excerpt
The `citations` cell SHALL list every retrieved reference behind the answer, one per line, as `[n] file, p. X: "excerpt"`, numbered from 1 in the order Bedrock returns them. `file` and `X` come from the reference's `file` and `page` metadata (the original PDF name and its page).

#### Scenario: Answer with sources
- **WHEN** Bedrock returns citations for an answer
- **THEN** each reference appears as its own line, e.g. `[1] Unidade 2.pdf, p. 7: "..."`

#### Scenario: Chunk without a page number
- **WHEN** a reference has no page metadata
- **THEN** it is shown as `p. ?`

#### Scenario: No citations
- **WHEN** Bedrock returns no citations
- **THEN** the `citations` cell is empty

### Requirement: Not-found answer in Portuguese
The runner SHALL show Bedrock's English fallback "Sorry, I am unable to assist you with this request." as "Não encontrado nos seus arquivos."

#### Scenario: Question not covered by the files
- **WHEN** Bedrock answers with its English fallback
- **THEN** the `answer` cell is "Não encontrado nos seus arquivos."

### Requirement: Results stay out of git
`evals/results/` SHALL be gitignored, because excerpts come from private documents.

#### Scenario: After a run
- **WHEN** the user checks `git status`
- **THEN** no file under `evals/results/` is listed

### Requirement: Questions that need several files
`evals/questions.csv` SHALL include questions whose full answer needs more than one PDF. Their `expected_source` lists every source, separated by `; `.

#### Scenario: Two expected sources
- **WHEN** a question's `expected_source` is `Unidade 3 p.21; Aula Manutenção p.84`
- **THEN** the answer is only correct if it uses both, and the `citations` cell is checked for both files

### Requirement: Follow-up eval questions
A row of `evals/questions.csv` with an id in `follows` SHALL be asked as a follow-up: the runner SHALL first rewrite
its question with one Bedrock `Converse` call to the model in `LAUDO_MODEL_ARN`, using the rewrite prompt from ADR 0017
at temperature 0 and the earlier row's question and answer from the same run as history, then ask the rewritten
question. The rewritten question SHALL be written in the `rewritten` column; standalone rows leave it empty.

#### Scenario: Follow-up row
- **WHEN** row 15 ("e qual norma eles devem atender se forem de concreto?") follows row 3
- **THEN** `rewritten` is a full question about the norm for concrete structural components, and the answer comes from asking it

#### Scenario: Standalone row
- **WHEN** a row has no `follows`
- **THEN** no `Converse` call is made and `rewritten` is empty
