# Just Smile website

A six-page website in plain HTML, CSS and JavaScript. There is nothing to install or build: open `index.html` in a browser, or upload this whole folder to any web host.

## Add your business details

Open `js/config.js`. It is the only file you need for everyday changes:

- WhatsApp number and the message already typed for visitors
- Email, reply hours and Instagram
- Bank transfer details
- Packages: name, call duration, description and price
- Where orders are sent

Anything still empty shows on the website as a dashed label, such as "Add price".

## How orders reach you

| In `config.js` | What happens when a customer submits |
| --- | --- |
| `whatsappNumber` only | WhatsApp opens with the order written out. You receive it when the customer presses Send. |
| `orderEndpoint` (for example a Formspree link) | The order goes to that service. The customer sees a thank-you only after the service accepts it. |
| Neither | The customer is told that the order has not been sent. |

## Other changes

- **Menu, footer, WhatsApp button:** `js/components.js`
- **Colours, fonts, spacing:** the top of `css/styles.css`
- **Page text:** the matching `.html` file
- **Pictures:** `assets/images`. To change one, add your photo to that folder, then update the picture's `src`, `srcset` and `alt` in the page. Package photos are set in `js/config.js`. Sources are listed in `PHOTO-CREDITS.md`.

## Before going live

1. Fill in every value in `js/config.js`.
2. Place a test order from your own phone.
3. Check the rules on recording phone calls where you and your customers live. Many places require the person's consent.

Fonts: Yeseva One and Figtree (SIL Open Font Licence). Icons: Lucide (ISC) and Simple Icons (CC0).
