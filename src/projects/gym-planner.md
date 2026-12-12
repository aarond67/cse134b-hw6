---
title: UCSD Gym Planner
topics: [web, data]
context: Gym occupancy and planning
summary: Check how crowded the UCSD gyms are and plan a workout around the time you have.
order: 1
tools: [Python, Next.js, JavaScript]
demo: https://fitness-dashboard-app-beta.vercel.app/
image:
    preview: /assets/fitness-dashboard-preview.webp
    full: /assets/fitness-dashboard.png
    alt: UCSD Gym Planner dashboard showing current occupancy and workout forecasts
    width: 2236
    height: 1454
---
## Why I built it

I wanted to check how busy a gym was before making the trip. The dashboard puts occupancy information in one place and also has options for workouts, meals, and a weekly schedule.

## A decision I made

A forecast is only as useful as the information behind it. If there isn't enough matching data, the dashboard says so instead of showing an estimate it can't support. I also keep the current occupancy separate from the forecast so it's clear which number comes from a recent reading and which is an estimate.
