# Gift-Season Quote Desk - Winter Hacks 2026 submission

**Event:** Winter Hacks (Bharat Builds Tour, WeMakeDevs x AWS Builder Center), 17-20 December 2026
**Builder:** Tasmiya Siddiqui (solo)

## The problem

Winter Hacks asks for something that makes winter easier for someone. For a small business, the winter weeks are a rush of order enquiries: gift boxes, hampers, printed cards. Every enquiry needs a price, a reply and a follow-up, and in the rush the follow-up is what gets dropped. That is money earned but never collected.

## The build

Gift-Season Quote Desk does the three boring steps the same way every time:

1. Take the enquiry (customer, channel, line items, whether it is a rush job).
2. Price it: subtotal, an 8% festive rush fee when ticked, a total, a 7-day validity, a quote number, and a follow-up date two days out.
3. Draft the reply the business can send, and keep a follow-up log so the enquiry does not go quiet.

## Where AWS fits

- **API Gateway (HTTP API)** takes the requests from the page.
- **Lambda** (Node 20) prices the quote, drafts the reply and serves the page itself.
- **DynamoDB** stores each enquiry, its quote and its follow-up log.
- **AWS SAM** deploys it: `sam build && sam deploy`. `template.yaml` is the stack.

### What actually ran, and where

The demo video was recorded against the AWS path **run locally**:

- AWS's own **DynamoDB Local** on port 8000, table `quote-desk`, same key schema as the template.
- The **real Lambda handler** from this repo, unchanged, pointed at that local endpoint.
- The same **routes** the HTTP API exposes, served by a small local runner that calls the handler with API Gateway v2 events.
- A `/debug/table` view that reads items straight out of DynamoDB Local, so the data on screen can be checked against the table, not against the page.

**`sam local start-api` was not used: it needs Docker, and the build machine has no Docker.** The runner replaces only the API Gateway container; the handler and the table are the real thing. `LOCAL-RUN.md` has the exact steps.

**Nothing is deployed to AWS.** `sam deploy` has not been run, because AWS console credentials were not available at submission time. Nothing in this entry claims a deployed endpoint.

## Links

- Repo: https://github.com/tamia02/gift-season-quote-desk
- Video: (YouTube, under 3 minutes)
- Static preview of the page (browser mode, no server): https://tamia02.github.io/gift-season-quote-desk/

## What is honest about it

- No AI is claimed. The pricing and the reply come from fixed rules.
- It does not send email. It drafts the reply; a person sends it.
- One line item in the UI today; the Lambda accepts a list.
- No customer data beyond what is typed into the demo.

## Build log

- 17 Dec: SAM template, Lambda API with quote pricing and follow-up log, single-page UI, pricing tests.
- 18 Dec: local AWS run (DynamoDB Local + real handler + same routes), demo video, write-up.
- Deploy: pending AWS credentials.
