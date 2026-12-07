import base64
import json

from fastapi import Header


# The logged-in user's id: the "sub" in the Cognito ID token the frontend sends. A token is three base64 parts split
# by "."; the middle one is the JSON payload. In the Lambda, API Gateway has already checked the token's signature;
# locally nothing does (fine for development).
def current_user(authorization: str = Header()):
    payload = authorization.split(".")[1]
    # Tokens drop base64's "=" padding; decoding needs it back, and extra "=" are ignored.
    return json.loads(base64.urlsafe_b64decode(payload + "=="))["sub"]
