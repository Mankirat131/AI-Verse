# AI-Verse

AI-Verse helps people find the right AI tool for a task, compare options and get suggestions based on their own activity.

## Features
- Task based search
- Browse tools by category, with a detail page for each tool
- Save tools and compare up to 3 side by side
- Live AI model explorer using the Hugging Face API
- Recommendations based on searches, views and saved tools

## Tech stack
React, Vite, React Router, Redux Toolkit, Context API, Vitest, React Testing Library

## Folder structure
    src/
      components/   reusable UI and utility logic
      context/      saved tools and compare cart
      data/         tool and category data
      features/     Redux slices
      hooks/        useModels, useDebounce
      pages/        one file per route
      services/     API calls
      redux/        store

## Run locally
    npm install
    npm run dev

## Scripts
- `npm run test` runs the tests
- `npm run lint` checks code quality
- `npm run build` creates the production build
