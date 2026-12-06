# Gym Progress

A standalone, static gym training logger. No backend, no account, no personal data — open `index.html` in a browser and it works.

## What it is

A 5-day training logger built around a cable machine + adjustable dumbbells + bench, for upper-body muscle growth / V-shape, 60 minutes a day, Saturday and Sunday rest.

- **Monday — Push** (chest, shoulders, triceps): 8 movements
- **Tuesday — Pull** (back, traps, biceps): 6 movements
- **Wednesday — Light legs, abs & neck**: 6 movements
- **Thursday — Upper** (chest, back, shoulders): 7 movements
- **Friday — Arms, forearms, traps & neck**: 9 movements
- **Cardio**: Running, logged as duration + speed only

36 program movements in total, plus Running.

### The 5-day plan

| Day | Movements |
| --- | --- |
| Mon — Push | Incline Cable Chest Press 3×8–12 · Mid-Level Cable Fly 2×12–15 · Low-to-High Cable Fly 2×12–15 · Single-Arm Cable Lateral Raise 3×12–20 · Cable Triceps Pushdown 3×10–15 · Overhead Cable Triceps Extension 2×10–15 · Rear Delt Cable Fly 3×8–15 · Front Cable Raise 3×8–15 |
| Tue — Pull | Lat Pulldown 3×8–12 · Seated Cable Row 3×8–12 · Straight-Arm Cable Pulldown 2×12–15 · Cable Face Pull 2×12–20 · Cable Shrugs 3×10–15 · Bayesian Cable Curl 3×10–15 |
| Wed — Light legs, abs & neck | Bodyweight Squat 2×15 · Standing Calf Raise 2×15 · Cable Crunch 3×12–15 · Pallof Press 2×12/side · Neck Flexion 2×15 · Neck Extension 2×15 |
| Thu — Upper | Incline Cable Chest Press 2×10–12 · Close-Grip Lat Pulldown 3×10–12 · Seated Cable Row 2×10–12 · Cable Lateral Raise 3×12–20 · Cable Rear Delt Fly 3×12–20 · Rear Delt Cable Fly 3×8–15 · Front Cable Raise 3×8–15 |
| Fri — Arms, forearms, traps & neck | Cable Hammer Curl 3×10–15 · Bayesian Cable Curl 2×10–15 · Sulek-Style Cable Curl 2×10–12 · Cable Triceps Pushdown 3×10–15 · Overhead Cable Triceps Extension 2×12–15 · Cable Wrist Curl 2×15–20 · Reverse Wrist Curl 2×15–20 · Cable Shrugs 2×12–15 · Neck Lateral Flexion 1×15/side |

Note: Thursday has two different rear-delt movements — Cable Rear Delt Fly 3×12–20 and Rear Delt Cable Fly 3×8–15. They are kept separate on purpose.

## How to use

1. Open `index.html` in any modern browser (phone or desktop). No install, no server, no internet needed.
2. Pick the day, tap a movement, log one set at a time: weight, reps, RPE 1–10.
3. Tap **Same as last set** to copy the previous set for that movement, then change what changed.
4. After saving a set, the rest timer starts automatically (default 60 seconds, changeable in Settings).
5. Use the **Calendar** tab to see history and the plan for future days, with next targets per movement.
6. Use the **Movements** tab to add a movement or remove one when your program changes.

## Features

- **One set = one log.** Fast input for rest between sets.
- **Cable weight picker:** stack plates at 5 kg each, plus add-on plates of 0.5 / 1.25 / 2.5 kg, max 4 add-ons combined. Fixed weight (handle, bar, pulley) is counted as 0. A direct kg input (0.5 kg steps) is also available for non-cable movements.
- **Double progression:** hit the top of the rep range at RPE ≤ 8 → go up 0.5 kg next time. Below the rep range → go down 0.5 kg. Smallest increase is 0.5 kg.
- **Notes with quick tags:** pain, form, tempo, grip, sleep/fatigue, sickness, plus free text — the reason behind the numbers, so the app can decide up / hold / down. **Never up on pain.**
- **Unilateral movements** (Single-Arm Cable Lateral Raise, Pallof Press, Neck Lateral Flexion) are logged as two separate sets, left and right, weight per side.
- **Running** is logged as duration + speed only — no weight, reps or RPE.
- **Rest timer:** default 60 s, customisable in Settings, starts automatically after each saved set.
- **Calendar:** history (days you trained) and future schedule with next targets per movement.
- **Customisable movement list:** add or remove movements from inside the app.
- **Dark-friendly, mobile-friendly, no external dependencies, no CDN.**

## How data is stored

Everything is stored only in your browser's `localStorage`, under the key `gym-progress-v1`. There is no account, no server, and nothing is sent anywhere. The app starts empty — no logged sets, no weights, no personal information.

To erase your data, use **Erase all logged data** in the Movements tab, or clear localStorage for the page in your browser.

## Files

- `index.html` — the page
- `app.js` — all logic (program, logging, progression, timer, calendar)
- `styles.css` — styling
- `README.md` — this file

## Licence

MIT — see `LICENSE` if present, otherwise: you may use, copy, modify and share this code freely.
