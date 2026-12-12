# Security Specification & Red-Team Audit Plan

## 1. Data Invariants
1. **Default Deny**: All unspecified Firestore paths default to `allow read, write: if false;`.
2. **Site Configuration (`site_config/published`)**:
   - Only document ID `'published'` is readable by public storefront visitors (`get` only; `list` requires `isAdmin()`).
   - Writes (`create`, `update`, `delete`) require a verified admin (`isAdmin()`, checking verified owner email `huzaifawaseem578@gmail.com` with `email_verified == true` OR verified membership in `/admins/{uid}`).
   - Every write must enforce exact top-level keys (`hasAll` + `hasOnly`), `updatedBy == request.auth.uid`, `updatedAt == request.time`, bounded arrays (`<= 30`), and bounded string lengths.
3. **Uploaded Media (`site_media/{mediaId}`)**:
   - Public visitors can fetch single image assets by exact valid `mediaId` (`allow get: if isValidId(mediaId);`); `list` and writes are strictly admin-only.
   - `dataUrl` must be a `string` starting with `data:image/` and `size() <= 500000` (preventing 1 MB document exhaustion and non-image payloads).
   - `createdBy` is immutable after creation and must match `request.auth.uid`; `createdAt` is immutable and equals `request.time`.
4. **Customer Bookings (`bookings/{bookingId}`)**:
   - Contains PII (`name`, `phone`, `email`). `get`, `list`, `update`, and `delete` are strictly restricted to `isAdmin()`.
   - New booking creation validates `isValidId(bookingId)`, strict keys (`hasAll` + `hasOnly`), `status == 'Pending'`, `createdAt == request.time`, and string size limits.
   - Terminal states (`Completed`, `Cancelled`) cannot be reverted or modified except by an admin.
5. **Admins (`admins/{uid}`)**:
   - `get` allowed only by self (`request.auth.uid == uid`) or `isAdmin()`.
   - Self-escalation prevented: non-admins cannot create, update, or delete `/admins/{uid}`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated SiteConfig Overwrite**: Anonymous user sends `setDoc('/site_config/published', { ... })` -> `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: Signed-in user with `email: 'huzaifawaseem578@gmail.com'` and `email_verified: false` attempts write to `/site_config/published` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on SiteConfig**: Admin adds `{ ghostAdminBypass: true }` to `/site_config/published` -> `PERMISSION_DENIED` (rejected by `hasOnly`).
4. **Client-Spoofed Timestamp on SiteConfig**: Admin sets `updatedAt` to a past timestamp instead of `request.time` -> `PERMISSION_DENIED`.
5. **UID Spoofing on SiteMedia**: Admin sets `createdBy: 'other-user-uid'` on `/site_media/m1` -> `PERMISSION_DENIED`.
6. **Oversized or Non-Image Media Upload**: Admin writes `dataUrl: 'text/html,<script>...'` or `> 500KB` to `/site_media/m1` -> `PERMISSION_DENIED`.
7. **Immutable `createdBy` / `createdAt` Tampering on SiteMedia Update**: Admin updates `/site_media/m1` changing `createdBy` or `createdAt` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Attacker writes to `/site_media/bad..id$123` or 200-char doc ID -> `PERMISSION_DENIED` (rejected by `isValidId`).
9. **PII Read Leak on Bookings**: Non-admin authenticated user attempts `getDoc('/bookings/RMS-100001')` or `getDocs('/bookings')` -> `PERMISSION_DENIED`.
10. **Booking State Shortcutting**: Attacker creates `/bookings/RMS-999999` with `status: 'Completed'` instead of `'Pending'` -> `PERMISSION_DENIED`.
11. **Self-Assigned Admin Escalation**: Regular signed-in user creates `/admins/<their_uid>` with `{ role: 'owner' }` -> `PERMISSION_DENIED`.
12. **Blanket Collection Scraping**: Unauthenticated visitor queries `collection(db, 'site_config')` or `collection(db, 'site_media')` -> `PERMISSION_DENIED` (`list` is admin-only).
