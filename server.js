const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Environment Variables (Stored securely on server, never in frontend)
const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || "smartreply_verify_2026";
const WHATSAPP_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN || "";
const DEFAULT_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || "";
const AI_PROVIDER = process.env.AI_PROVIDER || "mock"; // "mock" | "groq" | "gemini"
const AI_API_KEY = process.env.AI_API_KEY || "";

// Isolated Multi-Business Store (Synced with dashboard or seeded on boot)
const businesses = new Map([
  [
    DEFAULT_PHONE_NUMBER_ID || "demo_phone_id",
    {
      id: "biz_1",
      name: "Savanna Grill & Cafe",
      phoneNumberId: DEFAULT_PHONE_NUMBER_ID || "demo_phone_id",
      autoReply: true,
      humanTakeover: false,
      description: "Fresh Kenyan & continental meals, nyama choma, burgers, and fresh juices.",
      products: "Full Chicken + Chips: KES 1,200\nBeef Burger & Fries: KES 650\nNyama Choma (1/2 kg) + Ugali: KES 750\nFresh Passion Juice: KES 200",
      hours: "Daily: 7:30 AM – 10:00 PM",
      location: "Kenyatta Highway, Thika • Delivery within 5km at KES 100",
      payment: "M-Pesa Till Number: 548291 or Cash",
      instructions: "Reply politely in English or Kiswahili. State exact prices. Never invent unlisted items."
    }
  ]
]);

const conversations = new Map();

// Health Check Endpoint
app.get("/", (req, res) => {
  res.json({
    status: "online",
    service: "SmartReply AI Backend",
    aiProvider: AI_PROVIDER,
    whatsappConfigured: Boolean(WHATSAPP_TOKEN && DEFAULT_PHONE_NUMBER_ID)
  });
});

// 1. Meta WhatsApp Webhook Verification (GET)
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("Meta Webhook verified successfully.");
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});
// 2. Receive Incoming WhatsApp Messages (POST)
app.post("/webhook", async (req, res) => {
  try {
    const entry = req.body?.entry?.[0];
    const changes = entry?.changes?.[0];
    const value = changes?.value;
    const message = value?.messages?.[0];

    // Always acknowledge Meta quickly with 200 OK
    if (!message || message.type !== "text") {
      return res.sendStatus(200);
    }

    const phoneNumberId = value.metadata?.phone_number_id;
    const customerPhone = message.from;
    const incomingText = message.text.body.trim();

    const biz = businesses.get(phoneNumberId) || businesses.get(DEFAULT_PHONE_NUMBER_ID || "demo_phone_id");
    if (!biz) return res.sendStatus(200);

    // Save isolated conversation history
    const chatKey = `${biz.id}:${customerPhone}`;
    const history = conversations.get(chatKey) || [];
    history.push({ sender: "customer", text: incomingText, time: new Date().toISOString() });
    conversations.set(chatKey, history);

    // Respect auto-reply & human takeover switches
    if (!biz.autoReply || biz.humanTakeover) {
      return res.sendStatus(200);
    }

    const aiReply = await generateAIReply(biz, incomingText);
    history.push({ sender: "ai", text: aiReply, time: new Date().toISOString() });

    await sendWhatsAppText(phoneNumberId, customerPhone, aiReply);
    return res.sendStatus(200);
  } catch (err) {
    console.error("Webhook processing error:", err.message);
    return res.sendStatus(200);
  }
});

// 3. Configurable AI Engine (Mock Free Mode + Real LLM Providers)
async function generateAIReply(biz, userText) {
  if (AI_PROVIDER === "groq" && AI_API_KEY) {
    const prompt = buildSystemPrompt(biz);
    const resp = await fetch("https://groq.com", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${AI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          { role: "system", content: prompt },
          { role: "user", content: userText }
        ],
        temperature: 0.3
      })
    });
    const data = await resp.json();
    if (data.choices?.[0]?.message?.content) {
      return data.choices[0].message.content.trim();
    }
  }

  // Built-in Zero-Cost Mock AI Fallback (English + Kiswahili)
  const q = userText.toLowerCase();
  const isSwahili = /(habari|mambo|niaje|bei|ngapi|mnauza|wapi|lipa|mpesa|asante|saa|fungua)/.test(q);

  if (/(human|manager|agent|mtu|meneja)/.test(q)) {
    return isSwahili
      ? `Sawa! Nimemjulisha msimamizi wa ${biz.name} atakupigia au kukujibu hapa hivi karibuni.`
      : `Understood! I have alerted a human team member at ${biz.name} to assist you shortly.`;
  }
  if (/(price|cost|menu|sell|offer|bei|ngapi|mnauza)/.test(q)) {
    return isSwahili
      ? `Huduma na bei zetu katika *${biz.name}*:\n\n${biz.products}\n\nUngependa kuagiza?`
      : `Here are our products and exact prices at *${biz.name}*:\n\n${biz.products}\n\nWould you like to place an order?`;
  }
  if (/(hour|open|close|time|saa|fungua)/.test(q)) {
    return isSwahili
      ? `*${biz.name}* tunafungua: ${biz.hours}`
      : `Our opening hours at *${biz.name}* are: ${biz.hours}`;
  }
  if (/(where|location|deliver|pay|mpesa|wapi|lipa)/.test(q)) {
    return isSwahili
      ? `📍 Mahali: ${biz.location}\n💳 Malipo: ${biz.payment}`
      : `📍 Location & Delivery: ${biz.location}\n💳 Payment: ${biz.payment}`;
  }

  return isSwahili
    ? `Karibu *${biz.name}*! ${biz.description}\nUliza kuhusu *bei*, *saa za kazi*, au *malipo*, au sema *"talk to human"*.`
    : `Welcome to *${biz.name}*! ${biz.description}\nAsk about our *prices*, *opening hours*, or *payment & delivery*, or type *"talk to human"*.`;
}

function buildSystemPrompt(biz) {
  return `You are the official WhatsApp customer service AI for ${biz.name}.
Description: ${biz.description}
Products & Exact Prices:\n${biz.products}
Opening Hours: ${biz.hours}
Location & Delivery: ${biz.location}
Payment Methods: ${biz.payment}
Rules: ${biz.instructions}
CRITICAL: Support English and Kiswahili. Never invent prices or items not listed above. If unsure or customer asks for a manager, offer human escalation.`;
}

// 4. Send Reply via Meta Official WhatsApp Cloud API
async function sendWhatsAppText(phoneNumberId, to, bodyText) {
  if (!WHATSAPP_TOKEN || !phoneNumberId) {
    console.log(`[SIMULATED SEND to ${to}]: ${bodyText}`);
    return;
  }

  const url = `https://facebook.com{phoneNumberId}/messages`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${WHATSAPP_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body: bodyText }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("Meta WhatsApp API error:", errText);
  }
}

// 5. Admin API to Sync Business Settings & View Conversations
app.post("/api/businesses", (req, res) => {
  const b = req.body;
  if (!b || !b.phoneNumberId) {
    return res.status(400).json({ error: "phoneNumberId is required" });
  }
  businesses.set(b.phoneNumberId, b);
  res.json({ ok: true, business: b });
});

app.get("/api/conversations/:bizId", (req, res) => {
  const result = [];
  for (const [key, msgs] of conversations.entries()) {
    if (key.startsWith(req.params.bizId + ":")) {
      result.push({ customerPhone: key.split(":")[1], messages: msgs });
    }
  }
  res.json(result);
});

app.listen(PORT, () => {
  console.log(`SmartReply AI Server running on port ${PORT}`);
});
