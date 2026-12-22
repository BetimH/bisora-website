# BISORA Digital Studio — competition build

A refreshed version of the supplied BISORA site. The original six-stop Three.js flight scene is retained in `js/three-scene.js`; GSAP/ScrollTrigger/Lenis remain the motion stack.

## Run locally

From this folder run:

```bash
python -m http.server 8000
```

Open http://localhost:8000.

## Quote request form

The quote form posts to FormSubmit's AJAX endpoint for `bisorastudio@gmail.com`. On first use, FormSubmit may send an activation/confirmation email to that inbox. Open it and confirm the address before expecting live submissions. The form then sends inquiries to that email. The form is a quote/order inquiry only; it does not collect payment.

Provider docs: https://formsubmit.co/ajax-documentation

## Hosting

This is a static site and can be hosted on GitHub Pages. Keep the `css`, `js`, and `images` folders beside `index.html`.

## Project preview images

The ELITE showcase is the user-supplied project showcase image. The CARR and portfolio cards use crops from the previously supplied portfolio collage. These are visual previews, not independently captured live-site screenshots; the cards link to the live project URLs.

## Security note

No admin dashboard or private client database is included in this static build. A secure admin dashboard requires a backend with authentication and server-side access rules; do not put admin credentials or private API keys in browser JavaScript.
