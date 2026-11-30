# Croissant Kraze — business website

A responsive, single-page website for **Croissant Kraze**, built with plain HTML5, CSS3 and vanilla JavaScript. No build tools, no frameworks, no server required — perfect for an APK showcase.

## Run it

- **Easiest:** double-click `index.html`.
- **Recommended:** open the folder in VS Code and use the **Live Server** extension (right-click `index.html` → *Open with Live Server*).
- An internet connection loads the Google Fonts (Fraunces + Plus Jakarta Sans). Offline, the site falls back to system fonts and still works.

## Files

```
index.html          All page content and sections
css/styles.css      Design system + responsive layout
js/config.js        ← EDIT THIS: phone, prices, delivery, zones
js/main.js          Menu cards, order form, countdown, validation
images/             Put your own photos here
```

---

## 1. Your WhatsApp number

This is already set to **+60 10-934 5170** (your number `010-934 5170` → `60109345170`). To change it, open `js/config.js`:

```js
whatsapp: "60109345170",          // 010-934 5170 → 60 + 10-934 5170, no leading 0
whatsappDisplay: "+60 10-934 5170" // how the number is printed on the page
```

- Use **digits only**, including the country code and **without** the leading `0`.
- This one value updates the floating button, the contact button, the footer link and the order-sending link.
- Every message (customer orders and questions) opens a chat addressed to this number, pre-filled and ready to send.
- **On phones** the WhatsApp app opens directly; **on laptops/desktops** WhatsApp Web opens in a new tab, so the site stays open.
- If the number is ever invalid (contains a letter or is too short), the buttons show a reminder and submitted orders are copied to the clipboard instead, so no order is lost.

## 2. Set your prices and flavours

Still in `js/config.js`, edit the `menu` array. Each flavour looks like this:

```js
{
  id: "big-mac",                 // keep unique; don't use spaces
  name: "Big Mac Croissant",
  tag: "Savory",                 // "Savory" or "Sweet"
  tone: "savory",                // card colours: "savory" | "biscoff" | "choc"
  icon: "burger",                // "burger" | "cookie" | "choc"
  price: 9.0,                    // ← [INSERT PRICE] number only, no "RM"
  photo: "images/big-mac-croissant.jpg", // real photo already included
  blurb: "Your description...",
  fills: ["Beef", "Cheese", "Special sauce"]
}
```

The menu cards **and** the order summary both read from this list, so prices only need changing here.

## 3. Set your delivery schedule

Also in `js/config.js` → `delivery`:

| Setting | What it does |
| --- | --- |
| `days: [3, 6]` | Delivery days. `0` = Sunday … `6` = Saturday. `[3, 6]` = Wed & Sat. |
| `cutoffHour: 18`, `cutoffMinute: 0` | Order deadline **the day before** delivery (24-hour time). `18` = 6:00 PM. |
| `slots: [...]` | Time slots shown in the order form. |
| `zones: [...]` | Campus drop-off points shown in the delivery section and order form. |
| `fee: 2.0` | Delivery fee in RM. Set `0` for free delivery. |
| `freeFrom: 25.0` | Free delivery when the subtotal reaches this amount. Set `0` to always be free. |

The announcement bar, "next delivery" ticket, live countdown, FAQ text and order-form date dropdown all update automatically from these values.

## 4. Update the rest of the business details

Top of `js/config.js`:

```js
area: "Universiti Malaysia Sabah, Sabah",   // [INSERT CAMPUS / AREA]
hours: "Mon – Sat · 9:00 AM – 8:00 PM",    // [INSERT OPERATING HOURS]
payment: "DuitNow QR or cash on delivery", // [INSERT PAYMENT METHOD]
```

These are sample values — replace them with your real details.

## 5. Product photos

Four real photos are already in `images/` and wired up, so there is nothing to add:

| Slot | File | Used by |
| --- | --- | --- |
| Hero banner | `hero-croissants.jpg` | `index.html` → `.hero__photo` |
| Savoury | `big-mac-croissant.jpg` | `js/config.js` → `menu[0].photo` |
| Biscoff | `white-biscoff-croissant.jpg` | `js/config.js` → `menu[1].photo` |
| Chocolate | `chocolate-croissant.jpg` | `js/config.js` → `menu[2].photo` |

To swap in your own shots:

1. Save them in `images/`. Landscape 4:3 (e.g. 1200 × 900) works best; under ~300 KB each keeps the page fast. Reusing the same file names means no code changes at all.
2. For a differently named file, set the matching `photo` in `js/config.js` and update its `photoAlt` so the description still matches the picture:

```js
photo: "images/my-big-mac.jpg",
photoAlt: "Big Mac Croissant filled with beef, cheese and special sauce",
```

3. For the hero, replace `images/hero-croissants.jpg` or edit the `<img class="hero__photo">` in `index.html` (the comment marks the spot).

