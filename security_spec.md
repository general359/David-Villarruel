# Sorted Ventures — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default Deny**: All unspecified collections and documents are denied read/write access by default.
2. **PII Isolation**: Both `diagnosticSubmissions` and `partnerApplications` contain PII (`fullName`, `email`, `phone`) and confidential operational data (`q1WhoPays`–`q8Goal`). Public visitors may ONLY `create` validated documents; `get`, `list`, `update`, and `delete` are strictly locked to verified `isAdmin()` operators.
3. **Status & Timestamp Integrity on Create**: Public submissions MUST initialize `status` to `'New'` and bind both `createdAt` and `updatedAt` strictly to `request.time`. Public users cannot create pre-approved or pre-upgraded records, cannot include `adminNotes`, and cannot inject ghost fields.
4. **Immutable Audit Fields on Update**: `createdAt` and all applicant answers (`q1WhoPays`–`q8Goal`, `email`, `fullName`, etc.) remain immutable during admin status/note updates; only `status`, `adminNotes`, and `updatedAt` (`== request.time`) may change during triage updates.
5. **Admin Verification**: `isAdmin()` strictly mandates `request.auth != null && request.auth.token.email_verified == true` alongside either the bootstrapped founder email or an existing `/admins/{uid}` document. Non-admins can never self-assign admin status.

## 2. The "Dirty Dozen" Attack Payloads (Must All Return PERMISSION_DENIED)
1. **Shadow Field Injection on Create**: Creating a `diagnosticSubmission` containing extra ghost key `isVerified: true` or `adminNotes: "approved"`.
2. **Status Spoofing on Create**: Creating a `diagnosticSubmission` with `status: "Upgraded"` instead of `"New"`.
3. **Client Timestamp Forgery**: Creating a `diagnosticSubmission` with a backdated client timestamp instead of `request.time`.
4. **Oversized ID Poisoning**: Creating a document with a 200-character or invalid-character (`../admin`) `submissionId`.
5. **Denial-of-Wallet Payload Bloat**: Submitting a 10,000-character string in `q1WhoPays` (exceeds 2,000-char blueprint cap).
6. **Invalid Email Format**: Submitting `email: "not-an-email"` failing blueprint regex.
7. **PII Read Scrape (Anonymous)**: Unauthenticated user attempting `get` or `list` on `/diagnosticSubmissions`.
8. **PII Read Scrape (Authenticated Non-Admin)**: Signed-in non-admin user attempting `get` or `list` on `/diagnosticSubmissions` or `/partnerApplications`.
9. **Email Spoofing Without Verification**: Authenticated token with admin email string where `email_verified == false` attempting to read leads.
10. **Self-Assigned Admin Escalation**: Non-admin user attempting to `create` `/admins/{theirUid}` with `role: "admin"`.
11. **Non-Admin Status Tampering**: Authenticated non-admin attempting `update` on an existing `diagnosticSubmission` to change `status`.
12. **Immutable Field Corruption by Admin**: Admin attempting `update` on `diagnosticSubmission` that alters `createdAt` or injects an undeclared key or invalid `status` enum value (e.g., `status: "Hacked"`).
