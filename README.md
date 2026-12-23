<p align="center">
  <img src="docs/assets/icon.svg" alt="Lock-in Calendar icon" width="64" height="64">
</p>

<h1 align="center">Lock-in Calendar</h1>

<p align="center"><strong>See what to do now. Take more time when you need it. Prove what you learned.</strong></p>

Lock-in Calendar is a small Mac desktop widget for people who study on a
schedule. It reads your Google Calendar, shows the current block and the time
left, and helps you finish the block with a focus timer and an optional AI tutor.

**[Try the demo](#try-the-demo)** ·
[How it works](#how-it-works) ·
[Set up your own](#set-up-your-own) ·
[Under the hood](#under-the-hood)

**Personal project.** It runs as a Claude artifact, so the live version needs a
Claude account with Google Calendar connected. The demo runs in any modern
browser with sample data.

![Focus session: a countdown ring showing 39:55 left beside the AI tutor, which has explained a token as a cloakroom ticket and marked a quiz answer as correct.](docs/assets/focus-tutor.jpg)

*The focus screen, from the demo. The calendar, tutor answer and quiz are sample data.*

## How it works

A **block** is one event on your calendar, such as "Rust exercises, 5 to 8 am".
The widget follows your blocks through the day. It never changes your calendar.

**Your calendar sets the block** → **You focus** → **You prove it** → **You see where time went**

For example, a one-hour block ends and the idea still isn't clear. You add
15 minutes, say what is confusing, and choose how to learn it. The extra
15 minutes is counted separately, so you can see which topics really need more time.

**With the AI tutor**, you can ask questions, get a simple explanation or an
example, take a short quiz, or have your own explanation checked. **On my own**
gives you a quiet timer and a notes page. You can switch at any time.

| The widget | Extra time | My time |
| --- | --- | --- |
| ![Widget with the current block, 25 minutes left and today's list.](docs/assets/widget.jpg) | ![Extra time choices of 10, 15, 30 or 45 minutes, with the AI tutor or on your own.](docs/assets/extra-time.jpg) | ![Weekly learning time by day, with planned and extra time shown separately.](docs/assets/my-time.jpg) |

## Try the demo

You need [Node.js](https://nodejs.org) to build the page. There is nothing to install.

```bash
node demo/build.mjs
```

Then open `demo/index.html` in your browser.

1. **Need more time.** Choose the minutes and write what isn't clear.
2. **Learn.** Use the tutor buttons, or switch to **On my own**.
3. **Finish.** Say how well you understand it and explain it in your own words.
4. **My time.** See the week by day and by subject.

Tutor answers in the demo are written in advance, and changes are lost when you
reload. The floating desktop window is only in the installed app.

## Set up your own

You need Claude with artifacts and the Google Calendar connector.

1. **Create the artifact.** In Claude Code, ask Claude to create an artifact from
   `index.html` with the settings in [`capabilities.json`](capabilities.json).
2. **Allow your calendar.** Open the artifact and choose **Allow** when Claude asks.
3. **Add it to your Mac.** In the Claude desktop app, choose **Add widget to my Mac**.
4. **Float it.** Open the installed app and choose **Float on my desktop**.

Some settings are personal and live in `index.html`:

| I want to change… | Look for |
| --- | --- |
| The goal date in the countdown | `Dec 2027 goal` |
| The first day that counts towards the score | `LOG0` |
| The screens-off warning (11:30 pm) | `23.5*36e5` |
| Which calendars are left out | `rektoff` |
| Block colours by subject | `const rules` |
| How the tutor teaches | `const RULE` |

## Under the hood

One HTML file with plain JavaScript and CSS, and no build step or framework.
It uses four Claude artifact capabilities:

| Capability | Used for |
| --- | --- |
| `mcp` | Reads Google Calendar. Only the two list tools are declared |
| `db` | Saves progress, study sessions and reviews. Only the owner can read or write |
| `sample` | The AI tutor and quizzes, on your own Claude usage |
| `desktop` | The installed app, floating window and menu bar item |

- **Honest time.** If the Mac sleeps, the timer pauses and asks whether to count
  the gap. Reloading the page doesn't lose the session.
- **Nothing lost on a failed save.** Your words stay in the widget so you can try again.
- **Untrusted text.** Calendar text and tutor answers are escaped before they are shown.

Anything you type to the tutor, along with the block's title and notes, is sent to
Claude. The tutor can be wrong, so check important facts at the source.

## Status

| Area | State |
| --- | --- |
| Calendar, day and week views | Working with a real Google Calendar |
| Floating widget on macOS | Working |
| Progress log, focus timer, quizzes, My time | Checked by hand with sample data |
| Automated tests | None yet |

The nightly review shown in the widget is written by a separate scheduled Claude
task, which isn't in this repository.

Lock-in Calendar was started by [Stephen Awuah](https://github.com/stawuah) and
built with [Claude Code](https://claude.com/claude-code).
