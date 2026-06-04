# LifeScore AI Fortress Security Specification

This specification governs the high-stakes security rules protecting user data, historical tracks, and ML predictions within the LifeScore AI Future Self Intelligence Platform.

## 1. Data Invariants

1. **Strict Ownership Invariant**: A user (`userId` / document ID) can only read, write, create, update, or list records matching their own Firebase Authentication UID (`request.auth.uid`). No cross-user access is permitted.
2. **Strict Verification Invariant**: Users must have a validated email address (`request.auth.token.email_verified == true`) to write or modify data.
3. **Temporal Invariant**: Creation timestamps (`createdAt`) and update timestamps (`updatedAt`) must match the transaction time exactly (`request.time`).
4. **Immutability Invariant**: Core structural variables (e.g., `userId`, `createdAt`) are block-locked after creation and cannot be modified.
5. **Size Limitation Invariant**: Every string and list input is bound strictly to preventing wallet-draining buffer exhaustion attacks.

---

## 2. The "Dirty Dozen" Malicious Payloads

The following 12 payloads represent attacks designed to bypass standard controls. LifeScore's Security Rules guarantee that every attempt is rejected with `PERMISSION_DENIED`.

### Attack Vector 1: Identity Spoofing (Impersonation)
* **Payload 1**: Creating a user profile document with path `/users/victimUID` while signed in as `attackerUID`.
* **Payload 2**: Inserting an assessment with `userId: "victimUID"` in `/users/attackerUID/assessments/doc1` to pollute metrics.

### Attack Vector 2: Privilege Escalation
* **Payload 3**: Injecting a ghost field `"isAdmin": true` inside `/users/attackerUID` to gain backend rights.
* **Payload 4**: Modifying own status fields from `active` to an unauthorized state in `/users/attackerUID/habit_tracking/habit1`.

### Attack Vector 3: Temporal Manipulation
* **Payload 5**: Spoofing history tracking timelines by post-dating `createdAt: "2029-01-01T00:00:00Z"` in `lifescore_history` records to distort trajectory graphs.
* **Payload 6**: Writing an update payload that omits modifying `updatedAt` to bypass sync-listeners.

### Attack Vector 4: Resource Poisoning (Denial of Wallet)
* **Payload 7**: Writing a 2MB string as a custom `habitName` inside the `habit_tracking` collection (exceeding a 128 character max size).
* **Payload 8**: Injecting a giant array of 5,000 sub-items in a list property to trigger index calculation timeouts.

### Attack Vector 5: State Shortcutting (Outcome Distortion)
* **Payload 9**: Directly updating an outstanding habit's streak counter (`streakCount: 999`) without going through daily increments.
* **Payload 10**: Overwriting a system-locked AI insight record generated in `ai_insights/{insightId}`.

### Attack Vector 6: PII and Metadata Harvesting
* **Payload 11**: Querying `get` or `list` on `/users/victimUID` containing sensitive email or biometric markers from an unauthorized account.
* **Payload 12**: Trying to blanket-query all assessments across all users using a root `collectionGroup` query.

---

## 3. Boundary Verification Outline

These payloads will be programmatically audited relative to `/firestore.rules` guaranteeing:
1. `request.auth != null`
2. `request.auth.uid == userId`
3. Type conformity checks: `data.sleep is number`, `data.stress is string`.
4. Bounds verification: `id.size() <= 128`.
