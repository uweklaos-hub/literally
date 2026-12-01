export type Idiom = {
  id: string;
  /** Word-for-word English rendering shown to the player. */
  literal: string;
  /** Original wording in its own script. */
  original: string;
  /** Romanisation for non-Latin scripts. */
  romanized?: string;
  language: string;
  flag: string;
  /** What the idiom actually means. */
  meaning: string;
  /** Closest English idiom, if one exists. */
  equivalent?: string;
  /** Reddit username of the person who contributed it (community idioms). */
  author?: string;
};

export const IDIOMS: readonly Idiom[] = [
  { id: 'de-bahnhof', literal: 'I only understand train station.', original: 'Ich verstehe nur Bahnhof.', language: 'German', flag: '🇩🇪', meaning: "I don't understand a thing", equivalent: "It's all Greek to me" },
  { id: 'fr-lapin', literal: 'To put down a rabbit.', original: 'Poser un lapin.', language: 'French', flag: '🇫🇷', meaning: 'To stand someone up', equivalent: 'To stand someone up' },
  { id: 'ja-neko', literal: "I'd even borrow a cat's paws.", original: '猫の手も借りたい', romanized: 'Neko no te mo karitai', language: 'Japanese', flag: '🇯🇵', meaning: 'To be extremely busy', equivalent: 'Up to my neck in work' },

  { id: 'it-lupo', literal: 'In the mouth of the wolf.', original: 'In bocca al lupo!', language: 'Italian', flag: '🇮🇹', meaning: 'Good luck!', equivalent: 'Break a leg!' },
  { id: 'ru-lapsha', literal: "To hang noodles on someone's ears.", original: 'Вешать лапшу на уши', romanized: "Veshat' lapshu na ushi", language: 'Russian', flag: '🇷🇺', meaning: 'To lie to someone / to fool them', equivalent: "To pull someone's leg" },
  { id: 'es-pan', literal: 'To be eaten bread.', original: 'Ser pan comido.', language: 'Spanish', flag: '🇪🇸', meaning: 'To be very easy', equivalent: 'A piece of cake' },

  { id: 'de-schwein', literal: 'To have pig.', original: 'Schwein haben.', language: 'German', flag: '🇩🇪', meaning: 'To be lucky', equivalent: 'To get a lucky break' },
  { id: 'nl-aap', literal: 'Now the monkey comes out of the sleeve.', original: 'Nu komt de aap uit de mouw.', language: 'Dutch', flag: '🇳🇱', meaning: 'The truth finally comes out', equivalent: 'To let the cat out of the bag' },
  { id: 'zh-niu', literal: 'Playing the lute to a cow.', original: '对牛弹琴', romanized: 'Duì niú tán qín', language: 'Mandarin Chinese', flag: '🇨🇳', meaning: 'Wasting words on someone who cannot appreciate them', equivalent: 'To cast pearls before swine' },

  { id: 'sv-rakmacka', literal: 'To slide in on a shrimp sandwich.', original: 'Att glida in på en räkmacka.', language: 'Swedish', flag: '🇸🇪', meaning: 'To get ahead without having to work for it', equivalent: 'Born with a silver spoon in your mouth' },
  { id: 'pt-pato', literal: 'To pay the duck.', original: 'Pagar o pato.', language: 'Portuguese', flag: '🇧🇷', meaning: "To take the blame for something you didn't do", equivalent: 'To take the fall' },
  { id: 'fr-cafard', literal: 'To have the cockroach.', original: 'Avoir le cafard.', language: 'French', flag: '🇫🇷', meaning: 'To feel down / depressed', equivalent: 'To have the blues' },

  { id: 'pl-cyrk', literal: 'Not my circus, not my monkeys.', original: 'Nie mój cyrk, nie moje małpy.', language: 'Polish', flag: '🇵🇱', meaning: 'Not my problem', equivalent: 'Not my business' },
  { id: 'ja-saru', literal: 'Even monkeys fall from trees.', original: '猿も木から落ちる', romanized: 'Saru mo ki kara ochiru', language: 'Japanese', flag: '🇯🇵', meaning: 'Even experts make mistakes', equivalent: 'Even Homer nods' },
  { id: 'es-cabra', literal: 'To be like a goat.', original: 'Estar como una cabra.', language: 'Spanish', flag: '🇪🇸', meaning: 'To be a bit crazy', equivalent: 'Mad as a hatter' },

  { id: 'tl-poste', literal: 'Counting lamp posts.', original: 'Nagbibilang ng poste.', language: 'Tagalog', flag: '🇵🇭', meaning: 'To be unemployed', equivalent: 'To be out of work' },
  { id: 'de-teufel', literal: 'To paint the devil on the wall.', original: 'Den Teufel an die Wand malen.', language: 'German', flag: '🇩🇪', meaning: 'To imagine the worst possible outcome', equivalent: 'To tempt fate' },
  { id: 'it-verde', literal: 'To be at the green.', original: 'Essere al verde.', language: 'Italian', flag: '🇮🇹', meaning: 'To be broke', equivalent: 'Flat broke' },

  { id: 'ru-rak', literal: 'When the crayfish whistles on the mountain.', original: 'Когда рак на горе свистнет', romanized: 'Kogda rak na gore svistnet', language: 'Russian', flag: '🇷🇺', meaning: 'Never', equivalent: 'When pigs fly' },
  { id: 'fr-carottes', literal: 'The carrots are cooked.', original: 'Les carottes sont cuites.', language: 'French', flag: '🇫🇷', meaning: "It's over, nothing more can be done", equivalent: 'The jig is up' },
  { id: 'ko-tteok', literal: 'A rice cake in a painting.', original: '그림의 떡', romanized: 'Geurim-ui tteok', language: 'Korean', flag: '🇰🇷', meaning: 'Something you want but can never have', equivalent: 'Pie in the sky' },

  { id: 'nl-deur', literal: 'To fall into the house with the door.', original: 'Met de deur in huis vallen.', language: 'Dutch', flag: '🇳🇱', meaning: 'To get straight to the point', equivalent: 'To cut to the chase' },
  { id: 'es-pelos', literal: 'To have no hairs on the tongue.', original: 'No tener pelos en la lengua.', language: 'Spanish', flag: '🇪🇸', meaning: 'To speak bluntly', equivalent: 'Not to mince words' },
  { id: 'fi-nuolaista', literal: "Don't lick it before it drops.", original: 'Ei pidä nuolaista ennen kuin tipahtaa.', language: 'Finnish', flag: '🇫🇮', meaning: "Don't celebrate before success is certain", equivalent: "Don't count your chickens before they hatch" },

  { id: 'zh-she', literal: 'Drawing legs on a snake.', original: '画蛇添足', romanized: 'Huà shé tiān zú', language: 'Mandarin Chinese', flag: '🇨🇳', meaning: 'Ruining something by adding what it doesn’t need', equivalent: 'To gild the lily' },
  { id: 'sv-ko', literal: "There's no cow on the ice.", original: 'Det är ingen ko på isen.', language: 'Swedish', flag: '🇸🇪', meaning: "There's no need to worry", equivalent: 'No sweat' },
  { id: 'de-keks', literal: "To go on someone's cookie.", original: 'Jemandem auf den Keks gehen.', language: 'German', flag: '🇩🇪', meaning: 'To annoy someone', equivalent: "To get on someone's nerves" },

  { id: 'fr-yeux', literal: 'To cost the eyes of the head.', original: 'Coûter les yeux de la tête.', language: 'French', flag: '🇫🇷', meaning: 'To be extremely expensive', equivalent: 'To cost an arm and a leg' },
  { id: 'tr-armut', literal: 'Pear, ripen and fall into my mouth.', original: 'Armut piş, ağzıma düş.', language: 'Turkish', flag: '🇹🇷', meaning: 'Wanting results without making any effort', equivalent: 'Waiting for things to fall into your lap' },
  { id: 'it-piccioni', literal: 'To catch two pigeons with one bean.', original: 'Prendere due piccioni con una fava.', language: 'Italian', flag: '🇮🇹', meaning: 'To achieve two things with one action', equivalent: 'To kill two birds with one stone' },

  { id: 'ja-dango', literal: 'Dumplings over flowers.', original: '花より団子', romanized: 'Hana yori dango', language: 'Japanese', flag: '🇯🇵', meaning: 'Preferring practical things to beautiful ones', equivalent: 'Substance over style' },
  { id: 'pl-palec', literal: 'To suck it out of your finger.', original: 'Wyssać z palca.', language: 'Polish', flag: '🇵🇱', meaning: 'To make something up', equivalent: 'To pull it out of thin air' },
  { id: 'es-casa', literal: 'To throw the house out of the window.', original: 'Tirar la casa por la ventana.', language: 'Spanish', flag: '🇪🇸', meaning: 'To spend money lavishly, usually on a celebration', equivalent: 'To splash out' },

  { id: 'nl-appeltje', literal: 'I have a little apple to peel with you.', original: 'Ik heb nog een appeltje met je te schillen.', language: 'Dutch', flag: '🇳🇱', meaning: 'I have a grievance to settle with you', equivalent: 'I have a bone to pick with you' },
  { id: 'tl-sibuyas', literal: 'Onion-skinned.', original: 'Balat-sibuyas.', language: 'Tagalog', flag: '🇵🇭', meaning: 'Overly sensitive, easily hurt', equivalent: 'Thin-skinned' },
  { id: 'de-baer', literal: 'That is where the bear dances.', original: 'Da steppt der Bär.', language: 'German', flag: '🇩🇪', meaning: 'This is where the party is', equivalent: 'The place is jumping' },

  { id: 'hi-aangan', literal: "Can't dance, so blames the crooked courtyard.", original: 'नाच न जाने आँगन टेढ़ा', romanized: 'Naach na jaane aangan tedha', language: 'Hindi', flag: '🇮🇳', meaning: 'Blaming circumstances for your own lack of skill', equivalent: 'A bad workman blames his tools' },
  { id: 'fr-chat', literal: 'To have a cat in the throat.', original: 'Avoir un chat dans la gorge.', language: 'French', flag: '🇫🇷', meaning: 'To have a hoarse voice', equivalent: 'To have a frog in your throat' },
  { id: 'sv-ugglor', literal: 'To suspect owls in the bog.', original: 'Att ana ugglor i mossen.', language: 'Swedish', flag: '🇸🇪', meaning: 'To sense that something is wrong', equivalent: 'To smell a rat' },

  { id: 'el-thalassa', literal: 'I made it sea.', original: 'Τα έκανα θάλασσα.', romanized: 'Ta ékana thálassa', language: 'Greek', flag: '🇬🇷', meaning: 'I made a complete mess of it', equivalent: 'I botched it' },
  { id: 'es-calabazas', literal: 'To give pumpkins.', original: 'Dar calabazas.', language: 'Spanish', flag: '🇪🇸', meaning: 'To turn someone down romantically', equivalent: 'To give someone the brush-off' },
  { id: 'fi-lumiukko', literal: 'To be outside like a snowman.', original: 'Olla ulkona kuin lumiukko.', language: 'Finnish', flag: '🇫🇮', meaning: "To be clueless about what's going on", equivalent: 'Out of the loop' },

  { id: 'pt-jaca', literal: 'To stick your foot in the jackfruit.', original: 'Enfiar o pé na jaca.', language: 'Portuguese', flag: '🇧🇷', meaning: 'To overindulge, especially in drinking', equivalent: 'To go overboard' },
  { id: 'it-pasta', literal: 'To have your hands in the dough.', original: 'Avere le mani in pasta.', language: 'Italian', flag: '🇮🇹', meaning: 'To be involved in something / to have inside connections', equivalent: 'To have a finger in the pie' },
  { id: 'fr-sel', literal: 'To add your grain of salt.', original: 'Mettre son grain de sel.', language: 'French', flag: '🇫🇷', meaning: 'To butt in with an unasked-for opinion', equivalent: 'To put your two cents in' },
];

/** Puzzle #1 is the launch day (UTC). */
export const LAUNCH_DAY_UTC = Date.UTC(2026, 11, 1);
export const IDIOMS_PER_DAY = 3;
export const OPTIONS_PER_IDIOM = 4;
export const MAX_POINTS = 3;
