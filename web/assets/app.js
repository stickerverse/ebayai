const qs = (s) => document.querySelector(s);
async function api(path, opts = {}) {
  const headers = opts.headers || {};
  const options = Object.assign({ credentials: "include", headers }, opts);
  const res = await fetch(`/api${path}`, options);
  return res.json();
}
async function sessionCheck() {
  try {
    const r = await fetch("/api/auth/check", { credentials: "include" });
    if (!r.ok) return false;
    const j = await r.json();
    return j.ok && j.authenticated;
  } catch (e) {
    return false;
  }
}
async function showAppIfAuthenticated() {
  const ok = await sessionCheck();
  if (ok) {
    qs("#login-modal").classList.add("hidden");
    qs("#app-content").classList.remove("hidden");
    qs("#logout-btn").classList.remove("hidden");
    loadMessages();
    loadGrade();
    loadStats();
  } else {
    qs("#login-modal").classList.remove("hidden");
    qs("#app-content").classList.add("hidden");
    qs("#logout-btn").classList.add("hidden");
  }
}
async function doLogin() {
  const username = qs("#login-username").value || "";
  const password = qs("#login-password").value || "";
  qs("#login-error").classList.add("hidden");
  try {
    const r = await fetch("/api/auth/login", { method: "POST", credentials: "include", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ username, password }) });
    const j = await r.json();
    if (j.ok) {
      qs("#login-username").value = "";
      qs("#login-password").value = "";
      showAppIfAuthenticated();
      return;
    }
    qs("#login-error").textContent = j.error || "Login failed";
    qs("#login-error").classList.remove("hidden");
  } catch (e) {
    qs("#login-error").textContent = "Login request failed";
    qs("#login-error").classList.remove("hidden");
  }
}
async function doLogout() {
  await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
  showAppIfAuthenticated();
}
async function loadMessages() {
  const wrap = qs("#messages");
  wrap.innerHTML = "Loading...";
  const r = await api("/messages");
  if (!r.ok) { wrap.innerHTML = "Failed to load messages"; return; }
  const list = r.messages || [];
  if (list.length === 0) { wrap.innerHTML = "<div class='text-sm text-gray-500'>No unanswered messages</div>"; return; }
  wrap.innerHTML = "";
  for (const m of list) {
    const el = document.createElement("div");
    el.className = "border rounded p-3 bg-gray-50";
    el.innerHTML = `<div class="flex justify-between items-start"><div><div class="font-medium">${escapeHtml(m.sender || "Unknown")}</div><div class="text-xs text-gray-500">${escapeHtml(m.subject || "")}</div></div><div class="space-x-1"><button data-id="${m.id}" class="reply-btn px-2 py-1 text-xs bg-blue-600 text-white rounded">Reply</button></div></div><div class="mt-2 text-sm text-gray-700">${escapeHtml(m.body || "")}</div>`;
    wrap.appendChild(el);
  }
  document.querySelectorAll(".reply-btn").forEach(btn => btn.addEventListener("click", (e) => {
    const id = e.currentTarget.getAttribute("data-id");
    const msg = list.find(x => x.id === id);
    if (!msg) return;
    qs("#ai-reply").value = "";
    qs("#store-instructions").value = "";
    qs("#ai-reply").dataset.recipient = msg.sender;
    qs("#ai-reply").dataset.subject = msg.subject || "Re: Your question";
    qs("#ai-reply").dataset.itemId = msg.itemId || "";
    qs("#ai-reply").dataset.messageId = msg.id;
    qs("#ai-reply").value = `Customer said: ${msg.body}\n\nCompose reply here or click Generate Reply.`;
  }));
}
function escapeHtml(s) {
  if (!s) return "";
  return String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
}
qs("#refresh-messages").addEventListener("click", loadMessages);
qs("#refresh").addEventListener("click", async ()=>{ loadMessages(); loadGrade(); loadStats(); });
qs("#test-conn").addEventListener("click", async ()=> {
  const r = await api("/test-connection");
  alert(JSON.stringify(r));
});
qs("#generate").addEventListener("click", async ()=> {
  const customerMessage = qs("#ai-reply").value || "";
  const storeInstructions = qs("#store-instructions").value || "";
  if (!customerMessage) { alert("No customer message to generate from"); return; }
  qs("#ai-reply").value = "Generating...";
  const r = await api("/generate-reply", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ customerMessage, storeInstructions }) });
  if (r.ok) qs("#ai-reply").value = r.reply || "";
  else qs("#ai-reply").value = "Failed to generate reply";
});
qs("#send").addEventListener("click", async ()=> {
  const recipient = qs("#ai-reply").dataset.recipient;
  const subject = qs("#ai-reply").dataset.subject || "Re: Question";
  const messageId = qs("#ai-reply").dataset.messageId;
  const itemId = qs("#ai-reply").dataset.itemId;
  const reply = qs("#ai-reply").value || "";
  if (!recipient || !reply) { alert("Missing recipient or reply"); return; }
  const r = await api("/reply", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ recipientId: recipient, subject, reply, itemId, parentMessageId: messageId }) });
  if (r.ok) { alert("Reply sent"); loadMessages(); loadGrade(); } else { alert("Failed to send reply: " + (r.error || "")); }
});
async function loadGrade() {
  const r = await api("/grade");
  if (!r.ok) { qs("#grade").textContent = "--"; qs("#improvements").textContent = ""; return; }
  qs("#grade").textContent = r.grade + " (" + r.score + ")";
  qs("#improvements").textContent = r.improvements ? r.improvements.join("; ") : "";
}
async function loadStats() {
  const o = await api("/orders");
  const i = await api("/inventory");
  const msg = await api("/messages");
  const statEl = qs("#stats");
  statEl.innerHTML = "";
  statEl.innerHTML += `<div>Total orders (30d): ${Array.isArray(o.orders)?o.orders.length:0}</div>`;
  statEl.innerHTML += `<div>Active listings: ${Array.isArray(i.items)?i.items.length:0}</div>`;
  statEl.innerHTML += `<div>Unanswered messages: ${Array.isArray(msg.messages)?msg.messages.length:0}</div>`;
}
qs("#login-btn").addEventListener("click", doLogin);
qs("#logout-btn").addEventListener("click", doLogout);
window.addEventListener("load", ()=>{ showAppIfAuthenticated(); });
