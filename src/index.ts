import "dotenv/config";
import { schedule } from "node-cron";
import { readFileSync } from "fs";
import { join } from "path";
import { fetchRandomQuote } from "./quotes";
import { sendQuoteToUser } from "./slack";

interface Recipient {
  userId: string;
  name: string;
}

function loadRecipients(): Recipient[] {
  const configPath = join(__dirname, "..", "config", "recipients.json");
  const raw = readFileSync(configPath, "utf-8");
  const parsed = JSON.parse(raw) as unknown;

  if (!Array.isArray(parsed)) {
    throw new Error("config/recipients.json must be an array");
  }

  return parsed as Recipient[];
}

async function sendMotivationalQuotes(): Promise<void> {
  console.log(
    `[${new Date().toISOString()}] Running scheduled quote delivery...`,
  );

  const recipients = loadRecipients();

  if (recipients.length === 0) {
    console.log("No recipients configured, skipping.");
    return;
  }

  const quote = await fetchRandomQuote();
  console.log(`Fetched quote: "${quote.text}" — ${quote.author}`);

  const results = await Promise.allSettled(
    recipients.map(async (recipient) => {
      await sendQuoteToUser(recipient.userId, quote);
      console.log(`Sent quote to ${recipient.name} (${recipient.userId})`);
    }),
  );

  const failures = results.filter((r) => r.status === "rejected");
  if (failures.length > 0) {
    for (const failure of failures) {
      console.error(
        "Failed to send quote:",
        (failure as PromiseRejectedResult).reason,
      );
    }
  }
}

// Schedule: every 5 minutes (change to your preferred cron expression)
// Examples: "0 9 * * 1-5" = Mon-Fri at 9:00am
const cronExpression = process.env.CRON_SCHEDULE ?? "*/5 * * * *";

console.log(`Starting Slack Motivational Bot (schedule: ${cronExpression})`);

schedule(cronExpression, () => {
  sendMotivationalQuotes().catch((err: unknown) => {
    console.error("Unexpected error during quote delivery:", err);
  });
});

// Also send immediately on startup
sendMotivationalQuotes().catch((err: unknown) => {
  console.error("Startup quote delivery failed:", err);
});
