
// Client-side Payment Methods Manager (stores up to 3 methods in localStorage)
// Password for admin: "admin123" (change in code if desired)

// Admin access: hidden 5-click trigger on header (no password)
const STORAGE_KEY = "shop_payment_methods_v1";
const DEFAULT_METHODS = [
  { id: 1, label: "PIX (QR)", type: "qr", link: "", imageBase64: "", active: true },
  { id: 2, label: "PIX Link", type: "link", link: "https://example.com/pix-link", imageBase64: "", active: true },
  { id: 3, label: "Transferência", type: "text", link: "", imageBase64: "", active: false }
];

// Helpers
function saveMethods(m) { localStorage.setItem(STORAGE_KEY, JSON.stringify(m)); }
function loadMethods() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    saveMethods(DEFAULT_METHODS);
    return JSON.parse(JSON.stringify(DEFAULT_METHODS));
  }
  try { return JSON.parse(raw); } catch(e){ saveMethods(DEFAULT_METHODS); return JSON.parse(JSON.stringify(DEFAULT_METHODS)); }
}

function createRadioOption(method) {
  const div = document.createElement("div");
  div.className = "payment-option";
  const input = document.createElement("input");
  input.type = "radio";
  input.name = "payment-method";
  input.value = method.id;
  input.checked = method.active && method.id === methods.find(m=>m.active)?.id;
  input.addEventListener("change", ()=>renderPaymentDetails(method.id));
  const label = document.createElement("div");
  label.innerHTML = `<strong>${method.label}</strong> <div style="font-size:12px;color:#555">${method.type.toUpperCase()}</div>`;
  div.appendChild(input);
  div.appendChild(label);
  return div;
}

function renderPaymentOptions() {
  const container = document.getElementById("payment-options");
  container.innerHTML = "";
  methods.filter(m=>m.active).forEach(m => container.appendChild(createRadioOption(m)));
  // if none active show message
  if (methods.filter(m=>m.active).length === 0) {
    container.innerHTML = "<p>Nenhuma forma de pagamento disponível. Abra o painel admin para configurar.</p>";
    document.getElementById("payment-details").innerHTML = "";
  } else {
    // auto-render first active method
    const first = methods.find(m=>m.active);
    renderPaymentDetails(first.id);
  }
}

function renderPaymentDetails(id) {
  const m = methods.find(x=>x.id==id);
  const det = document.getElementById("payment-details");
  det.innerHTML = "";
  if (!m) return;
  if (m.type === "qr" && m.imageBase64) {
    const img = document.createElement("img");
    img.src = m.imageBase64;
    img.style.maxWidth = "320px";
    det.appendChild(img);
  }
  if (m.type === "link" && m.link) {
    const p = document.createElement("p");
    p.innerHTML = `Link de pagamento: <a href="${m.link}" target="_blank">${m.link}</a>`;
    det.appendChild(p);
    const openBtn = document.createElement("button");
    openBtn.className = "primary";
    openBtn.textContent = "Abrir link de pagamento";
    openBtn.addEventListener("click", ()=>window.open(m.link, "_blank"));
    det.appendChild(openBtn);
  }
  if ((m.type === "text" || !m.imageBase64) && m.link) {
    const p = document.createElement("p");
    p.textContent = m.link;
    det.appendChild(p);
  }
  // Proof button (demo)
  const proofBtn = document.createElement("button");
  proofBtn.textContent = "Já paguei — enviar comprovante";
  proofBtn.addEventListener("click", ()=>document.getElementById("proof-input").click());
  det.appendChild(document.createElement("br"));
  det.appendChild(document.createElement("br"));
  det.appendChild(proofBtn);
}

// Admin UI functions (client-only)
let headerClickCount = 0;
function openAdmin() {
  // Opens admin editor (no password). This is intended to be hidden access (e.g., 5 clicks on header).
  buildAdminModal();
  document.getElementById("admin-modal").classList.remove("hidden");
}

// Header hidden trigger: 5 clicks within 3 seconds will open admin
function setupHiddenHeaderTrigger() {
  const h = document.querySelector("header h1");
  h.addEventListener("click", ()=>{
    headerClickCount++;
    if (headerClickCount === 1) {
      setTimeout(()=>{ headerClickCount = 0; }, 3000);
    }
    if (headerClickCount >= 5) { headerClickCount = 0; openAdmin(); }
  });
}

