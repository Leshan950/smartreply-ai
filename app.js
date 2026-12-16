const STORAGE_KEY = "smartreply_ai_demo_v1";

const DEFAULT_DATA = {
  activeBusinessId: "biz_1",
  role: "admin",
  businesses: [
    {
      id: "biz_1",
      name: "Savanna Grill & Cafe",
      category: "Restaurant / Cafe",
      phone: "+254 711 200 300",
      autoReply: true,
      humanTakeover: false,
      description: "Fresh Kenyan & continental meals, nyama choma, burgers, and fresh juices.",
      products: "Full Chicken + Chips: KES 1,200\nBeef Burger & Fries: KES 650\nNyama Choma (1/2 kg) + Ugali: KES 750\nFresh Passion / Mango Juice: KES 200\nMasala Tea: KES 120",
      hours: "Daily: 7:30 AM – 10:00 PM",
      location: "Kenyatta Highway, Ground Floor • Delivery within 5km at KES 100",
      payment: "M-Pesa Till Number: 548291, Cash, Card",
      instructions: "Greet warmly in English or Kiswahili. Always state exact menu prices. Never invent dishes not listed.",
      messages: [
        { sender: "ai", text: "Karibu Savanna Grill & Cafe! 👋 Ask me about our menu, prices, opening hours, or delivery.", time: "10:00 AM" }
      ]
    },
    {
      id: "biz_2",
      name: "GlowUp Salon & Barbershop",
      category: "Salon & Barbershop",
      phone: "+254 722 400 500",
      autoReply: true,
      humanTakeover: false,
      description: "Modern hair styling, braiding, executive haircuts, facials, and nail care.",
      products: "Executive Men's Haircut + Wash: KES 500\nBeard Trim & Lineup: KES 250\nKnotless Braids (Medium): KES 2,500\nGel Manicure: KES 1,000\nDeep Cleansing Facial: KES 1,500",
      hours: "Mon – Sun: 8:00 AM – 8:30 PM",
      location: "Commercial Street, 1st Floor • Home service available on booking",
      payment: "M-Pesa Paybill 247247 (Acc: 901122) or Cash",
      instructions: "Be friendly and stylish. Offer to book an appointment time if customer asks for a service.",
      messages: [
        { sender: "ai", text: "Hello! Welcome to GlowUp Salon & Barbershop ✨ How can we help you look your best today?", time: "10:05 AM" }
      ]
    },
    {
      id: "biz_3",
      name: "PrimeTech Electronics",
      category: "Electronics Shop",
      phone: "+254 733 600 700",
      autoReply: true,
      humanTakeover: false,
      description: "Genuine smartphones, laptops, chargers, earbuds, and phone repair services.",
      products: "Samsung Galaxy A15 (128GB): KES 19,500\nRedmi Note 13 (256GB): KES 24,000\n20W Fast Type-C Charger: KES 1,200\nWireless Earbuds Pro: KES 2,800\nScreen Replacement (Most Models): From KES 3,500",
      hours: "Mon – Sat: 8:30 AM – 7:00 PM (Closed Sunday)",
      location: "Town Center Plaza, Shop B4 • Countrywide parcel delivery",
      payment: "M-Pesa Till 883920 or Bank Transfer",
      instructions: "Confirm warranty (12 months on phones). Never quote prices for unlisted models—escalate to technician.",
      messages: [
        { sender: "ai", text: "Welcome to PrimeTech Electronics! 📱 Ask about phone prices, accessories, or repairs.", time: "10:10 AM" }
      ]
    }
  ]
};

let state = loadState();

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DEFAULT_DATA));
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getActiveBusiness() {
  return state.businesses.find(b => b.id === state.activeBusinessId) || state.businesses[0];
}

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function switchView(viewName) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById("view-" + viewName).classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });
  renderAll();
}

function switchRole() {
  state.role = document.getElementById("roleSelect").value;
  saveState();
  renderAll();
}

function selectBusiness(id) {
  state.activeBusinessId = id;
  saveState();
  renderAll();
}

