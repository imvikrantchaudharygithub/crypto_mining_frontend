# GA4 / GTM Mapping Sheet — Crypto Mining India

Container: GTM-T4WL4X9R. Create ONE GA4 Configuration tag with your
Measurement ID (G-XXXXXXXXXX), then one GA4 Event tag + Custom Event
trigger per row below. Data-layer variable names are the param keys.

## Events

| dataLayer `event` | Params (dataLayer variables) | Notes |
|---|---|---|
| view_item_list | ecommerce.items[], ecommerce.item_list_name | ecommerce (use GA4 built-in ecommerce mapping) |
| select_item | ecommerce.items[], ecommerce.item_list_name | ecommerce |
| view_item | ecommerce.items[] | ecommerce |
| generate_lead | lead_type, method, value, currency, item | **Mark as Key Event in GA4** |
| roi_open | source | |
| roi_step | step_number, step_name | |
| form_start | form_name | |
| calculator_used | calc_type, btc_price | |
| track_lookup | lookup_type, result | |
| guide_read | slug, category | |
| cta_click | cta_name, location | |

## lead_type values
whatsapp_product, whatsapp_general, call, contact_form, service_request,
repair_request, roi_enquiry

## Setup checklist
1. Create GA4 property → copy Measurement ID G-XXXXXXXXXX.
2. GTM: GA4 Configuration tag with that ID (enables Enhanced Measurement:
   page_view, scroll, outbound click, site search — do NOT rebuild these).
3. GTM: For each event above, add a "Custom Event" trigger (Event name =
   the dataLayer event) + a GA4 Event tag sending the listed params.
4. For ecommerce events, enable "Send Ecommerce data" → Data source:
   Data Layer, on the GA4 Event tags.
5. GA4 Admin → Events → mark generate_lead as a Key Event.
6. Build Funnel Explorations:
   - Buyer: view_item_list → select_item → view_item → generate_lead
     (filter lead_type = whatsapp_product OR call)
   - ROI: roi_open → roi_step(step_name=rate) → roi_step(step_name=details)
     → generate_lead (lead_type = roi_enquiry)
   - Service/Repair: page_view (/service-request|/send-repair) → form_start
     → generate_lead (lead_type = service_request OR repair_request)
