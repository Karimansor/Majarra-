# Majarra Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. Every `/users/{userId}` document belongs exclusively to `request.auth.uid == userId` with verified email (`request.auth.token.email_verified == true`).
2. `ownerId` MUST match `userId` and `request.auth.uid` on `create`, and is immutable on `update`.
3. `createdAt` MUST equal `request.time` on `create`, and is immutable on `update`.
4. `updatedAt` MUST equal `request.time` on both `create` and `update`.
5. No ghost/shadow keys are permitted (`keys().hasAll(...) && keys().hasOnly(...)` on `create`; `affectedKeys().hasOnly(...)` on `update`).
6. No PII (`email`, `phone`, `address`) is stored in `/users/{userId}` and no user can read or list another user's document (`get` requires `isOwner(userId)`; `list` requires `resource.data.ownerId == request.auth.uid` or is denied).
7. `completedGameIds` is strictly bounded (`size() <= 400`), `childName` is `1..24` chars, `childAge` is `3..10`, `totalStars` is `0..100000`, `streakDays` is `1..36500`, and `categoryCompleted` strictly allows only the 6 category keys.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read**: `get /users/uid_alice` with `auth == null`.
2. **Cross-user read**: `get /users/uid_bob` signed in as `uid_alice`.
3. **Unverified email write**: `create /users/uid_alice` with `email_verified: false`.
4. **UID spoofing on create**: `create /users/uid_bob` with `ownerId: "uid_alice"` signed in as `uid_alice`.
5. **Mismatched ownerId field**: `create /users/uid_alice` with `ownerId: "uid_bob"` signed in as `uid_alice`.
6. **Ghost/shadow field injection**: `create /users/uid_alice` including `"isAdmin": true` or `"role": "admin"`.
7. **Forged client timestamp**: `create /users/uid_alice` with `createdAt` != `request.time`.
8. **Mutating immortal fields**: `update /users/uid_alice` altering `ownerId` or `createdAt`.
9. **ID poisoning**: `get` or `create` `/users/../../../etc/passwd` or 1.5KB ID string (blocked by `isValidId`).
10. **Oversized string / array exhaustion**: `childName` > 24 chars or `completedGameIds` > 400 elements.
11. **Invalid type poisoning**: `update /users/uid_alice` with `totalStars: "999999"` (string instead of int) or negative `totalStars: -5`.
12. **Blanket collection listing**: `list /users` without `ownerId == request.auth.uid` filter (attempting to scrape other children's progress).
