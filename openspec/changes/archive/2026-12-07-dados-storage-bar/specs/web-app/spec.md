## ADDED Requirements

### Requirement: See the storage used on Dados
The "Dados" page SHALL show, above the files, a bar filled to `used_bytes / max_bytes` from `GET /documents` and the
text "<used> GB usados de <max> GB · <free> GB livres", where free is `max_bytes - used_bytes`, in GB (1024³ bytes)
written with a comma, up to 2 decimals.

#### Scenario: Storage shown
- **WHEN** the user opens "Dados" and `GET /documents` returns `used_bytes` 1288490189 and `max_bytes` 10737418240
- **THEN** the page shows "1,2 GB usados de 10 GB · 8,8 GB livres" and the bar is 12% full
