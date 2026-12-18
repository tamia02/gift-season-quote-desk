# Running the AWS path locally

`sam local start-api` is the usual way to run this stack on a laptop. It needs Docker, and the machine this was built on has no Docker, so the same routes are served by a small local runner that calls the real Lambda handler with API Gateway v2 events. The handler, the table schema and the routes are the same ones `template.yaml` deploys. What is missing locally is only the API Gateway container.

Nothing here is deployed to AWS. `sam deploy` is the deploy step and it has not been run.

## What runs

| Piece | Locally | On AWS (template.yaml) |
| --- | --- | --- |
| HTTP route | `local-run-server.mjs` on port 8099 | API Gateway HTTP API |
| Handler | the real `index.mjs` from this repo, unchanged | the same file, deployed by SAM |
| Table | DynamoDB Local (AWS's own jar) on port 8000, table `quote-desk` | the `QuoteTable` resource |
| Page | served by the runner at `/` | served by the same handler |

## Steps

```bash
# 1. DynamoDB Local (AWS jar, needs Java 17)
java -Djava.library.path=./DynamoDBLocal_lib -jar DynamoDBLocal.jar -inMemory -port 8000 &

# 2. SDK dependencies for the handler
npm install @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb

# 3. Create the table (same key schema as template.yaml)
export AWS_ACCESS_KEY_ID=local AWS_SECRET_ACCESS_KEY=local AWS_REGION=ap-south-1
export AWS_ENDPOINT_URL_DYNAMODB=http://localhost:8000
node local-run-setup.mjs

# 4. Serve the routes
node local-run-server.mjs      # listening on 8099

# 5. Optional: drive the page and capture frames
npm install puppeteer-core
node local-run-capture.mjs     # writes PNGs to ./frames
```

`GET /debug/table` reads the items straight out of DynamoDB Local, so the data on screen can be checked against the table rather than against the page.

## What the demo video shows

The video was recorded against this local run: the page posting real HTTP requests, the real handler pricing each quote, and `/debug/table` showing the same items in DynamoDB Local, including one `followed_up` status. Deploy status is stated plainly in the video and in `SUBMISSION.md`: written and deployable, not deployed.
