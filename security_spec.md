# HAMED'S ROYAL Security Specification (Phase 0)

## 1. Data Invariants
1. **Admin Authority**: Only verified admins (`admins/{uid}` document or verified bootstrapped owner email `musclemenia8@gmail.com`) may create, update, or delete `products`, `categories`, `homepage_settings`, `promotions`, or `admins` records, and only admins may update order fulfillment/payment status.
2. **PII Isolation**: User contact details and addresses in `users/{userId}/private/{docId}` and customer details in `orders/{orderId}` are strictly readable only by the owning user (`userId == request.auth.uid` / `customerUid == request.auth.uid`) or an admin.
3. **Order Integrity**: An order created by a customer must set `customerUid == request.auth.uid`, `paymentStatus == 'awaiting_confirmation'`, `orderStatus == 'pending'`, and `createdAt == request.time`. Customers cannot self-mark an order as `paid` or `delivered`, nor read another customer's orders.
4. **Order Line Item Binding**: Every document in `orders/{orderId}/items/{itemId}` requires the parent `orders/{orderId}` document to belong to `request.auth.uid` (verified via `get()` / `getAfter()`), and its `productId` must exist in `/products/{productId}`.
5. **Review Integrity**: Customer reviews require verified sign-in, `authorUid == request.auth.uid`, `isDemo == false`, `rating` between 1 and 5, and `productId` referencing an existing product.
6. **Cart & Wishlist Containment**: Users may only read and write their own `users/{userId}/cart/{itemId}` and `users/{userId}/wishlist/{productId}` where `productId` exists in `/products/{productId}`.
7. **Timestamp & ID Hardening**: All document IDs are validated with `isValidId()`, all strings enforce `.size()` bounds, and all `createdAt` / `updatedAt` timestamps must match `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Ghost Field Shadow Create on Order**: Customer creates `/orders/ORD1` with `isAdminOverride: true` or `discountPercent: 100`. -> Must fail `keys().hasOnly(...)`.
2. **Self-Assigned Admin Role**: Signed-in non-admin writes `/admins/{uid}` with `{ role: "owner" }`. -> Must fail `isAdmin()`.
3. **Unverified Email Spoofing**: Request with `email: "musclemenia8@gmail.com"` and `email_verified: false` tries to update `/products/azlan`. -> Must fail `email_verified == true`.
4. **Order Payment Bypass**: Customer creates `/orders/ORD2` with `paymentStatus: "paid"` or updates existing order `paymentStatus` to `"paid"`. -> Must fail initial state / admin-only update check.
5. **Cross-Tenant Order Read**: Customer A executes `get` or `list` on `/orders` without `where('customerUid', '==', uid)` or targeting Customer B's order. -> Must fail `resource.data.customerUid == request.auth.uid`.
6. **PII Snooping**: Customer A attempts `get` on `/users/userB/private/info`. -> Must fail `isOwner(userId) || isAdmin()`.
7. **Orphaned Order Line Item**: Customer creates `/orders/fakeOrder/items/item1` without parent `/orders/fakeOrder` existing or owned by caller. -> Must fail `getAfter(...)` parent check.
8. **Product Price Poisoning**: Non-admin updates `/products/azlan` setting `price: 1`. -> Must fail `isAdmin()`.
9. **ID Poisoning Attack**: User tries creating `/users/userA/cart/${'x'.repeat(300)}`. -> Must fail `isValidId()` (`size() <= 128`).
10. **Review Spoofing & Fake Demo Tag**: Customer creates `/reviews/rev1` with `authorUid: "otherUser"` or `isDemo: true`. -> Must fail `authorUid == request.auth.uid && isDemo == false`.
11. **Timestamp Forgery**: User creates `/reviews/rev2` with backdated `createdAt: "2020-01-01T00:00:00Z"`. -> Must fail `createdAt == request.time`.
12. **Unbounded Array / Payload Exhaustion**: Admin or user tries writing 100-element `images` array or >2000 char description. -> Must fail `images.size() <= 10` and `description.size() <= 2000`.
