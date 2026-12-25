<p align="center">
  <img src="docs/assets/icon.svg" alt="Lock-in Calendar icon" width="64" height="64">
</p>

<h1 align="center">Lock-in Calendar</h1>

<p align="center"><strong>See what to do now. Take more time when you need it. Prove what you learned.</strong></p>

Lock-in Calendar is a small Mac desktop widget for people who study on a
schedule. It reads your Google Calendar, shows the current block and the time
left, and helps you finish the block with a focus timer and an optional AI tutor.

**[Try the demo](#try-the-demo)** ·
[Install on your Mac](#install-on-your-mac) ·
[Connect your calendar](#connect-your-calendar) ·
[Choose your AI](#choose-your-ai)

**Personal project.** It runs as a Claude artifact, so the live version needs a
Claude account with Google Calendar connected. The demo runs in any modern
browser with sample data.

![Focus session: 59:56 left on a restarted block. The AI tutor says where the learner stands, gives a plan and asks a medium-level question about a payout that timed out.](docs/assets/focus-tutor.jpg)

*The focus screen, from the demo. The calendar, tutor answer and quiz are sample data.*

## How it works

A **block** is one event on your calendar, such as "Rust exercises, 5 to 8 am".
The widget follows your blocks through the day. It never changes your calendar.

**Your calendar sets the block** → **You focus** → **You prove it** → **You see where time went**

For example, a one-hour block ends and the idea still isn't clear. You add
15 minutes, say what is confusing, and choose how to learn it. The extra
15 minutes is counted separately, so you can see which topics really need more time.

**Missed a block, or need a fresh start?** Choose **Restart**, pick the session, then
pick a time: now, a free gap later today, or your own start and finish. A later restart
begins by itself while the widget is open. Time you already spent is saved first.

**The AI tutor knows how you've been doing.** It sees your goal, the time left, your
log, earlier sessions, quiz mistakes and the latest review. It opens with where you stand
and a plan that fits the time, and asks whether you're on track at halfway and near the end.

**Its questions are medium to senior level.** They use real situations and ask what
breaks, why a design fits and what it costs. **Senior drill** takes you through one
design problem in six steps: understand, explore, break down, break it, build, check.

**On my own** gives you a quiet timer and a notes page. You can switch at any time.

| The widget | Restart | Extra time | My time |
| --- | --- | --- | --- |
| ![Widget with the current block, 25 minutes left and today's list.](docs/assets/widget.jpg) | ![Restart choices: which session, then times such as now or a free gap later today.](docs/assets/restart.jpg) | ![Extra time choices of 10, 15, 30 or 45 minutes, with the AI tutor or on your own.](docs/assets/extra-time.jpg) | ![Weekly learning time by day, with planned and extra time shown separately.](docs/assets/my-time.jpg) |

## Try the demo

You need [Node.js](https://nodejs.org) to build the page. There is nothing to install.

```bash
node demo/build.mjs
```

Then open `demo/index.html` in your browser.

1. **Restart** or **More time.** Choose a time, or add minutes and write what isn't clear.
2. **Learn.** Try **Quiz me** and **Senior drill**, or switch to **On my own**.
3. **Finish.** Say whether you met your goal and explain what you learned in your own words.
4. **My time.** See the week by day and by subject.

Tutor answers in the demo are written in advance, and changes are lost when you
reload. The floating desktop window is only in the installed app.

## Install on your Mac

| You need | Details |
| --- | --- |
| macOS | 13 (Ventura) or later, [required by the Claude app](https://support.claude.com/en/articles/10065433-installing-claude-desktop) |
| Mac | Tested on Apple silicon (M-series). Not yet tested on Intel |
| Claude | The [Claude desktop app](https://claude.com/download), signed in to your account |

To see your chip and macOS version, open the Apple menu and choose **About This Mac**.

**The easy way: let Claude set it up.** Open a new session in the Code tab of the
Claude desktop app and send this one message:

```text
Set up https://github.com/stawuah/lock-in-calendar for me. Follow its CLAUDE.md.
```

Claude downloads the project, asks about your goal, checks your calendar and creates
your own private widget through its built-in tools (MCP). Then you do three things:

1. **Allow your calendar** when Claude asks. If Google Calendar isn't connected yet,
   [connect it first](#connect-your-calendar).
2. **Add it to your Mac.** Open the widget in Claude and choose **Add widget to my Mac**.
   If you don't see the button, look for **Install as app** in the artifact's menu.
3. **Float it.** Open **Lock-in calendar** from your apps, then choose
   **Float on my desktop** and allow it.

<details>
<summary>Set it up by hand instead</summary>

1. Choose **Code**, then **Download ZIP** on this page, and unzip it.
2. Change the `MY` settings at the top of the script in `index.html`.
3. In Claude Code, ask Claude to create a private artifact from `index.html` and declare
   exactly the capabilities in `capabilities.json`.
4. Follow the three steps above.

</details>

**See the timer in your menu bar.** Choose **Show at the top of my Mac** in the widget
and allow it. Each update to the widget clears this permission, so it asks again.

**Start it with your Mac.** Open **System Settings → General → Login Items** and
add **Lock-in calendar**.

**On another Mac.** Sign in to the same Claude account, open the same artifact and
repeat the three steps above. Your saved log and finished sessions come with you. An
unfinished timer and unsaved drafts stay on the Mac where you started them.

## Connect your calendar

The widget reads **Google Calendar** through Claude's connector. It never sees
your Google password.

1. In Claude, open [your connectors](https://claude.ai/customize/connectors/yours).
2. Find **Google Calendar**, choose to connect it, and sign in to the Google
   account that holds your timetable.
3. Open the widget and choose **Allow**.

Your main calendar appears first. In **Full calendar**, tick other calendars to
show them too. Only events on your main calendar count towards your progress.

| If you see… | Do this |
| --- | --- |
| "Google Calendar isn't connected here" | Connect it using the steps above, then choose **Try again** |
| "Google Calendar needs to be reconnected" | Disconnect it on the connectors page, then connect it again |
| The wrong events | Check which Google account you connected |
| No connector on a work account | Ask your Claude organization's owner to turn it on |

**Outlook and Apple Calendar** aren't supported directly.

## Choose your AI

**Give the tutor your lesson.** In a focus session choose **Add lesson**, paste the text and
add its link. The tutor teaches each part first, then checks you, then asks harder questions.
Lessons are kept in your private widget and used for every session on that subject.

**Claude is built in.** There is no API key to add. Choose **AI tutor** in a focus
session and allow it the first time. It uses your own Claude usage limits.

The tutor uses Claude's most capable tier, because hard questions need careful answers.
For faster replies that use less of your limits, set `tier` to `'default'` in the `MY`
settings, then ask Claude Code to update your artifact.

**To use ChatGPT, Gemini, a local model or another AI,** keep it open beside the
widget. The widget can't connect to other AI services directly, but it can still
time your session and keep your notes:

1. Choose **More time**, then **On my own**.
2. Paste this into your AI:

   ```text
   Be my patient tutor. I am studying: [topic]. What isn't clear: [your question].
   Use simple English. Teach one small idea at a time with an example, then ask me
   one question. When I answer, tell me exactly what is right and wrong. Give hints
   before full solutions, and say when you are unsure.
   ```

3. Write what you learned in the widget's notes, then choose **Finish**.

Quizzes and chats in another AI aren't saved in the widget.

## Make it yours

Your settings are together at the top of the script in `index.html`, in a block called `MY`.
You can also just ask Claude to change them.

| Setting | What it does |
| --- | --- |
| `goal`, `goalDate` | The countdown |
| `startDate` | The first day that counts towards your score |
| `screensOff` | Warns you when extra time would run too late |
| `hideCalendars` | Leaves out calendars by name |
| `learner` | Tells the tutor what you are working towards |
| `level`, `areas` | How hard the questions are, and which fields they come from |
| `code` | The language used in code examples |
| `tier` | `'complex'` for the strongest answers, `'default'` for faster ones |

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

When you use the tutor, what you type is sent to Claude, along with the block's title and
notes, the lesson you added, your goal, your recent log and sessions for that subject, and the latest review. The tutor can be wrong, so check important facts at the source.

## Status

| Area | State |
| --- | --- |
| Calendar, day and week views | Working with a real Google Calendar |
| Floating widget on macOS | Working on Apple silicon. Intel not tested |
| Real tutor answers, one-message setup on another account | Not tested yet |
| Progress log, focus timer, restart, quizzes, My time | Tested in the browser with sample data |
| Automated tests | `node --test` checks the code, settings, permissions, timer, text safety, links and demo |

The nightly review shown in the widget is written by a separate scheduled Claude
task, which isn't in this repository.

Lock-in Calendar was started by [Stephen Awuah](https://github.com/stawuah) and
built with [Claude Code](https://claude.com/claude-code).

## License

[MIT](LICENSE)
