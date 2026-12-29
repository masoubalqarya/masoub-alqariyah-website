# AGENTS.md — Masoub AlQarya Customer Website

Local development and Vercel previews use `masoub-alqarya-dev`; Vercel production uses `masoub-alqarya`. Non-Vercel production builds explicitly set `NEXT_PUBLIC_FIREBASE_ENV=production`. Use the selected project's authorized domains and test accounts.

## Verified checkout and free-item campaigns

New mobile and web orders require a linked Firebase Auth phone (SMS); browsing, guest history and same-request recovery stay available. No App Check: the declared channel selects the offer's `mobile`/`web` visibility, not proof of origin. Missing flags on legacy bundles mean visible. Counter sales never receive rewards.

Admin Offers manages `pricingType: "reward"` through `campaignAdmin`; only the server changes the global allocation. One fixed, non-editable zero-price line with `rewardId` is added by checkout, never copied to reorders. Reservations keep their original minimum and bundle policy. Prepared no-shows count as waste and consume the phone allowance. Unprepared cancellations release it. Handovers stay consumed. Private phone keys are never in order data. Mobile-only hero and ordered category/banner/carousel references live under `appSettings/mobile.homeLayout`, independent of website category ordering.

## Single-price products and size variants

Products without attached sizes use one `price` and `calories` value. With `availableSizes`, Admin Menu requires each full positive SAR `sizePrices[id]` and nonnegative `sizeCalories[id]`, hiding the single-price inputs. `sizeImages[id]` optionally links to a gallery URL. Draft uploads resolve to saved URLs; reordering retains links, and removing a photo falls back to the cover. Single-price items without cooking choices retain menu quick add.

The mirrored pricing helper and POS authoritative checkout use the full size price plus cooking/extras. Offers, starting prices and reorders use the same calculation. Catalogs without `sizePrices` retain base-plus-surcharge pricing; editing/saving them converts their current totals without changing prices. Admin maintains the cheapest size in `price`/`calories` and derived `sizePriceAdd` deltas for older clients. New clients never add that compatibility base to `sizePrices`. Existing accepted order/option snapshots, payment binding and printing are unchanged.

Mobile/web size chips show full prices. Selection scrolls to the linked photo (or cover), respecting reduced motion; cart/reorder/offer thumbnails use the size photo. The detail calorie badge shows size or single-product calories plus selected extra calories, multiplied by quantity. Before a required size is chosen, base calories are not substituted. Mobile and builder flows require attached sizes explicitly; regular website items retain the cheapest-size default.

Release updated customer/admin clients and `submitCustomerOrder` pricing together. No live catalog writes, deployments, bulk migrations, native dependencies, builds, new collections or rule changes were performed. Focused parity and authoritative-checkout coverage is in the POS pricing tests.

Living project context for AI agents. Keep this file accurate; prefer it over stale assumptions.

## Shared build-your-own entry points

The website and mobile menus start their catalogs with bilingual Areeka/Masoub cards using existing base catalog products and their size/cooking/extra selections. Optional `appSettings/mobile.builders.{areeka,masoub}` maps both clients' cards to menuItem IDs through Admin App settings. The website reads this existing public document through [src/hooks/useMenuBuilders.js](./src/hooks/useMenuBuilders.js), separately from the normal catalog; configuration failures show retry feedback and disable only builder cards. An unconfirmed missing offline document cannot silently override explicit links. Empty/missing mappings match standard product IDs, then a unique exact bilingual base name; explicit deleted targets stay unavailable. Inactive/out-of-stock/unpriceable products cannot be opened from builder cards. Resolution and starting-price logic in [src/lib/menu-builders.js](./src/lib/menu-builders.js) mirrors mobile and is checked by `node src/lib/menu-builders.test.mjs`.

[src/components/MenuBuilders.jsx](./src/components/MenuBuilders.jsx) appears above menu search/categories. Cards open `/item?id=<menuItemId>&builder=areeka|masoub`; the query changes presentation and requires an explicit size choice for builders, while ordinary item links retain their default size. The item customizer uses `priceItem` for canonical option snapshots and halala totals, blocks stale selections with Reset choices, and resets state on product/builder changes. No synthetic products, ingredient removals, menuItem fields or order fields are introduced. Shared checkout, stock validation, reorder and POS print routing keep using real product/option IDs. No dependency, rules or backend deployment change is required.