Menu photos sit in a 4:3 frame and the hero in a 16:10 frame, both cropped with `object-fit: cover`, so any photo size will fit neatly. If a file is missing, the tinted frame and a croissant illustration are shown instead of a broken-image icon. If `photo` is left as `""`, a clearly-labelled illustrated placeholder appears.

## 6. Add your name to the footer

In `index.html`, search for:

```
Built for APK · [INSERT YOUR NAME] · Prices & schedule may change.
```

---

## Placeholder checklist

| Placeholder | File / field |
| --- | --- |
| ~~`[INSERT PHONE NUMBER]`~~ ✅ set to +60 10-934 5170 | `js/config.js` → `whatsapp`, `whatsappDisplay` |
| `[INSERT PRICE]` | `js/config.js` → `menu[].price` |
| ~~`[INSERT PHOTO PATH]`~~ ✅ four real photos included | `js/config.js` → `menu[].photo` |
| `[INSERT DELIVERY DAYS]` | `js/config.js` → `delivery.days` |
| `[INSERT CUTOFF TIME]` | `js/config.js` → `delivery.cutoffHour` / `cutoffMinute` |
| `[INSERT DELIVERY TIMES]` | `js/config.js` → `delivery.slots` |
| `[INSERT DELIVERY ZONES]` | `js/config.js` → `delivery.zones` |
| `[INSERT DELIVERY FEE]` | `js/config.js` → `delivery.fee` |
| `[INSERT CAMPUS / AREA]` | `js/config.js` → `area` |
| `[INSERT OPERATING HOURS]` | `js/config.js` → `hours` |
| `[INSERT PAYMENT METHOD]` | `js/config.js` → `payment` |
| `[INSERT YOUR NAME]` | `index.html` → footer bottom |

Sample values to double-check before submitting: campus name, operating hours, payment method, drop-off zones.

---

## How the ordering system works

1. Customers choose flavours with the **+ / −** steppers (or “Add to order” on a menu card).
2. The summary updates the subtotal, delivery fee, free-delivery progress and total instantly.
3. The form collects name, WhatsApp number, drop-off point, address/meeting details, delivery day, time slot and notes.
4. **Send order on WhatsApp** validates the form, then opens a chat with **your number (+60 10-934 5170)** containing a fully formatted order (items, quantities, totals, customer details). On a phone the WhatsApp app opens; on a laptop WhatsApp Web opens in a new tab. The customer just taps **Send**.
5. **Copy order summary** copies the same message for manual sending.

Orders arrive in your WhatsApp inbox — they are not stored on the website. Reply there to confirm payment and the drop-off time.

There is **no backend and no database**: nothing is stored online, and no card details are collected. Payment is arranged on WhatsApp after you confirm (as stated in the form note).

To test it without picking up a real order, use a friend's phone or add your own number as the customer number and send it to yourself.

### Delivery date logic

- Only days listed in `delivery.days` are offered.
- The option disappears after the cutoff on the day before.
- The ticket shows the next available delivery and a live countdown (refreshes every 30 seconds).
- The order form offers the next four available dates.

---

## Test checklist before your presentation

- [ ] WhatsApp number correct — a test order from a **phone** opens the app, and from a **laptop** opens WhatsApp Web, both addressed to +60 10-934 5170.
- [ ] All three prices match your real menu.
- [ ] Delivery days, cutoff, slots and zones are correct on a phone.
- [ ] Placed a test order on mobile and laptop; totals and message look right.
- [x] Real photos in place for the hero and all three flavours (swap in your own if you prefer).
- [ ] Updated the footer name and business details.
- [ ] Tried the mobile hamburger menu and the floating WhatsApp button.
- [ ] Read the delivery ticket on the day of a cutoff to confirm the countdown rolls over.

## Customising the look

- **Colours:** edit the CSS variables at the top of `css/styles.css` (`--cream`, `--gold`, `--choc`, etc.).
- **Fonts:** swap the Google Fonts `<link>` in `index.html`, then update `--font-display` / `--font-body` in the CSS.
- **Sections:** reorder or remove `<section>` blocks in `index.html`; the nav links use the matching IDs.

## Publishing (optional)

Any static host works: Netlify Drop, GitHub Pages, Vercel, or a folder on your university server. Upload `index.html`, `css/`, `js/` and `images/` — no backend setup needed.

## Credits

- Product &amp; hero photos: **Pexels** (free to use under the [Pexels License](https://www.pexels.com/license/)) — photo IDs 30853716 (hero), 23385290 (savoury), 29516114 (Biscoff), 6601711 (chocolate).
- Small croissant outline icon: **Lucide**, licensed **ISC** — https://lucide.dev
- Fonts: **Fraunces** and **Plus Jakarta Sans** via Google Fonts (SIL Open Font License).
- Other interface icons: hand-drawn inline SVG.
