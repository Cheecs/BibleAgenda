
const pageTitles = {
    verses: "Versi da rileggere",
    studies: "Temi di studio",
    history: "Storico"
};

export function initNavigation() {
    const navigationButtons = document.querySelectorAll("[data-page]");
    const pages = document.querySelectorAll("[data-page-content]");
    const pageTitle = document.querySelector("[data-page-title]");

    function showPage(pageName) {
        if (!pageTitles[pageName]) return;

        // Mostra la pagina selezionata
        pages.forEach((page) => {
            page.hidden = page.dataset.pageContent !== pageName;
        });

        // Aggiorna lo stato dei pulsanti di navigazione
        navigationButtons.forEach((button) => {
            const isActive = button.dataset.page === pageName;

            button.classList.toggle("active", isActive);

            if (isActive) {
                button.setAttribute("aria-current", "page");
            } else {
                button.removeAttribute("aria-current");
            }
        });

        // Aggiorna il titolo, se presente
        if (pageTitle) {
            pageTitle.textContent = pageTitles[pageName];
        }

        // Memorizza la pagina selezionata
        localStorage.setItem("bible-agenda-page", pageName);
    }

    // Gestisce i click sui pulsanti
    navigationButtons.forEach((button) => {
        button.addEventListener("click", () => {
            showPage(button.dataset.page);
        });
    });

    // Ripristina l'ultima pagina visitata
    const savedPage = localStorage.getItem("bible-agenda-page");
    showPage(savedPage || "verses");
}
