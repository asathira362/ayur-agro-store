
/* ==========================================
   AYUR AGRO - COMPLETE APP.JS
   WITH ACCOUNT DETAILS & AUTO ORDER TRACKING
   ========================================== */

const $ = (id) => document.getElementById(id);

// ==========================================
// 1. SUPABASE CONNECTION
// ==========================================

const hasConfig =
  window.AYUR_SUPABASE_URL &&
  window.AYUR_SUPABASE_ANON_KEY &&
  !window.AYUR_SUPABASE_URL.startsWith("PASTE_") &&
  !window.AYUR_SUPABASE_ANON_KEY.startsWith("PASTE_");

const db =
  hasConfig && window.supabase
    ? window.supabase.createClient(
        window.AYUR_SUPABASE_URL,
        window.AYUR_SUPABASE_ANON_KEY
      )
    : null;

// ==========================================
// 2. APP DATA
// ==========================================

let products = [];
let cart = [];
let currentUser = null;
let selectedProduct = null;
let signupMode = false;
let currentCategory = "All";
let featuredSliderTimer = null;
let myOrdersRefreshTimer = null;

try {
  cart = JSON.parse(localStorage.getItem("ayurAgroCart") || "[]");
  if (!Array.isArray(cart)) cart = [];
} catch {
  cart = [];
}

// ==========================================
// 3. PRODUCT IMAGE MAPPING
// ==========================================

const productImages = {
  "masala peanuts": "spiced_peanuts.png",
  "spiced peanuts": "spiced_peanuts.png",
  "peanuts": "spiced_peanuts.png",

  "karachev": "karasevu(2).png",
  "karasevu": "karasevu(2).png",
  "kara sev": "karasevu(2).png",

  "dal mixture": "bombay_mixture(2).png",
  "mixture": "mixture.png",
  "bombay mixture": "bombay_mixture(2).png",

  "sweet banana chips": "sweet_banana(2).png",
  "banana chips": "banana_chips.png",

  "murukku": "murukku.png",
  "pakkavada": "pakkavada(2).png",

  "premium cashew": "premium cashew.png",
  "premium cashews": "premium cashew.png",

  "salt cashew": "dry_roasted_salt_cashews.png",
  "salted cashew": "dry_roasted_salt_cashews.png",
  "salted cashews": "dry_roasted_salt_cashews.png",
  "dry roasted salt cashew": "dry_roasted_salt_cashews.png",

  "roasted garlic cashew": "roasted_garlic_cashews.png",
  "garlic cashew": "roasted_garlic_cashews.png",

  "pepper cashew": "pepper_dry_roasted_cashews.png",
  "pepper dry roasted cashew": "pepper_dry_roasted_cashews.png",

  "virgin coconut oil": "vrigin oil.jpeg",
  "coconut oil": "vrigin oil.jpeg",

  "marayoor jaggery": "Jaggery.jpeg",
  "marayoor sharkkara": "Jaggery.jpeg",
  "marayoor sarkara": "Jaggery.jpeg",
  "marayoor sarkara 500gm": "Jaggery.jpeg",
  "marayoor jaggery 500gm": "Jaggery.jpeg",
  "jaggery": "Jaggery.jpeg",
  "sharkkara": "Jaggery.jpeg",
  "sarkara": "Jaggery.jpeg",

  "ragi puttu podi": "ragi.jpg",
  "ragi puttupodi": "ragi.jpg",
  "ragi powder": "ragi.jpg",

  "idi chammanthi podi": "idi podi.jpeg",
  "idi chammanthi podi 100gm": "idi podi.jpeg",
  "idi chammanthi podi 100gm pouch": "idi podi.jpeg",
  "idichammanthi podi": "idi podi.jpeg",
  "idi chammanthi": "idi podi.jpeg",
  "idichammanthi": "idi podi.jpeg",
  "idi podi": "idi podi.jpeg",

  "idiyappam podi": "appam_idiyappam_podi.png",
  "appam idiyappam podi": "appam_idiyappam_podi.png",

  "chemba puttu podi": "",
  "chemba puttupodi": "",
  "chemba puttu": "",

  "ayur agro steam made puttupodi": "puttu_podi.png",
  "steam made puttu podi": "puttu_podi.png",
  "steam-made puttu podi": "puttu_podi.png",
  "steam made puttupodi": "puttu_podi.png",
  "steam made puttu": "puttu_podi.png",

  "puttu podi": "puttu_podi.png",
  "puttupodi": "puttu_podi.png",

  "tapioca puttu podi": "tapioca_puttu_podi.png",
  "tapioca puttupodi": "tapioca_puttu_podi.png",

  "chutney podi": "idly.jpg",
  "chutney powder": "idly.jpg",

  "netholi chammanthi podi": "Netholi podi.jpeg",
  "netholi podi": "Netholi podi.jpeg",

  "tapioca chips": "tapioca chips.jpeg",
  "tapioca": "tapioca chips.jpeg",

  "maida": "maida.png",
  "roasted rava": "roasted_rava.png",

  "prawn": "prawn.jpg",
  "prawns": "prawn.jpg"
};

