# Gym Buddy

A workout plan for one or two people that waits for you.

**Live:** https://two-lane-gym.vercel.app

![Gym Buddy on a computer and a phone](../docs/gym-buddy.jpg)

## What it does
- 261 moves, 20 of them combinations like a squat into a press, each with two plain cues, a video search and a figure that shows it. She waits at every step, you can tap a step to stop on it, and drag to see her from any side. Yellow is where you should feel it
- Pick a goal (lose weight and tone up, build muscle, stay fit), how often you can go and how long you have
- Workouts wait in a line. Take a day off and the next one is still next. After ten days away, the first one back is a set shorter
- Two people can train together from one list. Each gets their own reps, sets and weights
- "Go easy on" leaves out moves that load a sore shoulder, knee, wrist or lower back
- Badminton, a run or a class counts as a workout
- Works with no signal, and can be added to a phone's home screen

## How the plan is built
Every workout is a list of jobs (squat, row, footwork, balance and so on). `plan.js` fills each job with a move that fits the person's equipment, experience, likes and sore spots. 
To lose weight or stay fit, each day works a different part of the body: legs, chest and shoulders, core and agility, back and arms, then the whole body. Every day opens with mobility and has agility work, a combination and core. The moves change each time, and nothing from the last few workouts comes back while there is something else to pick. To build muscle, a move stays for about four rounds so the weight can go up.

Classes fill part of the week, so with up to three gym days the upper body is one workout instead of two. A long class or game makes the next gym day one set shorter. Someone new gets one set fewer for three workouts, then harder combinations, and after eight workouts harder free-weight moves.

The amounts follow the 2026 American College of Sports Medicine review: every big muscle about twice a week, and around ten sets a week for growth. Active minutes are measured against the World Health Organization's 150 to 300. It is general guidance, not medical advice, and it does not count food.

A day off or a class leaves the next workout waiting. It is never skipped.

Period days can be marked, with how you feel. As usual changes nothing, a bit low takes out jumps and one set, and cramps swap in a gentle day while the workout waits. This goes by symptoms and not by the calendar, because [a 2026 review](https://link.springer.com/article/10.1007/s40279-026-02459-8) found strength changes little through the cycle. After two periods the app guesses the next. It all stays on the phone.

Cardio gets two minutes longer every six workouts, up to six extra, and after twelve workouts a stamina and mobility day joins the line.

## Where things are
| | |
|---|---|
| `moves.js` | every move, one line each |
| `plan.js` | the rules: what is next, how many sets, what counts |
| `poses.js` | where her hips, hands and feet are at each step of a move, and what to say there |
| `figure.js` | the small person: works out her knees and elbows, moves her, turns her and draws her |
| `store.js` | saving, twice, on the phone. Nothing is sent anywhere |
| `app.js`, `style.css` | the pages |

`node test.js` builds 10,800 workouts for many kinds of people. It checks that nobody gets a move that loads a sore spot or needs equipment they do not have, and that a day off never moves the line. It also checks that every hand and foot reaches its spot and that nobody sinks into the floor.
