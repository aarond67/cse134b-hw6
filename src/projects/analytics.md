---
title: Bad Decisions Analytics
topics: [web, data]
context: CSE 135 · Web analytics
summary: I built a way to see where a test store slowed down, what broke, and where visitors stopped during checkout.
order: 2
tools: [PHP, MySQL, JavaScript, Apache, Linux]
repository:
    name: aarond67/CSE135
    url: https://github.com/aarond67/CSE135
---
## What I built

A JavaScript collector sends activity from the test store to the server. The server stores it in MySQL, and a separate reporting site turns it into reports about errors, loading times, and checkout drop-off. I also added analyst comments and PDF exports.

## A decision I made

I wanted the engagement report to show activity people could interpret, so I put actions per page load next to the raw counts. A page with only a few loads can look busy by that measure, so the counts put the rate in context.

On the reporting site, PHP sessions track whether someone is signed in and server-side checks control which reports they can see. I used prepared statements for database queries and escaped text before displaying it.