// ==========================================
// 4. NORMALIZE PRODUCT NAME
// ==========================================

function normalizeName(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[™®]/g, "")
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// ==========================================
// 5. GET PRODUCT IMAGE
// ==========================================

function getProductImage(product) {
  const name = normalizeName(product.name);

  if (name.includes("chemba") && name.includes("puttu")) {
    return "";
  }

  if (name.includes("ragi") && name.includes("puttu")) {
    return "assets/ragi.jpg";
  }

  if (name.includes("tapioca") && name.includes("puttu")) {
    return "assets/tapioca_puttu_podi.png";
  }

  if (
    name.includes("idi chammanthi") ||
    name.includes("idichammanthi") ||
    name === "idi podi"
  ) {
    return "assets/idi%20podi.jpeg";
  }

  if (
    name.includes("jaggery") ||
    name.includes("sharkkara") ||
    name.includes("sarkara")
  ) {
    return "assets/Jaggery.jpeg";
  }

  if (name.includes("steam") && name.includes("puttu")) {
    return "assets/puttu_podi.png";
  }

  if (name.includes("puttu")) {
    return "assets/puttu_podi.png";
  }

  if (name.includes("dal") && name.includes("mixture")) {
    return "assets/bombay_mixture(2).png";
  }

  if (name === "mixture") {
    return "assets/mixture.png";
  }

  if (Object.prototype.hasOwnProperty.call(productImages, name)) {
    const exactImage = productImages[name];

    return exactImage
      ? "assets/" + exactImage
          .split("/")
          .map(encodeURIComponent)
          .join("/")
      : "";
  }

  const keys = Object.keys(productImages)
    .filter((key) => productImages[key])
    .sort((a, b) => b.length - a.length);

  const match = keys.find((key) => name.includes(key));

  if (!match) return "";

  return "assets/" + productImages[match]
    .split("/")
    .map(encodeURIComponent)
    .join("/");
}

// ==========================================
// 6. COMMON FUNCTIONS
// ==========================================

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function money(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2
  });
}

function showStatus(id, message, type = "") {
  const element = $(id);
  if (!element) return;

  element.textContent = message;
  element.className = `status ${type}`;
}

function openModal(id) {
  const modal = $(id);
  if (!modal) return;

  modal.setAttribute("aria-hidden", "false");
  modal.classList.add("open");
  document.body.classList.add("modal-open");
}

function closeModal(id) {
  const modal = $(id);
  if (!modal) return;

  modal.setAttribute("aria-hidden", "true");
  modal.classList.remove("open");

  if (!document.querySelector('.modal-backdrop[aria-hidden="false"]')) {
    document.body.classList.remove("modal-open");
  }
}

// ==========================================
// 7. PRODUCT IMAGE HTML
// ==========================================

function imageHTML(product, className = "") {
  const src = getProductImage(product);

  if (!src) {
    return `
      <div class="product-image-placeholder ${className}">
        <span>AYUR AGRO</span>
      </div>
    `;
  }

  return `
    <img
      class="${className}"
      src="${src}"
      alt="${escapeHTML(product.name)}"
      loading="lazy"
      onerror="
        this.style.display='none';
        this.nextElementSibling.style.display='flex';
      "
    >
    <div class="product-image-placeholder" style="display:none">
      <span>AYUR AGRO</span>
    </div>
  `;
}

// ==========================================
// 8. STORE STATUS
// ==========================================

function updateStoreStatus() {
  const actions = document.querySelector(".header-actions");
  if (!actions) return;

  let status = $("storeStatus");

  if (!status) {
    status = document.createElement("span");
    status.id = "storeStatus";
    status.className = "store-status";
  }

  const login = $("loginOpen");

  if (login && login.parentElement === actions) {
    login.insertAdjacentElement("afterend", status);
  } else {
    actions.appendChild(status);
  }

  const now = new Date();
  const day = now.getDay();
  const minutes = now.getHours() * 60 + now.getMinutes();

  const opening = 9 * 60;
  const closing = 18 * 60;

  if (day === 0) {
    status.textContent = "SUNDAY HOLIDAY";
    status.className = "store-status closed";
  } else if (minutes >= opening && minutes < closing) {
    status.textContent = "OPEN NOW · 9 AM – 6 PM";
    status.className = "store-status open";
  } else {
    status.textContent = "CLOSED NOW · 9 AM – 6 PM";
    status.className = "store-status closed";
  }
}

updateStoreStatus();
setInterval(updateStoreStatus, 60000);

// ==========================================
// 9. MOBILE MENU
// ==========================================

