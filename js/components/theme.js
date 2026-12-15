
const THEME_STORAGE_KEY = "bible-agenda-theme";

export function initTheme() {
    const themeButton = document.querySelector("[data-theme-toggle]");
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    function applyTheme(theme) {
        const isDark = theme === "dark";

        document.documentElement.classList.toggle("dark", isDark);

        if (themeMeta) {
            themeMeta.setAttribute(
                "content",
                isDark ? "#171B18" : "#F7F6F1"
            );
        }

        if (themeButton) {
            themeButton.setAttribute(
                "aria-label",
                isDark ? "Attiva modalità chiara" : "Attiva modalità scura"
            );

            themeButton.setAttribute("aria-pressed", String(isDark));
        }

        localStorage.setItem(THEME_STORAGE_KEY, theme);
    }

    // Recupera il tema salvato
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const initialTheme = savedTheme === "dark" ? "dark" : "light";

    applyTheme(initialTheme);

    // Gestisce il pulsante del tema
    if (themeButton) {
        themeButton.addEventListener("click", () => {
            const isDark = document.documentElement.classList.contains("dark");

            applyTheme(isDark ? "light" : "dark");
        });
    }
}
