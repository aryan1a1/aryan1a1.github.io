(() => {
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  try {
    tg.setHeaderColor("#100b20");
    tg.setBackgroundColor("#0b0814");
  } catch(e) {}
}

window.AryanGame = {
  showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }
};

async function loadWallet() {
  const keys = ["toman", "gme", "agc"];
  
  try {
    const response = await fetch("/api/wallet", {
      credentials: "include",
      cache: "no-store"
    });

    if (!response.ok) throw new Error("API unavailable");

    const data = await response.json();

    keys.forEach(key => {
      const value = Number(data[key]);
      if (!Number.isFinite(value)) throw new Error("Invalid balance");

      const formatted = value.toLocaleString("fa-IR");

      [key + "-balance", key + "-balance-page"].forEach(id => {
        const element = document.getElementById(id);
        if (element) element.textContent = formatted;
      });

      [key + "-status", key + "-status-page"].forEach(id => {
        const element = document.getElementById(id);
        if (element) element.textContent = "متصل به حساب";
      });
    });

    document.getElementById("wallet-message").textContent =
      "موجودی از سرور دریافت شد.";

  } catch(error) {
    keys.forEach(key => {
      [key + "-balance", key + "-balance-page"].forEach(id => {
        const element = document.getElementById(id);
        if (element) element.textContent = "—";
      });

      [key + "-status", key + "-status-page"].forEach(id => {
        const element = document.getElementById(id);
        if (element) element.textContent = "عدم اتصال به سرور";
      });
    });

    document.getElementById("wallet-message").textContent =
      "برای نمایش موجودی واقعی، ابتدا API کیف پول باید ساخته شود.";
  }
}

document.addEventListener("DOMContentLoaded", loadWallet);
})();