## Mandatory maintenance

**After every change you make in this repository, update `AGENTS.md` in the same turn** so it stays consistent with the codebase.

Update whenever your work affects any of the following (non-exhaustive):

- Routes / pages / navigation
- Auth (phone OTP, email/password, Google, legacy guest tracking)
- Firestore fields, order payload, or Storage usage
- Hooks, cart persistence, or shared utilities
- i18n structure or RTL/LTR conventions
- Tech stack, scripts, or project layout
- Domain models (`src/types/index.js`)
- Integrations with the admin panel or mobile app

Also update [`README.md`](./README.md) when the change is user-facing or structural (new pages, setup steps, collections, deploy notes). Also update [`.github/copilot-instructions.md`](./.github/copilot-instructions.md) when architecture or conventions change. Do not leave README, AGENTS.md, and Copilot instructions conflicting.

If a change is purely cosmetic with no behavioral or structural impact, a docs update is optional — when unsure, update.

## What this is

Next.js **App Router** **customer website** for **Masoub AlQarya** (معصوب القرية) in Saudi Arabia. Hybrid **marketing site + car-service/pickup ordering**: browse the menu, pick a restaurant, customize items, choose collection inside the branch or delivery to the car, pay cash or by Mada on collection, and track the order in real time.

Backend is the **same Firebase project** as the admin panel and mobile app (Auth, Firestore, Storage). Currency is always **SAR (ر.س)**. Default UI locale is **Arabic RTL**; English LTR is toggleable.

## Companion admin panel

| | |
| --- | --- |
| **Repo path** | `D:\Dev\Web\clients\masoub-alqarya-admin-panel` |
| **Agent docs** | `AGENTS.md` in that repo (open via multi-root workspace) |
| **Copilot docs** | `.github/copilot-instructions.md` in that repo |
| **Owns** | Menu/offers/restaurants CRUD, staff roles, POS status updates, **`firestore.rules` / `storage.rules`** |
| **Shared contract** | Firestore collections + order status pipeline below |

## Companion mobile app

| | |
| --- | --- |
| **Repo path** | `D:\Dev\React Native\clients\masoub-alqarya` |
| **Agent docs** | `AGENTS.md` in that repo (open via multi-root workspace) |
| **Copilot docs** | `.github/copilot-instructions.md` in that repo |
| **Owns** | Native customer ordering UI, cart, car plate, payment, Track Order |
| **Shared contract** | Website `src/lib/orders.js` `createOrder` must match mobile `src/firebase/orders.js` |

When changing order fields, statuses, menu shapes, or security rules: update **all three** repos’ docs and keep payloads compatible with admin `src/types/index.js`, mobile `src/firebase/orders.js`, and this site’s `src/lib/orders.js`.

**Rules are maintained by the admin and POS repos.** Do not invent a website rules source. Enable Phone, Email/Password, and Google providers and authorize website domains in the shared Firebase project. Leave Anonymous Auth available for older clients and legacy guest sessions during rollout.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (`src/app`), React 19 |
| Language | **JavaScript / JSX** — no TypeScript sources; types live as JSDoc in `src/types/index.js` |
| Paths | `@/*` → `./src/*`, relative to `jsconfig.json` without `baseUrl` |
| Styling | Tailwind CSS 4 (`src/app/globals.css`) |
| Brand | Warm earthy primary ≈ `#8A776F`; accent clay; Cairo (AR) + Lato (EN) via `next/font` |
| Data | Firebase client SDK (`src/lib/firebase.js` selects the full config for the deployment environment) |
| Icons | Lucide React |
| Utils | `clsx` + `tailwind-merge` via `cn()` in `src/lib/utils.js` |

Scripts: `npm run dev` | `build` | `start` | `lint`

## Keep code simple

- Choose the simplest readable implementation that meets the task goals and preserves existing behavior unless the task calls for changing it.
- Reuse existing patterns when they fit. Avoid abstractions, branches, or dependencies that the task does not need; keep the checks required for correctness.

## Minimal validation — no builds

