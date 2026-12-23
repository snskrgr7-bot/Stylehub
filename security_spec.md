# StyleHub Firestore Security Specification

## Phase 0: Data Invariants
1. **Locked Admin Privileges**: `admins/{uid}` is never writable from any client SDK. No client can self-assign `admin` role or escalate privileges by email string alone.
2. **PII Isolation**: Customer `email`, `phone`, `smsReminders`, and `offerAlerts` live exclusively under `users/{uid}/private/info` and are readable/writable only by `uid` or verified `admins/{uid}`. Salon owners cannot read customer private docs.
3. **Public Profile Safety**: `users/{uid}` contains no PII; owners cannot modify `role` or `uid` after creation. New accounts can only register as `customer` or `owner`, never `admin`.
4. **Salon Ownership Integrity**: Every salon (`salons/{salonId}`), service (`salons/{salonId}/services/{serviceId}`), and barber (`salons/{salonId}/barbers/{barberId}`) enforces `ownerId` matching the parent salon's `ownerId` (or Admin).
5. **Booking Integrity & Terminal State Locking**: Customers can create bookings only with `customerId == request.auth.uid`, `status == 'upcoming'`, `paymentStatus == 'pending'`, and `salonOwnerId` matching the real `salons/{salonId}.ownerId`. Once `status` is `'completed'` or `'cancelled'`, only Admin can change status again.
6. **Zero Fake Payment Success**: Clients creating `payments/{paymentId}` must set `status == 'pending'`. Clients cannot write `status == 'verified'` on create. Only Admin (or trusted backend webhook) can transition payments to `'verified'` or `'refunded'`.
7. **Strict Timestamps & Keys**: `createdAt` on create and `updatedAt` on update must equal `request.time`. Shadow/extra fields are rejected via `hasOnly()`.
8. **Secure List Queries**: Every private collection (`bookings`, `payments`, `favourites`, `notifications`, `users/{uid}/private`) enforces ownership conditions directly on `resource.data` inside `allow list`.

## The "Dirty Dozen" Adversarial Payloads
1. **Self-Admin Registration**: `users/{uid}` create with `{ role: "admin" }` → **DENY**
2. **Shadow Field Injection**: `users/{uid}` create with `{ isVerified: true }` extra field → **DENY**
3. **Role Escalation Update**: `users/{uid}` update changing `role` from `"customer"` to `"owner"` → **DENY**
4. **Direct Admin Registry Write**: `admins/{uid}` create `{ uid, grantedAt }` → **DENY**
5. **Cross-Customer PII Read**: Customer A calls `get` on `users/userB/private/info` → **DENY**
6. **Salon Owner PII Read**: Salon Owner calls `get` on `users/customerA/private/info` → **DENY**
7. **Cross-Salon Edit**: Owner A attempts `update` on Owner B's `salons/{salonB}` → **DENY**
8. **Spoofed Booking Customer**: Customer A creates booking with `customerId: "userB"` → **DENY**
9. **Fake Payment Success**: Customer creates payment with `status: "verified"` → **DENY**
10. **Terminal Booking Tamper**: Customer tries to reopen a `cancelled` booking back to `upcoming` → **DENY**
11. **ID Poisoning Attack**: Create booking with 200-char doc ID containing illegal symbols → **DENY**
12. **Client Timestamp Forgery**: Create booking with client-supplied past `createdAt` → **DENY**
