document.addEventListener("DOMContentLoaded", () => {
document.querySelectorAll("[data-game]").forEach(card => {
  card.addEventListener("click", () => {
    const game = card.dataset.game;

    if (game === "hockey") {
      window.location.href = "games/hockey/index.html";
      return;
    }

    const names = {
      chess: "شطرنج سلطنتی",
      target: "میدان هدف",
      battle: "نبرد سلطنتی"
    };

    window.AryanGame?.showToast(
      (names[game] || "این بازی") + " هنوز آماده نشده است."
    );
  });
});
});
