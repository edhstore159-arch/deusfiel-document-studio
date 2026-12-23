export function normalizeBaileysUrl(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  const url = new URL(text);
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("Informe uma URL pública HTTP ou HTTPS, sem senhas.");
  }
  if (["railway.com", "railway.app", "fly.io", "dashboard.render.com"].includes(url.hostname)) {
    throw new Error("Esse é o painel de hospedagem, não o serviço. Na Railway, copie o domínio em Settings → Networking → Public Networking.");
  }
  if (/^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(url.hostname) || /ngrok/i.test(url.hostname)) {
    throw new Error("Use o endereço público permanente do serviço, não um endereço local ou túnel.");
  }
  if (url.search || url.hash) throw new Error("Informe somente o endereço do serviço, sem parâmetros ou fragmentos.");
  url.pathname = url.pathname.replace(/\/+$/, "").replace(/\/api(?:\/whatsapp\/baileys(?:\/(?:status|qr|refresh|logout|reconnect))?)?$/, "");
  return url.toString().replace(/\/+$/, "");
}

export function isBaileysRequest(url) {
  return String(url || "").split("?")[0].startsWith("/whatsapp/baileys/");
}