- Use the smallest check that verifies the change. For documentation-only or cosmetic changes, review the diff; do not run lint, typecheck, or tests.
- For code changes, start with existing editor diagnostics for changed files. Run only the tests needed to verify the change; prefer focused existing tests over full suites. Use targeted lint or typechecking only when needed.
- Do not automatically run full-repository lint, full test suites, integration/emulator suites, Expo Doctor, dependency installation, or repeated checks. Broaden checks only for a concrete unresolved issue or an explicit user request.
- **Do not run builds unless the user explicitly asks for a build or release that requires one.** This includes app, web, native, backend, and EAS builds, plus `expo prebuild` and bundle exports.
- Stop after the minimal relevant check passes. Report what was checked and any material limitation; do not fix unrelated baseline failures.

## Routes

| Route | File | Purpose |
| --- | --- | --- |
| `/` | `src/app/page.jsx` | Marketing home — hero, how it works, featured offers, locations |
| `/menu` | `src/app/menu/page.jsx` | Areeka/Masoub builders, categories, search, items, offers |
| `/item` | `src/app/item/page.jsx` | Item detail + sizes/cooking/extras → cart (`?id=`, optional `builder=areeka|masoub`) |
| `/offer` | `src/app/offer/page.jsx` | Offer detail → cart (`?id=`) |
| `/cart` | `src/app/cart/page.jsx` | Cart review + restaurant; continue to checkout |
| `/checkout` | `src/app/checkout/page.jsx` | Pickup/car-service choice, conditional car details, payment, and inline sign-in only at final submission |
| `/track` | `src/app/track/page.jsx` | Live status via `onSnapshot` (`?id=` Firestore doc id) |
| `/orders` | `src/app/orders/page.jsx` | Order history / reorder — **full account required** |
| `/account` | `src/app/account/page.jsx` | Email/password + Google; profile / sign out |
| `/locations` | `src/app/locations/page.jsx` | Restaurant list |
| `/about` | `src/app/about/page.jsx` | About |
| `/privacy` | `src/app/privacy/page.jsx` | Public bilingual privacy policy |
| `/terms` | `src/app/terms/page.jsx` | Public bilingual terms and conditions for the website and mobile app |
| `/delete-account` | `src/app/delete-account/page.jsx` | Account deletion request instructions via support email |
| `/support` | `src/app/support/page.jsx` | Customer support guidance and email contact |
| `/download` | `src/app/download/page.jsx` | Device-aware app store redirect; bilingual store links and QR downloads on desktop/unknown devices |

Root layout: `src/app/layout.jsx` — Cairo/Lato, RTL default. `providers.jsx` wraps Auth → I18n → Cart → `SiteShell` (header, pending-order banner, footer).

Public information pages use `src/components/PublicInfoPage.jsx` for a shared RTL-safe layout and direct customers to `info@masoubalqariyah.com`. Footer links expose the privacy, terms, deletion, and support routes. `/terms` covers use of both the customer website and mobile app.

### App download and QR

The footer links to `/download`. The server reads request headers and uses temporary redirects to the App Store or Google Play. Desktop and unknown clients get both links; iPadOS desktop-mode detection runs on the landing page. The server-only `APP_STORE_URL` and `GOOGLE_PLAY_URL` deployment settings override the default published listings on their respective official HTTPS origins. Store changes do not require a new QR code.

The standalone branded SVG and 2250 × 2250 PNG in `public/` both encode `https://www.masoubalqariyah.com/download`. Keep the existing centered brand logo, dark brown modules, white four-module quiet zone, and level H error correction if the assets are ever regenerated. The downloads add no runtime dependency or Firebase integration.

### Typical order flow

`/` or `/menu` → `/item` or `/offer` → `/cart` → `/checkout` → `/track`

### Auth

- `/delete-account` is the Play Console external deletion URL. Customers sign in, explicitly confirm, and call the shared `deleteCustomerProfile` callable; the signed-in Account screen links here. An active order must finish first, and deletion uses a recent Firebase session. Apple-linked users reauthorize with Apple and revoke their OAuth grant before deletion. The Firebase Apple Services ID must authorize the shared Firebase OAuth handler. Deploy the POS callable and the reviewed deletion fences before releasing the page.

