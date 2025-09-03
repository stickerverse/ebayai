import OpenAI from "openai";
import config from "./config.js";
import logger from "./logger.js";

const client = new OpenAI({
  apiKey: config.OPENAI_API_KEY
});

export async function generateReply(customerMessage) {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a professional and empathetic eBay store support agent. Always be polite, concise, and solution-oriented."
        },
        {
          role: "user",
          content: customerMessage
        }
      ],
      max_tokens: 250,
      temperature: 0.6
    });

    const reply = response.choices?.[0]?.message?.content?.trim() || "";
    return reply;
  } catch (err) {
    logger.error("OpenAI API error", err && err.message ? err.message : String(err));
    throw err;
  }
}
