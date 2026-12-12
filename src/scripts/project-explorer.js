const form = document.querySelector("#project-filter");
const topic = document.querySelector("#topic");
const button = form.querySelector("button");
const status = document.querySelector("#filter-status");
const noMatches = document.querySelector("#no-matches");
const clear = document.querySelector("#clear-filter");
const projects = document.querySelectorAll("#project-list [data-topics]");
const topics = new Map(Array.from(topic.options, option => [option.value, option.textContent]));
let request = null;

function topicFromUrl() {
    const savedTopic = new URL(location.href).searchParams.get("topic");
    return topics.has(savedTopic) ? savedTopic : "all";
}

function showProjects(selection) {
    const filtered = selection !== "all";
    if (!filtered && document.activeElement === clear) topic.focus();
    clear.hidden = !filtered;

    let visible = 0;
    for (const project of projects) {
        const hide = filtered && !project.dataset.topics.split(" ").includes(selection);
        if (project.hidden !== hide) project.hidden = hide;
        if (!hide) visible += 1;
    }

    noMatches.hidden = !filtered || visible !== 0;
    const count = visible === 1 ? "1 project" : visible + " projects";
    status.textContent = filtered ? count + " for " + topics.get(selection) + "." : "";
}

function showCurrentView() {
    topic.value = topicFromUrl();
    showProjects(topic.value);
}

function setTopic(selection) {
    const url = new URL(location.href);
    if (selection === "all") url.searchParams.delete("topic");
    else url.searchParams.set("topic", selection);
    if (url.href !== location.href) history.pushState(null, "", url);
    showCurrentView();
}

function finishRequest(active) {
    if (request !== active) return;
    clearTimeout(active.timeout);
    request = null;
    button.removeAttribute("aria-disabled");
}

function stopRequest() {
    const active = request;
    if (!active) return false;
    finishRequest(active);
    active.controller.abort();
    return true;
}

async function submitFilter(event) {
    event.preventDefault();
    if (request || !topics.has(topic.value)) return;

    const selection = topic.value;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const active = { controller, timeout };
    request = active;
    button.setAttribute("aria-disabled", "true");
    status.textContent = "Checking your selection…";

    try {
        const response = await fetch("https://api.oq-134b.site/validate-inputs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ inputs: { topic: selection } }),
            credentials: "omit",
            referrerPolicy: "no-referrer",
            redirect: "error",
            signal: controller.signal
        });
        if (!response.ok) throw new Error("Validation failed.");
        const data = await response.json();
        const validatedTopic = data?.inputs?.topic;
        if (validatedTopic !== selection) throw new Error("Unexpected topic.");
        if (request !== active || controller.signal.aborted) return;

        setTopic(validatedTopic);
    } catch {
        if (request === active) status.textContent = "Couldn't check that topic. Try again.";
    } finally {
        finishRequest(active);
    }
}

form.addEventListener("submit", submitFilter);
topic.addEventListener("change", function () {
    if (stopRequest()) showProjects(topicFromUrl());
});
clear.addEventListener("click", function (event) {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    stopRequest();
    setTopic("all");
});

window.addEventListener("popstate", function () {
    stopRequest();
    showCurrentView();
});
window.addEventListener("pagehide", function () {
    if (stopRequest()) showCurrentView();
});

showCurrentView();
form.hidden = false;