- Firebase verification texts request Arabic (`ar`) independently of the site's display language. Set the Firebase Auth language before creating the phone reCAPTCHA verifier; Firebase manages the SMS wording.

- Browsing and checkout details are public. An anonymous or signed-out customer sees [PhoneVerification.jsx](./src/components/PhoneVerification.jsx) on final submit, with Saudi-first phone entry, Firebase reCAPTCHA, a single code field, and email/Google alternatives. Firebase creates a phone account or restores the existing one. Verification resumes the same cash/Mada checkout; failure to place an order doesn't sign the customer out.
- Phone-only customers can optionally link email/password after confirmation or from Account, retaining the UID and the phone login. No phone number or OTP is added to the order/receipt. New customer sign-ins persist in the browser.
- Before replacing a legacy anonymous session, the site retains its credential in a named Firebase app for existing-order reads/edits and read-only confirmation recovery. New submissions never use that session. Orders are not reassigned; sign-out clears both sessions. The POS callable must support `replayOnly` before releasing the clients; switch to verified-phone enforcement after both channels are ready.
- **Full account:** email/password + Google (`signInWithPopup`). Sign-up / Google writes `customers/{uid}` (not staff `users`). Anonymous users are not written to `customers`.
- `/orders` requires a **non-anonymous** account (`isFullAccount`). Guests can still track via `/track?id=` and the header last-order link (`LAST_ORDER_KEY` in localStorage; Header re-reads it on pathname change).

Staff profiles (`users` with `admin` / `cashier` / `user`) are owned by the admin panel.

## Architecture patterns

- **Client-heavy:** pages and hooks are `"use client"`. Live menu/restaurants/orders via Firestore `onSnapshot`.
- **Data layer:**
  - `useAuth` — Firebase user and sign-in helpers
  - `useCart` — cart + selected restaurant in localStorage (`maq_cart_v1`, `maq_saved_restaurant`)
  - `useMenu` — categories, items, active offers, sizes, extras, allergies
  - `useMenuBuilders` — shared admin-configured builder links, independently subscribed with retry feedback
  - `useRestaurants` — locations
  - `src/lib/orders.js` — `createOrder` (requires a full account for a new order), `subscribeToOrder`, `fetchUserOrders`
- **i18n:** `src/lib/i18n/` — dictionaries `en.js` / `ar.js`. Default **Arabic RTL**. Use logical CSS (`start`/`end`/`ms`/`me`/`border-e`), not raw `left`/`right`. Add **both** EN and AR strings for any new UI copy.
- **Public information pages:** `PublicInfoPage` renders localized policy/support sections and the shared support email action for `/privacy`, `/terms`, `/delete-account`, and `/support`.
- **Money / orders:** `formatSAR`, `statusColors` in `src/lib/utils.js`.
- **Types:** update JSDoc in `src/types/index.js` when changing data shapes.
- **Cart merge:** same item with different `selectedSize` / `selectedCookingOption` / `selectedExtras` stays as separate lines (`src/hooks/useCart.jsx`).
- **Menu helpers:** `src/lib/menuDefaults.js` — cheapest full-price size, default cooking and option summaries.

### Order contract (`createOrder`)

Pickup is shared across all four clients, including the [POS](../masoub-alqarya-pos/AGENTS.md). `fulfillmentType` is `driveThrough` or `pickup`; missing means legacy car service. Checkout offers both methods. Pickup does not require car details and the order writer clears all three vehicle fields even if the browser remembers a car; it does not overwrite saved car preferences. [src/lib/fulfillment.js](./src/lib/fulfillment.js) normalizes the payload and maps order-aware status labels. Keep it aligned with the mobile helper. Pickup uses the chosen branch and order number for collection.

The stored pipeline stays unchanged: `onTheWay` displays **Ready for pickup**, and `delivered` displays **Collected** for pickup orders. Track, history, and pending banners use these labels; pickup instructions replace stay-in-car copy. Admin/POS actions and POS printed tickets use the same contract. This additive field uses the same Firebase project and needs no new collection or rules deployment.

Must stay aligned with mobile `src/firebase/orders.js`:

