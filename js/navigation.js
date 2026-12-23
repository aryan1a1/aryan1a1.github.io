/* ARYAN GAME - PAGE LOADER AND NAVIGATION */
(function () {
    const PAGE_FILES = {
        home: "pages/home.html",
        games: "pages/games.html",
        wallet: "pages/wallet.html",
        leaderboard: "pages/leaderboard.html",
        profile: "pages/profile.html"
    };

    async function loadAllPages() {
        const container = document.getElementById("pages-container");
        if (!container) throw new Error("Pages container was not found.");

        const loadedPages = await Promise.all(Object.entries(PAGE_FILES).map(async ([name, url]) => {
            const page = document.createElement("section");
            page.className = "page";
            page.id = `page-${name}`;
            page.dataset.pageContent = name;

            try {
                const response = await fetch(url, { cache: "no-cache" });
                if (!response.ok) throw new Error(`Could not load ${url} (${response.status}).`);
                page.innerHTML = await response.text();
            } catch (error) {
                console.error(error);
                page.innerHTML = `<div class="empty-panel"><h3>Page could not be loaded</h3><p>${name} page is unavailable. Check that the app is being served over HTTP/HTTPS and that the pages folder was uploaded.</p></div>`;
            }
            return page;
        }));

        container.replaceChildren(...loadedPages);
        navigateTo("home", false);
        return true;
    }

    function navigateTo(pageName, scroll = true) {
        if (!PAGE_FILES[pageName]) return;
        const target = document.getElementById(`page-${pageName}`);
        if (!target) return;

        document.querySelectorAll("#pages-container .page").forEach(page => page.classList.remove("active"));
        document.querySelectorAll(".nav-item[data-page]").forEach(item => {
            item.classList.toggle("active", item.dataset.page === pageName);
        });
        target.classList.add("active");

        if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
    }

    window.AryanNavigation = { loadAllPages, navigateTo };
})();
