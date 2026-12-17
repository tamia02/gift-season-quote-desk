# Gift-Season Quote Desk - Winter Hacks 2026 submission

**Event:** Winter Hacks (Bharat Builds Tour, WeMakeDevs x AWS Builder Center), 17-20 December 2026
**Builder:** Tasmiya Siddiqui (solo)

## The brief and the answer

Winter Hacks asks for something that makes winter easier for someone. For a small business, the winter weeks are a rush of order enquiries: gift boxes, hampers, printed cards. Every enquiry needs a price, a reply and a follow-up, and in the rush the follow-up is what gets dropped. That is money earned but never collected.

Gift-Season Quote Desk does the three boring steps the same way every time:

1. Take the enquiry (customer, channel, line items, whether it is a rush job).
2. Price it: subtotal, an 8% festive rush fee when ticked, a total, a 7-day validity, a quote number, and a follow-up date two days out.
3. Draft the reply the business can send, and keep a follow-up log so the enquiry does not go quiet.

## Where AWS fits

The whole stack is written for AWS and is in this repo:

- **API Gateway (HTTP API)** takes the requests from the page.
- **Lambda** (Node 20) prices the quote, drafts the reply and serves the page itself.
- **DynamoDB** stores each enquiry, its quote and its follow-up log.
- **AWS SAM** deploys it: `sam build && sam deploy`.

`template.yaml` is the SAM template; `index.mjs` is the Lambda, and its pricing rules are the same ones the page runs.

**Deploy status, stated plainly:** the stack is written and deployable but not yet deployed, because the AWS console credentials were not available at submission time. The live demo below therefore runs the same pricing rules in the browser, with a banner that says so on the page. Nothing here claims a deployed AWS endpoint.

## Links

- Live demo (browser mode, no server): https://tamia02.github.io/gift-season-quote-desk/
- Repo: https://github.com/tamia02/gift-season-quote-desk
- Video: (public YouTube URL, under 3 minutes)

## What is honest about it

- No AI is claimed. The pricing and the reply come from fixed rules.
- It does not send email. It drafts the reply; a person sends it.
- One line item in the UI today; the Lambda accepts a list.
- No customer data beyond what is typed into the demo.

## Build log

- 17 Dec: SAM template, Lambda API with quote pricing and follow-up log, single-page UI, local pricing tests, browser-mode fallback for the demo, public repo and Pages.
- 18 Dec: demo video, write-up.
- Deploy: pending AWS credentials.
