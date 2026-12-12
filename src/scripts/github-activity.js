const project = document.querySelector('#github-latest-project');
const label = document.querySelector('#github-latest-label');
const checked = document.querySelector('#github-activity-checked');
const details = document.querySelector('#github-recent-commits');
const commits = document.querySelector('#github-commit-list');
const username = new URL(project.href).pathname.split('/')[1];
const cacheKey = 'portfolio-github-activity-v1';
const dateLabel = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

function isActivity(data) {
    return typeof data?.repository === 'string' && /^[a-z\d-]+\/[a-z\d._-]+$/i.test(data.repository) &&
        Number.isFinite(Date.parse(data.checkedAt)) && Array.isArray(data.commits) &&
        data.commits.length > 0 && data.commits.length <= 3 &&
        data.commits.every(commit => typeof commit?.message === 'string' && commit.message.length <= 160 &&
            /^[a-f\d]{40}$/i.test(commit.sha) && Number.isFinite(Date.parse(commit.date)));
}

function render(data, saved = false) {
    const repositoryUrl = 'https://github.com/' + data.repository;
    project.href = repositoryUrl;
    project.textContent = data.repository.split('/')[1];
    label.textContent = saved ? 'Last saved activity:' :
        data.repositoryOnly ? 'Recent activity in:' : 'Latest public activity:';
    label.hidden = false;
    checked.textContent = 'Checked ' + dateLabel.format(new Date(data.checkedAt));
    checked.hidden = false;

    const entries = data.commits.map(commit => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = repositoryUrl + '/commit/' + commit.sha;
        link.textContent = commit.message;
        const date = document.createElement('time');
        date.dateTime = commit.date;
        date.className = 'github-activity-meta';
        date.textContent = dateLabel.format(new Date(commit.date));
        item.append(link, ' · ', date);
        return item;
    });
    commits.replaceChildren(...entries);
    details.hidden = false;
}

function savedActivity() {
    try {
        const data = JSON.parse(localStorage.getItem(cacheKey));
        const age = Date.now() - Date.parse(data?.checkedAt);
        if (isActivity(data) && age < 7 * 24 * 60 * 60 * 1000) return data;
    } catch {
        // The live request and profile link still work if storage is unavailable.
    }
    return null;
}

async function requestActivity(url, signal) {
    try {
        const response = await fetch(url, {
            headers: { Accept: 'application/json' },
            signal
        });
        return response.ok ? await response.json() : null;
    } catch {
        return null;
    }
}

async function checkSavedRepository(repository, signal) {
    const url = new URL('/repos/' + repository + '/commits', 'https://api.github.com');
    url.search = new URLSearchParams({ author: username, per_page: '3' });
    const items = await requestActivity(url, signal);
    if (!Array.isArray(items)) return null;
    return {
        repository,
        repositoryOnly: true,
        checkedAt: new Date().toISOString(),
        commits: items.slice(0, 3).map(item => ({
            message: typeof item?.commit?.message === 'string' ? item.commit.message.trim().split('\n', 1)[0].slice(0, 160) : '',
            date: item?.commit?.author?.date,
            sha: item?.sha
        }))
    };
}

async function loadActivity() {
    const saved = savedActivity();
    if (saved) render(saved, true);

    const controller = new AbortController();
    const cancel = () => controller.abort();
    const timeout = setTimeout(cancel, 12000);
    window.addEventListener('pagehide', cancel, { once: true });
    try {
        let data = await requestActivity('/api/github-activity', controller.signal);
        const postdatesSaved = activity => isActivity(activity) &&
            (!saved || saved.repository.toLowerCase() !== activity.repository.toLowerCase() ||
                Date.parse(activity.commits[0].date) >= Date.parse(saved.commits[0].date));
        if (!postdatesSaved(data) && saved && !controller.signal.aborted) {
            data = await checkSavedRepository(saved.repository, controller.signal);
        }
        if (controller.signal.aborted || !postdatesSaved(data)) return;
        render(data);
        if (!saved || Date.parse(data.checkedAt) >= Date.parse(saved.checkedAt)) {
            localStorage.setItem(cacheKey, JSON.stringify(data));
        }
    } catch {
        // Keep the last good result, or leave the GitHub profile link in place.
    } finally {
        clearTimeout(timeout);
        window.removeEventListener('pagehide', cancel);
    }
}

loadActivity();
