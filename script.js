const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const toast = (message) => {
  const el = $("#toast"); el.textContent = message; el.classList.add("show");
  window.clearTimeout(toast.timer); toast.timer = window.setTimeout(() => el.classList.remove("show"), 2600);
};

// Mobile navigation
$(".menu-toggle").addEventListener("click", () => {
  const nav = $(".main-nav");
  const open = nav.classList.toggle("open");
  $(".menu-toggle").setAttribute("aria-expanded", String(open));
});
$$(".main-nav a").forEach(link => link.addEventListener("click", () => {
  $(".main-nav").classList.remove("open");
  $(".menu-toggle").setAttribute("aria-expanded", "false");
}));

// Accessible text sizing
let scale = 1;
$("#fontUp").addEventListener("click", () => {
  scale = Math.min(1.3, +(scale + 0.1).toFixed(1));
  document.documentElement.style.setProperty("--body-scale", scale);
  toast("Text size increased");
});
$("#fontDown").addEventListener("click", () => {
  scale = Math.max(0.8, +(scale - 0.1).toFixed(1));
  document.documentElement.style.setProperty("--body-scale", scale);
  toast("Text size decreased");
});
$("#contrastToggle").addEventListener("click", (event) => {
  const enabled = document.body.classList.toggle("high-contrast");
  event.currentTarget.setAttribute("aria-pressed", String(enabled));
  toast(enabled ? "High contrast enabled" : "High contrast disabled");
});
$("#motionToggle").addEventListener("click", (event) => {
  const enabled = document.body.classList.toggle("reduce-motion");
  event.currentTarget.setAttribute("aria-pressed", String(enabled));
  toast(enabled ? "Reduced motion enabled" : "Standard motion restored");
});
$("#accessHelp").addEventListener("click", () => {
  alert("Accessibility options: use A− / A+ to change text size, ◐ for high contrast, and the Tab key to move through links and buttons. Press Enter or Space to activate a focused control.");
});

// Language switch (English / Arabic labels; RTL layout when Arabic selected)
$("#languageSelect").addEventListener("change", (event) => {
  const lang = event.target.value;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $$('[data-en][data-ar]').forEach(el => {
    const content = el.dataset[lang];
    if (content !== undefined) el.innerHTML = content;
  });
  const chatInput = document.querySelector('#chatInput');
  if (chatInput) chatInput.placeholder = chatInput.dataset[`${lang}Placeholder`] || chatInput.dataset.enPlaceholder;
  toast(lang === "ar" ? "تم اختيار اللغة العربية" : lang === "fr" ? "Langue réglée sur le français" : "Language set to English");
});

// Search / wishlist / cart demo actions
$("#searchButton").addEventListener("click", () => {
  const query = prompt("What are you looking for? Try necklace, earrings or bracelet.");
  if (query) {
    const match = $$(".product-card").find(card => card.textContent.toLowerCase().includes(query.toLowerCase()));
    if (match) { match.scrollIntoView({behavior:"smooth", block:"center"}); match.style.outline = "3px solid #b17d49"; setTimeout(()=>match.style.outline="",1800); }
    else toast("No matching item in this sample collection.");
  }
});
$("#wishlistButton").addEventListener("click", () => toast("Your wishlist is ready for your favourite pieces."));
$("#cartButton").addEventListener("click", () => toast(`Your bag has ${cartCount} item(s).`));
let cartCount = 0;
$$(".add-button").forEach(button => button.addEventListener("click", () => {
  cartCount++; $("#cartCount").textContent = cartCount;
  toast(`${button.dataset.product} added to your bag`);
}));

// Customizer dialog
const dialog = $("#customizerDialog");
$("#openCustomizer").addEventListener("click", () => dialog.showModal());
$("#saveDesign").addEventListener("click", () => {
  const selected = $$('input[type="checkbox"]:checked', dialog).map(el => el.value);
  const symbols = selected.map(item => item.split(" ")[0]).join("  ") || "♡";
  $("#designPreview").textContent = symbols;
  $("#designMessage").textContent = "Your sample design is saved on this page. You can keep changing it!";
  toast("Your design has been updated");
});
$$('input[type="checkbox"]', dialog).forEach(input => input.addEventListener("change", () => {
  $("#designPreview").textContent = $$('input[type="checkbox"]:checked', dialog).map(el => el.value.split(" ")[0]).join("  ") || "♡";
}));
$("#saveDesign").addEventListener("click", () => {
  const base = $("#baseSelect").value;
  $("#designMessage").textContent = `${base} design preview updated.`;
});

// Chatbot — simple front-end demo with helpful preset responses
const chatWindow = $("#chatWindow");
$("#chatLauncher").addEventListener("click", () => { chatWindow.hidden = !chatWindow.hidden; if (!chatWindow.hidden) $("#chatInput").focus(); });
$("#closeChat").addEventListener("click", () => { chatWindow.hidden = true; });
function addChat(text, type) {
  const p = document.createElement("p"); p.className = type === "user" ? "user-message" : "bot-message";
  p.textContent = text; $("#chatMessages").appendChild(p); $("#chatMessages").scrollTop = $("#chatMessages").scrollHeight;
}
function botReply(message) {
  const q = message.toLowerCase();
  if (q.includes("custom") || q.includes("personnalis")) return document.documentElement.lang === "fr" ? "Choisissez une base, ajoutez vos charms préférés et prévisualisez votre création dans la section Personnaliser." : "Choose a base piece, select your favourite charms and preview your design in the Customize Your Own section.";
  if (q.includes("access") || q.includes("accessibilité")) return document.documentElement.lang === "fr" ? "Vous pouvez agrandir ou réduire le texte, activer le contraste élevé et naviguer au clavier avec la touche Tab." : "You can increase or decrease text size, turn on high contrast, use keyboard navigation with Tab, and contact us for help.";
  if (q.includes("product") || q.includes("necklace") || q.includes("bracelet") || q.includes("bijou") || q.includes("collier") || q.includes("bracelet")) return document.documentElement.lang === "fr" ? "Découvrez nos colliers, boucles d’oreilles et bracelets dans la collection. Cliquez sur Ajouter au panier pour tester le panier." : "Explore our necklaces, earrings and bracelets in the collection section. Select Add to bag to try the sample cart.";
  if (q.includes("order") || q.includes("delivery")) return "This is a front-end project demo. For order and delivery questions, please use the WhatsApp contact button.";
  return document.documentElement.lang === "fr" ? "Merci pour votre message ! Je peux vous aider avec les bijoux, la personnalisation ou l’accessibilité. Pour une aide personnalisée, utilisez le bouton WhatsApp." : "Thanks for your message! I can help with products, customization or accessibility. For personal assistance, use the WhatsApp button.";
}
$("#chatForm").addEventListener("submit", (event) => {
  event.preventDefault(); const input = $("#chatInput"); const value = input.value.trim();
  if (!value) return; addChat(value, "user"); input.value = "";
  window.setTimeout(() => addChat(botReply(value), "bot"), 350);
});
$$(".quick-questions button").forEach(button => button.addEventListener("click", () => {
  addChat(button.dataset.question, "user");
  window.setTimeout(() => addChat(botReply(button.dataset.question), "bot"), 300);
}));

// Newsletter sample form (no backend connected)
$("#newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  $("#newsletterMessage").textContent = "Thank you! This demo form is ready to connect to an email service.";
  event.target.reset();
});

// Demo keyboard accessibility: native Tab / Enter support is retained throughout.