- `orderNumber`, `plateNumber`, `carColor`, `carModel`
- `fulfillmentType` (`driveThrough` | `pickup`); vehicle strings are empty for pickup
- `paymentMethod` (`cash` | `cardOnDelivery`; `card` is reserved for online payment), `cashAmount`, `changeAmount`, `needsChange`
- `restaurantId`, `restaurantName` (locale-aware: AR prefers `nameAr`, EN prefers `nameEn`, with fallback)
- `estimatedTime`, `status: "pending"`, `userId`
- Line items: `itemId`, `nameEn`/`nameAr`, `price`, `quantity`, optional `selectedSize` / `selectedCookingOption` / `selectedExtras`, optional offer group fields, `subtotal`
- `total`, `createdAt`, `updatedAt` (`serverTimestamp`)

### Order statuses (shared)

`pending` → `preparing` → `onTheWay` → `delivered` | `cancelled`

- Website **creates** `pending` orders.
- Admin / POS **advances** status (and may write `statusHistory`).
- Track UI (`/track`, `PendingOrderBanner`) listens with `subscribeToOrder` / `onSnapshot`.

## Firestore collections (website usage)

The shared `submitCustomerOrder` callable copies an optional `customers/{uid}.displayName` into `orders.customerName` for POS cashier receipts. Guests and unnamed profiles omit it. The POS can also save optional `orders.cashierName` at staff acceptance; web checkout does not send or require either field.

| Collection | Website role |
| --- | --- |
| `categories`, `menuItems`, `sizeOptions`, `extrasOptions`, `allergiesOptions` | Read (menu) |
| `offers` | Read active (`isActive == true`) |
| `appSettings/mobile` | Read `builders` links shared with mobile; website does not enforce native update policies or consume the mobile hero |
| `restaurants` | Read (selection / locations) |
| `orders` | Create through `submitCustomerOrder` with a full account; read own (`userId == auth.uid`) for tracking/history |
| `customers` | Write on full-account sign-up / Google (`customers/{uid}`) |

Security rules and Storage paths live in the **admin panel** repo (`firestore.rules`, `storage.rules`). Staff helpers there use `userExists()` so customers without a `users/{uid}` doc do not fail rule evaluation.

## Conventions for agents

1. **Keep `AGENTS.md`, Copilot instructions, and README in sync** — see Mandatory maintenance above.
2. **Stay in JS/JSX** — do not convert the project to TypeScript unless explicitly asked.
3. **Match existing style** — functional components, domain hooks, Lucide icons, Tailwind utilities.
4. **Bilingual + RTL** — every user-facing string in `en.js` and `ar.js`; keep layout RTL-safe.
5. **Preserve order contract** — field names in `createOrder` must stay admin- and mobile-compatible.
6. **Firebase** — use `auth` / `db` / `storage` from `@/lib/firebase`. Prefer `onSnapshot` for live lists.
7. **Secrets** — do not commit `.env.local` or private keys; config is already in-repo for this Firebase web app.
8. **Scope** — change only what the task needs; avoid drive-by refactors.
9. **Admin awareness** — menu/offer/restaurant content is managed in the admin panel; this site is a consumer + order creator.
10. **Console setup** — Phone needs billing, SMS region policy and authorized domains; keep Google and email enabled. Coordinate deployed rules and the account-enforcement flag with the POS backend.

## Key files

```
src/app/                 # Routes + layout + providers + globals.css
src/components/          # SiteShell, Header, Footer, cards, banners
src/hooks/               # useAuth, useCart, useMenu, useRestaurants
src/lib/firebase.js      # Firebase init
src/lib/auth.js          # Anonymous, email, Google, customers/{uid}
src/lib/orders.js        # createOrder / subscribe / fetchUserOrders
src/lib/i18n/            # Locale provider + dictionaries
src/lib/utils.js         # cn, SAR, order helpers, localStorage keys
src/lib/menuDefaults.js  # Size/cooking/option helpers
src/types/index.js       # JSDoc domain models
AGENTS.md                # This file — update after each agent change
.github/copilot-instructions.md
README.md                # Human-facing docs — keep aligned with AGENTS.md
```

## Customer notes and daily receipt numbers

