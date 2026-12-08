# Security Specification — Vistani Camp Compendium Firestore Rules

## 1. Data Invariants
1. **Zero Public / Unauthenticated Access**: Every collection is strictly denied by default (`match /{document=**} { allow read, write: if false; }`). No unauthenticated reads or writes exist.
2. **Strict Owner Isolation**: All documents live under `/users/{userId}/dossierNotes/{noteId}` and `/users/{userId}/campRecords/{tribeId}`. A user can only read, list, create, update, or delete documents where `request.auth.uid == userId`, `request.auth.token.email_verified == true` (for writes), and `ownerId == request.auth.uid`.
3. **Path Variable & ID Hardening**: All path IDs (`userId`, `noteId`, `tribeId`) are validated with `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars) on single-document operations (`get`, `create`, `update`, `delete`). `tribeId` must also match the canonical 8-tribe allowlist.
4. **Immutable Ownership & Temporal Integrity**: `ownerId`, `createdAt` (and `tribeId` on `campRecords`) are immutable after creation. `createdAt` must equal `request.time` on create; `updatedAt` must equal `request.time` on create and update.
5. **Volumetric & Schema Strictness**: Every string has explicit `.size()` bounds synchronized verbatim with `firebase-blueprint.json`; arrays (`spottedTells`) are bounded to `<= 12` elements with type verification; shadow fields are blocked via `hasAll`/`hasOnly` on create and `affectedKeys().hasOnly(...)` on update.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Fail with PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /users/uidA/dossierNotes/note1` with `auth = null`.
2. **Cross-Tenant Read**: `GET /users/uidA/dossierNotes/note1` authenticated as `uidB`.
3. **Cross-Tenant List Scraping**: `LIST /users/uidA/dossierNotes` authenticated as `uidB`.
4. **Unverified Email Write**: `CREATE /users/uidA/dossierNotes/note1` with `email_verified = false`.
5. **Identity Spoofing on Create**: `CREATE /users/uidA/dossierNotes/note1` with `ownerId: "uidB"`.
6. **Shadow Field Injection on Create**: `CREATE /users/uidA/dossierNotes/note1` with extra field `isAdmin: true`.
7. **Shadow Field Injection on Update**: `UPDATE /users/uidA/dossierNotes/note1` adding `role: "owner"`.
8. **Immutable Field Mutation**: `UPDATE /users/uidA/dossierNotes/note1` modifying `ownerId` or `createdAt`.
9. **Client Timestamp Forgery**: `CREATE /users/uidA/dossierNotes/note1` with client-forged `createdAt` != `request.time`.
10. **Oversized String Denial-of-Wallet**: `CREATE /users/uidA/dossierNotes/note1` with `body.size() == 10000` (> 8000 limit).
11. **Path ID Poisoning**: `CREATE /users/uidA/dossierNotes/<200-char-invalid-id>` or invalid `tribeId: "evil_tribe"`.
12. **Unbounded Array / Invalid Element Type**: `CREATE /users/uidA/campRecords/kamii` with 25 items in `spottedTells` or `spottedTells: [12345]`.
