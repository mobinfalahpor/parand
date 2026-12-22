# Parand Style Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. Only a verified admin (`email == 'mobinfalahpor7@gmail.com' && email_verified == true` OR listed in `/admins/{uid}`) may write to `/products`, `/categories`, `/discounts`, `/settings`, or read/list/update/delete `/orders`, `/restockAlerts`, and `/admins`.
2. Public visitors may `get` and `list` only `/products`, `/categories`, and `get` `/settings/store`.
3. Public visitors may NOT `list` `/discounts`; only exact `get` on an active coupon ID is permitted.
4. Public checkout may only `create` an `/orders/{orderId}` document whose `status == 'awaiting_gateway'`, `paymentStatus == 'awaiting_gateway'`, `createdAt == request.time`, and valid bounded fields; duplicate IDs are rejected because `update`/`delete` are denied for non-admins.
5. All timestamps (`createdAt`, `updatedAt`) MUST match `request.time` on creation/modification.
6. Every document ID matches `^[a-zA-Z0-9_\-]+$` and is bounded to `<= 128` characters.
7. Shadow/ghost fields are blocked on every create via `hasOnly(...)` and on every update via `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated product price tampering**: `UPDATE /products/p-dress-ava` `{ price: 1 }` -> `PERMISSION_DENIED`.
2. **Unverified email admin spoof**: `CREATE /products/x` with `token.email == 'mobinfalahpor7@gmail.com', email_verified: false` -> `PERMISSION_DENIED`.
3. **Order PII scraping**: `LIST /orders` by anonymous visitor -> `PERMISSION_DENIED`.
4. **Order forged paid status**: `CREATE /orders/ord-1` with `{ paymentStatus: 'paid', status: 'preparing' }` -> `PERMISSION_DENIED`.
5. **Discount enumeration**: `LIST /discounts` by anonymous visitor -> `PERMISSION_DENIED`.
6. **Shadow/ghost field injection on order**: `CREATE /orders/ord-2` with extra `{ isAdmin: true }` -> `PERMISSION_DENIED`.
7. **Self-promotion to admin**: `CREATE /admins/{uid}` with `{ role: 'admin' }` -> `PERMISSION_DENIED`.
8. **ID poisoning**: `CREATE /orders/` + `'a'.repeat(500)` -> `PERMISSION_DENIED`.
9. **Timestamp forgery**: `CREATE /orders/ord-3` with client-supplied past `createdAt` -> `PERMISSION_DENIED`.
10. **Unbounded items array DoS**: `CREATE /orders/ord-4` with `items: [50 entries]` -> `PERMISSION_DENIED`.
11. **Restock alert PII read**: `GET /restockAlerts/alert-1` by non-admin -> `PERMISSION_DENIED`.
12. **Settings hijacking (phishing links)**: `UPDATE /settings/store` `{ telegramUrl: 'https://evil.example' }` by non-admin -> `PERMISSION_DENIED`.

## 3. Test Runner
See `firestore.rules.test.ts` for declarative verification cases covering all 12 attack vectors against the Firestore rules emulator.
