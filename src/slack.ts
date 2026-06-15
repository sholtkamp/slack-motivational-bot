import { WebClient } from "@slack/web-api";
import type { Quote } from "./quotes";

let client: WebClient | null = null;

function getClient(): WebClient {
  if (!client) {
    const token = process.env.SLACK_BOT_TOKEN;
    if (!token) {
      throw new Error("SLACK_BOT_TOKEN environment variable is not set");
    }
    client = new WebClient(token);
  }
  return client;
}

export async function sendQuoteToUser(
  userId: string,
  quote: Quote,
): Promise<void> {
  const slack = getClient();

  const dmResponse = await slack.conversations.open({ users: userId });

  if (!dmResponse.ok || !dmResponse.channel?.id) {
    throw new Error(
      `Failed to open DM with user ${userId}: ${dmResponse.error ?? "unknown error"}`,
    );
  }

  const channelId = dmResponse.channel.id;
  const text = `*"${quote.text}"*\n— ${quote.author}`;

  const messageResponse = await slack.chat.postMessage({
    channel: channelId,
    text,
    mrkdwn: true,
  });

  if (!messageResponse.ok) {
    throw new Error(
      `Failed to post message to ${userId}: ${messageResponse.error ?? "unknown error"}`,
    );
  }
}