function closeAdmin() {
  document.getElementById("admin-modal").classList.add("hidden");
}

function buildAdminModal() {
  const container = document.getElementById("methods-list");
  container.innerHTML = "";
  methods.forEach((m, idx) => {
    const el = document.createElement("div");
    el.className = "method-edit";
    el.innerHTML = `
      <label>Nome / Rótulo:
        <input type="text" data-field="label" data-idx="${idx}" value="${m.label}" />
      </label>
      <label>Tipo:
        <select data-field="type" data-idx="${idx}">
          <option value="qr">QR (imagem)</option>
          <option value="link">Link (URL)</option>
          <option value="text">Texto / Chave</option>
        </select>
      </label>
      <label>Link / Texto (ex: link do PIX ou chave):
        <input type="text" data-field="link" data-idx="${idx}" value="${m.link}" />
      </label>
      <label>Ativo:
        <select data-field="active" data-idx="${idx}">
          <option value="true">Sim</option>
          <option value="false">Não</option>
        </select>
      </label>
      <div class="method-preview" id="preview-${idx}"></div>
      <label>Upload QR (imagem) — substitui preview:
        <input type="file" data-field="image" data-idx="${idx}" accept="image/*" />
      </label>
      <div style="display:flex;gap:8px;margin-top:8px;">
        <button data-action="move-up" data-idx="${idx}">↑</button>
        <button data-action="move-down" data-idx="${idx}">↓</button>
        <button data-action="remove" class="danger" data-idx="${idx}">Remover</button>
      </div>
    `;
    container.appendChild(el);
    // set select values
    el.querySelector(`select[data-field="type"]`).value = m.type;
    el.querySelector(`select[data-field="active"]`).value = String(m.active);
    // preview
    const preview = el.querySelector(`#preview-${idx}`);
    if (m.imageBase64) {
      const img = document.createElement("img");
      img.src = m.imageBase64;
      img.style.maxWidth = "180px";
      img.style.border = "1px solid #ddd";
      preview.appendChild(img);
    } else if (m.link && m.type === "link") {
      preview.innerHTML = `<a href="${m.link}" target="_blank">${m.link}</a>`;
    } else if (m.link) {
      preview.textContent = m.link;
    }
    // attach listeners
    el.querySelectorAll("[data-field]").forEach(inp => {
      inp.addEventListener("change", onAdminChange);
    });
    el.querySelectorAll("[data-action]").forEach(btn => {
      btn.addEventListener("click", onAdminAction);
    });
  });
  // Option to add new method (if less than 3)
  if (methods.length < 3) {
    const addBtn = document.createElement("button");
    addBtn.textContent = "Adicionar método de pagamento";
    addBtn.addEventListener("click", ()=>{
      methods.push({ id: Date.now(), label: "Novo método", type: "text", link: "", imageBase64: "", active: true });
      buildAdminModal();
    });
    container.appendChild(addBtn);
  } else {
    const note = document.createElement("p");
    note.className = "hint";
    note.textContent = "Máximo de 3 métodos permitidos. Para adicionar, remova um existente.";
    container.appendChild(note);
  }
}

function onAdminChange(e) {
  const el = e.target;
  const idx = Number(el.dataset.idx);
  const field = el.dataset.field;
  if (field === "image") {
    const file = el.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(ev) {
      methods[idx].imageBase64 = ev.target.result;
      buildAdminModal();
    }
    reader.readAsDataURL(file);
    return;
  }
  let val = el.value;
  if (field === "active") val = (val === "true");
  methods[idx][field] = val;
}

function onAdminAction(e) {
  const btn = e.currentTarget;
  const idx = Number(btn.dataset.idx);
  const action = btn.dataset.action;
  if (action === "move-up" && idx > 0) {
    const a = methods.splice(idx,1)[0];
    methods.splice(idx-1,0,a);
    buildAdminModal();
  } else if (action === "move-down" && idx < methods.length-1) {
    const a = methods.splice(idx,1)[0];
    methods.splice(idx+1,0,a);
    buildAdminModal();
  } else if (action === "remove") {
    if (!confirm("Remover esse método?")) return;
    methods.splice(idx,1);
    buildAdminModal();
  }
}