Checkout accepts optional notes (500 characters), preserves them on failure, and includes trimmed `orders.notes`. Tracking/history show them; admin/POS views and receipts/kitchen tickets retain them. Pickup Arabic and matching English copy cover collection inside the branch as well as car service.

[src/lib/orders.js](./src/lib/orders.js) calls authenticated `submitCustomerOrder` in the existing Firebase project (`europe-west1`, POS Functions codebase) instead of adding an order directly. It returns `{id, orderNumber, orderDate, notes}`. The callable atomically creates the order and increments `orderCounters/{restaurantId}__{YYYY-MM-DD}`: start at 1 per branch each Saudi calendar day (Asia/Riyadh, midnight UTC+3). Mobile and web share the sequence. Existing orders and reprints keep their numbers. Never generate a number on the client.

[src/lib/order-submission.js](./src/lib/order-submission.js) persists the original pending request in localStorage under `pending-order-v1:{uid}`, replays it after an uncertain response, and coalesces concurrent submissions. Confirmation or a definitive server rejection clears it; optional preference writes after confirmation must not fail checkout. Deploy the callable before releasing updated clients, then coordinate the server-only order-create rules cutover so old clients are not unexpectedly blocked.

## Stock, featured items, payment release, and printer routing

The shared catalog uses `menuItems.inStock` (missing means true), `isFeatured` (missing means false), and `featuredRank` (lowest first among featured items). Admin Menu provides a stock toggle and featured selection in item editing; Arrange menu controls positions. Stock is global across branches. POS Settings lets active admins and cashiers update global stock through `posAction/setItemStock`. Cashiers must act through their assigned branch; the callable changes availability only, not prices, featured status, or other catalog fields. Mobile and web receive live stock updates, label unavailable products, block adding/checkout, and check offer constituents. The customer callable re-reads stock in its order/counter transaction; unavailable or removed items are rejected before allocating a receipt number. Existing accepted orders are still fulfilled. Both customer menus use the same configured category and product positions; the app has a separately ordered featured section (see Admin content and catalog presentation).

Mobile products with attached sizes require customer size selection. Offers support `pricingType: "fixed" | "percentage"` (default fixed). Fixed bundles use admin-configured `items[].sizeId`; percentage offers use `discountPercent` and customer-selected attached sizes on mobile/web. One size choice applies to the full configured row quantity. The regular total includes the selected sizes and default cooking options. `addOfferItems(offer, menuItems, sizeOptions, selectedSizes)` creates a distinct group; the optional fourth argument maps offer-row indices to customer size IDs for percentage offers. Integer-halala allocation preserves exact totals. Reorder restores valid percentage size choices and rebuilds current pricing; unavailable offers require menu review. No legacy offer/order migration is provided during development.

POS automatic processing of online-paid orders requires a server-issued verified `posPayments/{orderId}` proof matching branch, SAR amount, content binding and fingerprint. Card selection alone is not payment verification. Cash and Mada-on-collection orders stay pending until a cashier/admin explicitly transitions them to preparing, then queued printing can run; that action does not claim cash has been collected. Paid receipt success starts preparation, and no physical print is automatically retried after dispatch uncertainty.

POS `Config.routing` saves category-to-printer-ID arrays and reads legacy single strings. All enabled printers, including the first/cashier printer, can be selected per category. A category may target several printers. Receipt printers always receive one full receipt; kitchen printers receive their routed items once. Removing/disabling one destination retains the others; changing a printer template does not remove category membership. Roll out the updated POS client and callable together. No deployment or hardware verification is implied by source changes.

## Offer pricing models

Offers use the existing `offers` collection with `items: [{menuItemId, nameEn, nameAr, sizeId, qty}]` and `pricingType: "fixed" | "percentage"` (default fixed). Fixed bundles use a positive `offerPrice` below the regular total and require admin-configured sizes (`null` for unsized products). Percentage offers use numeric `discountPercent` greater than 0 and less than 100, with up to two decimals; row `sizeId` is null and customers explicitly choose any attached size. The discount applies only to configured products/quantities, including chosen size prices and default cooking additions; extras and unrelated cart items are excluded. One size choice covers the full row quantity. Full sizePrices override the base; legacy catalogs without sizePrices use per-item additions before global additions. Percentage `offerPrice`/`originalPrice` are derived starting-price snapshots, never authoritative checkout inputs. Listings and incomplete selections show "From" prices using the cheapest remaining sizes; they do not preselect sizes in the form. Customers must complete required choices before adding.

