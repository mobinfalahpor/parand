// Firestore security rule test cases mirroring the Dirty Dozen in security_spec.md.
// Run against the Firebase Local Emulator Suite when configured locally:
//   npx firebase emulators:exec --only firestore "npx tsx firestore.rules.test.ts"
//
// Each assertion documents the exact attack payload and expected PERMISSION_DENIED outcome.

export const DIRTY_DOZEN_TESTS = [
  {
    name: 'Unauthenticated product price tampering',
    path: 'products/p-dress-ava',
    op: 'update',
    auth: null,
    payload: { price: 1 },
    expectDenied: true,
  },
  {
    name: 'Unverified admin email spoofing',
    path: 'products/spoof-1',
    op: 'create',
    auth: { uid: 'u1', email: 'mobinfalahpor7@gmail.com', email_verified: false },
    payload: { id: 'spoof-1', name: 'Fake' },
    expectDenied: true,
  },
  {
    name: 'Anonymous listing of orders (PII)',
    path: 'orders',
    op: 'list',
    auth: null,
    payload: null,
    expectDenied: true,
  },
  {
    name: 'Forged paid status on checkout order create',
    path: 'orders/ord-1',
    op: 'create',
    auth: null,
    payload: { id: 'ord-1', status: 'preparing', paymentStatus: 'paid' },
    expectDenied: true,
  },
  {
    name: 'Anonymous discount code enumeration',
    path: 'discounts',
    op: 'list',
    auth: null,
    payload: null,
    expectDenied: true,
  },
  {
    name: 'Shadow field injection on order create',
    path: 'orders/ord-2',
    op: 'create',
    auth: null,
    payload: { id: 'ord-2', isAdmin: true, status: 'awaiting_gateway', paymentStatus: 'awaiting_gateway' },
    expectDenied: true,
  },
  {
    name: 'Self-promotion to admins collection',
    path: 'admins/attacker',
    op: 'create',
    auth: { uid: 'attacker', email: 'evil@example.com', email_verified: true },
    payload: { email: 'evil@example.com', role: 'admin' },
    expectDenied: true,
  },
  {
    name: 'Document ID poisoning (>128 chars)',
    path: `orders/${'a'.repeat(200)}`,
    op: 'create',
    auth: null,
    payload: { status: 'awaiting_gateway' },
    expectDenied: true,
  },
  {
    name: 'Client timestamp forgery on order create',
    path: 'orders/ord-3',
    op: 'create',
    auth: null,
    payload: { id: 'ord-3', createdAt: new Date(2020, 0, 1).toISOString() },
    expectDenied: true,
  },
  {
    name: 'Unbounded order items list DoS',
    path: 'orders/ord-4',
    op: 'create',
    auth: null,
    payload: { id: 'ord-4', items: Array.from({ length: 40 }, () => ({ productId: 'p1' })) },
    expectDenied: true,
  },
  {
    name: 'Anonymous restock alert PII read',
    path: 'restockAlerts/alert-1',
    op: 'get',
    auth: null,
    payload: null,
    expectDenied: true,
  },
  {
    name: 'Non-admin store settings hijacking',
    path: 'settings/store',
    op: 'update',
    auth: null,
    payload: { telegramUrl: 'https://evil.example' },
    expectDenied: true,
  },
] as const;

console.log(`Loaded ${DIRTY_DOZEN_TESTS.length} security invariants for Firestore rules.`);
