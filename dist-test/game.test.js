// test/game.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";

// src/shared/idioms.ts
var IDIOMS = [
  { id: "de-bahnhof", literal: "I only understand train station.", original: "Ich verstehe nur Bahnhof.", language: "German", flag: "\u{1F1E9}\u{1F1EA}", meaning: "I don't understand a thing", equivalent: "It's all Greek to me" },
  { id: "fr-lapin", literal: "To put down a rabbit.", original: "Poser un lapin.", language: "French", flag: "\u{1F1EB}\u{1F1F7}", meaning: "To stand someone up", equivalent: "To stand someone up" },
  { id: "ja-neko", literal: "I'd even borrow a cat's paws.", original: "\u732B\u306E\u624B\u3082\u501F\u308A\u305F\u3044", romanized: "Neko no te mo karitai", language: "Japanese", flag: "\u{1F1EF}\u{1F1F5}", meaning: "To be extremely busy", equivalent: "Up to my neck in work" },
  { id: "it-lupo", literal: "In the mouth of the wolf.", original: "In bocca al lupo!", language: "Italian", flag: "\u{1F1EE}\u{1F1F9}", meaning: "Good luck!", equivalent: "Break a leg!" },
  { id: "ru-lapsha", literal: "To hang noodles on someone's ears.", original: "\u0412\u0435\u0448\u0430\u0442\u044C \u043B\u0430\u043F\u0448\u0443 \u043D\u0430 \u0443\u0448\u0438", romanized: "Veshat' lapshu na ushi", language: "Russian", flag: "\u{1F1F7}\u{1F1FA}", meaning: "To lie to someone / to fool them", equivalent: "To pull someone's leg" },
  { id: "es-pan", literal: "To be eaten bread.", original: "Ser pan comido.", language: "Spanish", flag: "\u{1F1EA}\u{1F1F8}", meaning: "To be very easy", equivalent: "A piece of cake" },
  { id: "de-schwein", literal: "To have pig.", original: "Schwein haben.", language: "German", flag: "\u{1F1E9}\u{1F1EA}", meaning: "To be lucky", equivalent: "To get a lucky break" },
  { id: "nl-aap", literal: "Now the monkey comes out of the sleeve.", original: "Nu komt de aap uit de mouw.", language: "Dutch", flag: "\u{1F1F3}\u{1F1F1}", meaning: "The truth finally comes out", equivalent: "To let the cat out of the bag" },
  { id: "zh-niu", literal: "Playing the lute to a cow.", original: "\u5BF9\u725B\u5F39\u7434", romanized: "Du\xEC ni\xFA t\xE1n q\xEDn", language: "Mandarin Chinese", flag: "\u{1F1E8}\u{1F1F3}", meaning: "Wasting words on someone who cannot appreciate them", equivalent: "To cast pearls before swine" },
  { id: "sv-rakmacka", literal: "To slide in on a shrimp sandwich.", original: "Att glida in p\xE5 en r\xE4kmacka.", language: "Swedish", flag: "\u{1F1F8}\u{1F1EA}", meaning: "To get ahead without having to work for it", equivalent: "Born with a silver spoon in your mouth" },
  { id: "pt-pato", literal: "To pay the duck.", original: "Pagar o pato.", language: "Portuguese", flag: "\u{1F1E7}\u{1F1F7}", meaning: "To take the blame for something you didn't do", equivalent: "To take the fall" },
  { id: "fr-cafard", literal: "To have the cockroach.", original: "Avoir le cafard.", language: "French", flag: "\u{1F1EB}\u{1F1F7}", meaning: "To feel down / depressed", equivalent: "To have the blues" },
  { id: "pl-cyrk", literal: "Not my circus, not my monkeys.", original: "Nie m\xF3j cyrk, nie moje ma\u0142py.", language: "Polish", flag: "\u{1F1F5}\u{1F1F1}", meaning: "Not my problem", equivalent: "Not my business" },
  { id: "ja-saru", literal: "Even monkeys fall from trees.", original: "\u733F\u3082\u6728\u304B\u3089\u843D\u3061\u308B", romanized: "Saru mo ki kara ochiru", language: "Japanese", flag: "\u{1F1EF}\u{1F1F5}", meaning: "Even experts make mistakes", equivalent: "Even Homer nods" },
  { id: "es-cabra", literal: "To be like a goat.", original: "Estar como una cabra.", language: "Spanish", flag: "\u{1F1EA}\u{1F1F8}", meaning: "To be a bit crazy", equivalent: "Mad as a hatter" },
  { id: "tl-poste", literal: "Counting lamp posts.", original: "Nagbibilang ng poste.", language: "Tagalog", flag: "\u{1F1F5}\u{1F1ED}", meaning: "To be unemployed", equivalent: "To be out of work" },
  { id: "de-teufel", literal: "To paint the devil on the wall.", original: "Den Teufel an die Wand malen.", language: "German", flag: "\u{1F1E9}\u{1F1EA}", meaning: "To imagine the worst possible outcome", equivalent: "To tempt fate" },
  { id: "it-verde", literal: "To be at the green.", original: "Essere al verde.", language: "Italian", flag: "\u{1F1EE}\u{1F1F9}", meaning: "To be broke", equivalent: "Flat broke" },
  { id: "ru-rak", literal: "When the crayfish whistles on the mountain.", original: "\u041A\u043E\u0433\u0434\u0430 \u0440\u0430\u043A \u043D\u0430 \u0433\u043E\u0440\u0435 \u0441\u0432\u0438\u0441\u0442\u043D\u0435\u0442", romanized: "Kogda rak na gore svistnet", language: "Russian", flag: "\u{1F1F7}\u{1F1FA}", meaning: "Never", equivalent: "When pigs fly" },
  { id: "fr-carottes", literal: "The carrots are cooked.", original: "Les carottes sont cuites.", language: "French", flag: "\u{1F1EB}\u{1F1F7}", meaning: "It's over, nothing more can be done", equivalent: "The jig is up" },
  { id: "ko-tteok", literal: "A rice cake in a painting.", original: "\uADF8\uB9BC\uC758 \uB5A1", romanized: "Geurim-ui tteok", language: "Korean", flag: "\u{1F1F0}\u{1F1F7}", meaning: "Something you want but can never have", equivalent: "Pie in the sky" },
  { id: "nl-deur", literal: "To fall into the house with the door.", original: "Met de deur in huis vallen.", language: "Dutch", flag: "\u{1F1F3}\u{1F1F1}", meaning: "To get straight to the point", equivalent: "To cut to the chase" },
  { id: "es-pelos", literal: "To have no hairs on the tongue.", original: "No tener pelos en la lengua.", language: "Spanish", flag: "\u{1F1EA}\u{1F1F8}", meaning: "To speak bluntly", equivalent: "Not to mince words" },
  { id: "fi-nuolaista", literal: "Don't lick it before it drops.", original: "Ei pid\xE4 nuolaista ennen kuin tipahtaa.", language: "Finnish", flag: "\u{1F1EB}\u{1F1EE}", meaning: "Don't celebrate before success is certain", equivalent: "Don't count your chickens before they hatch" },
  { id: "zh-she", literal: "Drawing legs on a snake.", original: "\u753B\u86C7\u6DFB\u8DB3", romanized: "Hu\xE0 sh\xE9 ti\u0101n z\xFA", language: "Mandarin Chinese", flag: "\u{1F1E8}\u{1F1F3}", meaning: "Ruining something by adding what it doesn\u2019t need", equivalent: "To gild the lily" },
  { id: "sv-ko", literal: "There's no cow on the ice.", original: "Det \xE4r ingen ko p\xE5 isen.", language: "Swedish", flag: "\u{1F1F8}\u{1F1EA}", meaning: "There's no need to worry", equivalent: "No sweat" },
  { id: "de-keks", literal: "To go on someone's cookie.", original: "Jemandem auf den Keks gehen.", language: "German", flag: "\u{1F1E9}\u{1F1EA}", meaning: "To annoy someone", equivalent: "To get on someone's nerves" },
  { id: "fr-yeux", literal: "To cost the eyes of the head.", original: "Co\xFBter les yeux de la t\xEAte.", language: "French", flag: "\u{1F1EB}\u{1F1F7}", meaning: "To be extremely expensive", equivalent: "To cost an arm and a leg" },
  { id: "tr-armut", literal: "Pear, ripen and fall into my mouth.", original: "Armut pi\u015F, a\u011Fz\u0131ma d\xFC\u015F.", language: "Turkish", flag: "\u{1F1F9}\u{1F1F7}", meaning: "Wanting results without making any effort", equivalent: "Waiting for things to fall into your lap" },
  { id: "it-piccioni", literal: "To catch two pigeons with one bean.", original: "Prendere due piccioni con una fava.", language: "Italian", flag: "\u{1F1EE}\u{1F1F9}", meaning: "To achieve two things with one action", equivalent: "To kill two birds with one stone" },
  { id: "ja-dango", literal: "Dumplings over flowers.", original: "\u82B1\u3088\u308A\u56E3\u5B50", romanized: "Hana yori dango", language: "Japanese", flag: "\u{1F1EF}\u{1F1F5}", meaning: "Preferring practical things to beautiful ones", equivalent: "Substance over style" },
  { id: "pl-palec", literal: "To suck it out of your finger.", original: "Wyssa\u0107 z palca.", language: "Polish", flag: "\u{1F1F5}\u{1F1F1}", meaning: "To make something up", equivalent: "To pull it out of thin air" },
  { id: "es-casa", literal: "To throw the house out of the window.", original: "Tirar la casa por la ventana.", language: "Spanish", flag: "\u{1F1EA}\u{1F1F8}", meaning: "To spend money lavishly, usually on a celebration", equivalent: "To splash out" },
  { id: "nl-appeltje", literal: "I have a little apple to peel with you.", original: "Ik heb nog een appeltje met je te schillen.", language: "Dutch", flag: "\u{1F1F3}\u{1F1F1}", meaning: "I have a grievance to settle with you", equivalent: "I have a bone to pick with you" },
  { id: "tl-sibuyas", literal: "Onion-skinned.", original: "Balat-sibuyas.", language: "Tagalog", flag: "\u{1F1F5}\u{1F1ED}", meaning: "Overly sensitive, easily hurt", equivalent: "Thin-skinned" },
  { id: "de-baer", literal: "That is where the bear dances.", original: "Da steppt der B\xE4r.", language: "German", flag: "\u{1F1E9}\u{1F1EA}", meaning: "This is where the party is", equivalent: "The place is jumping" },
  { id: "hi-aangan", literal: "Can't dance, so blames the crooked courtyard.", original: "\u0928\u093E\u091A \u0928 \u091C\u093E\u0928\u0947 \u0906\u0901\u0917\u0928 \u091F\u0947\u0922\u093C\u093E", romanized: "Naach na jaane aangan tedha", language: "Hindi", flag: "\u{1F1EE}\u{1F1F3}", meaning: "Blaming circumstances for your own lack of skill", equivalent: "A bad workman blames his tools" },
  { id: "fr-chat", literal: "To have a cat in the throat.", original: "Avoir un chat dans la gorge.", language: "French", flag: "\u{1F1EB}\u{1F1F7}", meaning: "To have a hoarse voice", equivalent: "To have a frog in your throat" },
  { id: "sv-ugglor", literal: "To suspect owls in the bog.", original: "Att ana ugglor i mossen.", language: "Swedish", flag: "\u{1F1F8}\u{1F1EA}", meaning: "To sense that something is wrong", equivalent: "To smell a rat" },
  { id: "el-thalassa", literal: "I made it sea.", original: "\u03A4\u03B1 \u03AD\u03BA\u03B1\u03BD\u03B1 \u03B8\u03AC\u03BB\u03B1\u03C3\u03C3\u03B1.", romanized: "Ta \xE9kana th\xE1lassa", language: "Greek", flag: "\u{1F1EC}\u{1F1F7}", meaning: "I made a complete mess of it", equivalent: "I botched it" },
  { id: "es-calabazas", literal: "To give pumpkins.", original: "Dar calabazas.", language: "Spanish", flag: "\u{1F1EA}\u{1F1F8}", meaning: "To turn someone down romantically", equivalent: "To give someone the brush-off" },
  { id: "fi-lumiukko", literal: "To be outside like a snowman.", original: "Olla ulkona kuin lumiukko.", language: "Finnish", flag: "\u{1F1EB}\u{1F1EE}", meaning: "To be clueless about what's going on", equivalent: "Out of the loop" },
  { id: "pt-jaca", literal: "To stick your foot in the jackfruit.", original: "Enfiar o p\xE9 na jaca.", language: "Portuguese", flag: "\u{1F1E7}\u{1F1F7}", meaning: "To overindulge, especially in drinking", equivalent: "To go overboard" },
  { id: "it-pasta", literal: "To have your hands in the dough.", original: "Avere le mani in pasta.", language: "Italian", flag: "\u{1F1EE}\u{1F1F9}", meaning: "To be involved in something / to have inside connections", equivalent: "To have a finger in the pie" },
  { id: "fr-sel", literal: "To add your grain of salt.", original: "Mettre son grain de sel.", language: "French", flag: "\u{1F1EB}\u{1F1F7}", meaning: "To butt in with an unasked-for opinion", equivalent: "To put your two cents in" }
];
var LAUNCH_DAY_UTC = Date.UTC(2026, 11, 1);
var IDIOMS_PER_DAY = 3;
var OPTIONS_PER_IDIOM = 4;
var MAX_POINTS = 3;

