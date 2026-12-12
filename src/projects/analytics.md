---
title: Bad Decisions Analytics
topics: [web, data]
context: CSE 135 · Web analytics
summary: This was my CSE 135 project. I wanted to see where a test store was slow, which errors came up, and where people stopped during checkout.
homeTitle: Seeing what happens on a website
homeSummary: I built this for CSE 135 to see what was happening on a test website. It collects activity so I can look through errors, loading times, and how people move from one page to another.
order: 2
tools: [PHP, MySQL, JavaScript, HTML, CSS, Apache, Linux]
notes:
    - label: From the store to the report
      text: The store sends activity to a collector, which saves it in MySQL. The reporting site uses that data for its reports. I added analyst comments and PDF exports so someone could share a report with their notes.
    - label: Reading the engagement numbers
      text: I put raw counts next to actions per page load. A page with only a few loads can still have a high rate, and I wanted the report to show how much activity that number was based on.
flow:
    - label: Test store
      text: Sends activity
    - label: Collector and MySQL
      text: Receive and store the data
    - label: Reporting site
      text: Shows errors, speed, and checkout drop-off
repository:
    name: aarond67/CSE135
    url: https://github.com/aarond67/CSE135
---
## How I handled report access

PHP sessions keep track of who's signed in, and server-side checks control which reports they can see. I used prepared statements for database queries and escaped text before displaying it on a page.

## How I deployed it

The reporting interface mostly uses plain JavaScript and CSS. I set up GitHub Actions to deploy it to my DigitalOcean server, where it runs on Apache.