The pure offer-pricing helper is mirrored in admin/mobile/web and checked against the POS shared implementation by focused tests. Percentage rates use integer basis points; each single-bundle total is rounded to the nearest halala, then multiplied by bundle quantity. Largest-remainder allocation splits a configured row into at most two unit-price lines where needed. Cart/order lines carry `offerId`, a distinct `offerGroupId`, `offerQty`, and `offerLineIndex`. Group quantity changes scale every constituent. `offerSizeChoices` recovers one consistent size per row from split lines for server validation and reorder. Size, cooking, and extra snapshots include stable IDs.

`submitCustomerOrder` re-reads offers, products, sizes and extras in the order/counter transaction, validates complete active groups, configured discount rates, and exact quantities/options/prices, and writes canonical snapshots/totals. Ordinary catalog prices are also verified so removing offer metadata cannot retain discounted prices. Stale/tampered carts fail with `failed-precondition` and `{reason: "cart-changed"}` before receipt allocation; clients explain how to remove/re-add affected lines. Reorders use current pricing and reject unavailable offers. Update the callable and customer/admin clients together; no rules/collection changes, dependencies, builds, or deployments are implied. This is the development contract, with no legacy fallback or data migration.

## Admin content and catalog presentation

The shared catalog uses `categories.sortOrder` and `categories.image`, and `menuItems.sortOrder` plus ordered `menuItems.images` / `offers.images` URL arrays. Admin gallery editing supports file drops, uploads, removal and handle/arrow reordering (up to 10 images, 5 MB each); the first URL is also written to `image` for covers and cart thumbnails. Item and offer detail screens in mobile/web render swipeable carousels; web also has keyboard-accessible image selectors. Category images are uploaded under `categories/`; app hero images under `appSettings/`. These new Storage paths allow public reads and image writes only by active admins. Existing upload paths remain unchanged.

Both clients use the mirrored `catalog-order.js`: categories sort by numeric `sortOrder` (default 0), then natural Arabic name (English fallback), then ID, independently of the display language. The all-products view groups by that category order. Products within a category use only `sortOrder` and the same name/ID tie-breaks; featured flags never override this order. Admin Menu provides an Arrange menu tab with category, per-category product, and featured lists; handle dragging and arrow buttons replace manual numeric editing. Saving atomically writes contiguous 1-based positions. New categories/products and newly featured products append to their respective lists. Size Options edits both `sizeOptions.nameEn` / `nameAr` and price additions without changing IDs. Mobile subscribes to categories, items, offers and sizes and caches refreshed values; web already subscribes live.

Admin `/app-settings` manages the public `appSettings/mobile` document in the existing Firebase project. `hero` contains `titleEn`, `titleAr`, `descriptionEn`, `descriptionAr`, `image`; a configured hero appears before active offers in the mobile homepage carousel. Clearing all hero text and its image restores the default presentation. `updates.ios` and `updates.android` each contain `{mode: "off"|"optional"|"forced", version: "major.minor.patch", url: "https://..."}`. Enabled policies require the matching App Store / Google Play app URL. Older app versions see a dismissible optional prompt or a blocking forced prompt; equal/newer versions and web are unaffected. Dismissal lasts for the current app session/policy. The client caches the last known settings in `@app_settings_v1` for offline use and retains a cached forced policy until server-confirmed removal or change. A first-ever offline launch without a cached policy cannot enforce a remote update.

The mobile release version is bundled from `app.json` (`expo.version`); update it for each store release. This is a store-update prompt, not an OTA publisher. Before enabling any policy, verify the target release is available on that platform and enter its real store URL. New clients must first include this gate. Use Disabled to turn off a policy. No migration, dependencies, build, deployment or live configuration changes were performed.

Manual rollout, when separately authorized: review and publish the admin Firestore and Storage rules in the same existing project (including Storage-to-Firestore access for active-admin checks), release the updated clients, then configure content, images, positions and platform policies through the admin. The POS Firestore rules mirror remains synchronized; POS behavior and backend order contracts do not change.

