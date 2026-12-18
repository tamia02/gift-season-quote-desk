import { DynamoDBClient, CreateTableCommand, ListTablesCommand } from "@aws-sdk/client-dynamodb";
const c = new DynamoDBClient({ endpoint: "http://localhost:8000" });
const t = await c.send(new ListTablesCommand({}));
if (!t.TableNames.includes("quote-desk")) {
  await c.send(new CreateTableCommand({
    TableName: "quote-desk",
    BillingMode: "PAY_PER_REQUEST",
    AttributeDefinitions: [{ AttributeName: "id", AttributeType: "S" }],
    KeySchema: [{ AttributeName: "id", KeyType: "HASH" }],
  }));
  console.log("table created");
} else console.log("table exists");
