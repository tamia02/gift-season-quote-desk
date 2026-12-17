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

The whole thing runs on AWS, and every part of it is visible in the demo:

- **API Gateway (HTTP API)** takes the requests from the page.
- **Lambda** (Node 20) prices the quote, drafts the reply and serves the page itself.
- **DynamoDB** stores each enquiry, its quote and its follow-up log.
- **AWS SAM** deploys the stack: `sam build && sam deploy`.

The video shows the DynamoDB table filling up as enquiries are added, so the AWS claim is checkable, not decorative.

## What is honest about it

- No AI is claimed. The pricing and the reply come from fixed rules in the Lambda.
- It does not send email. It drafts the reply; a person sends it.
- One line item in the UI today; the API already accepts a list.
- No customer data beyond what is typed in the demo.

## Links

- Repo: (public GitHub URL, to be added at submission)
- Video: (public YouTube URL, under 3 minutes)
- Live demo: (API Gateway URL from the SAM deploy)

## Build log

- 17 Dec: SAM template, Lambda API with quote pricing and follow-up log, single-page UI, local pricing tests.
- 18 Dec: deploy to AWS, seed the demo data, record the walkthrough.
