# 0019. Backend: one folder per feature, layered, wired with Depends

- Date: 2026-12-03
- Status: accepted

## Context

The backend gets its first feature with storage (conversations) and its first call between features (ask saves
turns). Tests are coming, and they need to replace the AWS clients with fakes.

## Options considered

- Folders by layer (`routers/`, `services/`, `repositories/`): one change touches every folder; features blur together.
- Microservices (one Lambda per feature): separate deploys and network calls for one user; ruled out like Kubernetes (0005).
- Modular monolith: one app and Lambda (0011), one folder per feature, fixed layers inside, `Depends` for wiring.

## Decision

Modular monolith. Each feature folder has `router.py` → `service.py` → `repository.py` (only if it owns a database)
and `schemas.py` for request models. Another feature is used only through its `service.py`. Clients and repositories
reach routes through FastAPI `Depends`, so tests override them with `app.dependency_overrides`.

## Evidence

None, judgement call; FastAPI's "Bigger applications" and "Testing dependencies with overrides" docs describe this setup.
