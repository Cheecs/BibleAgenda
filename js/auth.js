
import { auth } from "./firebase.js";

import { initTheme } from "./components/theme.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    updateProfile
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";


// =============================
// ELEMENTI HTML
// =============================

const form = document.querySelector("#auth-form");

const usernameInput = document.querySelector("#username");
const passwordInput = document.querySelector("#password");

const confirmPasswordInput =
    document.querySelector("#confirm-password");

const confirmPasswordGroup =
    document.querySelector("#confirm-password-group");

const title = document.querySelector("#auth-title");
const description = document.querySelector("#auth-description");

const submitButton = document.querySelector("#auth-submit");

const switchText = document.querySelector("#auth-switch-text");
const switchButton = document.querySelector("#auth-switch-button");

const passwordToggle = document.querySelector("#password-toggle");

const errorBox = document.querySelector("#auth-error");

const privacyMessage = document.querySelector("#auth-privacy");


// =============================
// STATO
// =============================

let mode = "login";
let isLoading = false;
let authReady = false;


// =============================
// USERNAME
// =============================

function normalizeUsername(username) {
    return username.trim().toLowerCase();
}

function usernameToEmail(username) {
    return `${normalizeUsername(username)}@biblestudy.local`;
}

function isValidUsername(username) {
    return /^[a-z0-9_]{3,24}$/.test(username);
}


// =============================
// ERRORI
// =============================

function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
}

function clearError() {
    errorBox.textContent = "";
    errorBox.hidden = true;
}

function getErrorMessage(error) {

    const messages = {

        "auth/invalid-credential":
            "Username o password non corretti.",

        "auth/user-not-found":
            "Username o password non corretti.",

        "auth/wrong-password":
            "Username o password non corretti.",

        "auth/email-already-in-use":
            "Questo username è già utilizzato.",

        "auth/weak-password":
            "La password non è abbastanza sicura.",

        "auth/too-many-requests":
            "Troppi tentativi. Riprova più tardi.",

        "auth/network-request-failed":
            "Errore di connessione. Controlla Internet.",

        "auth/user-disabled":
            "Questo account è stato disabilitato.",

        "auth/operation-not-allowed":
            "Il metodo di autenticazione non è abilitato."
    };

    return messages[error.code]
        || "Si è verificato un errore. Riprova.";
}


// =============================
// CAMBIO MODALITÀ
// =============================

function setMode(newMode) {

    mode = newMode;

    const isRegister = mode === "register";
    privacyMessage.hidden = !isRegister;

    clearError();

    title.textContent = isRegister
        ? "Crea il tuo account"
        : "Bentornato";

    description.textContent = isRegister
        ? "Inizia il tuo percorso di studio."
        : "Accedi alla tua agenda personale.";

    submitButton.textContent = isRegister
        ? "Registrati"
        : "Accedi";

    switchText.textContent = isRegister
        ? "Hai già un account?"
        : "Non hai un account?";

    switchButton.textContent = isRegister
        ? "Accedi"
        : "Registrati";

    confirmPasswordGroup.hidden = !isRegister;
    confirmPasswordInput.required = isRegister;

    passwordInput.autocomplete = isRegister
        ? "new-password"
        : "current-password";

    passwordInput.value = "";
    confirmPasswordInput.value = "";

    document.title = isRegister
        ? "Registrati | Bible Agenda"
        : "Accedi | Bible Agenda";
}

switchButton.addEventListener("click", () => {

    if (isLoading) return;

    setMode(
        mode === "login" ? "register" : "login"
    );
});


// =============================
// MOSTRA PASSWORD
// =============================

passwordToggle.addEventListener("click", () => {

    const isHidden = passwordInput.type === "password";

    passwordInput.type = isHidden
        ? "text"
        : "password";

    passwordToggle.setAttribute(
        "aria-label",
        isHidden ? "Nascondi password" : "Mostra password"
    );

    passwordToggle.setAttribute(
        "aria-pressed",
        String(isHidden)
    );
});


// =============================
// LOADING
// =============================

function setLoading(value) {

    isLoading = value;

    submitButton.disabled = value || !authReady;
    switchButton.disabled = value;

    usernameInput.readOnly = value;
    passwordInput.readOnly = value;
    confirmPasswordInput.readOnly = value;

    if (value) {

        submitButton.textContent = mode === "register"
            ? "Registrazione in corso..."
            : "Accesso in corso...";

    } else {

        submitButton.textContent = mode === "register"
            ? "Registrati"
            : "Accedi";
    }
}


// =============================
// AUTENTICAZIONE
// =============================

form.addEventListener("submit", async event => {

    event.preventDefault();

    if (isLoading || !authReady) return;

    clearError();

    const username = normalizeUsername(usernameInput.value);
    const password = passwordInput.value;

    if (!isValidUsername(username)) {

        showError(
            "Lo username deve contenere da 3 a 24 caratteri: "
            + "lettere, numeri o underscore."
        );

        return;
    }

    if (mode === "register") {

        if (password.length < 8) {

            showError(
                "La password deve contenere almeno 8 caratteri."
            );

            return;
        }

        if (password !== confirmPasswordInput.value) {

            showError("Le password non coincidono.");

            return;
        }
    }

    const email = usernameToEmail(username);

    setLoading(true);

    try {

        if (mode === "register") {

            const credential =
                await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            try {

                await updateProfile(credential.user, {
                    displayName: username
                });

            } catch (profileError) {

                // L'account è comunque stato creato.
                console.warn(profileError);
            }

        } else {

            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );
        }

        window.location.replace("./index.html");

    } catch (error) {

        console.error("Authentication error:", error);

        showError(getErrorMessage(error));

        setLoading(false);
    }
});



// =============================
// INIZIALIZZAZIONE
// =============================

initTheme();

onAuthStateChanged(auth, user => {

    if (isLoading) return;

    if (user) {

        window.location.replace("./index.html");

    } else {

        authReady = true;

        submitButton.disabled = false;
    }
});

