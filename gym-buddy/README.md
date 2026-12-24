# Gym Buddy

A workout plan for one or two people that waits for you.

**Live:** https://two-lane-gym.vercel.app

![Gym Buddy on a computer and a phone](../docs/gym-buddy.jpg)

## What it does
- 241 moves, each with a small moving figure, two plain cues and a video search
- Pick a goal (lose weight and tone up, build muscle, stay fit), how often you can go and how long you have
- Workouts wait in a line. Take a day off and the next one is still next. After ten days away, the first one back is a set shorter
- Two people can train together from one list. Each gets their own reps, sets and weights
- "Go easy on" leaves out moves that load a sore shoulder, knee, wrist or lower back
- Badminton, a run or a class counts as a workout
- Works with no signal, and can be added to a phone's home screen

## How the plan is built
Every workout is a list of jobs (squat, row, footwork, balance and so on). `plan.js` fills each job with a move that fits the person's equipment, experience, likes and sore spots. A move stays for about four rounds, so there is time to get better at it.

The amounts follow the 2026 American College of Sports Medicine review: every big muscle about twice a week, and around ten sets a week for growth. Active minutes are measured against the World Health Organization's 150 to 300. It is general guidance, not medical advice, and it does not count food.

## Where things are
| | |
|---|---|
| `moves.js` | every move, one line each |
| `plan.js` | the rules: what is next, how many sets, what counts |
| `figure.js` | the small person: two poses for each drawing, joints worked out in between |
| `store.js` | saving, twice, on the phone. Nothing is sent anywhere |
| `app.js`, `style.css` | the pages |

`node test.js` builds 10,800 workouts for many kinds of people. It checks that nobody gets a move that loads a sore spot or needs equipment they do not have, and that a day off never moves the line.