const menuToggle = $("menuToggle");
const mainNav = $("mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    mainNav.classList.toggle("open");

    menuToggle.setAttribute(
      "aria-expanded",
      mainNav.classList.contains("open")
    );
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// ==========================================
// 10. LOGIN AND SIGNUP
// ==========================================

function updateAuthMode() {
  if ($("authTitle")) {
    $("authTitle").textContent =
      signupMode ? "Create an account" : "Sign in";
  }

  if ($("authSubmit")) {
    $("authSubmit").textContent =
      signupMode ? "Create account" : "Sign in";
  }

  $("nameLabel")?.classList.toggle("hidden", !signupMode);

  if ($("authPassword")) {
    $("authPassword").autocomplete =
      signupMode ? "new-password" : "current-password";
  }

  const switchText = $("authSwitch");

  if (switchText) {
    switchText.innerHTML = signupMode
      ? 'Already have an account? <button id="showSignup" type="button">Sign in</button>'
      : 'New here? <button id="showSignup" type="button">Create an account</button>';

    $("showSignup").addEventListener("click", () => {
      signupMode = !signupMode;
      updateAuthMode();
      showStatus("authStatus", "");
    });
  }
}

$("loginOpen")?.addEventListener("click", () => {
  if (currentUser) {
    openMyOrders();
    return;
  }

  signupMode = false;
  updateAuthMode();
  openModal("authModal");
});

$("authForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!db) {
    showStatus("authStatus", "Supabase connection is not configured.", "error");
    return;
  }

  const email = $("authEmail").value.trim();
  const password = $("authPassword").value;
  const name = $("authName").value.trim();

  const submit = $("authSubmit");
  submit.disabled = true;

  showStatus("authStatus", "Please wait...");

  try {
    let result;

    if (signupMode) {
      result = await db.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name }
        }
      });
    } else {
      result = await db.auth.signInWithPassword({
        email,
        password
      });
    }

    if (result.error) throw result.error;

    if (signupMode && !result.data.session) {
      showStatus(
        "authStatus",
        "Account created. Please check your email for verification.",
        "success"
      );
    } else {
      currentUser = result.data.user;
      updateAccountUI();

      showStatus("authStatus", "Successfully signed in!", "success");

      setTimeout(() => closeModal("authModal"), 900);
    }

  } catch (error) {
    showStatus("authStatus", error.message, "error");
  } finally {
    submit.disabled = false;
  }
});

async function checkUser() {
  if (!db) return;

  const { data, error } = await db.auth.getSession();

  if (error) {
    console.error(error);
    return;
  }

  currentUser = data?.session?.user || null;
  updateAccountUI();

  db.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;
    updateAccountUI();

    if (!currentUser) {
      closeMyOrders();
    }
  });
}

function updateAccountUI() {
  const button = $("loginOpen");
  if (!button) return;

  button.textContent = currentUser ? "MY ACCOUNT" : "SIGN IN";
}

async function signOutUser() {
  if (!db) return;

  const { error } = await db.auth.signOut();

  if (error) {
    alert(error.message);
    return;
  }

  currentUser = null;
  updateAccountUI();
}


// ==========================================
// 11. MY ACCOUNT - ACCOUNT DETAILS & ORDERS
// ==========================================

