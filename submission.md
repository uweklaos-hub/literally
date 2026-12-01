## Inspiration
I'm a professional German–English translator. The funniest part of my job is the idioms. In German, if you don't understand anything, you say *"Ich verstehe nur Bahnhof"*, which is literally **"I only understand train station."** Every language has dozens of these, and people love them. Every thread about idioms on Reddit turns into hundreds of comments of *"in my language we say…"*. I wanted to turn that into a daily habit.

## What it does
**Literally** posts a new puzzle every day: three idioms from around the world, translated word for word into English.
- Read the literal translation and pick what it **really** means from four options.
- A wrong guess isn't wasted. It unlocks a hint: first the **language**, then the **original wording** (with romanization for Japanese, Chinese, Korean, Russian, Greek and Hindi).
- 3 / 2 / 1 points per idiom, 9 points max per day.
- After solving, you see the real meaning **and the English twin** (*Ich verstehe nur Bahnhof* = *It's all Greek to me*).
- At the end: score, 🔥 streak, a spoiler-free emoji grid (🟩🟨🟧🟥), today's score distribution, and daily and all-time leaderboards.
- **Share my result** posts your spoiler-free result as a comment, so each daily post becomes a conversation about languages.
- **Suggest an idiom**: any player can submit an idiom from their own language. Moderators review it from the subreddit menu (*Literally: review submitted idioms*). Approved idioms join the puzzle pool and are credited to their author.

## Why it's Reddit-y
The content is community-made, the comment section is the game room, and every day brings a fresh post. Idioms are a natural fit for a global, multilingual community like Reddit's.

## How I built it
- **Devvit Web** (React 19, Tailwind 4, Vite) with a **Hono** server.
- **Redis**: per-user progress, sorted-set leaderboards (daily and all-time), score distribution hashes, streaks, a review queue for community idioms.
- **Scheduler**: a cron task creates the new daily post at 00:05 UTC; the install trigger creates the first one.
- **Moderator menu actions and forms** for posting manually and for reviewing submissions.
- **Fair play**: answers never reach the client before you finish an idiom. Every guess is validated on the server.
- The inline splash in the feed teases the day's first idiom and shows your streak and today's player count.
- 45 curated idioms from 17 languages at launch, checked by me as a translator, plus community submissions after that.
- Tests: unit and API tests run against an in-memory Redis/Reddit mock; a local preview harness renders the real client outside Reddit.
- I used Claude (Anthropic) as an AI coding assistant. The game idea, the idiom selection and the translations are mine.

## Challenges
- Writing decoy answers that are plausible but never ambiguous. The decoys are the real meanings of other idioms in the pool, so every option is a genuine idiom meaning.
- Posting a comment as the player requires Reddit's approval for apps, so sharing falls back to posting from the app account, mentioning the player.

## What's next
More languages from community submissions, a weekly "idiom of the week" thread, and themed weeks (food idioms, animal idioms).
