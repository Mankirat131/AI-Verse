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

## Automated tests
The project includes Vitest and React Testing Library tests for:
- Hugging Face API request parameters, response normalization, HTTP/network errors and cancellation.
- `useModels` loading, success, empty, failure, retry and request cancellation states.
- Categories page filtering, URL-driven categories, saved tools and comparison interactions.
- Recommendation scoring, fallback behaviour, saved-tool signals, repeat-view exclusion, profile percentages and activity ranges.

Run the full suite with:
    npm run test -- --run
