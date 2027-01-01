# Working Title: Baby

Naming a baby is a lot of pressure. This app, Working Title: Baby, is designed to let couples swipe through 100 baby names on the same device. The first partner will start by swiping through all 100 names followed by the second partner doing the same. Afterwards, the results screen shows where the partners agreed on good names, agreed on bad names, and disagreed altogether.

**Live demo:** https://tyler-burke2.github.io/baby-name-swiper/frontend/

> Note: the backend runs on a free tier and sleeps when idle, so
> the first load can take up to a minute. The app shows a loading
> screen while it wakes up.

## Screenshots

<p align="center">
  <img src="docs/HomeScreen.png" width="260" alt="Home Screen">
  <img src="docs/ResultsScreen.png" width="260" alt="Results Screen">
  <img src="docs/SwipeScreen.png" width="260" alt="Swipe Screen">
</p>

## Features

- Drag-to-swipe cards with tilt, plus Like/Pass buttons as backup
- Same shuffled order for both players (names color-coded by gender)
- Results grouped into "Both Liked", "Split", and "Both Passed"
- Double-tap protection so a name can't be saved twice
- Loading overlay for backend cold starts
- Mobile-first design

## Tech stack

- **Frontend:** HTML, CSS, JavaScript (no framework)
- **Backend:** Python, Flask, Flask-CORS, Gunicorn
- **Database:** SQLite
- **Hosting:** GitHub Pages (frontend), Render (backend)

## How it works

1. `POST /api/sessions` creates a session
2. `GET /api/names` returns the 100 names (top 50 boys + top 50 girls)
3. `POST /api/swipes` saves each swipe, one per player per name
4. `GET /api/results/<session_id>` returns matches once both
   players finish; before that it only reports progress counts,
   so neither player can peek at partial results

The database seeds itself from `backend/data/names.json` on first
startup, so a fresh deploy needs no manual setup.

## Design

<p align="center">
  <img src="docs/flowchart.png" width="260" alt="Flow Chart">
  <img src="docs/erd.png" width="260" alt="ERD">
</p>

## Running locally

Backend (from project root):

    source venv/bin/activate
    pip install -r backend/requirements.txt
    python3 backend/app.py

Frontend (new terminal):

    python3 -m http.server 5500 --directory frontend

Then open http://127.0.0.1:5500

## What I learned

- Building a full-stack app end to end: database schema, REST API,
  frontend state, and deployment
- Pointer events for drag interactions, including edge cases like
  missed pointerup events leaving the card stuck
- Deploying a backend with Gunicorn, environment-based ports, and
  auto-seeding so a fresh database populates itself
- Iterating from real user feedback: shuffling names, making it
  cuter, and adding a reveal screen before results

## Roadmap

- Larger name selection
- Refresh-resume so an accidental reload doesn't lose progress
- Error handling if a swipe fails to save
- Separate-device play with invite codes
