# GA4 Analytics Reference — Crypto Mining India

**Transport:** direct `gtag.js` (loaded in `app/layout.tsx`). Measurement ID
`G-K92QJBRVT8` (overridable via `NEXT_PUBLIC_GA_ID`). Every event is sent by
`lib/analytics.ts` via `gtag('event', name, params)`, so **no GTM tag-building
is required** — events flow straight to GA4. The GTM container is not used for
this analytics layer.

Enhanced Measurement (enabled by default on the GA4 web stream) covers
`page_view`, scroll, outbound click, and site search — do NOT hand-code these.

## Events emitted by the code

| GA4 event | Params | Notes |
|---|---|---|
| view_item_list | item_list_name, items[] | ecommerce |
| select_item | item_list_name, items[] | ecommerce |
| view_item | currency, value, items[] | ecommerce (currency/value only when price known) |
| generate_lead | lead_type, method, value, currency, items[] | **Mark as Key Event in GA4** |
| roi_open | source | |
| roi_step | step_number, step_name | |
| form_start | form_name | |
| calculator_used | calc_type, btc_price | |
| track_lookup | lookup_type, result | |
| guide_read | slug, category | |
| cta_click | cta_name, location | |

Item shape: `item_id` (sku→slug fallback), `item_name`, `item_category` (algo),
`item_brand` (first word of name), `price` (₹ integer), `quantity` (1).

## Field values

- **lead_type:** whatsapp_product, whatsapp_general, call, contact_form,
  service_request, repair_request, roi_enquiry
- **method:** whatsapp, call, form
- **lookup_type:** ticket, repair, warranty · **result:** found, not_found, error
- **category:** blog, learn

## Setup checklist (GA4 UI only — no GTM work)

1. Confirm the GA4 web stream for `cryptominingindia.com` exists (Measurement ID
   `G-K92QJBRVT8`). Enhanced Measurement ON.
2. Deploy the frontend (with this branch). Verify events in GA4 **DebugView**
   / **Realtime** — walk each funnel and confirm every event fires **once**.
3. GA4 Admin → **Events** → **Custom definitions**: register the custom
   parameters you want in reports as **custom dimensions** (e.g. `lead_type`,
   `method`, `step_name`, `lookup_type`, `result`, `cta_name`, `source`) —
   otherwise they arrive but aren't available as report breakdowns.
4. GA4 Admin → **Key events** → mark **`generate_lead`** as a Key Event.
5. Build Funnel Explorations (Explore → Funnel exploration):
   - **Buyer:** view_item_list → select_item → view_item → generate_lead
     (filter lead_type = whatsapp_product OR call)
   - **ROI:** roi_open → roi_step(step_name=rate) → roi_step(step_name=details)
     → generate_lead (lead_type = roi_enquiry)
   - **Service/Repair:** page_view (/service-request | /send-repair) →
     form_start → generate_lead (lead_type = service_request OR repair_request)

## Note on GTM

The GTM container `GTM-T4WL4X9R` is no longer wired into the site (removed from
`app/layout.tsx` in favour of direct gtag.js) to avoid double-counting. If you
later want marketer-managed pixels (Meta, Google Ads), you can re-add the GTM
snippet and manage those tags there — GA4 stays on gtag.js.
