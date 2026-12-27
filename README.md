# Masoub AlQarya — Customer Website

Local development and Vercel previews connect to `masoub-alqarya-dev`; Vercel production connects to `masoub-alqarya` using its exposed `VERCEL_ENV`. For non-Vercel production builds set `NEXT_PUBLIC_FIREBASE_ENV=production` at build time. Add local and test deployment domains to the dev project's Auth authorized domains before testing sign-in.

## Verified checkout and free-item campaigns

New mobile and web orders require a linked Firebase Auth phone (SMS); browsing, guest history and same-request recovery stay available. No App Check: the declared channel selects the offer's `mobile`/`web` visibility, not proof of origin. Missing flags on legacy bundles mean visible. Counter sales never receive rewards.

Admin Offers manages `pricingType: "reward"` through `campaignAdmin`; only the server changes the global allocation. One fixed, non-editable zero-price line with `rewardId` is added by checkout, never copied to reorders. Reservations keep their original minimum and bundle policy. Prepared no-shows count as waste and consume the phone allowance. Unprepared cancellations release it. Handovers stay consumed. Private phone keys are never in order data. Mobile-only hero and ordered category/banner/carousel references live under `appSettings/mobile.homeLayout`, independent of website category ordering.

## Size pricing and photos

Admin Menu supports either one price/calorie count or full prices and calories for each attached size. Each size can link to a gallery photo. Mobile/web use that photo in the customizer and cart, add preparation/extras to the selected price, and include extras and quantity in the calorie badge.

The catalog adds `sizePrices` and `sizeImages` alongside `sizeCalories`. Older catalog entries retain base-plus-surcharge pricing until edited/saved; Admin then maintains compatibility mirrors for older clients. Release updated `submitCustomerOrder` pricing with admin/mobile/web. Existing accepted orders and POS printing are unchanged. No rules change, bulk migration or native dependency is needed; source edits do not deploy or mutate live data.

Public **Next.js 16** website for **Masoub AlQarya** (معصوب القرية): marketing pages plus drive-through food ordering. Built with **JavaScript / JSX**, Tailwind CSS 4, and the Firebase client SDK.

Currency is always **Saudi Riyal (SAR / ر.س)**. Default UI is **Arabic RTL**; English LTR is toggleable.

Agent context: `[AGENTS.md](./AGENTS.md)`. Copilot / IDE shortcuts: `[.github/copilot-instructions.md](./.github/copilot-instructions.md)`.

## Build your own Areeka and Masoub

The menu starts with two bilingual cards for choosing a base product's size, preparation and extras. Both website and mobile use the same base-product links from **Admin → App settings → Build-your-own cards**. Prices, images, stock and options remain managed on the real products in Menu. Builder pages require a size choice and keep the existing cart, checkout and POS receipt contracts. Missing or unavailable base products disable their cards; configuration failures provide retry feedback without blocking the regular menu. Focused checks: `node src/lib/menu-builders.test.mjs`. No production settings or deployments are changed by this source update.

## Pickup and car service

Customers can choose car service or pickup inside the selected branch in the mobile app and website. Pickup skips car details and uses the order number for collection. Orders share `fulfillmentType` (`driveThrough` or `pickup`); older orders remain car service. For pickup, the existing `onTheWay` status is shown as **Ready for pickup** and `delivered` as **Collected**. The admin portal and POS show the method and matching actions, and POS receipt/kitchen tickets identify branch pickup.

## Companion repos (same Firebase)


| App                                              | Path                                            |
| ------------------------------------------------ | ----------------------------------------------- |
| Admin panel (menu CRUD, POS, **security rules**) | `D:\Dev\Web\clients\masoub-alqarya-admin-panel` |
| Mobile app (Expo)                                | `D:\Dev\React Native\clients\masoub-alqarya`    |


---



## Features


| Route        | Description                                                 |
| ------------ | ----------------------------------------------------------- |
| `/`          | Home — hero, how ordering works, featured offers, locations |
| `/menu`      | Full menu, categories, search, offers                       |
| `/item?id=`  | Item customisation (size, cooking, extras)                  |
| `/offer?id=` | Offer detail → cart                                         |
| `/cart`      | Cart + restaurant selection                                 |
| `/checkout`  | Car plate, card/cash, place order                           |
| `/track?id=` | Live order status                                           |
| `/orders`    | Order history (signed-in account)                           |
| `/account`   | Sign in / sign up / Google                                  |
| `/locations` | Restaurant locations                                        |
| `/about`     | About                                                       |
| `/privacy`   | Bilingual privacy policy                                    |
| `/terms`     | Terms and conditions for the website and mobile app         |
| `/delete-account` | Authenticated account deletion and Play Console external link |
| `/support`   | Customer support information and email contact              |
| `/download`  | App Store / Google Play redirect, with a landing page and downloadable QR on desktop |


