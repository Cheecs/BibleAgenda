
import { auth, db } from "./firebase.js";

import {
    collection,
    doc,
    setDoc,
    deleteDoc,
    onSnapshot,
    writeBatch
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";


// =============================
// UTENTE CORRENTE
// =============================

function getUserId() {

    const user = auth.currentUser;

    if (!user) {
        throw new Error("Utente non autenticato.");
    }

    return user.uid;
}


// =============================
// RIFERIMENTI FIRESTORE
// =============================

function getCollection(collectionName) {

    return collection(
        db,
        "users",
        getUserId(),
        collectionName
    );
}

function getDocument(collectionName, id) {

    return doc(
        getCollection(collectionName),
        id
    );
}


// =============================
// ASCOLTO IN TEMPO REALE
// =============================

export function subscribeToCollection(
    collectionName,
    callback,
    onError = console.error
) {

    return onSnapshot(

        getCollection(collectionName),

        snapshot => {

            const items = snapshot.docs.map(document => ({
                ...document.data(),
                id: document.id
            }));

            callback(items);
        },

        onError
    );
}


// =============================
// AGGIUNTA E MODIFICA
// =============================

export function saveItem(collectionName, item) {

    return setDoc(
        getDocument(collectionName, item.id),
        item
    );
}


// =============================
// ELIMINAZIONE
// =============================

export function removeItem(collectionName, id) {

    return deleteDoc(
        getDocument(collectionName, id)
    );
}


// =============================
// COMPLETAMENTO ELEMENTO
// =============================

export function moveToHistory(collectionName, item) {

    const batch = writeBatch(db);

    const historyItem = {
        ...item,

        type: collectionName === "verses"
            ? "verse"
            : "study",

        completedAt: Date.now()
    };

    batch.set(
        getDocument("history", item.id),
        historyItem
    );

    batch.delete(
        getDocument(collectionName, item.id)
    );

    return batch.commit();
}