function renderAll() {
  const biz = getActiveBusiness();
  const isAdmin = state.role === "admin";

  const select = document.getElementById("activeBusinessSelect");
  select.innerHTML = state.businesses.map(b =>
    `<option value="${b.id}" ${b.id === biz.id ? "selected" : ""}>${b.name}</option>`
  ).join("");

  document.getElementById("roleSelect").value = state.role;
  document.getElementById("dashHeading").textContent = isAdmin ? "Agency Command Center" : `${biz.name} Portal`;
  document.getElementById("dashSub").textContent = isAdmin
    ? "Overview of all client WhatsApp AI assistants"
    : "Manage your business chatbot, products, and customer chats";
  document.getElementById("adminPitchCard").style.display = isAdmin ? "block" : "none";
  document.getElementById("addBusinessCard").style.display = isAdmin ? "block" : "none";

  const totalMsgs = state.businesses.reduce((sum, b) => sum + b.messages.length, 0);
  const activeBots = state.businesses.filter(b => b.autoReply).length;
  document.getElementById("stat1Label").textContent = isAdmin ? "Total Businesses" : "Workspace Status";
  document.getElementById("stat1Val").textContent = isAdmin ? state.businesses.length : "1 Active";
  document.getElementById("stat2Val").textContent = isAdmin ? activeBots : (biz.autoReply ? "ON" : "OFF");
  document.getElementById("stat3Val").textContent = isAdmin ? totalMsgs : biz.messages.length;

  const pill = document.getElementById("botStatusPill");
  if (biz.humanTakeover) {
    pill.textContent = "Human Takeover";
    pill.className = "status-pill status-paused";
  } else if (biz.autoReply) {
    pill.textContent = "AI Active";
    pill.className = "status-pill status-online";
  } else {
    pill.textContent = "AI Paused";
    pill.className = "status-pill status-paused";
  }

  document.getElementById("dashBizSummary").textContent =
    `${biz.category} • WhatsApp: ${biz.phone} • ${biz.description}`;
  document.getElementById("autoReplyToggle").checked = biz.autoReply;

  const listEl = document.getElementById("businessList");
  const visibleBusinesses = isAdmin ? state.businesses : [biz];
  listEl.innerHTML = visibleBusinesses.map(b => `
    <div class="card">
      <div class="card-header">
        <span class="card-title">${b.name}</span>
        <span class="status-pill ${b.autoReply ? "status-online" : "status-paused"}">
          ${b.autoReply ? "Bot Active" : "Paused"}
        </span>
      </div>
      <div style="font-size:0.82rem; color:var(--text-muted); margin-bottom:10px;">
        ${b.category} • ${b.phone}
      </div>
      <div style="display:flex; gap:8px;">
        <button class="btn btn-primary btn-sm" onclick="openBusinessDemo('${b.id}')">Open Demo Chat</button>
        <button class="btn btn-outline btn-sm" onclick="openBusinessTrain('${b.id}')">Edit Info</button>
      </div>
    </div>
  `).join("");

  document.getElementById("trainBizName").textContent = biz.name;
  document.getElementById("trainDesc").value = biz.description;
  document.getElementById("trainProducts").value = biz.products;
  document.getElementById("trainHours").value = biz.hours;
  document.getElementById("trainLocation").value = biz.location;
  document.getElementById("trainPayment").value = biz.payment;
  document.getElementById("trainInstructions").value = biz.instructions;

  document.getElementById("waHeaderName").textContent = biz.name;
  document.getElementById("waAvatar").textContent = biz.name.substring(0, 2).toUpperCase();
  document.getElementById("takeoverBtn").textContent = biz.humanTakeover ? "Resume AI Bot" : "Take Over Chat";
  document.getElementById("takeoverHint").textContent = biz.humanTakeover
    ? "AI is PAUSED — you are replying manually as human staff"
    : "AI is currently replying automatically";

  renderChatMessages(biz);
}
function renderChatMessages(biz) {
  const box = document.getElementById("waMessages");
  box.innerHTML = biz.messages.map(m => {
    const cls = m.sender === "customer" ? "msg-customer" : (m.sender === "human" ? "msg-human" : "msg-ai");
    const label = m.sender === "customer" ? "Customer" : (m.sender === "human" ? "Human Agent" : "SmartReply AI");
    return `
      <div class="msg ${cls}">
        <div>${m.text.replace(/\n/g, "<br/>")}</div>
        <div class="msg-meta">${label} • ${m.time}</div>
      </div>
    `;
  }).join("");
  box.scrollTop = box.scrollHeight;
}

