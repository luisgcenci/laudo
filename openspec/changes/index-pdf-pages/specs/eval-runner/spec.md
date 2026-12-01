## MODIFIED Requirements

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
