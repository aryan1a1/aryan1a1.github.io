
/* =========================================
   ARYAN GAME - PLAYER PROFILE API
========================================= */

const PlayerProfile = (() => {

    const API_BASE = "/api";

    const telegram = window.Telegram?.WebApp;
    const telegramUser = telegram?.initDataUnsafe?.user || null;

    const GAME_IDS = {
        airHockey: "air_hockey",
        soccerStars: "soccer_stars",
        bangBang: "bang_bang"
    };

    const $ = (id) => document.getElementById(id);

    function setText(id, value) {
        const element = $(id);
        if (!element) return;

        element.textContent =
            value === null || value === undefined || value === ""
                ? "—"
                : String(value);
    }

    function getTelegramName(user) {
        if (!user) return "Telegram Player";

        const fullName = [
            user.first_name,
            user.last_name
        ].filter(Boolean).join(" ").trim();

        return fullName || user.username || "Telegram Player";
    }

    function setAvatar(photoUrl, name) {
        const image = $("player-avatar");
        const fallback = $("player-avatar-fallback");

        if (!image || !fallback) return;

        fallback.textContent = name
            ? name.trim().charAt(0).toUpperCase()
            : "?";

        if (photoUrl) {
            image.src = photoUrl;
            image.hidden = false;
            fallback.style.display = "none";

            image.onerror = () => {
                image.hidden = true;
                fallback.style.display = "flex";
            };
        } else {
            image.hidden = true;
            fallback.style.display = "flex";
        }
    }

    function setPresence(status) {
        const dot = $("player-presence-dot");
        const text = $("player-presence-text");

        if (!dot || !text) return;

        dot.classList.remove("online", "offline");

        if (status === "online") {
            dot.classList.add("online");
            text.textContent = "ONLINE IN ARYAN GAME";
        } else if (status === "offline") {
            dot.classList.add("offline");
            text.textContent = "OFFLINE IN ARYAN GAME";
        } else {
            text.textContent = "GAME STATUS UNAVAILABLE";
        }
    }

    function showMessage(message) {
        const element = $("player-profile-message");
        if (element) element.textContent = message;
    }

    function renderGameStats(prefix, stats) {
        const safeStats = stats || {};

        setText(prefix + "-level", safeStats.level);
        setText(prefix + "-wins", safeStats.wins);
        setText(prefix + "-losses", safeStats.losses);
        setText(prefix + "-games", safeStats.games_played);
    }

    function renderProfile(data) {
        if (!data) return;

        const user = data.user || {};
        const player = data.player || {};
        const presence = data.presence || {};
        const stats = data.stats || {};
        const games = stats.games || {};

        const displayName = [
            user.first_name,
            user.last_name
        ].filter(Boolean).join(" ").trim() || "Telegram Player";

        setText("player-name", displayName);
        setText("player-telegram-id", "Telegram ID: " + (user.id || "—"));

        setAvatar(user.photo_url, displayName);

        // Overall player level
        setText("player-level", player.level);

        // Overall statistics
        const totals = stats.totals || {};

        setText("player-total-wins", totals.wins);
        setText("player-total-losses", totals.losses);
        setText("player-total-games", totals.games_played);

        // Independent statistics for each game
        renderGameStats(
            "air-hockey",
            games[GAME_IDS.airHockey]
        );

        renderGameStats(
            "soccer-stars",
            games[GAME_IDS.soccerStars]
        );

        renderGameStats(
            "bang-bang",
            games[GAME_IDS.bangBang]
        );

        setPresence(presence.status);

        showMessage("Player profile synchronized with Aryan Game server.");
    }

    async function apiRequest(endpoint, options = {}) {

        if (!telegram?.initData) {
            throw new Error("Telegram authentication data is unavailable.");
        }

        const response = await fetch(API_BASE + endpoint, {
            method: options.method || "GET",

            headers: {
                "Content-Type": "application/json",
                "X-Telegram-Init-Data": telegram.initData,
                ...(options.headers || {})
            },

            body: options.body
                ? JSON.stringify(options.body)
                : undefined
        });

        if (!response.ok) {
            throw new Error("API request failed: " + response.status);
        }

        return response.json();
    }

    async function loadProfile() {

        if (!telegramUser) {
            setText("player-name", "Telegram Player");
            setText("player-telegram-id", "Telegram ID: —");
            setAvatar(null, "?");
            setPresence("unknown");

            showMessage("Open Aryan Game through Telegram to load your account.");
            return;
        }

        // Initial Telegram identity display.
        // The server response will be the verified source of truth.
        const initialName = getTelegramName(telegramUser);

        setText("player-name", initialName);
        setText("player-telegram-id", "Telegram ID: " + telegramUser.id);
        setAvatar(telegramUser.photo_url, initialName);

        setPresence("unknown");
        showMessage("Loading your player profile...");

        try {
            const data = await apiRequest("/profile");

            renderProfile(data);

        } catch (error) {
            console.error("Profile loading error:", error);

            showMessage(
                "Profile API is not connected. Telegram identity is shown, but player statistics are unavailable."
            );
        }
    }

    async function sendHeartbeat() {

        if (!telegram?.initData) return;

        try {
            const data = await apiRequest("/presence/heartbeat", {
                method: "POST",
                body: {}
            });

            if (data.presence?.status) {
                setPresence(data.presence.status);
            }

        } catch (error) {
            console.warn("Presence heartbeat failed:", error);
            setPresence("unknown");
        }
    }

    function startPresence() {

        // Do not report the player as online just because
        // the page is open. The server confirms presence.

        sendHeartbeat();

        setInterval(() => {
            if (document.visibilityState === "visible") {
                sendHeartbeat();
            }
        }, 30000);

        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible") {
                sendHeartbeat();
            }
        });
    }

    function init() {

        if (telegram) {
            telegram.ready();
            telegram.expand();
        }

        loadProfile();
        startPresence();
    }

    return {
        init,
        loadProfile
    };

})();

document.addEventListener("DOMContentLoaded", () => {
    PlayerProfile.init();
});
