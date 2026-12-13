require("dotenv").config();
const express = require("express");
const { handleIncomingMessage } = require("./whatsapp");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;

app.get("/", (_req, res) => {
  res.status(200).send("GX_ BOT is running.");
});

// Meta webhook verification
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

// Incoming WhatsApp events
app.post("/webhook", async (req, res) => {
  // Acknowledge quickly; process the event after responding.
  res.sendStatus(200);
  try {
    const entries = req.body?.entry || [];
    for (const entry of entries) {
      for (const change of entry.changes || []) {
        const value = change.value || {};
        for (const message of value.messages || []) {
          await handleIncomingMessage(message);
        }
      }
    }
  } catch (error) {
    console.error("Webhook processing error:", error.message);
  }
});

app.listen(PORT, () => {
  console.log(`GX_ BOT listening on port ${PORT}`);
});
