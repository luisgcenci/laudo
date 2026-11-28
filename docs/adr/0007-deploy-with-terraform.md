# 0007. Deploy with Terraform

- Date: 2026-11-28
- Status: accepted

## Context

The first AWS resources the repo owns (the ask Lambda and its role) need a repeatable way to be created and changed.

## Options considered

- AWS CLI commands: least to learn now, but one-off commands that don't show or fix drift
- Terraform: one description of the infra, `plan` shows changes before `apply`; planned for step 4 anyway

## Decision

Use Terraform from `infra/`, with local state (gitignored) and the `laudo-infra` profile.

## Evidence

None, judgement call: avoids building by hand now and rewriting it in Terraform later.
