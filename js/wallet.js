/* ARYAN GAME - WALLET MODULE */
(function () {
    function formatUSDT(value) {
        const amount = Number(value);
        if (!Number.isFinite(amount)) return "—";
        return amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 6 });
    }

    function renderWallet(wallet) {
        if (!wallet || typeof wallet !== "object") throw new Error("Invalid wallet response.");
        const deposit = Number(wallet.deposit_balance);
        const prize = Number(wallet.prize_balance);
        if (!Number.isFinite(deposit) || !Number.isFinite(prize) || deposit < 0 || prize < 0) {
            throw new Error("Invalid wallet balances.");
        }

        window.AppState.wallet = { deposit_balance: deposit, prize_balance: prize };
        window.AppState.walletLoaded = true;
        ["deposit-balance", "wallet-deposit-balance", "games-deposit-balance"].forEach(id => {
            const element = document.getElementById(id);
            if (element) element.textContent = formatUSDT(deposit);
        });
        ["prize-balance", "wallet-prize-balance"].forEach(id => {
            const element = document.getElementById(id);
            if (element) element.textContent = formatUSDT(prize);
        });
    }

    async function loadWallet() {
        try {
            const response = await window.AryanAPI.getWallet();
            renderWallet(response);
        } catch (error) {
            console.error("Wallet error:", error);
            window.AppState.walletLoaded = false;
            window.showToast("Wallet information is currently unavailable.");
        }
    }

    function openTransactionModal(type) {
        const modal = document.getElementById("transaction-modal");
        const depositForm = document.getElementById("deposit-form");
        const withdrawForm = document.getElementById("withdraw-form");
        const title = document.getElementById("transaction-title");
        const eyebrow = document.getElementById("transaction-eyebrow");
        const description = document.getElementById("transaction-description");
        if (!modal || !depositForm || !withdrawForm) return;

        const isDeposit = type === "deposit";
        depositForm.hidden = !isDeposit;
        withdrawForm.hidden = isDeposit;

        if (isDeposit) {
            eyebrow.textContent = "ADD FUNDS";
            title.innerHTML = 'Deposit <span>USDT</span>';
            description.textContent = "Enter the amount of Tether you want to deposit.";
            document.getElementById("deposit-amount").value = "";
        } else {
            eyebrow.textContent = "PAYOUT";
            title.innerHTML = 'Withdraw <span>USDT</span>';
            description.textContent = "Choose an amount to withdraw from your Prize Balance.";
            document.getElementById("withdraw-amount").value = "";
            document.getElementById("withdraw-available-balance").textContent =
                window.AppState.walletLoaded ? formatUSDT(window.AppState.wallet.prize_balance) : "—";
            document.getElementById("withdraw-fastpay-email").textContent =
                window.AppState.fastpayEmail || "FastPay Gmail not added";
        }

        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");
        const input = document.getElementById(isDeposit ? "deposit-amount" : "withdraw-amount");
        window.setTimeout(() => input?.focus(), 80);
    }

    function closeTransactionModal() {
        const modal = document.getElementById("transaction-modal");
        if (!modal) return;
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");
    }

    function parseTransactionAmount(input) {
        const raw = String(input?.value || "").trim();
        if (!/^(?:\d+)(?:\.\d{1,6})?$/.test(raw)) return null;
        const amount = Number(raw);
        return Number.isFinite(amount) && amount > 0 ? amount : null;
    }

    function submitDeposit(event) {
        event.preventDefault();
        const input = document.getElementById("deposit-amount");
        const amount = parseTransactionAmount(input);
        if (amount === null) {
            window.showToast("Enter a valid USDT amount (up to 6 decimals).");
            input?.focus();
            return;
        }
        window.showToast("Payment is not available yet. Wallet backend is not connected.");
    }

    function submitWithdrawal(event) {
        event.preventDefault();
        if (!window.AppState.walletLoaded) {
            window.showToast("Wallet information is currently unavailable.");
            return;
        }
        if (!window.AppState.fastpayEmail) {
            window.showToast("Add your FastPay Gmail in Profile first.");
            return;
        }
        const input = document.getElementById("withdraw-amount");
        const amount = parseTransactionAmount(input);
        if (amount === null) {
            window.showToast("Enter a valid USDT amount (up to 6 decimals).");
            input?.focus();
            return;
        }
        if (amount > window.AppState.wallet.prize_balance) {
            window.showToast("Amount exceeds your available Prize Balance.");
            input?.focus();
            return;
        }
        window.showToast("Withdrawal requests will be enabled after backend setup.");
    }

    function init() {
        document.getElementById("deposit-form")?.addEventListener("submit", submitDeposit);
        document.getElementById("withdraw-form")?.addEventListener("submit", submitWithdrawal);
        loadWallet();
    }

    window.AryanWallet = { init, formatUSDT, renderWallet, loadWallet, openTransactionModal, closeTransactionModal };
})();
