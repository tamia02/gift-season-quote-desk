# Gift-Season Quote Desk

Winter Hacks 2026 entry. A small tool for a business that gets a rush of order enquiries over the winter season: the enquiry comes in, a quote is drafted and priced, and the follow-up is tracked until the customer answers.

Built on AWS: API Gateway (HTTP API) -> Lambda -> DynamoDB, deployed with AWS SAM.

## What it does

- **Draft a quote** from an enquiry: customer, channel, line items, optional festive rush handling.
- **Price it the same way every time**: subtotal, 8% rush fee when ticked, total, 7-day validity, a quote number, and a follow-up date two days out.
- **Draft the reply** the business can send, with the line items and totals filled in.
- **Log the follow-up** so nothing goes quiet, and see what is due today.

Everything is computed from the enquiry itself. No AI, no model call, no outside service: the point is that the boring part of a winter rush gets done the same way every time.

## Stack

| Piece | What it is |
| --- | --- |
| `QuoteApi` | API Gateway HTTP API, CORS open for the demo |
| `QuoteFunction` | Node 20 Lambda, serves the page and the JSON API |
| `QuoteTable` | DynamoDB table `quote-desk`, pay per request |
| `template.yaml` | SAM template, one `sam deploy` for the whole stack |

Routes: `GET /` (page), `GET /api/enquiries`, `POST /api/enquiries`, `POST /api/enquiries/{id}/followup`.

## Deploy

```bash
sam build
sam deploy --guided   # stack name: quote-desk, region: ap-south-1
```

The deploy prints `ApiUrl`. Open it: the page is served by the same Lambda.

## Demo data

Three enquiries that look like a real winter week (see `seed/demo.md` for the exact values used in the video). Paste each into the form, or:

```bash
curl -s -X POST "$API/api/enquiries" -H 'content-type: application/json' -d '{"customer":"Frostline Events","channel":"email","rush":true,"items":[{"description":"Custom gift boxes","qty":20,"unitPrice":45}]}'
```

## What it does not do

- It does not send email. It drafts the reply; a person sends it.
- It does not read a mailbox. The enquiry is typed in or posted to the API.
- It does not claim any AI. The pricing and the reply come from fixed rules.
- One line item per enquiry in the UI today; the API takes a list.

## Cost

DynamoDB pay-per-request, one Lambda, one HTTP API. With the demo traffic it stays inside the AWS free tier.