function toggleAutoReply() {
  const biz = getActiveBusiness();
  biz.autoReply = document.getElementById("autoReplyToggle").checked;
  saveState();
  renderAll();
}

function toggleHumanTakeover() {
  const biz = getActiveBusiness();
  biz.humanTakeover = !biz.humanTakeover;
  biz.messages.push({
    sender: "ai",
    text: biz.humanTakeover
      ? "⏸️ Human takeover activated. Automatic AI replies are paused."
      : "▶️ Automatic AI replies resumed.",
    time: nowTime()
  });
  saveState();
  renderAll();
}

function openBusinessDemo(id) {
  state.activeBusinessId = id;
  saveState();
  switchView("demo");
}

function openBusinessTrain(id) {
  state.activeBusinessId = id;
  saveState();
  switchView("training");
}

function createBusiness() {
  const name = document.getElementById("newBizName").value.trim();
  const category = document.getElementById("newBizCategory").value;
  const phone = document.getElementById("newBizPhone").value.trim() || "+254 700 000 000";

  if (!name) {
    alert("Please enter a business name.");
    return;
  }

  const newBiz = {
    id: "biz_" + Date.now(),
    name,
    category,
    phone,
    autoReply: true,
    humanTakeover: false,
    description: `Trusted ${category} serving customers with quality products and fast support.`,
    products: "Standard Service / Item 1: KES 500\nPremium Service / Item 2: KES 1,500",
    hours: "Mon – Sat: 8:00 AM – 7:00 PM",
    location: "Main Town Center • Delivery available",
    payment: "M-Pesa Till or Cash",
    instructions: "Reply politely in English or Kiswahili. Never invent unlisted prices.",
    messages: [
      { sender: "ai", text: `Habari! Welcome to ${name} 👋 How can I assist you today?`, time: nowTime() }
    ]
  };

  state.businesses.push(newBiz);
  state.activeBusinessId = newBiz.id;
  document.getElementById("newBizName").value = "";
  document.getElementById("newBizPhone").value = "";
  saveState();
  alert(`${name} created! Now let's customize its training info.`);
  switchView("training");
}

function saveTraining() {
  const biz = getActiveBusiness();
  biz.description = document.getElementById("trainDesc").value.trim();
  biz.products = document.getElementById("trainProducts").value.trim();
  biz.hours = document.getElementById("trainHours").value.trim();
  biz.location = document.getElementById("trainLocation").value.trim();
  biz.payment = document.getElementById("trainPayment").value.trim();
  biz.instructions = document.getElementById("trainInstructions").value.trim();
  saveState();
  alert(`AI Knowledge updated for ${biz.name}! Try chatting with it in WA Demo.`);
  switchView("demo");
}

