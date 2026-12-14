## ADDED Requirements

### Requirement: Split finished marker
After writing the last page of `<file>`, `laudo-split` SHALL write an empty object `split-done/<file>.done`. It SHALL
NOT be indexed or listed on Dados, and SHALL NOT trigger `laudo-split`.

#### Scenario: Marker after the pages
- **WHEN** `laudo-split` has split `Teste.pdf`
- **THEN** `split-done/Teste.pdf.done` exists and is newer than every object under `pages/Teste.pdf/`
