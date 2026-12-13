const GRAPH_VERSION = process.env.GRAPH_API_VERSION || "v22.0";

async function sendText(to, body) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    console.warn("WhatsApp credentials are not configured; message not sent.");
    return;
  }

  const response = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "text",
        text: { preview_url: false, body }
      })
    }
  );

  const result = await response.json();
  if (!response.ok) {
    console.error("WhatsApp API error:", result);
  }
  return result;
}

async function handleIncomingMessage(message) {
  if (!message?.from || message.type !== "text") return;

  const text = (message.text?.body || "").trim();
  const normalized = text.toLowerCase();
  let reply;

  if (["مرحبا", "اهلا", "أهلا", "السلام عليكم", "hi", "hello"].includes(normalized)) {
    reply = "أهلاً بيك في GX_ BOT 💚\\nاكتب /menu لعرض الأوامر.";
  } else if (normalized === "/menu" || normalized === "menu") {
    reply = [
      "💚 GX_ BOT — القائمة",
      "/menu — عرض القائمة",
      "/help — المساعدة",
      "/about — معلومات البوت",
      "",
      "المزيد من المميزات ستضاف في المراحل القادمة."
    ].join("\\n");
  } else if (normalized === "/help") {
    reply = "للمساعدة: اكتب /menu لعرض الأوامر المتاحة.";
  } else if (normalized === "/about") {
    reply = "GX_ BOT هو بوت واتساب تجريبي يعمل عبر WhatsApp Cloud API الرسمي.";
  } else {
    reply = "وصلت رسالتك 💚\\nاكتب /menu لعرض الأوامر المتاحة.";
  }

  await sendText(message.from, reply);
}

module.exports = { sendText, handleIncomingMessage };
