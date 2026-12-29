# Roadmap

## Online database setup
- [x] Connect Lovable Cloud and create shop settings, catalog, banners and private orders tables
- [x] Initialize the database with the existing demo catalog (no customer data)
- [x] Verify public reads, blocked online edits and private order access (13 tests pass; storefront/Admin smoke check passes)
- [ ] Connect username-only Admin sign-in and online saving; keep `admin` / `1234` for the separate local demo
- [ ] Create the owner’s online Admin account and grant its role — waiting for a strong password and account creation
- [ ] Verify Cloud Admin saves and storefront synchronization
- Storefront and Admin still use the separate browser-local prototype; no automatic upload of local edits or orders

## First preview
- [x] Storefront (BN/EN, photo banners, categories, products, promos, trust bar, footer, mobile nav)
- [x] Search and category browsing, wishlist, product details and preview cart with shade/size/quantity
- [x] Desktop and phone checks, language switching and browser persistence checks

## Remaining full-MVP scope (not part of the requested first preview)
- WhatsApp delivery form, checkout, copy summary and recent order log
- [x] Admin panel (/admin, prototype passcode): brand & theme, products, categories & banners, local order viewer
- [ ] Admin banner video switch and storefront playback (off by default; photo banner stays the default)
- [ ] Test Admin edits, persistence, reset and mobile layout
- Full code-review remediation before handling real customer orders
