# “Literally”: the daily idiom game for Reddit

Every day, three idioms from around the world, translated **word for word** into English.
*“I only understand train station.”* *“To put down a rabbit.”* *“I'd even borrow a cat's paws.”*
What do they really mean?

Built with Devvit Web for Reddit's Game of the Day Hackathon.

## How to play

1. Read the literal translation.
2. Pick what it really means from four options.
3. A wrong guess unlocks a hint: first the **language**, then the **original wording**.
4. Points per idiom: 3 (first try) / 2 / 1 / 0. Max 9 per day.
5. At the end, see how everyone else did, climb today's and the all-time leaderboard,
   keep your 🔥 streak alive, and post your spoiler-free result (🟩🟨🟥) as a comment.

## Why it fits Reddit

- **Daily ritual:** a new post is created automatically every day (scheduler, 00:05 UTC);
  the splash in the feed teases the first idiom.
- **Comments become the game room:** the share button posts a spoiler-free result comment,
  and people discuss idioms from their own languages under the post.
- **Community-made content:** any player can suggest an idiom from their language.
  Moderators approve it from the subreddit menu, and it becomes a future puzzle credited
  to its author (“Idiom suggested by u/…”).
- **Fair and cheat-resistant:** answers never reach the client before you finish;
  every guess is validated on the server.

## Tech

- Devvit Web (`@devvit/web` 0.15), React 19, Tailwind 4, Hono server
- Redis: per-user progress, daily and all-time sorted-set leaderboards, score distribution,
  streaks, community idiom queue
- Scheduler cron for the daily post; moderator menu actions and forms for review
- 45 curated idioms from 17 languages (15 days), plus community submissions, written by a professional translator

## Development

```sh
npm install
npm run build          # vite build (client + server)
./test/run.sh          # unit + API tests with an in-memory Redis/Reddit mock
npx devvit playtest <your-test-subreddit>
```

Local preview without Reddit (mocked Devvit APIs): `npx vite build --config test/vite.preview.ts`,
then bundle and run `test/preview-server.ts` and open `http://localhost:5199/game.html?user=alice`.

## License

BSD-3-Clause
