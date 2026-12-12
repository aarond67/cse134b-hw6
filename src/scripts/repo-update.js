function readCommit(data, repo) {
    const item = Array.isArray(data) ? data[0] : null;
    const message = item?.commit?.message;
    const date = item?.commit?.committer?.date;
    const sha = item?.sha;
    if (typeof message !== "string" || !message.trim() ||
        typeof date !== "string" || !Number.isFinite(Date.parse(date)) ||
        typeof sha !== "string" || !/^[a-f0-9]{40}$/i.test(sha)) {
        throw new Error("GitHub did not return a usable commit.");
    }

    return {
        subject: message.trim().split(/\r?\n/, 1)[0].slice(0, 180),
        date,
        shortSha: sha.slice(0, 7),
        url: "https://github.com/" + repo + "/commit/" + sha
    };
}

class RepoUpdate extends HTMLElement {
    static get observedAttributes() {
        return ["compact"];
    }

    request = null;

    connectedCallback() {
        this.requestButton = this.querySelector("button");
        if (!this.requestButton) return;

        this.requestButton.addEventListener("click", this.loadUpdate);
        window.addEventListener("pagehide", this.cancelUpdate);
        this.requestButton.hidden = false;
        this.applyLayout();
    }

    disconnectedCallback() {
        this.requestButton?.removeEventListener("click", this.loadUpdate);
        this.requestButton = null;
        window.removeEventListener("pagehide", this.cancelUpdate);
        this.cancelUpdate();
    }

    attributeChangedCallback() {
        this.applyLayout();
    }

    applyLayout() {
        const compact = this.hasAttribute("compact");
        const intro = this.querySelector(".repo-intro");
        const subject = this.querySelector(".commit-subject");
        if (intro) intro.hidden = compact;
        if (subject) subject.hidden = compact || !subject.textContent;
    }

    showCommit(commit, result) {
        const stamp = new Date(commit.date);
        const date = document.createElement("time");
        date.dateTime = stamp.toISOString();
        date.textContent = stamp.toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });

        const link = document.createElement("a");
        link.href = commit.url;
        link.textContent = "View commit " + commit.shortSha;

        this.querySelector(".commit-subject").textContent = commit.subject;
        result.replaceChildren(date, " · ", link);
        result.hidden = false;
        this.applyLayout();
        return date.textContent;
    }

    finishRequest(request) {
        if (this.request !== request) return;
        clearTimeout(request.timeout);
        this.request = null;
        request.button.removeAttribute("aria-disabled");
    }

    cancelUpdate = () => {
        const request = this.request;
        if (!request) return;
        this.finishRequest(request);
        request.controller.abort();
        const status = this.querySelector(".repo-status");
        if (status) status.textContent = "";
    };

    loadUpdate = async event => {
        if (this.request) return;
        const repo = this.dataset.repo;
        if (!/^[\w.-]+\/[\w.-]+$/.test(repo || "")) return;

        const button = event.currentTarget;
        const status = this.querySelector(".repo-status");
        const result = this.querySelector(".commit-result");
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const request = { button, controller, timeout };
        this.request = request;
        button.setAttribute("aria-disabled", "true");
        status.textContent = "Checking GitHub…";

        try {
            const response = await fetch("https://api.github.com/repos/" + repo + "/commits?per_page=1", {
                headers: { Accept: "application/vnd.github+json" },
                credentials: "omit",
                referrerPolicy: "no-referrer",
                redirect: "error",
                signal: controller.signal
            });
            if (!response.ok) throw new Error("GitHub returned " + response.status + ".");

            const commit = readCommit(await response.json(), repo);
            if (this.request !== request || controller.signal.aborted || !this.isConnected) return;

            const date = this.showCommit(commit, result);
            button.textContent = "Refresh latest commit";
            status.textContent = "GitHub update loaded. " + date + ".";
        } catch {
            if (this.request !== request) return;
            status.textContent = result.hidden
                ? "Couldn't reach the latest update. Try again or browse the repository below."
                : "Couldn't refresh the update. The last result is still shown.";
            button.textContent = "Try again";
        } finally {
            this.finishRequest(request);
        }
    };
}

customElements.define("repo-update", RepoUpdate);

function setupRepoView() {
    const layoutButton = document.querySelector("#repo-layout");
    if (!layoutButton) return;
    const panel = document.getElementById(layoutButton.getAttribute("aria-controls"));
    if (!panel) return;
    const preferenceKey = "portfolio-repo-view";

    function applyRepoView(compact) {
        panel.toggleAttribute("compact", compact);
        layoutButton.textContent = compact ? "Use full view" : "Use compact view";
    }

    let compact = false;
    try {
        compact = localStorage.getItem(preferenceKey) === "compact";
    } catch {
        // Keep the full view when storage is unavailable.
    }
    applyRepoView(compact);
    layoutButton.hidden = false;

    layoutButton.addEventListener("click", function () {
        const compact = !panel.hasAttribute("compact");
        applyRepoView(compact);
        try {
            localStorage.setItem(preferenceKey, compact ? "compact" : "full");
        } catch {
            // The view still changes for this visit.
        }
    });
}

setupRepoView();