function generateMockAIReply(biz, userText) {
  const q = userText.toLowerCase();
  const isSwahili = /(habari|mambo|niaje|bei|ngapi|mnauza|wapi|lipa|mpesa|asante|saa|fungua|huduma)/.test(q);

  if (/(human|manager|person|agent|mtu|meneja|speak to someone)/.test(q)) {
    return isSwahili
      ? `Sawa! Nimemjulisha msimamizi wa ${biz.name} atakupigia au kukujibu hapa hivi karibuni. Unaweza pia kupiga simu kupitia ${biz.phone}.`
      : `I understand! I have flagged this chat for a human team member at ${biz.name}. Someone will assist you shortly, or you can call ${biz.phone}.`;
  }

  if (/(price|cost|menu|sell|offer|product|service|bei|ngapi|mnauza|bidhaa|huduma)/.test(q)) {
    return isSwahili
      ? `Hizi hapa ni huduma na bei zetu katika *${biz.name}*:\n\n${biz.products}\n\nUngependa kuagiza au kuuliza swali lingine?`
      : `Here are our current products/services and exact prices at *${biz.name}*:\n\n${biz.products}\n\nWould you like to place an order or book?`;
  }

  if (/(hour|open|close|time|when|saa|fungua|funga|muda)/.test(q)) {
    return isSwahili
      ? `*${biz.name}* tunafungua:\n🕒 ${biz.hours}\n\nKaribu sana!`
      : `Our opening hours at *${biz.name}* are:\n🕒 ${biz.hours}\n\nLet me know if you'd like to visit or order!`;
  }

  if (/(where|location|deliver|delivery|pay|payment|mpesa|till|wapi|lipa|malipo)/.test(q)) {
    return isSwahili
      ? `📍 *Mahali & Delivery:* ${biz.location}\n💳 *Malipo:* ${biz.payment}\n\nTunaweza kukusaidiaje zaidi?`
      : `📍 *Location & Delivery:* ${biz.location}\n💳 *Payment Methods:* ${biz.payment}\n\nHow else can I assist you today?`;
  }

  if (/(hi|hello|hey|habari|mambo|niaje|good morning|good afternoon)/.test(q)) {
    return isSwahili
      ? `Habari! Karibu *${biz.name}* 😊 ${biz.description}\n\nUnaweza kuniuliza kuhusu *bei*, *saa za kazi*, au *mahali tulipo*.`
      : `Hello! Welcome to *${biz.name}* 😊 ${biz.description}\n\nFeel free to ask about our *prices*, *opening hours*, or *delivery & payment*!`;
  }

  return isSwahili
    ? `Asante kwa kuwasiliana na *${biz.name}*. Ili nisikupatie taarifa zisizo sahihi, naomba uulize kuhusu *bei za bidhaa*, *saa za kazi*, au *malipo*, au sema *"talk to human"* nikukutanishe na mhudumu wetu.`
    : `Thank you for messaging *${biz.name}*! To make sure I give you accurate details, could you clarify if you're asking about our *prices*, *opening hours*, or *location/payment*? You can also type *"talk to human"* to reach our staff.`;
}

function sendQuickMsg(text) {
  document.getElementById("chatInput").value = text;
  sendCustomerMessage();
}

function sendCustomerMessage() {
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;

  const biz = getActiveBusiness();
  input.value = "";

  if (biz.humanTakeover) {
    biz.messages.push({ sender: "human", text, time: nowTime() });
    saveState();
    renderChatMessages(biz);
    return;
  }

  biz.messages.push({ sender: "customer", text, time: nowTime() });
  saveState();
  renderChatMessages(biz);

  if (!biz.autoReply) return;

  setTimeout(() => {
    const reply = generateMockAIReply(biz, text);
    biz.messages.push({ sender: "ai", text: reply, time: nowTime() });
    saveState();
    renderAll();
  }, 500);
}

function clearChat() {
  const biz = getActiveBusiness();
  biz.messages = [
    { sender: "ai", text: `Demo chat reset for ${biz.name}. Ask me anything!`, time: nowTime() }
  ];
  saveState();
  renderAll();
}

function updateProviderNote() {
  const val = document.getElementById("aiProviderSelect").value;
  const note = document.getElementById("providerNote");
  if (val === "mock") {
    note.textContent = "Currently running locally on your device with zero external API keys. Perfect for free client demos.";
  } else {
    note.textContent = "Backend-Ready Mode: In Stage 2, we will place your API key inside your Node.js server (.env file) so it is never exposed in the browser.";
  }
}

function resetAllData() {
  if (confirm("Are you sure you want to delete all demo data and reset SmartReply AI?")) {
    localStorage.removeItem(STORAGE_KEY);
    state = loadState();
    renderAll();
    alert("Platform data has been reset.");
  }
}

renderAll();
