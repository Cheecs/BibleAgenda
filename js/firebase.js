
import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    initializeFirestore,
    persistentLocalCache,
    persistentMultipleTabManager
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";


// CONFIGURAZIONE FIREBASE

const firebaseConfig = {
    apiKey: "AIzaSyACXGDYvdquSwgytBgzM5wMjppg1_dw-qM",
    authDomain: "bible-agenda.firebaseapp.com",
    projectId: "bible-agenda",
    storageBucket: "bible-agenda.firebasestorage.app",
    messagingSenderId: "812947302799",
    appId: "1:812947302799:web:358c1e3982d2bb41a3c3fa"
};


// INIZIALIZZAZIONE

const app = initializeApp(firebaseConfig);


// AUTHENTICATION

const auth = getAuth(app);


// FIRESTORE CON CACHE OFFLINE

const db = initializeFirestore(app, {
    localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager()
    })
});


// ESPORTAZIONE

export { app, auth, db };
