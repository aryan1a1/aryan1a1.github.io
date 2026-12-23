/* ARYAN GAME - APPLICATION ENTRY POINT */
(function () {
    const AppState = {
        user: null,
        wallet: null,
        games: [],
        walletLoaded: false,
        fastpayEmail: ""
    };
    window.AppState = AppState;

    let toastTimer = null;
    function showToast(message) {
        const toast = document.getElementById("toast");
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
    }
    window.showToast = showToast;

    function initializeTelegram() {
        const tg = window.Telegram?.WebApp;
        if (!tg) return;
        tg.ready();
        tg.expand();
        tg.setHeaderColor("#080808");
        tg.setBackgroundColor("#080808");
        AppState.user = tg.initDataUnsafe?.user || null;
        if (AppState.user) window.AryanProfile.updateProfile(AppState.user);
    }

    async function loadGames() {
        try {
            const response = await window.AryanAPI.getGames();
            if (!Array.isArray(response.games)) throw new Error("Invalid games response.");
            AppState.games = response.games;
            document.dispatchEvent(new CustomEvent("aryan:games-loaded", { detail: response.games }));
        } catch (error) {
            console.error("Games API error:", error);
        }
    }

    function openGame(gameId) {
        const game = AppState.games.find(item => String(item.id) === String(gameId));
        if (!game) {
            showToast("Game is not available yet.");
            return;
        }
        document.dispatchEvent(new CustomEvent("aryan:game-selected", { detail: game }));
    }

    function handleWheel() { showToast("Lucky Wheel is coming soon."); }
    function handleDailyReward() { showToast("Daily reward service is not connected yet."); }

    function initializeEvents() {
        document.addEventListener("click", event => {
            const closeButton = event.target.closest("[data-modal-close]");
            if (closeButton) {
                window.AryanWallet.closeTransactionModal();
                return;
            }

            const pageButton = event.target.closest("[data-page]");
            if (pageButton) {
                event.preventDefault();
                window.AryanNavigation.navigateTo(pageButton.dataset.page);
                return;
            }

            const actionButton = event.target.closest("[data-action]");
            if (actionButton) {
                switch (actionButton.dataset.action) {
                    case "deposit": window.AryanWallet.openTransactionModal("deposit"); break;
                    case "withdraw": window.AryanWallet.openTransactionModal("withdraw"); break;
                    case "wheel": handleWheel(); break;
                    case "daily-reward": handleDailyReward(); break;
                }
                return;
            }

            const gameButton = event.target.closest("[data-game]");
            if (gameButton) openGame(gameButton.dataset.game);
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") window.AryanWallet.closeTransactionModal();
        });
    }

    document.addEventListener("DOMContentLoaded", async () => {
        try {
            await window.AryanNavigation.loadAllPages();
            initializeTelegram();
            window.AryanProfile.init();
            window.AryanWallet.init();
            initializeEvents();
            loadGames();
            console.log("ARYAN GAME initialized with modular pages.");
        } catch (error) {
            console.error("ARYAN GAME initialization failed:", error);
            showToast("The app could not be initialized.");
        }
    });
})();
