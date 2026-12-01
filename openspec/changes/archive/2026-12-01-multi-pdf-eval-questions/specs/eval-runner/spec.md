## ADDED Requirements

### Requirement: Questions that need several files
`evals/questions.csv` SHALL include questions whose full answer needs more than one PDF. Their `expected_source` lists every source, separated by `; `.

#### Scenario: Two expected sources
- **WHEN** a question's `expected_source` is `Unidade 3 p.21; Aula Manutenção p.84`
- **THEN** the answer is only correct if it uses both, and the `citations` cell is checked for both files
