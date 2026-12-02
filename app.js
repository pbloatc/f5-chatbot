const WEBHOOK_URL = "https://gladly-backside-carded.ngrok-free.dev/webhook/agencia-f5-chat"; // e.g. https://n8n.yourdomain.com/webhook/agencia-f5-chat

const chatMessages = document.getElementById("chat-messages");
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const resetBtn = document.getElementById("reset-btn");

// Generate or retrieve persistent session ID for n8n memory & Data Table
function getSessionId() {
  let id = localStorage.getItem("f5_chat_session");
  if (!id) {
    id = "web_" + crypto.randomUUID();
    localStorage.setItem("f5_chat_session", id);
  }
  return id;
}

function appendMessage(text, sender) {
  const div = document.createElement("div");
  div.className = `message ${sender}`; div.textContent = text; chatMessages.appendChild(div); chatMessages.scrollTop = chatMessages.scrollHeight; return div; }  chatForm.addEventListener("submit", async (e) => { e.preventDefault(); const message = userInput.value.trim(); if (!message) return;  appendMessage(message, "user"); userInput.value = ""; userInput.disabled = true; sendBtn.disabled = true;  const typingIndicator = appendMessage("Escribiendo...", "bot typing");  try { const response = await fetch(WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId: getSessionId(), message: message }) });  if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    typingIndicator.remove();
    appendMessage(data.reply || "No pude procesar tu solicitud.", "bot");
  } catch (err) {
    typingIndicator.remove();
    appendMessage(
      "Error de conexión con el servidor. Intenta de nuevo o contáctanos al +59171483177.",
      "bot"
    );
    console.error("Webhook error:", err);
  } finally {
    userInput.disabled = false;
    sendBtn.disabled = false;
    userInput.focus();
  }
});

resetBtn.addEventListener("click", () => {
  localStorage.removeItem("f5_chat_session");
  chatMessages.innerHTML = `
    <div class="message bot">
      ¡Hola! Soy el Empleado IA de Ventas de Agencia F5 👋 Pregúntame sobre precios, cómo funciona o cómo aplicarlo a tu negocio.
    </div>
  `;
});
