## ADDED Requirements

### Requirement: App and evals use the Terraform Knowledge Base
The ask Lambda SHALL get its Knowledge Base id from the `laudo` Knowledge Base resource in `infra/`, and the eval
runner SHALL use the same Knowledge Base through `LAUDO_KB_ID`.

#### Scenario: Lambda configuration
- **WHEN** `terraform apply` has run
- **THEN** the Lambda's `LAUDO_KB_ID` equals the `kb_id` output

#### Scenario: Eval run on the new Knowledge Base
- **WHEN** the evals run with `LAUDO_KB_ID` set to the `kb_id` output
- **THEN** each answer is compared with the previous run, and any answer that got worse is listed in the change's Outcome
