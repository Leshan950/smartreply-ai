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
