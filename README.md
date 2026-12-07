# Saathi — Vernacular shop-floor learning agent

A prototype for **Lumax AI Academy · Operator Learning**: a calm, Hindi-speaking learning agent that teaches a shop-floor procedure with visuals, checks understanding through **spoken** answers, and produces a progress report in **English** for supervisors and stakeholders.

It is a static site (HTML, CSS and vanilla JS, with no build step) that is meant to be hosted on GitHub Pages.

## The learning flow

| Step | What happens | Language |
|---|---|---|
| 1. Choose | The operator picks one of three procedures | Hindi + English subtitles |
| 2. Intake | Saathi asks a few spoken questions: name, whether the operator has done the task before, how often, and any worries | Hindi, voice |
| 3. Plan | A learning plan is put together for the operator's level: **first-time**, **occasional** or **regular** | Hindi |
| 4. Learn | 3 slides, each with an illustrated scene plus **Do / Don't** cards. Saathi narrates slowly and reveals each card as it speaks. **The next slide unlocks only after the narration finishes.** | Hindi, voice |
| 5. Check | 5 scenario questions with 3 options each. The operator **says the number** ("एक / दो / तीन") or a keyword. A correct answer gets "**Great! बहुत बढ़िया!**"; a wrong one gets an explanation of what was missing. | Hindi, voice |
| 6. Report | Hindi summary for the operator. A structured **English** report covers score, safety-critical gaps, time per step, replays, verbatim answers, observations and next steps. It can be printed, saved as PDF, or downloaded as JSON or CSV. | English |

The narration changes with the operator's level:

- **First-time:** extra beginner explanations, and every card is explained in full.
- **Occasional:** a full refresher of every step.
- **Regular:** short cards, plus the "common mistakes even experienced people make" tips.

## The agent

Saathi is an animated blob drawn in SVG. It breathes and blinks, its mouth moves while it speaks, it turns teal with ripples while listening, and it glides around the page to sit next to whatever it is explaining. It speaks slowly (rate 0.85 by default, adjustable from the **गति** button), pauses between sentences, uses the operator's name, and varies its praise. Captions are always on screen.

## Voice support

The site uses the browser's Web Speech API, so no server and no API key are needed.

| Browser | Hindi speech out | Hindi speech in |
|---|---|---|
| Chrome / Edge (desktop and Android) | ✅ (Edge has a natural "Swara" voice) | ✅ |
| Safari (iOS / macOS) | ✅ | Partial |
| Firefox | Depends on OS voices | ❌ (tap fallback) |

Speech recognition needs HTTPS, which GitHub Pages provides, and microphone permission. If speech input is unavailable, or if Saathi can't understand an answer after two tries, the answer cards become tappable. The report records whether each answer was spoken or tapped.

## Content

`js/content.js` holds three **sample** SOPs for an automotive lighting and plastics plant:

1. Injection Moulding Machine: safe start-up and first-off approval
2. Headlamp Assembly: leak test
3. Lockout-Tagout (LOTO) before cleaning or clearing a jam

> ⚠️ These SOPs are illustrative and based on common industry practice. They are not Lumax-approved. Replace them with the plant's approved SOPs before using them with operators.

To add or replace a procedure, copy one object in `js/content.js`. Each slide has `beginner`, `core` and `expert` narration lines and three `dos` and three `donts`. Each question has three options, keywords for voice matching, an answer, `why` (spoken Hindi feedback) and `gap` (English text for the report). Scenes live in `js/scenes.js`.

## Data

Reports are saved in the browser's `localStorage` on the device that ran the session. Open them from **Supervisor Reports**, where they can be exported as CSV. Nothing is sent to a server.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Test helpers:

- `?tap`: forces tap answers instead of voice.
- `?fast`: skips real speech so you can click through quickly.

## Host on GitHub Pages

Go to **Settings → Pages → Build and deployment → Deploy from a branch → `main` / root**. On a free GitHub plan the repository must be public for Pages to work.

## Possible next steps

- Let operators ask free-form questions, answered from the SOP by the Claude API through a small backend.
- More languages, such as Marathi, Tamil and Kannada, by adding them to `content.js`.
- Sync reports to a central dashboard or LMS instead of keeping them in browser storage.