## Visual ordering and featured products

Admin Menu has an Arrange menu tab, plus shortcuts from Categories and each product group. Staff choose categories, products within a category, or featured products, drag handles with mouse/touch, or use up/down buttons and keyboard arrows/Home/End. Position numbers reflect the visible order. Save order commits the list atomically; drafts survive switching lists/tabs and failed saves. Concurrent list changes require Reload order. Orders contain at most 500 entries per save. Images support file drops; single-image fields can be replaced by dropping a new photo. Image ordering stays in the enclosing form draft until that form is saved.

`sortProducts` respects only category/product positions. `sortFeaturedProducts` uses `isFeatured` and independent `featuredRank`. The app homepage shows a virtualized horizontal Featured picks section of available products, ordered by featured rank. It reuses product cards and their existing detail/quick-add behavior; the section hides when empty or a category filter is selected. Featured products remain in the normal catalog too. No dependencies, collections, rules, builds, deployments or live writes were added for this change. Focused ordering/move/parity tests: `node src/lib/catalog-order.test.mjs` from the admin repository.


## Pay-on-collection checkout and audited order changes

Mobile/web checkout accepts `cash` or `cardOnDelivery` ("(مدى) شبكة"). Mada is collected in person using the employee's terminal and skips cash/change entry; it is distinct from online `card`, which customer submission still rejects. Cash keeps its amount/change flow. Both collection methods wait for staff acceptance before preparation/printing; acceptance never records payment collection.

Authenticated `changeCustomerOrder` in `europe-west1` (existing POS Functions codebase/project) handles edits/cancellations for customers and staff. The owner or active branch cashier may change an order only while `pending`, without `preparationStartedAt`, and strictly less than 60 seconds after its immutable server creation time. Active admins may correct/cancel later with a mandatory reason, except an already cancelled order. UI editing covers quantities (zero removes a line), whole offer-group quantities, per-line/order notes and car details; accepted sizes/options/unit prices are retained. Empty orders use cancellation. Branch, ownership, profile revocation, expected `revision` and the server clock are checked transactionally. A request ID makes retries idempotent; a different payload cannot reuse a request ID. Changes never allocate a new receipt number. Cash-change tender amounts must still cover the new total.

Every edit/cancellation creates immutable `orders/{id}/changeHistory/{requestId}` with actor, role, reason and before/after snapshots. Cancellations also update the legacy status history and revisioned POS status audit. Active staff can read branch audit records; clients cannot write them. Shared admin/POS Firestore rules now deny direct order updates, including status changes. Admin status advancement uses `posAction/transition` so preparation and audit checks cannot be bypassed by a client write. Deploy updated callables and clients together before the reviewed rules cutover; no deployment is implied by source edits.

Active printer claims and unresolved dispatch uncertainty block changes until printing/recovery is settled. Changed pending jobs are invalidated, and `printRevision` versions future initial jobs. An edit after preparation sets `printReviewRequired`, suppressing automatic replacement printing. Staff must review existing paper and explicitly use the audited reprint controls for affected printers. Canonical ticket binding, category routing, dispatch fencing and no automatic resend after ambiguity remain intact.

## Mada on collection

`paymentMethod: "cardOnDelivery"` identifies "(مدى) شبكة", paid in person using the employee's terminal. It is separate from online `card`. Mobile submits from payment directly to confirmation, bypassing `/cashpayment`; cash retains its change flow. Both pickup and car service work, with terminal instructions appropriate to the method. Confirmation, tracking, history, admin orders and analytics distinguish Mada from cash/online cards.

The customer callable accepts only cash/Mada and clears Mada cash/change fields. Staff explicitly accept either collection method before preparation/printing; acceptance and receipt success do not verify collection. Existing online proofs remain required for `card`. Cashier/kitchen tickets remind staff to bring the terminal, and Mada participates in content binding without changing legacy bindings. Audited edits keep Mada cash fields at zero and preserve existing windows/revisions/print fences. Pending Mada demo data and focused customer-order/domain/demo tests cover the flow.

Release the updated `submitCustomerOrder`, `changeCustomerOrder`, `posAction` and affected clients together. No rules, collections, dependencies, builds or deployments were changed.
