# Aaron Delgado's portfolio

This is my portfolio for CSE 134B HW6. The project writeups cover what I wanted to build, how the pieces fit together, and a few of the things I had to figure out along the way.

## Build and preview

Clean install and build tested with Node.js 24.24.0 and Eleventy 3.1.8. From the repository root:

~~~sh
npm ci
npm run build
npm start
~~~

In PowerShell, use `npm.cmd` in place of `npm` if your script policy blocks `npm.ps1`. Open <http://localhost:8080/>. The build writes the static site to `_site/`. Commit the source and lockfile, and publish `_site/` at the root of the host. Netlify reads the command and output directory from `netlify.toml`.

## Rebuild checks

- **Shared layout:** I made a temporary edit to the header and checked that it appeared across the generated pages. Home, About, Contact, and project pages share the layout in `src/_includes/base.njk` and the sections in `src/_includes/header.njk` and `src/_includes/footer.njk`. I removed the temporary edit afterward.
- **Collection:** I built with two entries in `src/projects/`, then added only `meme-generator.md` and rebuilt. It appeared on the Projects index (`/projects/`) and received its own page (`/projects/meme-generator/`). The same Markdown files feed the index (`src/projects.njk`) and shared detail template (`src/_includes/project.njk`).

After deployment, add full links to the public Home, About, Contact, Projects, and Meme Generator pages so these checks can be repeated.

## Portfolio Walkthrough

### 1. Visitor task and design decisions

I want someone reviewing my work to be able to follow a project from the problem to the implementation. From Home, they can open **Bad Decisions Analytics**, see how the store sends activity to the collector and how that data gets to the reporting site, then read why I included raw counts in the engagement report. I put **Latest code update** on that project page because someone who wants to see the code can go straight to a commit from there.

Eleventy uses `src/_includes/base.njk` for the shared page layout. The text comes from `src/projects/analytics.md`; the case study template in `src/_includes/project.njk` includes the widget when a project has a public repository. The browser already has the whole writeup before JavaScript runs. `src/scripts/repo-update.js` handles compact view and only calls GitHub when someone clicks **Check latest commit**.

### 2. Testing and failure recovery

In the local browser preview, I tabbed to **Check latest commit** on `/projects/analytics/` and activated it with Enter. The widget used a captured response from the public GitHub API and showed the commit summary, date, and link. With the request blocked, it showed an error and let me retry. After a successful load, a failed refresh kept the last result on screen. Restoring the response and trying again refreshed the widget without reloading the page.

I also checked the compact view after reload, both themes, and navigation at a narrow viewport. With JavaScript off, the case study, navigation, and fallback GitHub link were still usable. `loadUpdate()` in `src/scripts/repo-update.js` handles request states; `src/_includes/project.njk` supplies the fallback.

I also checked that removing and reattaching the widget doesn't add extra listeners or let an old request replace a newer result. The widget cancels its active request and clears the timeout when it goes away. Repeat the success, failure, retry, and JavaScript-off checks on the deployed URL and record the results here.

### 3. A. Static rendering

Eleventy generates `/projects/meme-generator/` at build time. It reads the Markdown entry for the writeup, tools, demo URL, and screenshot. The browser can display all that and link back to the project index without executing any JavaScript.

### 4. A. The API is frequently unavailable

I would keep a commit snapshot from the last successful build in the project data and show it with the date it was checked. `src/_includes/project.njk` would render that snapshot, and `loadUpdate()` would only replace it after a valid response. A useful snapshot means an extra thing to maintain, and its label needs to distinguish it from live data. I'd test successful loading, a failed first request, a failed refresh after success, and JavaScript disabled.

### 5. Evaluate an AI code review

The excerpt is `readCommit()` in [repo-update.js](src/scripts/repo-update.js). The review in [ai-review.md](docs/ai-review.md) liked having one place to check the GitHub response. It pointed out that `Date.parse()` accepts strings beyond the format I expect from GitHub. I'd adopt the idea after checking what timestamps the API promises, since a check that's too strict could reject valid results. I'd test a live response, a date-only string, and a failed refresh to make sure the last commit stays visible.

Before submitting, commit a readable screenshot of the actual AI response and embed it in this section.

## What I left to the browser

The site ships as HTML and CSS, with ordinary links, responsive images, and a native disclosure for the mobile menu. Each API script only loads on the page that needs it. The project images reserve their space in the layout and can load as you scroll. Theme changes update the colors directly. The case study and filter wait for someone to use their controls before making a request.

## GitHub activity on Home

Home has a small **What I’m working on** section. A Netlify Function at `/api/github-activity` searches GitHub for public commits authored by my account. It shows the repository with my newest indexed commit, then up to three of my commits from that repository. The dates describe GitHub activity; GitHub's commit search covers default branches and doesn't show private or unpushed work. This is separate from **Latest code update** on the Analytics case study.

The function lives in `netlify/functions/github-activity.js`. Netlify caches a successful result for ten minutes and can serve it while refreshing the cache. The homepage keeps the last successful result in browser storage for up to seven days, and displays when the result was checked. The site needs no API key or database. If JavaScript or the endpoint isn't available and there's no saved result, the section still links to my profile.

The regular Eleventy preview shows the fallback profile link without the Netlify function. To check live activity after deploying, open `/api/github-activity` to check the JSON, then open Home and expand **Recent commits**. Deploy from the repository root so Netlify can build `_site/` and include `netlify/functions/`.

## Extra credit: Project Explorer

Open [Projects with the topic filter](/projects/) and use **Filter by topic** above the writeups. Applying a filter switches from the full collection to a results view on the same page. A link like `/projects/?topic=data` opens those results directly, even in a new tab. Back and Forward restore the displayed projects and selected topic. **Clear filter** brings back every project, and the full collection is readable with JavaScript off.

- **Submit handler:** [submitFilter()](src/scripts/project-explorer.js) calls `event.preventDefault()`, reads the selected topic, and shows a loading message. Without `preventDefault()`, the form would make its default GET submission and reload Projects instead of waiting for the validation response and updating the current page.
- **Request:** The handler calls `fetch()` with `method: 'POST'` and the `Content-Type: application/json` header. `JSON.stringify({ inputs: { topic: selection } })` sends the selected topic to the course endpoint. The request runs only when the form is submitted.
- **Result:** After checking the HTTP status and response, the handler passes `data.inputs.topic` to `setTopic()`. That updates the URL and calls `showCurrentView()` to filter the writeups in place. The page shows the result count, a message when there are no matches, and a way to retry if the request fails.

In the local browser preview, I checked success with a sample course response, failure and retry, a shared URL in a new tab, refresh, Back and Forward, and the no-match view. Before submitting, replace the Projects link above with the full deployed HTTPS URL and repeat the request and navigation checks with the live course endpoint.
