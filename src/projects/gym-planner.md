---
title: UCSD Gym Planner
topics: [web, data]
context: Gym occupancy and planning
summary: I wanted to make it easier to decide when to go to a UCSD gym. The dashboard brings occupancy information together with tools for planning a workout.
homeTitle: Figuring out when to go to the gym
homeSummary: The idea was to make it easier to check how crowded the UCSD gyms are before going. The dashboard shows current occupancy and gives you a forecast for the time you're planning to work out.
order: 1
tools: [Python, Next.js, JavaScript]
notes:
    - label: Planning around the gym
      text: You can pick a gym, a start time, and how long you plan to work out. That gives you a forecast for the workout window. The dashboard also has tools for workouts, meals, and a weekly schedule.
    - label: What the forecast can support
      text: I kept the current occupancy reading separate from the forecast. The forecast depends on the data that's available. If there isn't enough matching data, the dashboard says so instead of showing an estimate it can't support.
demo: https://fitness-dashboard-app-beta.vercel.app/
image:
    preview: /assets/fitness-dashboard-preview.webp
    full: /assets/fitness-dashboard.png
    alt: UCSD Gym Planner dashboard showing current occupancy and workout forecasts
    width: 2236
    height: 1454
---
## Why the workout window matters

If I'm choosing between lunch and later in the afternoon, the occupancy right now only answers part of the question. I want to plan for the whole time I'll be there. That's why the dashboard asks how long the workout is, along with when it starts.
