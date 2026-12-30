# CaseKraft

A free case interview prep website for MBA students: **https://nikita-roy-123.github.io/case-prep/**

Built and run by [Nikita Roy](https://www.linkedin.com/in/nikitaroy22/).

It is plain HTML, CSS and JavaScript: there is nothing to install or build.

What is on it:

- 54 short lessons with quick checks, and a 14-day plan
- 120 written cases you play turn by turn, out loud or by typing: 15 of each of 8 types, of which five are easy, five moderate and five challenging. After each of your answers you hear or read a strong one, and every case ends with a scorecard and a recap. “Quit and score” ends a case early and scores what you’ve answered so far. The list shows which ones you’ve completed
- live interviews with a new case every time. The interviewer speaks and you answer out loud, or you both type. Once a question is settled, you can ask for a strong answer to it. The cases follow 27 kinds that come up in the casebooks of 38 of the schools listed here, with companies, stories and numbers made up on the spot. On the public site the interviewer is built into the page and needs no AI. In the Claude version, Claude writes the case and plays the interviewer. Either one keeps you on the case: a remark that has nothing to do with it costs points, unless you say that it was on topic
- a match to beat before every live interview: you today against you last time, with the score, the time and the number of hints that win it at the level you choose
- drills: maths sprints, 15 guesstimates, 8 structures, 8 charts
- a list of casebooks from 48 business schools, and a finder for 435 cases in 12 Indian casebooks
- “Ask a doubt”, a chat next to every page that keeps the whole conversation on screen. The site’s own tutor answers: it knows more than 600 topics from finance, strategy, pricing, operations, industries, guesstimates and running a case, works out sums and estimates, builds a structure for a case you describe, and tests you. It isn’t an AI, so under every answer there’s a button to check it in your own Claude. In the Claude version, Claude answers
- your own Claude, if you have one: a button opens it in a small window next to the site, with the whole interview already written, and you only press send. At the end Claude gives you a link, and pressing it saves your scorecard here, in your progress and your account. If the link fails, you paste the scorecard instead. A second opinion on a scorecard, on an answer of the tutor, and a coach’s note work the same way, without the link
- a progress page that works like a game: every session earns points for good answers, a harder case and a quicker finish, 100 at most, and is a match against your own last one of the same kind. It says in plain words whether you’re getting better, holding steady or slipping. Your cases take you up a building with seven floors, from Applicant to Partner. The scorecard congratulates you on a promotion, and you ride up to your new floor. There are twelve badges to earn, too
- a discussion under every lesson and every written case, and on a page of its own. Everyone can read it, and people who are signed in can write. “Give feedback” reaches only the person who runs the site
- accounts, once they are turned on (see below): people sign in with Google or an email address, and find their progress on every device. Until then, and for everyone who doesn’t sign in, progress stays in the browser

## Run it on your computer

Download these files, open a terminal in their folder and run:

```
python -m http.server 8123 --bind 127.0.0.1
```

Then open http://127.0.0.1:8123.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | the page and its fixed parts |
| `config.js` | the settings for accounts |
| `style.css` | the look of the whole site, light and dark: colours, letters, buttons and panels, then page by page |
| `machine.css` | the parts that show points: the pixel screen with its dial, the match before an interview, the maths sprint, and the Progress page. It uses the colours and letters of `style.css` |
| `machine.js` | the pixel screen and its dial, what happens on the screen, the pixel pictures and the pointer as images, and the small motions of the page |
| `pixels.js` | every pixel picture of the site, drawn as rows of dots, and how it moves: lessons, kinds of case, positions, badges, people, furniture, and the pointer |
| `city.js` | the city at dusk behind the titles, the headline and the foot of the page: every house, the bridge, the moon and the sky, drawn dot by dot. `style.css` puts them together |
| `signs.ttf` | a small font of our own with the signs that the pixel letters don’t have: ₹, arrows, ≈, ≤, ≥ and ✓ |
| `fx.js` | two effects from React Bits, written again without React: a headline that comes in letter by letter, and a number that counts up. Their licence is at the top of the file |
| `app.js` | navigation, live interviews, scoring, recaps, saving |
| `gen.js`, `gen-entry-pricing.js`, `gen-growth-deals.js`, `gen-ops-estimates.js` | the case writer: 27 kinds of case, the schools whose books have them, and the made-up companies and numbers |
| `sim.js` | the built-in interviewer: it answers, checks sums, listens for the points that matter, and scores by fixed rules |
| `steer.js` | notices when someone talks about something else, so that the interviewer can bring them back |
| `voice.js` | the interviewer’s voice and the microphone |
| `hear.js` | corrects case terms that speech recognition often gets wrong, such as “Ebit da” |
| `fair.js` | the checks that keep the interviewer and the scorecard fair |
| `versus.js` | you versus you: points, the match before an interview, positions, badges, and the Progress page |
| `views.js` | home page, played cases, drills, casebooks, case finder |
| `chat.js` | “Ask a doubt” |
| `know.js` | the tutor behind “Ask a doubt”: it finds the topic, follows the conversation, does sums, estimates and structures. It loads with the first question |
| `know-….js`, seven files | what the tutor knows, topic by topic, in our own words |
| `learn.js` | the lessons |
| `mocks.js` | the list of the written cases |
| `play-….js`, one for each type | the texts of the written cases, their tables, and the questions you answer in them |
| `cues.js` | gets those texts when they’re needed |
| `account.js`, `firestore.rules` | signing in and saving to an account, and the rules that keep each person’s progress private |
| `talk.js` | the discussion and the feedback form. They use the same database as the accounts |
| `stats.js` | counts visits with Google Analytics, and asks first where that’s needed. The privacy page is here too |
| `own.js` | opens a visitor’s own Claude, and brings the result of the interview back |
| `drills.js` | plan, quick checks, structures, charts, guesstimates, maths |
| `books.js` | the casebook list and its links |
| `cases.js` | the index behind the case finder |
| `og.png`, `favicon.svg` | link preview and browser icon |

## Common changes

- **Add or fix a casebook link:** edit `SCHOOLS` in `books.js`. The comment at the top explains each field.
- **Add a written case:** add a line for it to `mocks.js`, and its text to the `play-….js` file of its type. The comments at the top of both explain the fields. Work out every number twice: the check in the case compares the student’s number with yours.
- **Rewrite a written case:** raise its `v` in `mocks.js`, and keep the old tables under `was` in its `play-….js` file. Sessions that were played with the old text keep it, and unfinished ones start again.
- **Change what a session earns:** the numbers under “points” at the top of `versus.js`. A case has 60 for the answers, 30 for a harder case and 10 for time to spare, so nobody gets more than 100. If you change them, look at `RANKS` as well, and at what the tutor says about points in `know-cases.js`.
- **Change what a position or a badge takes:** `RANKS` and `badges` in `versus.js`. Nothing about them is stored, so a change also counts for past sessions.
- **Change the colours:** they are all at the top of `style.css`, each as a pair, first for the light look and then for the dark one. The comment above them says what each is for. They are quiet on purpose, because people read here for a long time: the brick red is only for the main button of a page and for what stands for you. The dark areas (the bar at the top, titles, the headline, the foot) always take the second colour of each pair, and the sky behind them is `--night`.
- **Change a picture:** each one is a list of rows in `pixels.js`, and each letter or number in a row is a dot. The comment at the top says which shade is which.
- **Change the pointer or how a picture moves:** `POINTER`, `MOVES` and `HASTE` in `pixels.js`. The beat that floats the headline, lets the pictures take turns, drives the rickshaw and switches lights on and off in the city is near the end of `machine.js`. Keep motions small and slow, and leave them out where people read or think. They all stop for visitors who press “Pause the motion” at the foot of the page, and for those whose device asks for less motion.
- **Change the city:** `TALL` and `STREET` in `city.js` list what stands in each row, from left to right, with its width, its height, its windows and what is on its roof. `INK` has the colours. Keep the row 480 dots wide or less. Text never stands in front of the houses, only in front of the sky above them, so that it stays easy to read.
- **Change who built the site, or the link behind the name:** it stands on the first screen (`by` in `views.js`), in the footer’s line about feedback (`by` in `index.html`) and in what the tutor says about the site (“About CaseKraft” in `know-cases.js`).
- **Give a new lesson its picture:** add its id to `SIGN` in `pixels.js`, with the name of the picture. Without one, the lesson simply has none.
- **Put something new on the pixel screen:** it has three rules. Every point is a brick. You today are solid, and the you of before is a checkerboard. And there are only four shades, so there’s no grey, no shadow and no see-through colour.
- **Change what your own Claude is asked to do:** the interview and the quiz are in `portablePrompt` in `app.js`. A link that opens Claude can only hold so much text, so keep the short version, which phones use, under 2,000 characters once it is turned into a link, and the long one under 7,000.
- **Teach the tutor something:** add a topic to one of the `know-….js` files. The comment at the top of `know.js` explains the lines of a topic.
- **Add a kind of case:** copy one of the entries in a `gen-…js` file. Give its source schools exactly as they are named in `books.js`, and write the logic in your own words.
- **Move the site to another address:** change the two `og:` addresses in `index.html`.
- **After any change to a script or to the styles:** change the text after `?v=` in `index.html`, for all files at once. Browsers keep old files for a while, and this makes them load the new ones.

## Turn on accounts

Accounts need a free [Firebase](https://console.firebase.google.com) project. Its free plan asks for no payment details.

1. Create a project. Turn on Google Analytics if you want to see how many people visit (more below).
2. Add a web app to it, and copy the config that Firebase shows you.
3. Under Authentication, turn on Google and Email/Password. In its settings, add the address of your site to the authorised domains, for example `nikita-roy-123.github.io`.
4. Create a Firestore database in production mode. Replace the text on its Rules tab with the text of `firestore.rules`, and publish it. Do this again whenever that file changes.
5. Put the config into `firebase` in `config.js`.

The config isn’t a password. It only says which project the site belongs to, and everybody who opens the site can see it. What protects people’s progress are the rules from step 4: each person can read and change only their own.

Whoever owns the project keeps other people’s email addresses and progress, and can see them. People can delete their account, with everything in it, on the account page.

## Turn on the discussion and the feedback form

Both are part of the site once accounts are on, but the database only takes comments and feedback after you’ve published the current `firestore.rules` (step 4 above). Until then the site says that the discussion opens soon.

To read the feedback and to delete other people’s comments, make yourself the admin:

1. Sign in on your site once. In the Firebase console, open Authentication, then Users, and copy your User UID.
2. Under Firestore Database, on the Data tab, start a collection called `admins`. Give its first document your User UID as its ID, and add any field, for example `on` with the value `true`.
3. Your account page on the site now has a link to the inbox. It shows the feedback, and the comments that people have reported.

Only the console can add an admin. The site itself can’t.

## Count your visitors

`stats.js` counts visits with Google Analytics once it’s part of your Firebase project: Project settings, Integrations, Google Analytics. The site finds the number of your property by itself, so there’s nothing to paste. Visits from before that day can’t be counted. On your own computer nothing is counted.

Visitors see a short notice. In Europe, and where the browser asks not to be tracked, they’re asked first, and nothing is loaded before they say yes. Everyone can change their mind on the privacy page. Google Analytics never gets names, email addresses, answers, scores or comments.

## Your voice

You can talk in the live interviews and in the written cases. The voices and the speech recognition are the ones in your browser. In Chrome, Edge and Safari the browser usually sends what you say to its maker’s own speech service to turn it into text. CaseKraft only gets the text, corrects case terms that are often misheard, and keeps no recording. You can choose your accent where you set up the interview. Firefox can read out loud but can’t listen, so you type there. The microphone needs an `https://` address or your own computer (`127.0.0.1`).

## Where the content comes from

The lessons, cases and drills were written for this site, and the companies in them are made up. Where an idea comes from a consulting club’s casebook, the lesson says so. The live cases use the logic of cases in those books, never their text, and the scorecard names the books after the interview. The casebooks belong to the clubs that wrote them. This site links to public copies and doesn’t host any of them, so please don’t add the PDFs to this repository.

CaseKraft is independent. No school or firm named here runs it or has approved it.
