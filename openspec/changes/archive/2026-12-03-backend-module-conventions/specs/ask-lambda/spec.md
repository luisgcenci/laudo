## MODIFIED Requirements

### Requirement: Same app in Lambda and locally
The backend SHALL be one FastAPI app that runs in the `laudo-api` Lambda through the Mangum adapter, and on the
laptop with `uvicorn`, from the same code. It SHALL be organized as in ADR 0019: one folder per feature, AWS clients
given to routes with FastAPI `Depends`, and features calling each other only through their `service.py`.

#### Scenario: Run locally
- **WHEN** the developer runs the app with `uvicorn` and `curl -X POST localhost:8000/ask -d '{"question": "..."}'`
- **THEN** the response is 200 with `{"answer": ..., "citations": [...]}`, as from the deployed API
