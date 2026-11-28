# Sukoon launch handoff

## WordPress migration

The homepage, About, Services, Gallery, Menu, Locate Us, Contact, and Track Order pages were reachable in the browser. The original circular emblem and four café photographs came from the public WordPress Gallery. The legacy Services copy is consolidated into Our Story. The old contact page includes a franchise enquiry form. Confirm that the café still wants franchise leads and where those enquiries should go before migrating the form.

The [live Track Order page](https://sukoonthecafe.com/track-order/) displays the WooCommerce lookup form and posts to the same WordPress route using order ID and billing email. Retrieval with a real order still needs testing. Keep WordPress and its WooCommerce data available to existing customers. Before a domain cutover, either keep the old tracking endpoint behind the reverse proxy or configure a separate legacy hostname, confirm redirects and form submission on it, and update `LEGACY_TRACKING_URL`. Test one real past order with the owner against the intended launch configuration. Check the public checkout separately before exposing an ordering action.

## Business content for launch

- **Menu** — The supplied ten-page PDF is included at `/media/full-menu.pdf`. Menu visitors can read it inline or open it in their browser. Replace this file when the café changes its menu.
- **Outlets** — All four café listings, pins, and directions come from the supplied Google Maps links. Street addresses, hours, and contact numbers still need confirmation.
- **Photos** — The preview uses genuine WordPress photos. Confirm which outlets they depict before attaching them to individual city entries. Original high-resolution photographs and a vector emblem can be substituted later.

## Staging acceptance

All TypeScript files passed syntax transpilation. In-process Express smoke checks passed for the seed API, price validation, direct public routes, the Services redirect, and 404 responses. The TypeScript check and production Vite build passed. Browser motion checks and MongoDB staging remain pending.

- Check the hero at desktop and phone widths, at the side view, through the tilted view, at the circular overhead frame, and at the handoff. Reverse the scroll and rotate a phone while the scene is pinned.
- Open Menu and Find a Café directly, in fresh tabs and from the hero. Repeat with reduced motion and WebGL disabled. Check Skip intro and keyboard focus.
- Open and close a gallery photo with keyboard and touch. Check city disclosures and any published contact links. Verify `/api/health` reports MongoDB and confirm that unpublished entries and unverified prices stay out of public responses.

