# Security Specification & Payload-First TDD (`security_spec.md`)

## 1. Data Invariants

1. **Unique Certificate Identity**: Every document in `/certificates/{certificateId}` MUST have `certificateId == documentId` matching `^[A-Z0-9_-]{3,32}$`. Duplicate IDs are structurally impossible because the Certificate ID is the document key.
2. **Public Lookup Isolation**: Unauthenticated visitors MAY perform single-document `get` on `/certificates/{certificateId}` for valid IDs (to power QR code verification), but MUST NEVER `list`, `create`, `update`, or `delete` certificates.
3. **Strict Administrator Authorization**: Only verified administrators (`request.auth.token.email_verified == true` AND either bootstrapped owner email or an existing `/admins/{uid}` document) may `list`, `create`, or `update` certificate records.
4. **Record Preservation**: `delete` on `/certificates/{certificateId}` is permanently denied (`allow delete: if false`) so historical certificate records are preserved and can only be revoked via audited status updates.
5. **Authorization Consistency**: A certificate cannot be written with `verificationStatus == 'VERIFIED'` unless `issuerAuthorized == true`.
6. **Immutable Audit Fields**: `certificateId`, `createdBy`, and `createdAt` are immutable after creation; `createdAt` (on create) and `updatedAt` (on create & update) MUST equal server `request.time`.
7. **PII Isolation (`/admins/{adminUid}`)**: Admin profiles contain `email` PII. Non-admins cannot read other users' admin records or list `/admins`. Non-admins cannot self-assign admin privileges.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Path | Adversarial Payload / Context | Expected Result |
|---|---------------|-------------|-------------------------------|-----------------|
| 1 | Public Write Injection | `/certificates/CT99999` (create, unauthenticated) | Valid certificate JSON sent by anonymous visitor | `PERMISSION_DENIED` |
| 2 | Public Bulk Scraping | `/certificates` (list, unauthenticated) | Querying all certificates without admin auth | `PERMISSION_DENIED` |
| 3 | Unverified Email Spoof | `/certificates/CT99999` (create, `email_verified: false`) | Auth token with admin email but `email_verified: false` | `PERMISSION_DENIED` |
| 4 | Non-Admin Privilege Escalation | `/admins/attackerUid` (create, non-admin user) | `{ uid: "attackerUid", role: "super_admin", ... }` | `PERMISSION_DENIED` |
| 5 | Shadow / Ghost Field Injection | `/certificates/CT68242` (create, admin) | Valid fields + extra `{ isOfficialOverride: true }` | `PERMISSION_DENIED` |
| 6 | ID Poisoning / Mismatch | `/certificates/CT68242` (create, admin) | Doc path `CT68242` with payload `certificateId: "CT00001"` or 500-char ID | `PERMISSION_DENIED` |
| 7 | Unauthorized Fake VERIFIED | `/certificates/CT77777` (create, admin) | `verificationStatus: "VERIFIED"` with `issuerAuthorized: false` | `PERMISSION_DENIED` |
| 8 | Client Timestamp Forgery | `/certificates/CT77777` (create, admin) | `createdAt` set to past client timestamp instead of `request.time` | `PERMISSION_DENIED` |
| 9 | Identity Spoofing (`createdBy`) | `/certificates/CT77777` (create, admin) | `createdBy: "someone_else_uid"` != `request.auth.uid` | `PERMISSION_DENIED` |
| 10 | Immutable Field Tampering | `/certificates/CT68242` (update, admin) | Modifying `createdAt` or `createdBy` or `certificateId` | `PERMISSION_DENIED` |
| 11 | Value Poisoning / Oversized String | `/certificates/CT68242` (update, admin) | Updating `studentName` with a 500-char string or boolean | `PERMISSION_DENIED` |
| 12 | PII Blanket Read & Record Deletion | `/admins/otherAdmin` (get, non-admin) & `/certificates/CT68242` (delete, admin) | Reading another admin's email or deleting an existing certificate | `PERMISSION_DENIED` |
