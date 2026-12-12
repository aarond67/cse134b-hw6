function readCommit(data, repo) {
    const item = Array.isArray(data) ? data[0] : null;
    const message = item?.commit?.message;
    const date = item?.commit?.committer?.date;
    const sha = item?.sha;
    if (typeof message !== 'string' || !message.trim() ||
        typeof date !== 'string' || !Number.isFinite(Date.parse(date)) ||
        typeof sha !== 'string' || !/^[a-f0-9]{40}$/i.test(sha)) {
        throw new Error('GitHub did not return a usable commit.');
    }

    return {
        subject: message.trim().split(/\r?\n/, 1)[0].slice(0, 180),
        date,
        shortSha: sha.slice(0, 7),
        url: 'https://github.com/' + repo + '/commit/' + sha
    };
}

class RepoUpdate extends HTMLElement {
    static observedAttributes = ['compact'];

    request = null;

    connectedCallback() {
        if (this.button) return;

        this.intro = document.createElement('p');
        this.intro.textContent = 'The date and first line of the latest commit on the default branch.';
        this.subject = document.createElement('p');
        this.subject.className = 'commit-subject';
        this.commit = document.createElement('p');
        this.commit.hidden = true;
        this.date = document.createElement('time');
        this.link = document.createElement('a');
        this.commit.append(this.date, ' · ', this.link);

        this.button = document.createElement('button');
        this.button.type = 'button';
        this.button.textContent = 'Check latest commit';

        this.status = document.createElement('p');
        this.status.className = 'repo-status';
        this.status.setAttribute('role', 'status');

        this.button.addEventListener('click', () => this.loadUpdate());
        this.prepend(this.intro, this.subject, this.commit, this.button, this.status);
        this.applyLayout();
    }

    disconnectedCallback() {
        this.request?.abort();
    }

    attributeChangedCallback() {
        if (this.intro) this.applyLayout();
    }

    applyLayout() {
        const compact = this.hasAttribute('compact');
        this.intro.hidden = compact;
        this.subject.hidden = compact || !this.subject.textContent;
    }

    async loadUpdate() {
        if (this.request) return;
        const repo = this.dataset.repo;
        if (!/^[\w.-]+\/[\w.-]+$/.test(repo || '')) return;

        const controller = new AbortController();
        this.request = controller;
        const timeout = setTimeout(() => controller.abort(), 8000);
        this.button.setAttribute('aria-disabled', 'true');
        this.status.textContent = 'Checking GitHub…';

        try {
            const response = await fetch('https://api.github.com/repos/' + repo + '/commits?per_page=1', {
                headers: { Accept: 'application/vnd.github+json' },
                credentials: 'omit',
                referrerPolicy: 'no-referrer',
                signal: controller.signal
            });
            if (!response.ok) throw new Error('GitHub returned ' + response.status + '.');
            const commit = readCommit(await response.json(), repo);
            if (controller.signal.aborted || !this.isConnected) return;

            this.subject.textContent = commit.subject;
            this.date.dateTime = commit.date;
            this.date.textContent = new Intl.DateTimeFormat('en-US', {
                dateStyle: 'medium',
                timeZone: 'UTC'
            }).format(new Date(commit.date));
            this.link.href = commit.url;
            this.link.textContent = 'View commit ' + commit.shortSha;
            this.commit.hidden = false;
            this.applyLayout();
            this.button.textContent = 'Refresh latest commit';
            this.status.textContent = 'GitHub update loaded. ' + this.date.textContent + '.';
        } catch {
            if (this.isConnected) {
                this.status.textContent = this.commit.hidden
                    ? "Couldn't reach the latest update. Try again or browse the repository below."
                    : "Couldn't refresh the update. The last result is still shown.";
                this.button.textContent = 'Try again';
            }
        } finally {
            clearTimeout(timeout);
            this.button.removeAttribute('aria-disabled');
            this.request = null;
        }
    }
}

customElements.define('repo-update', RepoUpdate);
const panel = document.querySelector('#repo-update');
const layoutButton = document.querySelector('#repo-layout');
const preference = 'portfolio-repo-view';
let view = 'full';

try {
    if (localStorage.getItem(preference) === 'compact') view = 'compact';
} catch {
    // The default view works even when storage is blocked.
}

function setView(mode) {
    const compact = mode === 'compact';
    panel.toggleAttribute('compact', compact);
    layoutButton.textContent = compact ? 'Use full view' : 'Use compact view';
}

setView(view);
layoutButton.hidden = false;
layoutButton.addEventListener('click', () => {
    view = view === 'compact' ? 'full' : 'compact';
    setView(view);
    try {
        localStorage.setItem(preference, view);
    } catch {
        // The changed view still works for this page.
    }
});

window.addEventListener('pagehide', () => panel.request?.abort());
