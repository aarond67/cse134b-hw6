const form = document.querySelector('#project-filter');
const topic = document.querySelector('#topic');
const button = form.querySelector('button');
const status = document.querySelector('#filter-status');
const results = document.querySelector('#filter-results');
const heading = document.querySelector('#results-title');
const noMatches = document.querySelector('#no-matches');
const items = Array.from(document.querySelectorAll('#filtered-projects li'));
const topics = new Set(Array.from(topic.options, option => option.value));
let request = null;

function showCurrentView(focus = false) {
    const selection = new URL(location.href).searchParams.get('topic');
    const showResults = topics.has(selection);
    form.hidden = showResults;
    results.hidden = !showResults;
    if (!showResults) {
        if (focus) topic.focus();
        return;
    }

    topic.value = selection;
    let visible = 0;
    for (const item of items) {
        item.hidden = selection !== 'all' && !item.dataset.topics.split(' ').includes(selection);
        if (!item.hidden) visible += 1;
    }
    noMatches.hidden = visible > 0;
    heading.textContent = visible + (visible === 1 ? ' project found' : ' projects found');
    if (focus) heading.focus();
}

async function submitFilter(event) {
    event.preventDefault();
    if (request || !topics.has(topic.value)) return;

    const selection = topic.value;
    const controller = new AbortController();
    request = controller;
    const timer = setTimeout(() => controller.abort(), 8000);
    button.disabled = true;
    status.textContent = 'Checking your selection…';

    try {
        const response = await fetch('https://api.oq-134b.site/validate-inputs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ inputs: { topic: selection } }),
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            signal: controller.signal
        });
        if (!response.ok) throw new Error('Validation failed.');
        const data = await response.json();
        const validatedTopic = data?.inputs?.topic;
        if (!topics.has(validatedTopic) || validatedTopic !== selection) {
            throw new Error('Unexpected topic.');
        }
        if (controller.signal.aborted) return;

        const url = new URL(location.href);
        url.searchParams.set('topic', validatedTopic);
        history.pushState(null, '', url);
        status.textContent = '';
        showCurrentView(true);
    } catch {
        if (request === controller) status.textContent = "Couldn't check that topic. Try again.";
    } finally {
        clearTimeout(timer);
        if (request === controller) {
            request = null;
            button.disabled = false;
        }
    }
}

form.addEventListener('submit', submitFilter);
document.querySelector('#change-filter').addEventListener('click', event => {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const url = new URL(location.href);
    url.searchParams.delete('topic');
    history.pushState(null, '', url);
    showCurrentView(true);
});

window.addEventListener('popstate', () => {
    request?.abort();
    request = null;
    button.disabled = false;
    status.textContent = '';
    showCurrentView(true);
});
window.addEventListener('pagehide', () => request?.abort());

showCurrentView();