function createOrdersModal() {
  if ($("myOrdersModal")) return;

  const style = document.createElement("style");

  style.textContent = `
    #myOrdersModal {
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: rgba(20,25,18,.65);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      overflow-y: auto;
    }

    #myOrdersModal.open {
      display: flex;
    }

    .my-orders-panel {
      background: #FDFCF8;
      color: #43543D;
      width: 100%;
      max-width: 760px;
      max-height: 90vh;
      overflow-y: auto;
      padding: 25px;
      border-radius: 14px;
    }

    .my-orders-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid #e4e5da;
      padding-bottom: 16px;
    }

    .my-orders-header h2 {
      margin: 0;
      font-size: 25px;
    }

    .my-orders-close {
      border: 0;
      background: transparent;
      font-size: 27px;
      cursor: pointer;
      color: #43543D;
    }

    .account-details-box {
      background: #f3f5ed;
      border: 1px solid #e2e5d9;
      border-radius: 10px;
      padding: 18px;
      margin-top: 20px;
    }

    .account-details-box h3 {
      margin: 0 0 14px;
      font-size: 18px;
    }

    .account-detail-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 9px 0;
      border-bottom: 1px solid #e1e5d8;
      font-size: 14px;
      line-height: 1.5;
    }

    .account-detail-row:last-child {
      border-bottom: 0;
    }

    .account-detail-row strong {
      min-width: 105px;
    }

    .account-detail-row span {
      text-align: right;
      overflow-wrap: anywhere;
    }

    .my-orders-section-title {
      margin: 25px 0 12px;
      font-size: 20px;
    }

    .my-orders-actions {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      margin: 18px 0;
      flex-wrap: wrap;
    }

    .my-orders-actions button {
      padding: 10px 16px;
      border: 1px solid #A8C66C;
      background: transparent;
      color: #43543D;
      cursor: pointer;
      border-radius: 5px;
    }

    .my-orders-actions button:hover {
      background: #A8C66C;
    }

    .my-order-card {
      border: 1px solid #e2e5d9;
      border-radius: 10px;
      padding: 17px;
      margin-bottom: 15px;
      background: white;
    }

    .my-order-top {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      border-bottom: 1px solid #eee;
      padding-bottom: 12px;
    }

    .my-order-top h3 {
      margin: 0 0 5px;
    }

    .my-order-total {
      font-weight: bold;
      font-size: 18px;
    }

    .my-order-info {
      margin: 13px 0;
      font-size: 14px;
      line-height: 1.8;
    }

    .my-order-products {
      border-top: 1px solid #eee;
      padding-top: 12px;
      line-height: 1.8;
      font-size: 14px;
    }

    .my-order-status {
      margin-top: 15px;
      padding: 12px;
      background: #f3f5ed;
      border-radius: 7px;
    }

    .my-order-status strong {
      display: block;
      margin-bottom: 10px;
    }

    .order-progress {
      display: flex;
      justify-content: space-between;
      gap: 4px;
      font-size: 11px;
      text-align: center;
    }

    .order-progress span {
      flex: 1;
      color: #888;
      border-top: 3px solid #ddd;
      padding-top: 7px;
    }

    .order-progress span.done {
      color: #43543D;
      border-color: #91AD59;
      font-weight: bold;
    }

    .order-cancelled {
      color: #a83232;
      font-weight: bold;
    }

    .my-orders-empty {
      text-align: center;
      padding: 25px 10px;
      color: #777;
    }

    @media(max-width:480px) {
      .my-orders-panel {
        padding: 17px;
      }

      .order-progress {
        font-size: 9px;
      }

      .account-detail-row {
        flex-direction: column;
        gap: 3px;
      }

      .account-detail-row span {
        text-align: left;
      }
    }
  `;

  document.head.appendChild(style);

  const modal = document.createElement("div");
  modal.id = "myOrdersModal";

  modal.innerHTML = `
    <div class="my-orders-panel">

      <div class="my-orders-header">
        <div>
          <h2>MY ACCOUNT</h2>
          <small>AYUR AGRO · Your Account</small>
        </div>

        <button class="my-orders-close"
                id="myOrdersClose"
                type="button"
                aria-label="Close">×</button>
      </div>

      <section class="account-details-box">
        <h3>ACCOUNT DETAILS</h3>

        <div class="account-detail-row">
          <strong>Name</strong>
          <span id="accountName">Loading...</span>
        </div>

        <div class="account-detail-row">
          <strong>Email</strong>
          <span id="accountEmail">Loading...</span>
        </div>

        <div class="account-detail-row">
          <strong>Phone</strong>
          <span id="accountPhone">Not available</span>
        </div>

        <div class="account-detail-row">
          <strong>Address</strong>
          <span id="accountAddress">Not available</span>
        </div>

        <div class="account-detail-row">
          <strong>PIN Code</strong>
          <span id="accountPincode">Not available</span>
        </div>
      </section>

      <div class="my-orders-actions">
        <button id="refreshMyOrders" type="button">
          REFRESH ORDERS ↻
        </button>

        <button id="myOrdersLogout" type="button">
          SIGN OUT
        </button>
      </div>

      <h3 class="my-orders-section-title">MY ORDERS</h3>

      <div id="myOrdersContent">
        Loading your orders...
      </div>

    </div>
  `;

  document.body.appendChild(modal);

  $("myOrdersClose").addEventListener("click", closeMyOrders);

  $("refreshMyOrders").addEventListener("click", loadMyOrders);

  $("myOrdersLogout").addEventListener("click", async () => {
    await signOutUser();
    closeMyOrders();
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeMyOrders();
  });
}

function closeMyOrders() {
  if (myOrdersRefreshTimer) {
    clearInterval(myOrdersRefreshTimer);
    myOrdersRefreshTimer = null;
  }

  const modal = $("myOrdersModal");

  if (modal) {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }
}

function updateAccountDetails(latestOrder = null) {
  if (!currentUser) return;

  const metadata = currentUser.user_metadata || {};

  const name =
    metadata.full_name ||
    metadata.name ||
    latestOrder?.customer_name ||
    "Customer";

  const email = currentUser.email || "Not available";

  const phone =
    metadata.phone ||
    latestOrder?.phone ||
    "Not available";

  const address =
    latestOrder?.address ||
    metadata.address ||
    "Not available";

  const pincode =
    latestOrder?.pincode ||
    metadata.pincode ||
    "Not available";

  if ($("accountName")) {
    $("accountName").textContent = name;
  }

  if ($("accountEmail")) {
    $("accountEmail").textContent = email;
  }

  if ($("accountPhone")) {
    $("accountPhone").textContent = phone;
  }

  if ($("accountAddress")) {
    $("accountAddress").textContent = address;
  }

  if ($("accountPincode")) {
    $("accountPincode").textContent = pincode;
  }
}

