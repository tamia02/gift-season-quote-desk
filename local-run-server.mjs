import http from "node:http";
import { readFile } from "node:fs/promises";
import { handler } from "./index.mjs";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";

const PORT = 8099;
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ endpoint: "http://localhost:8000" }));

function v2(method, path, body) {
  return {
    version: "2.0",
    rawPath: path,
    requestContext: { http: { method, path } },
    body: body ? JSON.stringify(body) : null,
  };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname === "/debug/table") {
      const data = await ddb.send(new ScanCommand({ TableName: "quote-desk" }));
      const money = (n) => "$" + Number(n).toFixed(2);
      const rows = (data.Items || []).map((i) => `<tr><td>${i.quoteNo}</td><td>${i.customer}</td><td>${money(i.total)}</td><td>${i.status}</td><td>${i.followUpOn}</td></tr>`).join("");
      res.writeHead(200, { "content-type": "text/html" });
      res.end(`<!doctype html><meta charset=utf-8><style>body{font-family:ui-sans-serif,system-ui;margin:24px;color:#12211c}td,th{padding:8px 12px;border-bottom:1px solid #dfe7e3;text-align:left;font-size:14px}h1{font-size:20px}</style><h1>DynamoDB Local &mdash; table quote-desk</h1><p style="color:#5b6b64">Read straight from the DynamoDB table on localhost:8000 (DynamoDB Local), not from the page.</p><table><tr><th>Quote</th><th>Customer</th><th>Total</th><th>Status</th><th>Follow-up</th></tr>${rows}</table>`);
      return;
    }
    let body = null;
    if (req.method === "POST") {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};
    }
    const out = await handler(v2(req.method, url.pathname, body));
    res.writeHead(out.statusCode, out.headers || { "content-type": "application/json" });
    res.end(out.body);
  } catch (e) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: e.message }));
  }
});
server.listen(PORT, () => console.log("listening on", PORT));
