const project = document.querySelector("#github-latest-project");
const label = document.querySelector("#github-latest-label");
const checked = document.querySelector("#github-activity-checked");
const details = document.querySelector("#github-recent-commits");
const commits = document.querySelector("#github-commit-list");
const username = new URL(project.href).pathname.split("/")[1];
const cacheKey = "portfolio-github-activity-v1";
const maxSavedAge = 7 * 24 * 60 * 60 * 1000;
const dateLabel = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

function isActivity(data) {
    return typeof data?.repository === "string" && /^[a-z\d-]+\/[a-z\d._-]+$/i.test(data.repository) &&
        Number.isFinite(Date.parse(data.checkedAt)) && Array.isArray(data.commits) &&
        data.commits.length > 0 && data.commits.length <= 3 &&
        data.commits.every(commit => typeof commit?.message === "string" && commit.message.length <= 160 &&
            /^[a-f\d]{40}$/i.test(commit.sha) && Number.isFinite(Date.parse(commit.date)));
}

function showActivity(data, fromStorage = false) {
    const repositoryUrl = "https://github.com/" + data.repository;
    project.href = repositoryUrl;
    project.textContent = data.repository.split("/")[1];
    if (fromStorage) label.textContent = "Last saved activity:";
    else if (data.repositoryOnly) label.textContent = "Recent activity in:";
    else label.textContent = "Latest public activity:";
    label.hidden = false;

    checked.textContent = "Checked " + dateLabel.format(new Date(data.checkedAt));
    checked.hidden = false;

    const entries = data.commits.map(commit => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = repositoryUrl + "/commit/" + commit.sha;
        link.textContent = commit.message;
        const date = document.createElement("time");
        date.dateTime = commit.date;
        date.className = "github-activity-meta";
        date.textContent = dateLabel.format(new Date(commit.date));
        item.append(link, " · ", date);
        return item;
    });
    commits.replaceChildren(...entries);
    details.hidden = false;
}

function readSavedActivity() {
    try {
        const data = JSON.parse(localStorage.getItem(cacheKey));
        if (isActivity(data) && Date.now() - Date.parse(data.checkedAt) < maxSavedAge) return data;
    } catch {
        // The live request and profile link still work if storage is unavailable.
    }
    return null;
}

function saveActivity(activity, saved) {
    if (saved && Date.parse(activity.checkedAt) < Date.parse(saved.checkedAt)) return;
    try {
        localStorage.setItem(cacheKey, JSON.stringify(activity));
    } catch {
        // Visitors can still see the activity on this page.
    }
}

async function requestActivity(url, signal) {
    try {
        const response = await fetch(url, {
            headers: { Accept: "application/json" },
            signal
        });
        if (response.ok) return await response.json();
    } catch {
        // A failed or canceled request may leave the saved result on screen.
    }
    return null;
}

async function checkSavedRepository(repository, signal) {
    const url = new URL("/repos/" + repository + "/commits", "https://api.github.com");
    url.search = new URLSearchParams({ author: username, per_page: "3" });
    const items = await requestActivity(url, signal);
    if (!Array.isArray(items)) return null;

    return {
        repository,
        repositoryOnly: true,
        checkedAt: new Date().toISOString(),
        commits: items.slice(0, 3).map(item => {
            const message = item?.commit?.message;
            return {
                message: typeof message === "string" ? message.trim().split("\n", 1)[0].slice(0, 160) : "",
                date: item?.commit?.author?.date,
                sha: item?.sha
            };
        })
    };
}

function canShowActivity(activity, saved) {
    if (!isActivity(activity)) return false;
    if (!saved || activity.repository.toLowerCase() !== saved.repository.toLowerCase()) return true;
    // A cached response from the server can be older than the commit already shown.
    return Date.parse(activity.commits[0].date) >= Date.parse(saved.commits[0].date);
}

async function loadActivity() {
    const saved = readSavedActivity();
    if (saved) showActivity(saved, true);

    const controller = new AbortController();
    const cancel = () => controller.abort();
    const timeout = setTimeout(cancel, 12000);
    window.addEventListener("pagehide", cancel, { once: true });
    try {
        let activity = await requestActivity("/api/github-activity", controller.signal);
        if (controller.signal.aborted) return;

        if (!canShowActivity(activity, saved) && saved) {
            activity = await checkSavedRepository(saved.repository, controller.signal);
        }
        if (controller.signal.aborted || !canShowActivity(activity, saved)) return;

        showActivity(activity);
        saveActivity(activity, saved);
    } finally {
        clearTimeout(timeout);
        window.removeEventListener("pagehide", cancel);
    }
}

loadActivity();