async function openMyOrders() {
  if (!currentUser) {
    signupMode = false;
    updateAuthMode();
    openModal("authModal");
    return;
  }

  createOrdersModal();

  const modal = $("myOrdersModal");

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");

  updateAccountDetails();

  // Load orders immediately
  await loadMyOrders();

  // Clear any previous timer
  if (myOrdersRefreshTimer) {
    clearInterval(myOrdersRefreshTimer);
  }

  // Automatically refresh every 15 seconds
  myOrdersRefreshTimer = setInterval(() => {
    if (
      $("myOrdersModal")?.classList.contains("open") &&
      currentUser
    ) {
      loadMyOrders();
    }
  }, 15000);
}

async function loadMyOrders() {
  const container = $("myOrdersContent");

  if (!container) return;

  if (!db || !currentUser) {
    container.innerHTML = `
      <p class="my-orders-empty">
        Please sign in to view your orders.
      </p>
    `;
    return;
  }

  try {
    const { data: orders, error } = await db
      .from("orders")
      .select(
        "id,customer_name,phone,address,pincode,payment_method,order_status,total_amount,created_at"
      )
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    updateAccountDetails(orders && orders.length ? orders[0] : null);

    if (!orders || !orders.length) {
      container.innerHTML = `
        <div class="my-orders-empty">
          <h3>No orders yet</h3>
          <p>Your Ayur Agro orders will appear here.</p>
        </div>
      `;
      return;
    }

    const orderIds = orders.map(order => order.id);

    const { data: items, error: itemsError } = await db
      .from("order_items")
      .select("order_id,product_name,quantity,unit_price")
      .in("order_id", orderIds);

    if (itemsError) throw itemsError;

    container.innerHTML = orders.map(order => {

      const orderItems = (items || []).filter(
        item => String(item.order_id) === String(order.id)
      );

      const status = String(order.order_status || "Pending")
        .trim()
        .toLowerCase();

      const steps = [
        "Pending",
        "Confirmed",
        "Shipped",
        "Delivered"
      ];

      const currentStep = steps.findIndex(
        step => step.toLowerCase() === status
      );

      const progressHTML = status === "cancelled"
        ? `<div class="order-cancelled">Order Cancelled</div>`
        : `
          <div class="order-progress">
            ${steps.map((step, index) => `
              <span class="${
                currentStep >= 0 && index <= currentStep
                  ? "done"
                  : ""
              }">
                ${step}
              </span>
            `).join("")}
          </div>
        `;

      const orderDate = new Date(order.created_at)
        .toLocaleString("en-IN");

      return `
        <article class="my-order-card">

          <div class="my-order-top">
            <div>
              <h3>Order #${escapeHTML(order.id)}</h3>
              <small>${escapeHTML(orderDate)}</small>
            </div>

            <div class="my-order-total">
              ${money(order.total_amount)}
            </div>
          </div>

          <div class="my-order-info">
            <b>Customer:</b>
            ${escapeHTML(order.customer_name)}<br>

            <b>Phone:</b>
            ${escapeHTML(order.phone)}<br>

            <b>Address:</b>
            ${escapeHTML(order.address)}<br>

            <b>PIN code:</b>
            ${escapeHTML(order.pincode)}<br>

            <b>Payment:</b>
            ${escapeHTML(order.payment_method)}
          </div>

          <div class="my-order-products">
            <b>Ordered Products</b>

            ${
              orderItems.length
                ? orderItems.map(item => `
                    <div>
                      ${escapeHTML(item.product_name)}
                      × ${Number(item.quantity)}
                      — ${money(
                        Number(item.unit_price) *
                        Number(item.quantity)
                      )}
                    </div>
                  `).join("")
                : `<div>Order item details unavailable.</div>`
            }
          </div>

          <div class="my-order-status">
            <strong>
              Order Status: ${escapeHTML(order.order_status)}
            </strong>

            ${progressHTML}
          </div>

        </article>
      `;
    }).join("");

  } catch (error) {
    console.error("My Orders Error:", error);

    container.innerHTML = `
      <div class="my-orders-empty">
        Unable to load your orders.<br>
        ${escapeHTML(error.message)}
      </div>
    `;
  }
}

// ==========================================
// 12. LOAD PRODUCTS FROM SUPABASE
// ==========================================

async function loadProducts() {
  const grid = $("productGrid");
  const count = $("productCount");

  if (!db) {
    if (grid) {
      grid.innerHTML = `
        <div class="loading-card">
          Supabase connection is not configured.
          Please check config.js.
        </div>
      `;
    }

    if (count) count.textContent = "Connection unavailable";
    return;
  }

  try {
    if (grid) {
      grid.innerHTML = `
        <div class="loading-card">Gathering the good things…</div>
      `;
    }

    const { data, error } = await db
      .from("products")
      .select("id,name,description,category,mrp,stock,image_url,is_active")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    products = data || [];

    renderProducts();
    updateCartCount();

    if (count) {
      count.textContent = `${products.length} PRODUCTS`;
    }

  } catch (error) {
    console.error("Product loading error:", error);

    if (grid) {
      grid.innerHTML = `
        <div class="loading-card">
          Unable to load products. Please refresh the page.
        </div>
      `;
    }

    if (count) count.textContent = "Products unavailable";
  }
}

