#!/usr/bin/env bash
# Builds the Lambda package in backend/build/lambda/: the locked dependencies, built for Lambda
# (Linux x86_64, Python 3.13), plus app/. Terraform zips that folder. Run it before `terraform apply`.
set -euo pipefail
cd "$(dirname "$0")"

rm -rf build/lambda
mkdir -p build/lambda

# The non-dev packages from uv.lock (fastapi, mangum and what they need), as a requirements file.
uv export --frozen --no-dev --no-hashes --no-emit-project -o build/requirements.txt

# Install them for Lambda's platform, not this machine's: pydantic-core is compiled code.
uv pip install -r build/requirements.txt --target build/lambda \
  --python-platform x86_64-manylinux2014 --python-version 3.13 --only-binary :all:

cp -r app build/lambda/
