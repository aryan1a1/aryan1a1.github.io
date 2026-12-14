
async function loadWallet() {
    const status = document.getElementById("wallet-status");
    const connection = document.getElementById("wallet-connection");
  
    try {
      status.textContent = "در حال دریافت اطلاعات حساب...";
  
      const response = await fetch("/api/wallet", {
        method: "GET",
        credentials: "include",
        headers: {
          "Accept": "application/json"
        }
      });
  
      if (!response.ok) {
        throw new Error("خطا در دریافت اطلاعات حساب");
      }
  
      const wallet = await response.json();
  
      // نمایش موجودی واقعی دریافتی از سرور
      document.getElementById("toman-balance").textContent =
        Number(wallet.toman_balance).toLocaleString("fa-IR");
  
      document.getElementById("gme-balance").textContent =
        Number(wallet.gme_balance).toLocaleString("fa-IR");
  
      document.getElementById("prz-balance").textContent =
        Number(wallet.prz_balance).toLocaleString("fa-IR");
  
      status.textContent = "اطلاعات حساب به‌روز است";
      connection.classList.add("connected");
      connection.classList.remove("error");
  
    } catch (error) {
      // در صورت نبود سرور، موجودی ساختگی نمایش نمی‌دهیم.
      document.getElementById("toman-balance").textContent = "—";
      document.getElementById("gme-balance").textContent = "—";
      document.getElementById("prz-balance").textContent = "—";
  
      status.textContent = "اتصال به سرور برقرار نیست";
      connection.classList.add("error");
      connection.classList.remove("connected");
  
      console.error("Wallet error:", error);
    }
  }
  
  loadWallet();
  