// src/shared/game.ts
var DAY_MS = 24 * 60 * 60 * 1e3;
var dayNumberFor = (now) => Math.max(1, Math.floor((now - LAUNCH_DAY_UTC) / DAY_MS) + 1);
var seededRandom = (seed) => {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = h << 13 | h >>> 19;
  }
  return () => {
    h = Math.imul(h ^ h >>> 16, 2246822507);
    h = Math.imul(h ^ h >>> 13, 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
};
var shuffle = (items, seed) => {
  const out = [...items];
  const rnd = seededRandom(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const a = out[i];
    const b = out[j];
    if (a === void 0 || b === void 0) continue;
    out[i] = b;
    out[j] = a;
  }
  return out;
};
var buildPool = (extra) => [...IDIOMS, ...extra];
var idiomsForDay = (day, pool) => {
  const out = [];
  if (pool.length === 0) return out;
  for (let k = 0; k < IDIOMS_PER_DAY; k++) {
    const idx = ((day - 1) * IDIOMS_PER_DAY + k) % pool.length;
    const idiom = pool[idx];
    if (idiom) out.push(idiom);
  }
  return out;
};
var optionsFor = (idiom, pool, day) => {
  const decoyPool = pool.filter((o) => o.id !== idiom.id && o.meaning !== idiom.meaning).map((o) => o.meaning);
  const decoys = shuffle([...new Set(decoyPool)], `decoy:${day}:${idiom.id}`).slice(
    0,
    OPTIONS_PER_IDIOM - 1
  );
  return shuffle([idiom.meaning, ...decoys], `order:${day}:${idiom.id}`);
};
var pointsFor = (wrong, solved) => solved ? Math.max(0, MAX_POINTS - wrong) : 0;
var emojiFor = (wrong, solved) => {
  if (!solved) return "\u{1F7E5}";
  if (wrong === 0) return "\u{1F7E9}";
  if (wrong === 1) return "\u{1F7E8}";
  return "\u{1F7E7}";
};
var MAX_WRONG = OPTIONS_PER_IDIOM - 1;
var nextStreak = (prev, day) => {
  if (prev.last === day) return prev;
  const current = prev.last === day - 1 ? prev.current + 1 : 1;
  return { last: day, current, best: Math.max(prev.best, current) };
};

// src/server/core/store.ts
var emptyProgress = () => ({
  wrong: {},
  solved: {},
  failed: {},
  finished: false,
  score: 0
});

// src/server/core/play.ts
var MAX_DAY_SCORE = IDIOMS_PER_DAY * MAX_POINTS;
var scoreOf = (idioms, p) => idioms.reduce(
  (sum, i) => sum + pointsFor((p.wrong[i.id] ?? []).length, p.solved[i.id] === true),
  0
);
var applyGuess = (idioms, p, idiomId, option) => {
  const idiom = idioms.find((i) => i.id === idiomId);
  if (!idiom) return { error: "Unknown idiom" };
  if (p.solved[idiomId] || p.failed[idiomId]) return { error: "Already finished" };
  const tried = p.wrong[idiomId] ?? [];
  if (tried.includes(option)) return { error: "Already tried" };
  if (option === idiom.meaning) {
    p.solved[idiomId] = true;
  } else {
    tried.push(option);
    p.wrong[idiomId] = tried;
    if (tried.length >= MAX_WRONG) p.failed[idiomId] = true;
  }
  p.finished = idioms.every((i) => p.solved[i.id] || p.failed[i.id]);
  p.score = scoreOf(idioms, p);
  return { correct: option === idiom.meaning };
};

// test/game.test.ts
test("idiom data is complete and unique", () => {
  const ids = new Set(IDIOMS.map((i) => i.id));
  assert.equal(ids.size, IDIOMS.length);
  const meanings = new Set(IDIOMS.map((i) => i.meaning));
  assert.equal(meanings.size, IDIOMS.length, "meanings must be unique so decoys never collide");
  for (const i of IDIOMS) for (const f of ["literal", "original", "language", "flag", "meaning"]) assert.ok(i[f], `${i.id}.${f}`);
});
test("day numbers start at 1 on launch day (UTC)", () => {
  assert.equal(dayNumberFor(Date.UTC(2026, 11, 1, 0, 0)), 1);
  assert.equal(dayNumberFor(Date.UTC(2026, 11, 1, 23, 59)), 1);
  assert.equal(dayNumberFor(Date.UTC(2026, 11, 2, 0, 1)), 2);
  assert.equal(dayNumberFor(Date.UTC(2026, 10, 1)), 1);
});
test("each day gets 3 different idioms and the pool cycles", () => {
  const pool = buildPool([]);
  const d1 = idiomsForDay(1, pool).map((i) => i.id);
  const d2 = idiomsForDay(2, pool).map((i) => i.id);
  assert.equal((/* @__PURE__ */ new Set([...d1, ...d2])).size, 6);
  const cycle = pool.length / 3;
  assert.deepEqual(idiomsForDay(1 + cycle, pool).map((i) => i.id), d1);
});
test("options: 4 unique, include the answer, stable for every player", () => {
  const pool = buildPool([]);
  for (const idiom of pool) {
    const o = optionsFor(idiom, pool, 7);
    assert.equal(o.length, 4);
    assert.equal(new Set(o).size, 4);
    assert.ok(o.includes(idiom.meaning));
    assert.deepEqual(optionsFor(idiom, pool, 7), o);
  }
});
test("scoring and emoji", () => {
  assert.equal(pointsFor(0, true), 3);
  assert.equal(pointsFor(2, true), 1);
  assert.equal(pointsFor(3, false), 0);
  assert.equal(emojiFor(0, true), "\u{1F7E9}");
  assert.equal(emojiFor(1, true), "\u{1F7E8}");
  assert.equal(emojiFor(3, false), "\u{1F7E5}");
});
test("guessing: wrong guesses, failure after 3 wrong, finish", () => {
  const pool = buildPool([]);
  const idioms = idiomsForDay(1, pool);
  const p = emptyProgress();
  const [a, b, c] = idioms;
  assert.ok(a && b && c);
  const wrongs = optionsFor(a, pool, 1).filter((o) => o !== a.meaning);
  assert.deepEqual(applyGuess(idioms, p, a.id, wrongs[0]), { correct: false });
  assert.deepEqual(applyGuess(idioms, p, a.id, wrongs[0]), { error: "Already tried" });
  assert.deepEqual(applyGuess(idioms, p, a.id, a.meaning), { correct: true });
  assert.deepEqual(applyGuess(idioms, p, a.id, a.meaning), { error: "Already finished" });
  for (const w of optionsFor(b, pool, 1).filter((o) => o !== b.meaning)) applyGuess(idioms, p, b.id, w);
  assert.equal(p.failed[b.id], true);
  assert.equal(p.finished, false);
  applyGuess(idioms, p, c.id, c.meaning);
  assert.equal(p.finished, true);
  assert.equal(p.score, 2 + 0 + 3);
});
test("streaks", () => {
  let s = { last: 0, current: 0, best: 0 };
  s = nextStreak(s, 1);
  s = nextStreak(s, 2);
  s = nextStreak(s, 2);
  assert.deepEqual(s, { last: 2, current: 2, best: 2 });
  s = nextStreak(s, 5);
  assert.deepEqual(s, { last: 5, current: 1, best: 2 });
});