function adminSave() {
  // ensure max 3
  if (methods.length > 3) {
    alert("Máximo de 3 métodos permitidos. Remova alguns antes de salvar.");
    return;
  }
  saveMethods(methods);
  alert("Métodos salvos localmente.");
  closeAdmin();
  renderPaymentOptions();
}

function adminReset() {
  if (!confirm("Resetar métodos para padrão?")) return;
  localStorage.removeItem(STORAGE_KEY);
  methods = loadMethods();
  buildAdminModal();
  renderPaymentOptions();
}

// Proof input (demo only)
function setupProofInput() {
  const proof = document.getElementById("proof-input");
  proof.addEventListener("change", (e)=>{
    const f = e.target.files[0];
    if (!f) return;
    alert("Comprovante selecionado (demo). Em um sistema com backend esse arquivo seria enviado ao servidor.");
    proof.value = "";
  });
}

// Page flow
let methods = loadMethods();

document.addEventListener("DOMContentLoaded", ()=>{
  document.getElementById("buy-btn").addEventListener("click", ()=>{
    document.getElementById("checkout").classList.remove("hidden");
    renderPaymentOptions();
  });
  document.getElementById("back-btn").addEventListener("click", ()=>{
    document.getElementById("checkout").classList.add("hidden");
  });
  document.getElementById("admin-open-btn").addEventListener("click", ()=>alert('Acesso administrativo é oculto: clique 5 vezes no título da loja para abrir o editor.'));
  setupHiddenHeaderTrigger();
  document.getElementById("admin-close-btn").addEventListener("click", closeAdmin);
  document.getElementById("admin-save-btn").addEventListener("click", adminSave);
  document.getElementById("admin-reset-btn").addEventListener("click", adminReset);
  document.getElementById("confirm-btn").addEventListener("click", ()=>{
    // Simula confirmação do pedido, então mostra modal com opções de pagamento
    alert("Pedido confirmado (demo). Agora o cliente escolherá a forma de pagamento.");
    // render methods into modal
    renderPaymentOptionsModal();
    document.getElementById("payment-modal").classList.remove("hidden");
  }));
  setupProofInput();
});



function renderPaymentOptionsModal() {
  const container = document.getElementById("payment-options-modal");
  container.innerHTML = "";
  methods.filter(m=>m.active).forEach(m => {
    const div = document.createElement("div");
    div.className = "payment-option";
    const btn = document.createElement("button");
    btn.textContent = m.label;
    btn.addEventListener("click", ()=>renderPaymentDetailsModal(m.id));
    div.appendChild(btn);
    container.appendChild(div);
  });
  if (methods.filter(m=>m.active).length === 0) {
    container.innerHTML = "<p>Nenhuma forma de pagamento disponível.</p>";
    document.getElementById("payment-details-modal").innerHTML = "";
  } else {
    // auto-render first active method
    const first = methods.find(m=>m.active);
    renderPaymentDetailsModal(first.id);
  }
}

function renderPaymentDetailsModal(id) {
  const m = methods.find(x=>x.id==id);
  const det = document.getElementById("payment-details-modal");
  det.innerHTML = "";
  if (!m) return;
  if (m.type === "qr" && m.imageBase64) {
    const img = document.createElement("img");
    img.src = m.imageBase64;
    img.style.maxWidth = "320px";
    det.appendChild(img);
  }
  if (m.type === "link" && m.link) {
    const p = document.createElement("p");
    p.innerHTML = `Link de pagamento: <a href="${m.link}" target="_blank">${m.link}</a>`;
    det.appendChild(p);
    const openBtn = document.createElement("button");
    openBtn.className = "primary";
    openBtn.textContent = "Abrir link de pagamento";
    openBtn.addEventListener("click", ()=>window.open(m.link, "_blank"));
    det.appendChild(openBtn);
  }
  if ((m.type === "text" || !m.imageBase64) && m.link) {
    const p = document.createElement("p");
    p.textContent = m.link;
    det.appendChild(p);
  }
  const proofBtn = document.createElement("button");
  proofBtn.textContent = "Já paguei — enviar comprovante";
  proofBtn.addEventListener("click", ()=>document.getElementById("proof-input").click());
  det.appendChild(document.createElement("br"));
  det.appendChild(document.createElement("br"));
  det.appendChild(proofBtn);
}

document.getElementById("payment-close-btn").addEventListener("click", ()=>{ document.getElementById("payment-modal").classList.add("hidden"); });
