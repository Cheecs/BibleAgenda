
import {
    subscribeToCollection,
    saveItem,
    removeItem,
    moveToHistory
} from "./database.js";

let data = {
    verses: [],
    studies: [],
    history: []
};

let activeStudyFilter = "all";
let activeHistoryFilter = "all";

// -----------------------------
// UTILITÀ
// -----------------------------

function generateId() {
    return crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatDate(timestamp) {
    return new Intl.DateTimeFormat("it-IT", {
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(new Date(timestamp));
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
}

function createButton(text, className, action, id) {
    const button = createElement("button", className, text);

    button.type = "button";
    button.dataset.cardAction = action;
    button.dataset.id = id;

    return button;
}

// -----------------------------
// MODALE
// -----------------------------

function createModal() {
    const dialog = document.createElement("dialog");

    dialog.className = "content-dialog";

    dialog.innerHTML = `
        <form id="content-form" class="content-form">
            <div class="modal-header">
                <h2 id="modal-title">Nuovo elemento</h2>

                <button type="button"
                    class="modal-close"
                    data-modal-close
                    aria-label="Chiudi">
                    &times;
                </button>
            </div>

            <div id="modal-fields"></div>

            <div class="modal-actions">
                <button type="button"
                    class="secondary-button"
                    data-modal-close>
                    Annulla
                </button>

                <button type="submit" class="primary-button">
                    Salva
                </button>
            </div>
        </form>
    `;

    document.body.appendChild(dialog);

    dialog.querySelectorAll("[data-modal-close]").forEach(button => {
        button.addEventListener("click", () => dialog.close());
    });

    dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
    });

    return dialog;
}

const modal = createModal();

function addField(container, labelText, name, value = "", multiline = false) {
    const wrapper = createElement("div", "form-group");
    const label = createElement("label", "", labelText);

    let input;

    if (multiline) {
        input = createElement("textarea", "form-input");
        input.rows = 4;
    } else {
        input = createElement("input", "form-input");
        input.type = "text";
    }

    input.name = name;
    input.value = value;
    input.required = !multiline;

    label.htmlFor = `field-${name}`;
    input.id = `field-${name}`;

    wrapper.append(label, input);
    container.appendChild(wrapper);

    return input;
}


function handleDatabaseError(error) {

    console.error("Firestore error:", error);

    if (error.code === "permission-denied") {

        alert(
            "Non hai i permessi necessari per questa operazione."
        );

        return;
    }

    alert(
        "Si è verificato un errore durante "
        + "la sincronizzazione dei dati."
    );
}


function openEditor(type, item = null) {
    const isVerse = type === "verse";
    const title = document.querySelector("#modal-title");
    const fields = document.querySelector("#modal-fields");
    const form = document.querySelector("#content-form");

    title.textContent = item
        ? "Modifica elemento"
        : isVerse ? "Nuovo versetto" : "Nuovo tema";

    fields.replaceChildren();

    if (isVerse) {
        addField(fields, "Riferimento biblico", "reference",
            item?.reference || "");

        addField(fields, "Note", "notes",
            item?.notes || "", true);
    } else {
        addField(fields, "Titolo del tema", "title",
            item?.title || "");

        const statusWrapper = createElement("div", "form-group");
        const statusLabel = createElement("label", "", "Stato");
        const status = createElement("select", "form-input");

        status.name = "status";
        status.id = "field-status";

        [
            { value: "todo", label: "Da iniziare" },
            { value: "in-progress", label: "In corso" }
        ].forEach(optionData => {
            const option = createElement(
                "option",
                "",
                optionData.label
            );

            option.value = optionData.value;
            status.appendChild(option);
        });

        status.value = item?.status || "todo";
        statusLabel.htmlFor = "field-status";

        statusWrapper.append(statusLabel, status);
        fields.appendChild(statusWrapper);

        addField(fields, "Note", "notes",
            item?.notes || "", true);
    }


    form.onsubmit = event => {

        event.preventDefault();

        const formData = new FormData(form);
        const now = Date.now();

        let newItem;
        let collectionName;

        if (isVerse) {

            const reference = formData.get("reference").trim();

            if (!reference) {
                alert("Inserisci un riferimento biblico.");
                return;
            }

            collectionName = "verses";

            newItem = {

                id: item?.id || generateId(),

                reference: reference,

                notes: formData.get("notes").trim(),

                createdAt: item?.createdAt || now,

                updatedAt: now
            };

        } else {

            const studyTitle = formData.get("title").trim();

            if (!studyTitle) {
                alert("Inserisci il titolo del tema.");
                return;
            }

            collectionName = "studies";

            newItem = {

                id: item?.id || generateId(),

                title: studyTitle,

                status: formData.get("status"),

                notes: formData.get("notes").trim(),

                createdAt: item?.createdAt || now,

                updatedAt: now
            };
        }

        try {

            saveItem(collectionName, newItem)
                .catch(handleDatabaseError);

            modal.close();

        } catch (error) {

            handleDatabaseError(error);
        }
    };


    modal.showModal();
}

// -----------------------------
// CREAZIONE CARD
// -----------------------------

function createContentCard(item, type, completed = false) {
    const isVerse = type === "verse";
    const title = isVerse ? item.reference : item.title;

    const card = createElement("article", "content-card");
    const main = createElement("div", "card-main");
    const content = createElement("div", "card-content");

    const titleRow = createElement("div", "card-title-row");
    const heading = createElement("h3", "card-title", title);

    titleRow.appendChild(heading);

    const badge = createElement(
        "span",
        isVerse ? "type-badge" : "status-badge",
        isVerse ? "Versetto" :
            item.status === "in-progress" ? "In corso" : "Da iniziare"
    );

    titleRow.appendChild(badge);
    content.appendChild(titleRow);

    if (item.notes) {
        content.appendChild(
            createElement("p", "card-notes", item.notes)
        );
    }

    const date = completed
        ? item.completedAt
        : item.createdAt;

    content.appendChild(
        createElement(
            "p",
            "card-date",
            `${completed ? "Completato il" : "Creato il"} ${formatDate(date)}`
        )
    );

    main.appendChild(content);
    card.appendChild(main);

    const actions = createElement("div", "card-actions");

    if (completed) {
        actions.appendChild(
            createButton("Elimina", "text-button", "delete-history", item.id)
        );
    } else {
        actions.appendChild(
            createButton("Modifica", "text-button", "edit", item.id)
        );

        actions.appendChild(
            createButton("Completa", "complete-button", "complete", item.id)
        );

        actions.appendChild(
            createButton("Elimina", "text-button", "delete", item.id)
        );
    }

    card.appendChild(actions);

    return card;
}

// -----------------------------
// RENDER DELLE LISTE
// -----------------------------


function renderCounters() {
    const counters = {
        verses: data.verses.length,
        studies: data.studies.length,
        history: data.history.length
    };

    Object.entries(counters).forEach(([key, value]) => {
        const elements = document.querySelectorAll(
            `[data-count="${key}"]`
        );

        elements.forEach(element => {
            element.textContent = value;
        });
    });
}


function renderEmptyState(container, message) {
    if (container.children.length === 0) {
        const empty = createElement(
            "p",
            "empty-message",
            message
        );

        container.appendChild(empty);
    }
}


function renderVerses() {
    const container = document.querySelector(".verse-list");

    if (!container) return;

    container.replaceChildren();

    data.verses.forEach(verse => {
        container.appendChild(
            createContentCard(verse, "verse")
        );
    });

    renderEmptyState(container, "Non hai ancora salvato nessun versetto.");
}


function renderStudies() {
    const container = document.querySelector(".study-list");

    if (!container) return;

    container.replaceChildren();

    const filteredStudies = data.studies.filter(study => {
        if (activeStudyFilter === "all") return true;

        return study.status === activeStudyFilter;
    });

    filteredStudies.forEach(study => {
        container.appendChild(
            createContentCard(study, "study")
        );
    });

    renderEmptyState(
        container,
        data.studies.length === 0
            ? "Non hai ancora aggiunto temi di studio."
            : "Non ci sono temi in questa categoria."
    );
}


function renderHistory() {
    const container = document.querySelector(".history-list");

    if (!container) return;

    container.replaceChildren();

    const filteredHistory = [...data.history]
        .filter(item => {
            if (activeHistoryFilter === "all") return true;

            return item.type === activeHistoryFilter;
        })
        .sort((a, b) => b.completedAt - a.completedAt);

    filteredHistory.forEach(item => {
        container.appendChild(
            createContentCard(item, item.type, true)
        );
    });

    renderEmptyState(
        container,
        data.history.length === 0
            ? "Qui compariranno i tuoi elementi completati."
            : "Non ci sono elementi in questa categoria."
    );
}


function renderAll() {
    renderVerses();
    renderStudies();
    renderHistory();
    renderCounters();
}


// -----------------------------
// COMPLETAMENTO ED ELIMINAZIONE
// -----------------------------


function completeItem(type, id) {

    const collectionName = type === "verse"
        ? "verses"
        : "studies";

    const item = data[collectionName].find(
        element => element.id === id
    );

    if (!item) return;

    try {

        moveToHistory(collectionName, item)
            .catch(handleDatabaseError);

    } catch (error) {

        handleDatabaseError(error);
    }
}



function deleteItem(type, id) {

    if (!confirm(
        "Vuoi eliminare definitivamente questo elemento?"
    )) {
        return;
    }

    const collectionName = type === "verse"
        ? "verses"
        : "studies";

    try {

        removeItem(collectionName, id)
            .catch(handleDatabaseError);

    } catch (error) {

        handleDatabaseError(error);
    }
}



function deleteHistory(id) {

    if (!confirm(
        "Vuoi eliminare definitivamente "
        + "questo elemento dallo storico?"
    )) {
        return;
    }

    try {

        removeItem("history", id)
            .catch(handleDatabaseError);

    } catch (error) {

        handleDatabaseError(error);
    }
}


// -----------------------------
// EVENTI
// -----------------------------


function initFilters() {
    // Filtri dei temi
    document.querySelectorAll("[data-study-filter]").forEach(button => {
        button.addEventListener("click", () => {
            activeStudyFilter = button.dataset.studyFilter;

            document.querySelectorAll("[data-study-filter]").forEach(item => {
                item.classList.toggle("active", item === button);
            });

            renderStudies();
        });
    });

    // Filtri dello storico
    document.querySelectorAll("[data-history-filter]").forEach(button => {
        button.addEventListener("click", () => {
            activeHistoryFilter = button.dataset.historyFilter;

            document.querySelectorAll("[data-history-filter]").forEach(item => {
                item.classList.toggle("active", item === button);
            });

            renderHistory();
        });
    });
}


let subscriptions = [];

function initDatabaseSync() {

    stopDatabaseSync();

    subscriptions = [

        subscribeToCollection("verses", items => {

            data.verses = items.sort(
                (a, b) => b.createdAt - a.createdAt
            );

            renderAll();

        }, handleDatabaseError),


        subscribeToCollection("studies", items => {

            data.studies = items.sort(
                (a, b) => b.createdAt - a.createdAt
            );

            renderAll();

        }, handleDatabaseError),


        subscribeToCollection("history", items => {

            data.history = items.sort(
                (a, b) => b.completedAt - a.completedAt
            );

            renderAll();

        }, handleDatabaseError)
    ];
}


export function stopDatabaseSync() {

    subscriptions.forEach(unsubscribe => {

        unsubscribe();
    });

    subscriptions = [];

    data = {
        verses: [],
        studies: [],
        history: []
    };

    renderAll();
}



export function initContent() {
    initFilters();
    initDatabaseSync();

    document.addEventListener("click", event => {
        const addButton = event.target.closest("[data-action]");

        if (addButton) {
            const action = addButton.dataset.action;

            if (action === "add-verse") {
                openEditor("verse");
            }

            if (action === "add-study") {
                openEditor("study");
            }

            return;
        }

        const button = event.target.closest("[data-card-action]");

        if (!button) return;

        const action = button.dataset.cardAction;
        const id = button.dataset.id;

        if (action === "delete-history") {
            deleteHistory(id);
            return;
        }

        const verse = data.verses.find(item => item.id === id);
        const study = data.studies.find(item => item.id === id);

        const type = verse ? "verse" : "study";
        const item = verse || study;

        if (!item) return;

        if (action === "edit") {
            openEditor(type, item);
        }

        if (action === "complete") {
            completeItem(type, id);
        }

        if (action === "delete") {
            deleteItem(type, id);
        }
    });

    renderAll();
}
