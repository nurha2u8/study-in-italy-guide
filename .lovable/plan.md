# Task 12F.3.2 — WACRM Outbox Remediation: Read-only Findings and Gated Plan

## Status: BLOCKED on database identity (no SQL, no edits made)

## 1. Confirmed project identity
- Lovable project f73c9217-1cca-4494-b779-d17ceb3c19bf ("Study in Italy Guide", Euro-Bangla Student Helpline).
- Local branches: `main`, `edit/ast-OM65ACIJ`; HEAD `d33f541` (bot AI_* config), preceded by `b70ac98`, `a327471` (seat-alerts cron, D1 `notified_sessions`).

## 2. Repository vs commit 22fabaa
- `git cat-file 22fabaa` -> not a valid object. Branch `recovery/task-12-wacrm-notification-remediation` is absent. This snapshot does not contain the Codex remediation work.
- No `notification_outbox`, `claim_notification_outbox`, `settle_notification_outbox`, requeue RPC, or attempt/recipient tables exist anywhere in `src/`, `scripts/` or `drizzle/migrations/` (0000–0006 only: calls/roles, seeds, scholarships/reviews, program verifications, program reports, calls verification, consultation requests).
- WACRM code that does exist: `src/lib/seat-alerts-api.ts` (`wacrmFetch` via optional `env.WACRM` service binding or `WACRM_API_URL`/`WACRM_BASE_URL` + `WACRM_API_KEY`). Idempotency there uses Cloudflare D1, not Postgres. No service-binding name `whatsapp-automations-bot` appears in this repo, so finding 6 cannot be checked from here.
- Conclusion: the outbox schema Codex audited is not in this project's source. Any SQL written here would be written blind against an unseen schema.

## 3. Database identity
- `supabase/config.toml`, `src/integrations/supabase/client.ts` and `src/lib/submissions.functions.ts` all point to ref **khmmjhnwqgnvaqzngriy**.
- The ref **ajzjvsdeqhzbrjmlzexm** appears nowhere in the repo.
- Proven: the attached database is NOT the staging target. Lovable's migration tool can only write to the attached database, so it cannot reach staging from this project. Stop condition met.

## 4. Existing outbox schema
- Not read. The attached database is paused and is the wrong target anyway. It was not resumed and no new database was created.

## 5. Forward-only migration design (ready for when the target is correct; not to be applied yet)
New migration `00NN_outbox_remediation.sql`. Applied migrations are never edited.

Tables (private schema, e.g. `wacrm_private`, no Data API exposure):
- `notification_outbox` (changed): add `lease_token uuid NULL`, `lease_generation bigint NOT NULL DEFAULT 0`, `lease_expires_at`, `auto_attempts int NOT NULL DEFAULT 0`, `cycle int NOT NULL DEFAULT 1`, status adds `dead_letter`, `partial`. Keep `student_id`/`document_id` as internal FKs only (needed for joins and dedup) and drop them from the serialized payload. Replace the Drive-ID-based default idempotency key with `sha256(event_type || ':' || internal document uuid || ':' || version)`. Add a UNIQUE index on the dedup key, so a duplicate registration hits `ON CONFLICT DO NOTHING` and yields one event.
- `notification_outbox_attempts` (new, append-only): event_id, cycle, attempt_no, lease_generation, claimed_at, settled_at, outcome (`accepted|retryable|permanent|abandoned`), error_code, error_summary (truncated, no PII). UPDATE/DELETE revoked from every role, plus a trigger that rejects them.
- `notification_recipients` (new): event_id, recipient_alias (stable pseudonymous staff key, e.g. HMAC of staff UUID; no phone numbers), required bool, status (`pending|accepted|retryable|permanent`), provider_message_id, last_attempt_id, updated_at.
- `notification_requeues` (new, audit): event_id, from_cycle, to_cycle, actor, reason, at.
- Payload: a CHECK plus trigger whitelist of allowed JSON keys (event_type, opaque event ref, counts, timestamps). Keys and values matching name/phone/passport/filename/drive/url/oauth patterns are rejected.

RPCs (all `SECURITY DEFINER`, `SET search_path = ''`, fully schema-qualified, `REVOKE ALL FROM PUBLIC, anon, authenticated`, `GRANT EXECUTE` to the worker role only):
- `claim_notification_outbox(p_limit int, p_lease interval)`: `FOR UPDATE SKIP LOCKED` on pending/retryable events, or processing events whose lease has expired. When reclaiming an expired lease it first writes an `abandoned` attempt row and counts it. It sets a new `gen_random_uuid()` token, increments the generation and `auto_attempts`, and moves events with `auto_attempts >= 5` to `dead_letter` without claiming them. Returns the token and only the pending/retryable recipients.
- `settle_notification_outbox(p_event_id, p_lease_token, p_results jsonb)`: `WHERE id = $1 AND status = 'processing' AND lease_token = $2`. If no row matches it returns `stale_lease` and changes nothing. It updates each recipient row and appends an attempt row. The parent becomes `sent` only when every required recipient is `accepted`. Otherwise it becomes retryable (if under budget), `partial` with a permanent failure kept visible, or `dead_letter`. The token is then cleared.
- `requeue_notification_outbox(p_event_id, p_actor, p_reason)`: only for `dead_letter`/`partial` events. It starts `cycle + 1` with a fresh `auto_attempts` budget for that cycle, resets only non-accepted recipients to pending, writes a `notification_requeues` row and never deletes attempts.

RLS/grants: enable RLS on all four tables, with no policies for anon/authenticated. Revoke table privileges from PUBLIC/anon/authenticated. FORCE RLS is decided after reading the actual owner and the service_role `BYPASSRLS` attribute in staging. If the RPC owner is the table owner, FORCE RLS would block the definer functions unless an owner policy is added, so the decision is documented, not applied blindly.

Files Lovable would change (on the correct project): the new migration only, plus the worker client code calling these RPCs (`settle` must pass the lease token, and per-recipient sending must skip accepted aliases). The exact worker files are unknown because they are not in this snapshot.

## 6. Staging-only verification plan
Synthetic rows tagged `test_run_id`, cleaned up by that tag only. WACRM is stubbed (no network). SQL tests:
1. Two concurrent claims -> one active lease.
2. Old token settles after a reclaim -> `stale_lease`, no change.
3. Five abandoned/failed claims -> `dead_letter`, a sixth claim returns nothing.
4. Requeue -> attempt rows still present, cycle 2.
5. Recipient A accepted / B retryable -> retry claims only B. Parent becomes `sent` only after B is accepted.
6. Duplicate registration -> one event.
7. Payload with forbidden keys -> rejected.
8. `SET ROLE anon` / `authenticated`: SELECT/INSERT on the tables and EXECUTE on the RPCs all fail.
9. `has_function_privilege` matrix for PUBLIC/anon/authenticated/service_role, and a full `relacl`/`proacl` dump.

Known blockers: wrong attached database, outbox source missing, binding target unverified.

## 7. Owner actions required
Pick one:
- **A (recommended):** run this migration and the tests from the Codex environment directly against staging ajzjvsdeqhzbrjmlzexm (Supabase CLI with staging credentials). This Lovable project cannot target an external Supabase ref from a Lovable Cloud project.
- **B:** if the outbox is meant to live in this project, push branch `recovery/task-12-wacrm-notification-remediation` (22fabaa) to this project's GitHub repo. Then confirm in writing that ref khmmjhnwqgnvaqzngriy is the intended staging database, which contradicts the stated target, and resume it yourself.

Also needed: the WACRM API contract and service name, to resolve finding 6.

Nothing will be resumed, migrated or written until one of these is confirmed.
