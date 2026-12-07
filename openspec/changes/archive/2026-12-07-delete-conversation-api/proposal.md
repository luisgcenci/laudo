## Why

Saved conversations are kept forever and there's no way to remove one (a test, a wrong question, something private).
The user wants to delete conversations from a menu in the sidebar. The API has to support it first; the menu is the
next change.

## What Changes

- `DELETE /conversations/{id}`: deletes the META item and every turn, answers 204. Same ownership check as opening
  (`ConversationNotFound` → 404 for someone else's or a missing id), so nobody can delete another user's conversation.
- `conversations/repository.py`: `get_meta(table, id)`, one GetItem on META, for the check; `delete_conversation`
  queries only the keys (`PK, SK`) and deletes them with `batch_writer` (25 per request).
  `conversations/service.py` + `router.py`: check META's `user`, then delete.
- `infra/api.tf`: route `DELETE /{proxy+}` with the same JWT check, and `DELETE` in CORS `allow_methods`.
- `infra/lambda.tf`: `dynamodb:GetItem` and `dynamodb:BatchWriteItem` on the table. `laudo-eval` inline policy: the
  same (run by the user).
- README: `curl -X DELETE` example.

## Out of scope

- The sidebar menu and confirmation (next change).
- Undo, a trash, soft delete (a "deleted" flag); deleting several at once.

## Outcome

Emulator run: another user's delete → 404 with all items kept; the owner's → 204, META and turns gone, then GET → 404
and gone from the list; a second delete → 404. The ownership check reads only META (GetItem). The user approved it
and will test end to end once the sidebar menu is in.