Customers can browse and prepare checkout without an account. At final submission, customers must have a verified phone. Email/Google users can link one by SMS without switching accounts. Phone-only customers can add email/password after ordering. Existing guest orders retain tracking on the original browser.

Privacy, terms, deletion, and support pages are linked from the site footer. Customer and privacy requests are directed to `info@masoubalqariyah.com`.

## App download QR code

Open **Download the app** in the footer or visit `/download`. iOS and Android visitors are sent to their store; desktop and unknown devices can choose either store or download the QR. The default links point to the published [App Store](https://apps.apple.com/sa/app/masoub-al-qarya/id6824637769) and [Google Play](https://play.google.com/store/apps/details?id=com.masoubalqariyah.www) listings. Set `APP_STORE_URL` and `GOOGLE_PLAY_URL` in the Next.js deployment environment (or `.env.local` for development) to override them, then apply the updated environment to the deployment. Use HTTPS links on `apps.apple.com` and `play.google.com`, respectively.

Both the [2250 × 2250 PNG](./public/masoub-alqarya-download-qr.png) (300 DPI) and [print SVG](./public/masoub-alqarya-download-qr.svg) encode `https://www.masoubalqariyah.com/download`, not the store URLs. Keep the white border intact when placing the QR in artwork. Once the route is deployed, scan a print proof before distributing it.

---



## Tech stack

- **Framework:** Next.js 16 (App Router, React 19, JS/JSX)
- **Path alias:** `@/`* → `./src/`* (`jsconfig.json`)
- **Styling:** Tailwind CSS 4
- **Fonts:** Cairo (Arabic) + Lato (English)
- **Backend:** Firebase Auth, Firestore, Storage — `src/lib/firebase.js`
- **Icons:** Lucide React

---



## Getting started



### Prerequisites

- Node.js 18+ and npm
- Access to the Masoub AlQarya Firebase project



### 1. Install & run

```bash
cd masoub-alqarya-website
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 2. Firebase configuration

Web config is initialized in `src/lib/firebase.js`. Point that file at the correct project before running locally.

### 3. Firebase Console (required for checkout)

In [Firebase Console](https://console.firebase.google.com/) → **Authentication**:

1. Enable **Phone**, **Email/Password**, and **Google**; verify Firebase billing and permitted SMS regions.
2. Add this site’s domain (and `localhost` if used for development) under **Settings → Authorized domains**.
3. Keep **Anonymous** enabled during the rollout for legacy sessions. Deploy the updated callable before the website and mobile clients, and switch on server enforcement only after both clients are ready.

Deploy Firestore rules from the **admin panel** repo (`firestore.rules`). Customers without a staff `users/{uid}` doc must not fail rule evaluation; creating customers can read their own orders (`userId == auth.uid`).

```bash
# from the admin panel repo
firebase deploy --only firestore:rules,storage
```

---



## Project structure

```
src/
├── app/                 # App Router pages
├── components/          # Header, Footer, cards, banners
├── hooks/               # Auth, cart, menu, restaurants
├── lib/
│   ├── firebase.js      # Firebase init
│   ├── auth.js          # Anonymous + email + Google
│   ├── orders.js        # createOrder (matches mobile)
│   ├── i18n/            # en.js / ar.js
│   └── utils.js         # formatSAR, localStorage keys
└── types/index.js       # JSDoc domain models
```

---



## Deploy to Vercel

1. Push this repo to GitHub (or another Git host)
2. Import the project in [Vercel](https://vercel.com)
3. Expose Vercel's system environment variables so `VERCEL_ENV` selects the Firebase project.
4. After deploy, add the Vercel domain to Firebase **Authorized domains**

```bash
npm i -g vercel
vercel
```

---



## Currency

All monetary values are in **SAR (ر.س)**. Use `formatSAR()` from `src/lib/utils.js` in the UI.

---



## License

Private — Masoub AlQarya.

## Order notes and daily receipt numbers

Checkout supports optional notes (up to 500 characters), visible to staff and on receipts/kitchen tickets. New order numbers are assigned by the shared Firebase callable, starting at **1 per branch each Saudi calendar day**. Mobile and web share the sequence; retries and reprints keep the original number. This requires deployment of `submitCustomerOrder` and a coordinated customer-client/rules rollout; source changes alone do not activate it.

## Stock, featured catalog, and POS release

Manage shared stock in Admin Menu (or POS Settings as an admin). Featured items and their rank are configured in Admin Menu and shown first in customer menus. Unavailable items/offers cannot be checked out; the server validates stock again. Regular mobile products require sizes; fixed offers use admin-configured sizes, while percentage offers let customers choose sizes and calculate the discounted total. POS paid orders require verified payment records; cash and Mada-on-collection orders wait for a cashier to start preparation. Category routing supports several printers, including the first receipt printer, with one full receipt and routed kitchen copies. Updated client/backend rollout is required; no builds/deployments are run automatically.

## Offer pricing models

Offers use the existing `offers` collection with `items: [{menuItemId, nameEn, nameAr, sizeId, qty}]` and `pricingType: "fixed" | "percentage"` (default fixed). Fixed bundles use a positive `offerPrice` below the regular total and require admin-configured sizes (`null` for unsized products). Percentage offers use numeric `discountPercent` greater than 0 and less than 100, with up to two decimals; row `sizeId` is null and customers explicitly choose any attached size. The discount applies only to configured products/quantities, including chosen size prices and default cooking additions; extras and unrelated cart items are excluded. One size choice covers the full row quantity. Full sizePrices override the base; only legacy catalogs use per-item/global additions. Percentage `offerPrice`/`originalPrice` are derived starting-price snapshots, never authoritative checkout inputs. Listings and incomplete selections show "From" prices using the cheapest remaining sizes; they do not preselect sizes in the form. Customers must complete required choices before adding.

The pure offer-pricing helper is mirrored in admin/mobile/web and checked against the POS shared implementation by focused tests. Percentage rates use integer basis points; each single-bundle total is rounded to the nearest halala, then multiplied by bundle quantity. Largest-remainder allocation splits a configured row into at most two unit-price lines where needed. Cart/order lines carry `offerId`, a distinct `offerGroupId`, `offerQty`, and `offerLineIndex`. Group quantity changes scale every constituent. `offerSizeChoices` recovers one consistent size per row from split lines for server validation and reorder. Size, cooking, and extra snapshots include stable IDs.

`submitCustomerOrder` re-reads offers, products, sizes and extras in the order/counter transaction, validates complete active groups, configured discount rates, and exact quantities/options/prices, and writes canonical snapshots/totals. Ordinary catalog prices are also verified so removing offer metadata cannot retain discounted prices. Stale/tampered carts fail with `failed-precondition` and `{reason: "cart-changed"}` before receipt allocation; clients explain how to remove/re-add affected lines. Reorders use current pricing and reject unavailable offers. Update the callable and customer/admin clients together; no rules/collection changes, dependencies, builds, or deployments are implied. This is the development contract, with no legacy fallback or data migration.

## Admin content and catalog presentation

- Admin `/app-settings` edits the mobile homepage hero and independent iOS/Android disabled, optional or forced store-update policies in `appSettings/mobile`. The app prompts only versions below the configured target; optional prompts can be dismissed, while forced prompts block app use. Enter a valid platform store URL and a published target version before enabling a policy. The release version comes from mobile `app.json` (`expo.version`).
- Admin Menu/Offers support image drops and handle/arrow gallery reordering (first image is the cover), category images, drag-and-drop category/product ordering, and editable Arabic/English size names. Mobile/web details show image carousels and share category and product ordering. Categories and their products follow saved positions, with natural Arabic name tie-breaks; featured products have their own order and section on the app homepage. Mobile receives these catalog updates live.
- Manual setup remains: publish the reviewed shared Firestore/Storage rules when authorized, release the changed clients, then enter hero content, gallery/category images, positions and store policies in admin. Rules sources are synchronized with POS. No dependencies, builds, deployments or live settings changes were made.

See [AGENTS.md](./AGENTS.md#admin-content-and-catalog-presentation) for fields, caching, security paths and rollout details.

Admin Menu ? Arrange menu controls category and product order through handles/arrows and Save order. Product positions are independent of featured placement; the mobile homepage has a separate featured section. The shared ordering helper uses natural Arabic names for ties, so display-language changes do not reshuffle the catalog.

## Pay-on-collection orders and operational updates

Customer checkout offers `cash` and `cardOnDelivery` ("(مدى) شبكة", collected using the employee's terminal). Online `card` remains separate and unavailable for new customer submissions. Customers/branch cashiers can edit quantities, notes and car details or cancel during the first 60 seconds before preparation. Active admins can correct/cancel later with a reason and immutable before/after history. The shared callables enforce ownership, branch, timing, revisions and print fences; direct client order updates are denied by the synchronized rules. Prepared-order edits require staff review and an explicit audited reprint.

Source changes do not deploy services or rules. Review the shared callable/rules/client rollout together when authorized. No builds, deployments, live changes or hardware acceptance were performed. See AGENTS.md for the contract and device limits.

## Mada on collection

Checkout now offers `cardOnDelivery` ("(مدى) شبكة") alongside cash. It skips cash/change entry and collects payment in person with the employee's terminal, including branch pickup. POS staff accept these orders before preparation/printing; receipts and kitchen tickets remind them to bring the terminal. Online `card` keeps its verified-payment requirement. Audited edits, retries and admin reports retain the distinction. Release updated callables and clients together; no deployment was performed. See the shared payment contract in [AGENTS.md](./AGENTS.md).
