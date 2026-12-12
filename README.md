# Aaron Delgado — CSE 134B HW6 Portfolio

## Build and preview

I tested the build with Node.js 24.24.0. Run these commands from the repository root:

```sh
npm ci
npm run build
npm start
```

Open http://localhost:8080/. The generated site is in the _site folder.

## Rebuild checks

I made a temporary change to the header in src/_includes/header.njk and rebuilt the site. The change showed up across pages that use src/_includes/base.njk, so I could see that I only had to edit the header in one place. I removed the change after checking.

- Home: https://aaron-developer-web.netlify.app/
- About: https://aaron-developer-web.netlify.app/about/
- Contact: https://aaron-developer-web.netlify.app/contact/
- Projects: https://aaron-developer-web.netlify.app/projects/

I started with two projects, then added meme-generator.md to src/projects and rebuilt. Meme Generator showed up on the Projects page and got its own detail page. I didn’t have to add it to the list by hand.

- Projects index: https://aaron-developer-web.netlify.app/projects/
- Meme Generator: https://aaron-developer-web.netlify.app/projects/meme-generator/

## Portfolio Walkthrough

### 1. Visitor task and design decisions

When a recruiter or engineer looks at my portfolio, I want them to see what I built and why I built it that way. From Home, they can click More about Bad Decisions Analytics to see how my CSE 135 project takes activity from a test store and turns it into reports. I put Latest code update on that page so someone reading about the project can go straight to a commit if they want to look at the code.

Eleventy builds the page using the shared layout in src/_includes/base.njk, my writeup in src/projects/analytics.md, and the project template in src/_includes/project.njk. The writeup and the GitHub link are already there when the page opens. The script in src/scripts/repo-update.js only asks GitHub for the latest commit when someone clicks the button. It shows the update without reloading and remembers if the visitor chose compact view.

Analytics case study: https://aaron-developer-web.netlify.app/projects/analytics/

### 2. Testing and failure recovery

On the deployed Analytics page, I used Enter on Check latest commit. It showed the commit titled Add CSE 135 coursework archive, along with the date and a link to view it. When I blocked the first request, the page showed Try again, and I could still open the repository on GitHub. I also blocked a refresh after a successful request to see what happened to the commit that was already on screen. It stayed there. Once I unblocked the request, Try again worked without a page reload.

I turned JavaScript off and could still read the writeup and diagram, go back to Projects, and open the GitHub repository. The request and retry are handled in src/scripts/repo-update.js. The fallback link comes from src/_includes/project.njk.

### 3. A — Static rendering

Eleventy builds the Meme Generator page ahead of time. It gets the project content from src/projects/meme-generator.md and puts it into the template in src/_includes/project.njk. The writeup, tools, screenshot, demo link, and link back to Projects are already in the finished HTML. A visitor doesn’t need JavaScript to use any of those parts of the page.

### 4. A — The API is frequently unavailable

I’d keep the Latest code update component. The part I’d change is what someone sees when they visit for the first time and GitHub is down. I’d save the last commit I verified in src/projects/analytics.md and use src/_includes/project.njk to show it with a Last verified date. If a request succeeds, src/scripts/repo-update.js would update the displayed commit and date. If it fails, the visitor would still have a commit to look at and could press Try again.

The saved commit could be out of date, so I’d leave the date visible and only change it after a successful request. I’d test a failed first request, a successful retry, and a failed refresh after a successful request.

### 5. Evaluate an AI code review

The assistant already had the code for the review from earlier in the conversation. I used the readCommit function in src/scripts/repo-update.js. I put the GitHub data checks there so I can change what counts as a valid commit in one place.

What stood out to me was that a date without a time can still pass the check. The card only shows the date, so I probably wouldn’t catch that just by looking at the page. I’d tighten the check after looking at a real GitHub response, because I don’t want the fix to stop working with valid commits. To test it, I’d load a real commit, then try to refresh with a response that only has a date. I’d check that the original commit stays on screen and that I can still use Try again.

![AI response](image.png)
