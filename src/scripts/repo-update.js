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
        const button = this.querySelector('button');
        if (!button) return;
        button.addEventListener('click', this.loadUpdate);
        window.addEventListener('pagehide', this.cancelUpdate);
        button.hidden = false;
        this.applyLayout();
    }

    disconnectedCallback() {
        window.removeEventListener('pagehide', this.cancelUpdate);
        this.querySelector('button')?.removeEventListener('click', this.loadUpdate);
        this.cancelUpdate();
    }

    attributeChangedCallback() {
        this.applyLayout();
    }

    applyLayout() {
        const compact = this.hasAttribute('compact');
        const intro = this.querySelector('.repo-intro');
        const subject = this.querySelector('.commit-subject');
        if (intro) intro.hidden = compact;
        if (subject) subject.hidden = compact || !subject.textContent;
    }

    finishRequest(request) {
        if (this.request !== request) return;
        clearTimeout(request.timeout);
        this.request = null;
        request.button.removeAttribute('aria-disabled');
    }

    cancelUpdate = () => {
        const request = this.request;
        if (!request) return;
        this.finishRequest(request);
        request.controller.abort();
        const status = this.querySelector('.repo-status');
        if (status) status.textContent = '';
    };

    loadUpdate = async event => {
        if (this.request) return;
        const repo = this.dataset.repo;
        if (!/^[\w.-]+\/[\w.-]+$/.test(repo || '')) return;

        const button = event.currentTarget;
        const status = this.querySelector('.repo-status');
        const result = this.querySelector('.commit-result');
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const request = { button, controller, timeout };
        this.request = request;
        button.setAttribute('aria-disabled', 'true');
        status.textContent = 'Checking GitHub…';

        try {
            const response = await fetch('https://api.github.com/repos/' + repo + '/commits?per_page=1', {
                headers: { Accept: 'application/vnd.github+json' },
                credentials: 'omit',
                referrerPolicy: 'no-referrer',
                redirect: 'error',
                signal: controller.signal
            });
            if (!response.ok) throw new Error('GitHub returned ' + response.status + '.');
            const commit = readCommit(await response.json(), repo);
            if (this.request !== request || controller.signal.aborted || !this.isConnected) return;

            const date = document.createElement('time');
            const stamp = new Date(commit.date);
            date.dateTime = stamp.toISOString();
            date.textContent = stamp.toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
            const link = document.createElement('a');
            link.href = commit.url;
            link.textContent = 'View commit ' + commit.shortSha;

            this.querySelector('.commit-subject').textContent = commit.subject;
            result.replaceChildren(date, ' · ', link);
            result.hidden = false;
            this.applyLayout();
            button.textContent = 'Refresh latest commit';
            status.textContent = 'GitHub update loaded. ' + date.textContent + '.';
        } catch {
            if (this.request !== request) return;
            status.textContent = result.hidden
                ? "Couldn't reach the latest update. Try again or browse the repository below."
                : "Couldn't refresh the update. The last result is still shown.";
            button.textContent = 'Try again';
        } finally {
            this.finishRequest(request);
        }
    };
}

customElements.define('repo-update', RepoUpdate);

const layoutButton = document.querySelector('#repo-layout');
const preference = 'portfolio-repo-view';

function applyPreference(compact) {
    const panel = document.getElementById(layoutButton.getAttribute('aria-controls'));
    if (!panel) return;
    panel.toggleAttribute('compact', compact);
    layoutButton.textContent = compact ? 'Use full view' : 'Use compact view';
}

let compact = false;
try {
    compact = localStorage.getItem(preference) === 'compact';
} catch {
    // The default view works even when storage is blocked.
}

applyPreference(compact);
layoutButton.hidden = false;
layoutButton.addEventListener('click', () => {
    compact = !compact;
    applyPreference(compact);
    try {
        localStorage.setItem(preference, compact ? 'compact' : 'full');
    } catch {
        // The view still changes when storage is blocked.
    }
});
