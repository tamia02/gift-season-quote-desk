import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { randomUUID } from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  ScanCommand,
  GetCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.QUOTE_TABLE || "quote-desk";
const HERE = dirname(fileURLToPath(import.meta.url));

const RUSH_RATE = 0.08; // festive rush surcharge
const VALID_DAYS = 7;
const FOLLOW_UP_DAYS = 2;

const json = (statusCode, body) => ({
  statusCode,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
});

const day = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);

function priceQuote(items, rush) {
  const lines = items.map((it) => {
    const qty = Number(it.qty);
    const unitPrice = Number(it.unitPrice);
    if (!Number.isFinite(qty) || qty <= 0) throw new Error(`Bad quantity for ${it.description}`);
    if (!Number.isFinite(unitPrice) || unitPrice < 0) throw new Error(`Bad price for ${it.description}`);
    return { description: String(it.description).slice(0, 120), qty, unitPrice, lineTotal: qty * unitPrice };
  });
  if (lines.length === 0) throw new Error("At least one line item is required");

  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const rushFee = rush ? Math.round(subtotal * RUSH_RATE * 100) / 100 : 0;
  const total = Math.round((subtotal + rushFee) * 100) / 100;
  return { lines, subtotal, rushFee, total };
}

function draftReply({ customer, lines, subtotal, rushFee, total, validUntil, rush }) {
  const linesText = lines
    .map((l) => `- ${l.description}: ${l.qty} x $${l.unitPrice} = $${l.lineTotal.toFixed(2)}`)
    .join("\n");
  const rushLine = rush ? `\nFestive rush handling (${Math.round(RUSH_RATE * 100)}%): $${rushFee.toFixed(2)}` : "";
  return `Hi ${customer},

Thanks for the enquiry. Here is the quote for the winter order:

${linesText}
Subtotal: $${subtotal.toFixed(2)}${rushLine}
Total: $${total.toFixed(2)}

This quote holds until ${validUntil}. If you confirm by then, we can start straight away.

Best,
The team`;
}

async function listEnquiries() {
  const res = await ddb.send(new ScanCommand({ TableName: TABLE }));
  const items = (res.Items || []).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const open = items.filter((i) => i.status !== "closed");
  const valueQuoted = items.reduce((s, i) => s + (i.total || 0), 0);
  const awaitingReply = items.filter((i) => i.status === "quoted").length;
  const dueFollowUp = open.filter((i) => i.followUpOn && i.followUpOn <= day(new Date())).length;
  return { items, summary: { count: items.length, awaitingReply, dueFollowUp, valueQuoted } };
}

export const handler = async (event) => {
  const method = event.requestContext?.http?.method || "GET";
  const path = event.rawPath || "/";

  try {
    if (method === "GET" && (path === "/" || path === "/index.html")) {
      const html = await readFile(join(HERE, "public", "index.html"), "utf8");
      return { statusCode: 200, headers: { "content-type": "text/html; charset=utf-8" }, body: html };
    }

    if (method === "GET" && path === "/api/enquiries") {
      return json(200, await listEnquiries());
    }

    if (method === "POST" && path === "/api/enquiries") {
      const body = JSON.parse(event.body || "{}");
      const customer = String(body.customer || "").trim().slice(0, 80);
      if (!customer) return json(400, { error: "Customer name is required" });
      const rush = Boolean(body.rush);
      const priced = priceQuote(body.items || [], rush);
      const now = new Date();
      const validUntil = day(addDays(now, VALID_DAYS));
      const followUpOn = day(addDays(now, FOLLOW_UP_DAYS));
      const item = {
        id: randomUUID(),
        quoteNo: `QD-${day(now).replace(/-/g, "")}-${Math.floor(Math.random() * 9000 + 1000)}`,
        customer,
        channel: String(body.channel || "email").slice(0, 20),
        rush,
        ...priced,
        validUntil,
        followUpOn,
        status: "quoted",
        createdAt: now.toISOString(),
        followUps: [],
      };
      item.reply = draftReply(item);
      await ddb.send(new PutCommand({ TableName: TABLE, Item: item }));
      return json(201, item);
    }

    const followMatch = path.match(/^\/api\/enquiries\/([^/]+)\/followup$/);
    if (method === "POST" && followMatch) {
      const id = decodeURIComponent(followMatch[1]);
      const body = JSON.parse(event.body || "{}");
      const note = String(body.note || "").trim().slice(0, 300);
      if (!note) return json(400, { error: "A follow-up note is required" });
      const existing = await ddb.send(new GetCommand({ TableName: TABLE, Key: { id } }));
      if (!existing.Item) return json(404, { error: "Enquiry not found" });
      const at = new Date().toISOString();
      await ddb.send(
        new UpdateCommand({
          TableName: TABLE,
          Key: { id },
          UpdateExpression:
            "SET followUps = list_append(if_not_exists(followUps, :empty), :entry), #s = :status, followUpOn = :next",
          ExpressionAttributeNames: { "#s": "status" },
          ExpressionAttributeValues: {
            ":entry": [{ at, note }],
            ":status": "followed_up",
            ":next": day(addDays(new Date(), FOLLOW_UP_DAYS)),
            ":empty": [],
          },
        })
      );
      return json(200, { id, status: "followed_up", note, at });
    }

    return json(404, { error: "Not found" });
  } catch (err) {
    return json(400, { error: err.message || "Request failed" });
  }
};
