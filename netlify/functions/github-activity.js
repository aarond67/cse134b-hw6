import site from '../../src/_data/site.json' with { type: 'json' };

const username = new URL(site.github).pathname.split('/')[1].toLowerCase();
const cache = {
    'Cache-Control': 'public, max-age=60',
    'Netlify-CDN-Cache-Control': 'public, durable, max-age=600, stale-while-revalidate=3600'
};

async function searchCommits(query, signal) {
    const url = new URL('https://api.github.com/search/commits');
    url.search = new URLSearchParams({ q: query, sort: 'author-date', order: 'desc', per_page: '3' });
    const response = await fetch(url, {
        headers: { Accept: 'application/vnd.github+json' },
        redirect: 'error',
        signal
    });
    if (!response.ok) throw new Error('GitHub returned ' + response.status);
    const data = await response.json();
    if (data?.incomplete_results !== false || !Array.isArray(data.items)) {
        throw new Error('GitHub commit search did not complete');
    }

    return data.items.flatMap(item => {
        const repository = item?.repository?.full_name;
        const rawMessage = item?.commit?.message;
        const message = typeof rawMessage === 'string' ? rawMessage.trim().split('\n', 1)[0].trim() : '';
        const date = Date.parse(item?.commit?.author?.date);
        const sha = item?.sha;
        if (item?.repository?.private !== false || item?.author?.login?.toLowerCase() !== username ||
            !/^[a-z\d-]+\/[a-z\d._-]+$/i.test(repository) || !/^[a-f\d]{40}$/i.test(sha) ||
            !Number.isFinite(date) || !message) return [];

        return [{ repository, message: message.slice(0, 160), date: new Date(date).toISOString(), sha }];
    });
}

export default async function githubActivity(request) {
    if (request.method !== 'GET') {
        return new Response(null, { status: 405, headers: { Allow: 'GET', 'Cache-Control': 'no-store' } });
    }
    try {
        const signal = AbortSignal.timeout(10000);
        const query = 'author:' + username + ' is:public';
        const latest = await searchCommits(query, signal);
        const repository = latest[0]?.repository ?? null;
        let commits = latest.filter(commit => commit.repository.toLowerCase() === repository?.toLowerCase());

        if (repository && commits.length < 3) {
            const more = await searchCommits(query + ' repo:' + repository, signal);
            const unique = new Map(commits.map(commit => [commit.sha, commit]));
            for (const commit of more) {
                if (commit.repository.toLowerCase() === repository.toLowerCase()) unique.set(commit.sha, commit);
            }
            commits = [...unique.values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
        }

        return Response.json({
            repository,
            checkedAt: new Date().toISOString(),
            commits: commits.map(({ message, date, sha }) => ({ message, date, sha }))
        }, { headers: cache });
    } catch {
        return Response.json({ error: 'GitHub activity is temporarily unavailable.' }, {
            status: 503,
            headers: { 'Cache-Control': 'no-store' }
        });
    }
}

export const config = { path: '/api/github-activity' };
