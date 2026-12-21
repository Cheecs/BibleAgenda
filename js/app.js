
import { initNavigation } from "./components/navigation.js";
import { initTheme } from "./components/theme.js";
import { auth } from "./firebase.js";

import {
    initContent,
    stopDatabaseSync
} from "./content.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";


let initialized = false;


// =============================
// PROFILO UTENTE
// =============================

function renderUserProfile(user) {

    const username = user.displayName
        || user.email?.split("@")[0]
        || "Utente";

    document.querySelectorAll("[data-username]")
        .forEach(element => {
            element.textContent = username;
        });

    document.querySelectorAll("[data-user-avatar]")
        .forEach(element => {
            element.textContent =
                username.charAt(0).toUpperCase();
        });
}


// =============================
// LOGOUT
// =============================

function initLogout() {

    document.querySelectorAll("[data-logout]")
        .forEach(button => {

            button.addEventListener("click", async () => {

                if (!confirm("Vuoi uscire dal tuo account?")) {
                    return;
                }

                try {

                    await signOut(auth);

                    window.location.replace("./login.html");

                } catch (error) {

                    console.error("Logout error:", error);

                    alert("Impossibile effettuare il logout.");
                }
            });
        });
}



// =============================
// INIZIALIZZAZIONE
// =============================

document.addEventListener("DOMContentLoaded", () => {

    initTheme();

    onAuthStateChanged(auth, user => {

        if (!user) {

            document.body.hidden = true;

            stopDatabaseSync();

            window.location.replace("./login.html");

            return;
        }

        if (initialized) return;

        initialized = true;

        renderUserProfile(user);

        initNavigation();
        initContent();
        initLogout();

        document.body.hidden = false;

        console.log("Bible Agenda inizializzato!");
    });
});

