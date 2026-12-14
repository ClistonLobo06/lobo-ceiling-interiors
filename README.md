# LOBO CEILING & INTERIORS

Luxury architectural ceiling and interior design website built with semantic **HTML5**, modern **CSS3**, and **vanilla JavaScript**.

## Project Structure

- `index.html` — Complete semantic markup, SEO metadata, structured JSON-LD schema, and all page sections.
- `css/styles.css` — Design system (`#171918` charcoal, `#F5F2EC` warm beige, `#C6A46B` champagne gold, `#FFFFFF` white), `Playfair Display` & `DM Sans` typography, responsive layouts, intro animation, and `prefers-reduced-motion` support.
- `js/config.js` — **Single configuration file** for brand details, phone number, WhatsApp number, email, studio address, hours, and social links.
- `js/main.js` — Intro animation controller, sticky navigation, mobile drawer, scroll-triggered reveals, service detail modal, project gallery filters, accessible lightbox, and WhatsApp enquiry integration.
- `assets/images/` — Local architectural ceiling and interior photography.

## Updating Contact & WhatsApp Details

Edit `js/config.js`:

```js
contact: {
  whatsappNumber: "918970215904", // Country code + number, digits only
  whatsappDisplay: "+91 89702 15904",
  phoneDisplay: "+91 94491 71943",
  phoneHref: "+919449171943",
  email: "loboelectricals@gmail.com",
  locationTitle: "Design Studio & Showroom",
  locationAddress: "Hegde Enclave, Ground Floor, Polali Dwara, BC Road, Mangalore-574211, Karnataka",
  hours: "Mon – Sat: 9:30 AM – 7:00 PM"
}
```

## Running Locally

Open `index.html` directly in a browser, or serve via any static HTTP server:

```bash
python -m http.server 8080
```
