# Shopify Developer Practical Assessment

This repository contains two Shopify extensions implemented for the March 2026 practical assessment.

## Scope Covered

- Theme App Extension: `Delivery ETA & Returns Helper`
- Checkout UI Extension: `Free Shipping Progress`
- No backend services, no Admin API usage, no persistence

## Shopify CLI Setup Flow

These are the CLI steps used to scaffold this structure:

```bash
shopify app init
shopify app generate extension --template theme-app-extension
shopify app generate extension --template checkout_ui
```

## Repository Structure

- `extensions/delivery-eta-returns-helper`
  - Theme app block with Liquid markup/settings and asset-driven logic
- `extensions/free-shipping-progress-checkout-ui`
  - Checkout block rendering free-shipping progress using checkout APIs

## Scenario 1 Data Flow

1. Liquid block renders:
   - Product and selected variant state into JSON in the DOM
   - Block settings into the same JSON payload
2. JavaScript reads:
   - Embedded product/settings payload
   - Region rules from static JSON in extension assets
   - Region input and selected variant changes from storefront UI
3. JavaScript computes:
   - Lead time based on region + stock/preorder + cutoff logic
   - Delivery range text and region-specific message
4. UI updates:
   - ETA range output
   - Returns/helper message output
   - Defensive fallback states for invalid or unknown inputs

## Scenario 2 Data Flow

1. Checkout extension reads cart subtotal from checkout APIs.
2. Pure helper functions compute:
   - Remaining amount to free-shipping threshold
   - Eligibility status
3. UI renders one of two states:
   - `Add X more to get free shipping`
   - `You've unlocked free shipping!`
4. Currency formatting uses checkout currency metadata with upward rounding for remaining amount.

## Assumptions and Design Decisions

- Region rules are static JSON in theme extension assets.
- Region input accepts either country code from dropdown or inferred default fallback.
- Unknown/unsupported regions use a configured fallback rule.
- ETA output is date-window based and shifts by one day after configured cutoff hour.
- Checkout free-shipping threshold is implemented as a constant for clarity and easy review.
- Helper logic is extracted into pure functions in checkout extension for readability and testability.

## Known Limitations

- No live carrier rates or external transit APIs.
- No persistence of user region preference.
- No advanced variant-level shipping profiles.
- No localization framework integration.
- No automated unit tests included in this version.

## Improvements With More Time

- Add unit tests for ETA and free-shipping helper functions.
- Add locale-aware language strings and translation keys.
- Add more robust postcode-to-region mapping and validation.
- Add storefront UX polish for skeleton/loading and inline validation.

## Git Identity

I cannot set git config from this environment. Run these once in your terminal:

```bash
git config user.name "conradoden"
git config user.email "conradoden418@gmail.com"
```
