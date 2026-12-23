/* ARYAN GAME - TELEGRAM PROFILE AND FASTPAY EMAIL */
(function () {
    function updateProfile(user) {
        const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ") || "Player";
        const telegramId = user.id ? `ID: ${user.id}` : "ID: —";

        document.querySelectorAll("[data-profile-name]").forEach(element => element.textContent = fullName);
        document.querySelectorAll("[data-profile-id]").forEach(element => element.textContent = telegramId);

        document.querySelectorAll("[data-profile-avatar]").forEach(container => {
            container.replaceChildren();
            if (user.photo_url) {
                const image = document.createElement("img");
                image.src = user.photo_url;
                image.alt = fullName;
                container.appendChild(image);
            } else {
                const letter = document.createElement("span");
                letter.textContent = (user.first_name || "P").charAt(0).toUpperCase();
                container.appendChild(letter);
            }
        });
    }

    function getFastPayEmailStorageKey() {
        const telegramId = window.AppState.user?.id;
        return telegramId ? `aryan_game_fastpay_email_${telegramId}` : "aryan_game_fastpay_email_guest";
    }

    function isValidGmail(email) {
        const normalized = String(email || "").trim().toLowerCase();
        return normalized.length <= 254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@gmail\.com$/i.test(normalized);
    }

    function renderFastPayEmail() {
        const email = window.AppState.fastpayEmail || "";
        const input = document.getElementById("fastpay-email-input");
        const walletEmail = document.getElementById("wallet-fastpay-email");
        const status = document.getElementById("fastpay-email-status");
        const saveButton = document.getElementById("fastpay-email-save");
        if (input && document.activeElement !== input) input.value = email;
        if (walletEmail) {
            walletEmail.textContent = email || "Not added";
            walletEmail.classList.toggle("is-empty", !email);
        }
        if (status) {
            status.textContent = email ? "NOT VERIFIED" : "NOT ADDED";
            status.classList.toggle("is-saved", Boolean(email));
        }
        if (saveButton) saveButton.textContent = email ? "UPDATE EMAIL" : "SAVE EMAIL";
    }

    function loadFastPayEmail() {
        try {
            window.AppState.fastpayEmail = localStorage.getItem(getFastPayEmailStorageKey()) || "";
        } catch (error) {
            console.warn("FastPay email could not be loaded from local storage.", error);
            window.AppState.fastpayEmail = "";
        }
        renderFastPayEmail();
    }

    function saveFastPayEmail(event) {
        event.preventDefault();
        const input = document.getElementById("fastpay-email-input");
        if (!input) return;
        const email = input.value.trim().toLowerCase();
        if (!email) {
            window.showToast("Please enter your FastPay Gmail address.");
            input.focus();
            return;
        }
        if (!isValidGmail(email)) {
            window.showToast("Only a valid @gmail.com address is accepted.");
            input.focus();
            return;
        }
        try {
            localStorage.setItem(getFastPayEmailStorageKey(), email);
            window.AppState.fastpayEmail = email;
            renderFastPayEmail();
            window.showToast("Email saved on this device. It is not verified yet.");
        } catch (error) {
            console.error("FastPay email save error:", error);
            window.showToast("Could not save the email on this device.");
        }
    }

    function init() {
        loadFastPayEmail();
        document.getElementById("fastpay-email-form")?.addEventListener("submit", saveFastPayEmail);
    }

    window.AryanProfile = { init, updateProfile, renderFastPayEmail };
})();
