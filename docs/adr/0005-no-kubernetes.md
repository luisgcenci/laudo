# 0005. Do not use Kubernetes

- Date: 2026-11-26
- Status: accepted

## Context

One user, low traffic, minimum budget.

## Options considered

- EKS / Kubernetes: familiar, but a control plane plus nodes costs more per month than everything else combined
- Lambda + API Gateway: pay per request, near-zero at this scale

## Decision

Serverless (Lambda + API Gateway). Kubernetes is out of scope for this project.

## Evidence

EKS control plane alone is a fixed monthly charge before any nodes; Lambda at a few hundred requests a month is within the free tier.