// ==========================================
// 13. CATEGORY FILTER
// ==========================================

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((item) => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    currentCategory = button.dataset.category || "All";

    renderProducts();
  });
});

function categoryMatches(product, category) {
  if (category === "All") return true;

  const value = normalizeName(product.category);

  const aliases = {
    Snacks: ["snack", "snacks"],
    Powders: ["powder", "powders", "podi"],
    Cashews: ["cashew", "cashews", "nuts"],
    Oils: ["oil", "oils"],
    Pantry: ["pantry", "jaggery", "essentials"]
  };

  return (aliases[category] || [normalizeName(category)])
    .some((item) => value.includes(item));
}

// ==========================================
// 14. SHOP PRODUCT DISPLAY
// ==========================================

function renderProducts() {
  const grid = $("productGrid");
  if (!grid) return;

  const filtered = products.filter((product) =>
    categoryMatches(product, currentCategory)
  );

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="loading-card">
        No products found in this collection.
      </div>
    `;
  } else {
    grid.innerHTML = filtered.map((product) => {
      const image = imageHTML(product, "product-image");
      const outOfStock = Number(product.stock || 0) <= 0;

      return `
        <article class="product-card"
                 data-product-id="${escapeHTML(product.id)}">

          <button class="product-image-button"
                  type="button"
                  data-detail="${escapeHTML(product.id)}">
            ${image}
          </button>

          <div class="product-info">

            <span class="product-category">
              ${escapeHTML(product.category || "AYUR AGRO")}
            </span>

            <h3>${escapeHTML(product.name)}</h3>

            <p class="product-price">${money(product.mrp)}</p>

            <button
              class="add-button"
              type="button"
              data-add="${escapeHTML(product.id)}"
              ${outOfStock ? "disabled" : ""}
            >
              ${outOfStock ? "OUT OF STOCK" : "ADD TO BAG +"}
            </button>

          </div>
        </article>
      `;
    }).join("");
  }

  grid.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => {
      addToCart(button.dataset.add);
    });
  });

  grid.querySelectorAll("[data-detail]").forEach((button) => {
    button.addEventListener("click", () => {
      openProductDetails(button.dataset.detail);
    });
  });

  renderFeaturedProducts();
  setupFeaturedSlider();
  initScrollAnimations();

  const count = $("productCount");
  if (count) count.textContent = `${filtered.length} PRODUCTS`;
}

// ==========================================
// 15. FEATURED PRODUCTS
// ==========================================

function renderFeaturedProducts() {
  const track = $("featuredTrack");
  if (!track) return;

  const featured = products.filter(
    (product) => Number(product.stock || 0) > 0
  ).slice(0, 12);

  if (!featured.length) {
    track.innerHTML = `
      <div class="slider-empty">
        Your favourite products will appear here.
      </div>
    `;
    return;
  }

  track.innerHTML = featured.map((product) => `
    <article class="featured-card">

      <button class="featured-image-button"
              type="button"
              data-feature-detail="${escapeHTML(product.id)}">
        ${imageHTML(product, "featured-image")}
      </button>

      <div class="featured-info">

        <span class="product-category">
          ${escapeHTML(product.category || "AYUR AGRO")}
        </span>

        <h3>${escapeHTML(product.name)}</h3>

        <p>${money(product.mrp)}</p>

        <button class="add-button"
                type="button"
                data-feature-add="${escapeHTML(product.id)}">
          ADD TO BAG +
        </button>

      </div>
    </article>
  `).join("");

  track.querySelectorAll("[data-feature-add]").forEach((button) => {
    button.addEventListener("click", () => {
      addToCart(button.dataset.featureAdd);
    });
  });

  track.querySelectorAll("[data-feature-detail]").forEach((button) => {
    button.addEventListener("click", () => {
      openProductDetails(button.dataset.featureDetail);
    });
  });
}

// ==========================================
// 16. FEATURED SLIDER
// ==========================================

function setupFeaturedSlider() {
  const track = $("featuredTrack");
  const previous = $("slidePrev");
  const next = $("slideNext");

  if (!track) return;

  if (previous) {
    previous.onclick = () => {
      track.scrollBy({
        left: -track.clientWidth * 0.8,
        behavior: "smooth"
      });
    };
  }

  if (next) {
    next.onclick = () => {
      track.scrollBy({
        left: track.clientWidth * 0.8,
        behavior: "smooth"
      });
    };
  }

  startFeaturedSlider();
}

function startFeaturedSlider() {
  if (featuredSliderTimer) {
    clearInterval(featuredSliderTimer);
  }

  const track = $("featuredTrack");
  if (!track) return;

  featuredSliderTimer = setInterval(() => {
    if (!track.isConnected) return;

    const maxScroll = track.scrollWidth - track.clientWidth;

    if (maxScroll <= 10) return;

    if (track.scrollLeft >= maxScroll - 10) {
      track.scrollTo({
        left: 0,
        behavior: "smooth"
      });
    } else {
      track.scrollBy({
        left: 280,
        behavior: "smooth"
      });
    }
  }, 4000);
}

// ==========================================
// 17. PRODUCT DETAILS
// ==========================================

function openProductDetails(id) {
  const product = products.find(
    (item) => String(item.id) === String(id)
  );

  if (!product) return;

  selectedProduct = product;

  const image = $("detailImage");

  if (image) {
    image.innerHTML = imageHTML(product, "detail-product-image");
  }

  if ($("detailName")) {
    $("detailName").textContent = product.name;
  }

  if ($("detailCategory")) {
    $("detailCategory").textContent =
      product.category || "AYUR AGRO";
  }

  if ($("detailPrice")) {
    $("detailPrice").textContent = money(product.mrp);
  }

  if ($("detailDescription")) {
    $("detailDescription").textContent =
      product.description ||
      "A thoughtfully selected Ayur Agro favourite.";
  }

  if ($("detailAdd")) {
    $("detailAdd").disabled = Number(product.stock || 0) <= 0;

    $("detailAdd").textContent =
      Number(product.stock || 0) <= 0
        ? "OUT OF STOCK"
        : "ADD TO BAG +";
  }

  openModal("productModal");
}

$("detailAdd")?.addEventListener("click", () => {
  if (!selectedProduct) return;

  addToCart(selectedProduct.id);
  closeModal("productModal");
});

// ==========================================
// 18. CART
// ==========================================

function saveCart() {
  localStorage.setItem("ayurAgroCart", JSON.stringify(cart));
  updateCartCount();
  renderCart();
}

function addToCart(id) {
  const product = products.find(
    (item) => String(item.id) === String(id)
  );

  if (!product) return;

  const stock = Number(product.stock || 0);

  if (stock <= 0) {
    alert("This product is currently out of stock.");
    return;
  }

  const existing = cart.find(
    (item) => String(item.id) === String(id)
  );

  if (existing) {
    if (existing.quantity >= stock) {
      alert("Available stock limit reached.");
      return;
    }

    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.mrp),
      quantity: 1
    });
  }

  saveCart();

  showStatus(
    "cartStatus",
    `${product.name} added to your bag.`,
    "success"
  );
}

function updateCartCount() {
  const count = $("cartCount");
  if (!count) return;

  const total = cart.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  count.textContent = total;
}

function cartTotalAmount() {
  return cart.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );
}

function renderCart() {
  const container = $("cartItems");
  const total = $("cartTotal");

  if (!container) return;

  if (!cart.length) {
    container.innerHTML = `
      <p class="empty-cart">Your bag is empty.</p>
    `;
  } else {
    container.innerHTML = cart.map((item) => `
      <div class="cart-item">

        <div class="cart-item-info">
          <b>${escapeHTML(item.name)}</b>
          <span>${money(item.price)}</span>
        </div>

        <div class="cart-item-actions">

          <button type="button"
                  data-decrease="${escapeHTML(item.id)}">−</button>

          <span>${item.quantity}</span>

          <button type="button"
                  data-increase="${escapeHTML(item.id)}">+</button>

          <button type="button"
                  data-remove="${escapeHTML(item.id)}">×</button>

        </div>
      </div>
    `).join("");
  }

  if (total) {
    total.textContent = money(cartTotalAmount());
  }

  container.querySelectorAll("[data-increase]").forEach((button) => {
    button.addEventListener("click", () => {
      changeCartQuantity(button.dataset.increase, 1);
    });
  });

  container.querySelectorAll("[data-decrease]").forEach((button) => {
    button.addEventListener("click", () => {
      changeCartQuantity(button.dataset.decrease, -1);
    });
  });

  container.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      cart = cart.filter(
        (item) => String(item.id) !== String(button.dataset.remove)
      );

      saveCart();
    });
  });
}

function changeCartQuantity(id, amount) {
  const item = cart.find(
    (entry) => String(entry.id) === String(id)
  );

  if (!item) return;

  const product = products.find(
    (entry) => String(entry.id) === String(id)
  );

  const stock = Number(product?.stock || 0);

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(
      (entry) => String(entry.id) !== String(id)
    );
  } else if (item.quantity > stock) {
    item.quantity = stock;
    alert("Available stock limit reached.");
  }

  saveCart();
}

$("cartOpen")?.addEventListener("click", () => {
  renderCart();
  $("cartBackdrop")?.classList.add("open");
});

$("cartClose")?.addEventListener("click", () => {
  $("cartBackdrop")?.classList.remove("open");
});

$("cartBackdrop")?.addEventListener("click", (event) => {
  if (event.target === $("cartBackdrop")) {
    $("cartBackdrop").classList.remove("open");
  }
});

// ==========================================
// 19. COD CHECKOUT
// ==========================================

$("checkoutOpen")?.addEventListener("click", () => {
  if (!cart.length) {
    showStatus("cartStatus", "Your bag is empty.", "error");
    return;
  }

  if (!currentUser) {
    $("cartBackdrop")?.classList.remove("open");

    signupMode = false;
    updateAuthMode();
    openModal("authModal");

    showStatus(
      "authStatus",
      "Please sign in before placing your order."
    );

    return;
  }

  $("cartBackdrop")?.classList.remove("open");

  const name =
    currentUser.user_metadata?.full_name ||
    currentUser.user_metadata?.name ||
    "";

  if ($("customerName") && name) {
    $("customerName").value = name;
  }

  openModal("checkoutModal");
});

$("checkoutForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!db || !currentUser) {
    showStatus(
      "checkoutStatus",
      "Please sign in again before placing your order.",
      "error"
    );
    return;
  }

  if (!cart.length) {
    showStatus("checkoutStatus", "Your bag is empty.", "error");
    return;
  }

  const customerName = $("customerName").value.trim();
  const phone = $("customerPhone").value.trim();
  const address = $("customerAddress").value.trim();
  const pincode = $("customerPin").value.trim();

  if (!/^\d{6}$/.test(pincode)) {
    showStatus(
      "checkoutStatus",
      "Enter a valid 6-digit PIN code.",
      "error"
    );
    return;
  }

  const submit = $("checkoutForm").querySelector(
    'button[type="submit"]'
  );

  submit.disabled = true;
  showStatus("checkoutStatus", "Placing your order...");

  try {
    const productIds = cart.map((item) => item.id);

    const { data: latestProducts, error: stockError } = await db
      .from("products")
      .select("id,name,mrp,stock,is_active")
      .in("id", productIds);

    if (stockError) throw stockError;

    for (const item of cart) {
      const latest = latestProducts.find(
        (product) => String(product.id) === String(item.id)
      );

      if (
        !latest ||
        !latest.is_active ||
        Number(latest.stock) < Number(item.quantity)
      ) {
        throw new Error(
          `${item.name} is no longer available in the requested quantity.`
        );
      }

      item.price = Number(latest.mrp);
      item.name = latest.name;
    }

    const total = cartTotalAmount();

    const orderData = {
      user_id: currentUser.id,
      customer_name: customerName,
      phone,
      address,
      pincode,
      payment_method: "Cash on Delivery",
      order_status: "Pending",
      total_amount: total
    };

    const { data: order, error: orderError } = await db
      .from("orders")
      .insert(orderData)
      .select("id")
      .single();

    if (orderError) throw orderError;

    const orderItems = cart.map((item) => ({
      order_id: order.id,
      product_id: item.id,
      product_name: item.name,
      quantity: item.quantity,
      unit_price: item.price
    }));

    const { error: itemsError } = await db
      .from("order_items")
      .insert(orderItems);

    if (itemsError) {
      throw new Error(
        "Order was created but order items could not be saved. Contact support with order ID: " +
        order.id
      );
    }
// Send new order email notification
try {
  const { error: notificationError } =
    await db.functions.invoke("send-order-notification", {
      body: { order_id: order.id }
    });

  if (notificationError) {
    console.error("Email notification failed:", notificationError);
  } else {
    console.log("Order email notification sent");
  }
} catch (error) {
  console.error("Email notification error:", error);
}
    cart = [];
    saveCart();

    $("checkoutForm").reset();

    showStatus(
      "checkoutStatus",
      `Your order has been placed successfully! Order ID: ${order.id}`,
      "success"
    );

    setTimeout(() => {
      closeModal("checkoutModal");
      renderCart();
    }, 3000);

    await loadProducts();

  } catch (error) {
    console.error("Checkout error:", error);

    showStatus(
      "checkoutStatus",
      error.message,
      "error"
    );
  } finally {
    submit.disabled = false;
  }
});

// ==========================================
// 20. MODAL CLOSE
// ==========================================

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => {
    closeModal(button.dataset.close);
  });
});

document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) {
      closeModal(backdrop.id);
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document.querySelectorAll(
      '.modal-backdrop[aria-hidden="false"]'
    ).forEach((modal) => closeModal(modal.id));

    $("cartBackdrop")?.classList.remove("open");
    closeMyOrders();
  }
});

// ==========================================
// 21. SCROLL ANIMATIONS
// ==========================================

let revealObserver = null;

function initScrollAnimations() {
  const selectors = [
    ".section-label",
    ".section-heading",
    ".collection-card",
    ".featured-head",
    ".featured-card",
    ".shop-heading",
    ".shop-toolbar",
    ".product-card",
    ".story-visual",
    ".story-copy",
    ".values-row > div",
    ".contact-copy",
    ".contact-card"
  ];

  const elements = document.querySelectorAll(selectors.join(","));

  const reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    elements.forEach((element) => {
      element.classList.add("is-visible");
    });
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -25px 0px"
      }
    );
  }

  elements.forEach((element) => {
    if (element.dataset.revealObserved === "true") return;

    element.classList.add("reveal");
    element.dataset.revealObserved = "true";
    revealObserver.observe(element);
  });
}

// ==========================================
// 22. START APP
// ==========================================

async function initializeApp() {
  updateCartCount();
  renderCart();

  await checkUser();
  await loadProducts();

  initScrollAnimations();
}

initializeApp();

