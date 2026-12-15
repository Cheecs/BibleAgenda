
import { initNavigation } from "./components/navigation.js";
import { initTheme } from "./components/theme.js";
import { initContent } from "./content.js";

document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNavigation();
    initContent();

    console.log("Bible Agenda inizializzato correttamente!");
});
