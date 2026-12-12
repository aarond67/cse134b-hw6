# Aaron Delgado's portfolio

This is my computer engineering portfolio and CSE 134B HW6. Someone reviewing my work can find a project, read what I built, and follow a link to its demo, source, or my email.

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

A recruiter or engineer can start on Home, choose Projects, and open Bad Decisions Analytics. The case study explains what the collector and reporting site do. I put **Latest code update** there so someone who wants to look at the source can go straight to the last commit.

Eleventy turns the page source and `src/_includes/base.njk` into plain HTML. `src/projects/analytics.md` supplies the case study. `src/_includes/project.njk` attaches the component to the cases that have a public repository. `src/scripts/repo-update.js` runs in the browser, changes the layout when its page button is pressed, and requests data only when I ask for the latest commit.

### 2. Testing and failure recovery

In the local browser preview, I tabbed to **Check latest commit** on `/projects/analytics/` and activated it with Enter. The widget used a captured response from the public GitHub API and showed the commit summary, date, and link. With the request blocked, it showed an error and let me retry. After a successful load, a failed refresh kept the last result on screen. Restoring the response and trying again refreshed the widget without reloading the page.

I also checked the compact view after reload, both themes, and navigation at a narrow viewport. With JavaScript off, the case study, navigation, and fallback GitHub link were still usable. `loadUpdate()` in `src/scripts/repo-update.js` handles request states; `src/_includes/project.njk` supplies the fallback.

Repeat the success, failure, retry, and JavaScript-off checks on the deployed URL and record the results here.

### 3. A. Static rendering

Eleventy generates `/projects/meme-generator/` at build time. It reads the Markdown entry for the writeup, tools, demo URL, and screenshot. The browser can display all that and link back to the project index without executing any JavaScript.

### 4. A. The API is frequently unavailable

I would keep a commit snapshot from the last successful build in the project data and show it with the date it was checked. `src/_includes/project.njk` would render that snapshot, and `loadUpdate()` would only replace it after a valid response. A useful snapshot means an extra thing to maintain, and its label needs to distinguish it from live data. I'd test successful loading, a failed first request, a failed refresh after success, and JavaScript disabled.

### 5. Evaluate an AI code review

The excerpt is `readCommit()` in [repo-update.js](src/scripts/repo-update.js). The review in [ai-review.md](docs/ai-review.md) liked having one place to check the GitHub response. It pointed out that `Date.parse()` accepts strings beyond the format I expect from GitHub. I'd adopt the idea after checking what timestamps the API promises, since a check that's too strict could reject valid results. I'd test a live response, a date-only string, and a failed refresh to make sure the last commit stays visible.

Before submitting, commit a readable screenshot of the actual AI response and embed it in this section.

## Extra credit: Project Explorer

Open [Project Explorer](/projects/explore/) from Projects to filter the writeups by topic. Submitting the form switches to a results view without reloading. You can share a results URL such as `/projects/explore/?topic=data`. Refreshing or opening that link shows the same matches. Back and Forward switch views, and **Choose another topic** keeps your last choice. The regular Projects page works without JavaScript.

- **Submit handler:** [submitFilter()](src/scripts/project-explorer.js) calls `event.preventDefault()`, reads the selected topic, and shows a loading message. Without `preventDefault()`, the browser would submit the form normally and navigate to the Projects page instead of staying in the Explorer.
- **Request:** The handler calls `fetch()` with `method: 'POST'` and the `Content-Type: application/json` header. `JSON.stringify({ inputs: { topic: selection } })` sends the selected topic to the course endpoint. The request runs only when the form is submitted.
- **Result:** After checking the HTTP status and response, the handler uses `data.inputs.topic` to set the URL. `showCurrentView()` reads that topic and shows the matching projects or a message when there are no matches. A failed request keeps the form available so you can try again.

In the local browser preview, I checked success with a sample course response, failure and retry, a shared URL in a new tab, refresh, Back and Forward, and the no-match view. Before submitting, replace the Project Explorer link above with the full deployed HTTPS URL and repeat the request and navigation checks with the live course endpoint.
