import express from "express";
import { fetchUnansweredMessages, sendReply, fetchOrders, fetchActiveListings, testConnection } from "./ebayClient.js";
import { generateReply } from "./openaiClient.js";
import logger from "./logger.js";

const router = express.Router();

router.get("/health", async (req, res) => {
  try {
    const status = await testConnection();
    res.json({ status: "ok", ebay: status });
  } catch (err) {
    logger.error("Health check failed", err);
    res.status(500).json({ status: "error", error: err.message });
  }
});

router.get("/messages", async (req, res) => {
  try {
    const msgs = await fetchUnansweredMessages();
    res.json(msgs);
  } catch (err) {
    logger.error("Error fetching messages", err);
    res.status(500).json({ error: err.message });
  }
});

router.post("/messages/reply", async (req, res) => {
  try {
    const { messageId, recipientId, subject, body, itemId } = req.body;
    if (!recipientId || !subject || !body || !itemId) {
      return res.status(400).json({ error: "Missing fields" });
    }
    const ack = await sendReply({
      recipientId,
      subject,
      body,
      itemId,
      parentMessageId: messageId
    });
    res.json({ ack });
  } catch (err) {
    logger.error("Error sending reply", err);
    res.status(500).json({ error: err.message });
  }
});

router.post("/messages/auto-reply", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Missing message" });
    }
    const aiReply = await generateReply(message);
    res.json({ reply: aiReply });
  } catch (err) {
    logger.error("Error auto-replying", err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/orders", async (req, res) => {
  try {
    const orders = await fetchOrders();
    res.json(orders);
  } catch (err) {
    logger.error("Error fetching orders", err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/listings", async (req, res) => {
  try {
    const listings = await fetchActiveListings();
    res.json(listings);
  } catch (err) {
    logger.error("Error fetching listings", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
