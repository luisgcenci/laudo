# 0006. Use Amazon S3 Vectors as the vector store

- Date: 2026-11-26
- Status: superseded by 0008

## Context

The Knowledge Base needs a vector store. One user and low traffic, so idle cost dominates.

## Options considered

- Amazon S3 Vectors: pay per storage and query, no idle cost, nothing to manage
- OpenSearch Serverless: the console default, but bills a minimum number of OCUs every hour even when idle
- Aurora Serverless + pgvector: SQL and flexible filtering, but always-on cost (or cold starts) and more ops

## Decision

Use S3 Vectors, with the default index Bedrock created for the Knowledge Base.

## Evidence

KB configured with S3 Vectors on 2026-11-26. OpenSearch Serverless has a minimum OCU charge regardless of traffic.
