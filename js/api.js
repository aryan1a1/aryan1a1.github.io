/* ========================================
   ARYAN GAME - API SERVICE
======================================== */

const API_CONFIG = {
    BASE_URL: "", // بعداً آدرس واقعی بک‌اند را اینجا قرار می‌دهیم.
    TIMEOUT: 15000
};

const AryanAPI = {

    async request(endpoint, options = {}) {

        if (!API_CONFIG.BASE_URL) {
            throw new Error("API server is not configured.");
        }

        const controller = new AbortController();

        const timeout = setTimeout(
            () => controller.abort(),
            API_CONFIG.TIMEOUT
        );

        try {
            const response = await fetch(
                `${API_CONFIG.BASE_URL}${endpoint}`,
                {
                    ...options,
                    signal: controller.signal,
                    headers: {
                        "Content-Type": "application/json",
                        ...(options.headers || {})
                    }
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || `Request failed: ${response.status}`
                );
            }

            return data;

        } finally {
            clearTimeout(timeout);
        }
    },

    // دریافت موجودی کاربر
    async getWallet() {
        return this.request("/wallet", {
            method: "GET"
        });
    },

    // دریافت اطلاعات پروفایل
    async getProfile() {
        return this.request("/profile", {
            method: "GET"
        });
    },

    // دریافت فهرست بازی‌ها و قیمت‌ها
    async getGames() {
        return this.request("/games", {
            method: "GET"
        });
    },

    // ایجاد درخواست واریز
    async createDeposit(amount) {
        return this.request("/deposit", {
            method: "POST",
            body: JSON.stringify({ amount })
        });
    },

    // ایجاد درخواست برداشت از موجودی جایزه
    async createWithdrawal(amount, address) {
        return this.request("/withdraw", {
            method: "POST",
            body: JSON.stringify({
                amount,
                address
            })
        });
    }

};

window.AryanAPI = AryanAPI;
