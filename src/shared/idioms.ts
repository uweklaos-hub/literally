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

  // ---- Batch 2 (days 16–35) ----
  { id: 'de-hund', literal: "That's where the dog is buried.", original: 'Da liegt der Hund begraben.', language: 'German', flag: '🇩🇪', meaning: 'That is the real heart of the problem', equivalent: "That's the crux of the matter" },
  { id: 'ja-hitai', literal: "A cat's forehead.", original: '猫の額', romanized: 'Neko no hitai', language: 'Japanese', flag: '🇯🇵', meaning: 'A tiny space', equivalent: 'No room to swing a cat' },
  { id: 'es-una', literal: 'To be nail and flesh.', original: 'Ser uña y carne.', language: 'Spanish', flag: '🇪🇸', meaning: 'To be inseparable friends', equivalent: 'Thick as thieves' },

  { id: 'fr-pommes', literal: 'To fall into the apples.', original: 'Tomber dans les pommes.', language: 'French', flag: '🇫🇷', meaning: 'To faint', equivalent: 'To pass out' },
  { id: 'ko-gorae', literal: "When whales fight, the shrimp's back breaks.", original: '고래 싸움에 새우 등 터진다', romanized: 'Gorae ssaume saeu deung teojinda', language: 'Korean', flag: '🇰🇷', meaning: 'The weak get hurt when the powerful fight', equivalent: 'Caught in the crossfire' },
  { id: 'nl-appel', literal: 'To buy it for an apple and an egg.', original: 'Iets voor een appel en een ei kopen.', language: 'Dutch', flag: '🇳🇱', meaning: 'To buy something very cheaply', equivalent: 'For a song' },

  { id: 'it-acqua', literal: 'Water in the mouth!', original: 'Acqua in bocca!', language: 'Italian', flag: '🇮🇹', meaning: 'Keep it a secret!', equivalent: "Mum's the word!" },
  { id: 'zh-mama', literal: 'Horse horse, tiger tiger.', original: '马马虎虎', romanized: 'Mǎmǎhūhū', language: 'Mandarin Chinese', flag: '🇨🇳', meaning: 'So-so, nothing special', equivalent: 'Middling' },
  { id: 'cy-gwragedd', literal: "It's raining old women and sticks.", original: "Mae hi'n bwrw hen wragedd a ffyn.", language: 'Welsh', flag: '🏴', meaning: "It's raining very heavily", equivalent: "It's raining cats and dogs" },

  { id: 'de-kater', literal: 'To have a tomcat.', original: 'Einen Kater haben.', language: 'German', flag: '🇩🇪', meaning: 'To have a hangover', equivalent: 'To be hungover' },
  { id: 'pt-pao', literal: 'Hard bread.', original: 'Pão-duro.', language: 'Portuguese', flag: '🇧🇷', meaning: 'A stingy person', equivalent: 'A penny-pincher' },
  { id: 'ru-muha', literal: 'To make an elephant out of a fly.', original: 'Делать из мухи слона', romanized: 'Delat iz mukhi slona', language: 'Russian', flag: '🇷🇺', meaning: 'To exaggerate a small problem', equivalent: 'To make a mountain out of a molehill' },

  { id: 'tl-taga', literal: 'Carve it into stone.', original: 'Itaga mo sa bato.', language: 'Tagalog', flag: '🇵🇭', meaning: 'Mark my words, this will happen', equivalent: 'Mark my words' },
  { id: 'fr-peche', literal: 'To have the peach.', original: 'Avoir la pêche.', language: 'French', flag: '🇫🇷', meaning: 'To be full of energy', equivalent: 'Full of beans' },
  { id: 'sv-baken', literal: 'Taste is like the backside: divided.', original: 'Smaken är som baken, delad.', language: 'Swedish', flag: '🇸🇪', meaning: 'Everyone has different tastes', equivalent: 'To each their own' },

  { id: 'ja-kawazu', literal: 'A frog in a well.', original: '井の中の蛙', romanized: 'I no naka no kawazu', language: 'Japanese', flag: '🇯🇵', meaning: 'Someone with a narrow view of the world', equivalent: 'Small-minded' },
  { id: 'es-pilas', literal: 'To put your batteries in.', original: 'Ponerse las pilas.', language: 'Spanish', flag: '🇪🇸', meaning: 'To get your act together and get going', equivalent: 'To get cracking' },
  { id: 'hu-kutya', literal: "A dog won't become bacon.", original: 'Kutyából nem lesz szalonna.', language: 'Hungarian', flag: '🇭🇺', meaning: "People don't change their true nature", equivalent: "A leopard can't change its spots" },

  { id: 'it-passo', literal: 'To take a step longer than your leg.', original: 'Fare il passo più lungo della gamba.', language: 'Italian', flag: '🇮🇹', meaning: 'To take on more than you can handle', equivalent: 'To bite off more than you can chew' },
  { id: 'hi-oont', literal: "A cumin seed in a camel's mouth.", original: 'ऊँट के मुँह में जीरा', romanized: 'Oont ke munh mein jeera', language: 'Hindi', flag: '🇮🇳', meaning: 'Far too little to make a difference', equivalent: 'A drop in the ocean' },
  { id: 'id-bibir', literal: 'Fruit of the lips.', original: 'Buah bibir.', language: 'Indonesian', flag: '🇮🇩', meaning: 'The person or thing everyone is talking about', equivalent: 'The talk of the town' },

  { id: 'fr-chats', literal: 'To have other cats to whip.', original: "Avoir d'autres chats à fouetter.", language: 'French', flag: '🇫🇷', meaning: 'To have more important things to do', equivalent: 'To have bigger fish to fry' },
  { id: 'zh-renshan', literal: 'People mountain, people sea.', original: '人山人海', romanized: 'Rén shān rén hǎi', language: 'Mandarin Chinese', flag: '🇨🇳', meaning: 'A huge crowd of people', equivalent: 'Packed like sardines' },
  { id: 'no-bare', literal: "It's not just just.", original: 'Det er ikke bare bare.', language: 'Norwegian', flag: '🇳🇴', meaning: "It's harder than it looks", equivalent: "It's easier said than done" },

  { id: 'de-brei', literal: 'To talk around the hot porridge.', original: 'Um den heißen Brei herumreden.', language: 'German', flag: '🇩🇪', meaning: 'To avoid saying what you really mean', equivalent: 'To beat around the bush' },
  { id: 'tr-agzi', literal: 'His mouth is at his ears.', original: 'Ağzı kulaklarında.', language: 'Turkish', flag: '🇹🇷', meaning: 'To be beaming with happiness', equivalent: 'Grinning from ear to ear' },
  { id: 'pl-slon', literal: 'An elephant stepped on my ear.', original: 'Słoń nadepnął mi na ucho.', language: 'Polish', flag: '🇵🇱', meaning: 'To have no musical ear at all', equivalent: "Can't carry a tune" },

  { id: 'es-sopa', literal: 'To be even in the soup.', original: 'Estar hasta en la sopa.', language: 'Spanish', flag: '🇪🇸', meaning: 'To turn up absolutely everywhere', equivalent: "You can't get away from them" },
  { id: 'ja-nana', literal: 'Fall down seven times, get up eight.', original: '七転び八起き', romanized: 'Nana korobi ya oki', language: 'Japanese', flag: '🇯🇵', meaning: 'Never give up, however often you fail', equivalent: 'If at first you don’t succeed, try, try again' },
  { id: 'nl-hoofd', literal: 'I have a hard head in it.', original: 'Ik heb er een hard hoofd in.', language: 'Dutch', flag: '🇳🇱', meaning: "I'm pessimistic about how it will turn out", equivalent: 'I have my doubts' },

  { id: 'ar-eini', literal: 'On my eye and my head.', original: 'على عيني وراسي', romanized: "'Ala 'ayni w rasi", language: 'Arabic', flag: '🇸🇦', meaning: "I'd be glad to do it for you", equivalent: 'It would be my pleasure' },
  { id: 'pt-pitangas', literal: 'To cry the Surinam cherries.', original: 'Chorar as pitangas.', language: 'Portuguese', flag: '🇧🇷', meaning: 'To complain on and on', equivalent: 'To moan and groan' },
  { id: 'fi-jalka', literal: 'To run with your head as a third leg.', original: 'Juosta pää kolmantena jalkana.', language: 'Finnish', flag: '🇫🇮', meaning: 'To rush around in a frantic hurry', equivalent: 'To run around like a headless chicken' },

  { id: 'zh-banmen', literal: "Swinging an axe at the master carpenter's door.", original: '班门弄斧', romanized: 'Bān mén nòng fǔ', language: 'Mandarin Chinese', flag: '🇨🇳', meaning: 'Showing off your skills in front of an expert', equivalent: 'Teaching your grandmother to suck eggs' },
  { id: 'it-gamba', literal: 'To be in leg.', original: 'Essere in gamba.', language: 'Italian', flag: '🇮🇹', meaning: 'To be capable and smart', equivalent: 'To be on the ball' },
  { id: 'tl-patalim', literal: 'To hold on to a blade.', original: 'Kapit sa patalim.', language: 'Tagalog', flag: '🇵🇭', meaning: 'To do something desperate out of necessity', equivalent: 'Desperate times call for desperate measures' },

  { id: 'fr-langue', literal: 'To give your tongue to the cat.', original: 'Donner sa langue au chat.', language: 'French', flag: '🇫🇷', meaning: 'To give up guessing', equivalent: 'I give up, tell me' },
  { id: 'ko-tikkeul', literal: 'Gathered dust becomes a great mountain.', original: '티끌 모아 태산', romanized: 'Tikkeul moa taesan', language: 'Korean', flag: '🇰🇷', meaning: 'Small amounts add up to something big', equivalent: 'Every little bit helps' },
  { id: 'cs-zajic', literal: 'To buy a hare in a sack.', original: 'Kupovat zajíce v pytli.', language: 'Czech', flag: '🇨🇿', meaning: 'To buy something without checking it first', equivalent: 'To buy a pig in a poke' },

  { id: 'de-nase', literal: 'I have my nose full.', original: 'Ich habe die Nase voll.', language: 'German', flag: '🇩🇪', meaning: "I've had enough of it", equivalent: "I'm fed up" },
  { id: 'hi-chidiya', literal: 'What use is regret once the birds have eaten the field?', original: 'अब पछताए होत क्या जब चिड़िया चुग गई खेत', romanized: 'Ab pachhtaye hot kya jab chidiya chug gayi khet', language: 'Hindi', flag: '🇮🇳', meaning: 'There is no point regretting it afterwards', equivalent: "No use crying over spilt milk" },
  { id: 'sv-smor', literal: 'Not for all the butter in Småland.', original: 'Inte för allt smör i Småland.', language: 'Swedish', flag: '🇸🇪', meaning: 'Not for anything in the world', equivalent: 'Not for all the tea in China' },

  { id: 'es-pavo', literal: 'To be in the age of the turkey.', original: 'Estar en la edad del pavo.', language: 'Spanish', flag: '🇪🇸', meaning: 'To be going through the awkward teenage years', equivalent: 'Going through an awkward phase' },
  { id: 'ru-sedlo', literal: 'Like a saddle on a cow.', original: 'Как корове седло', romanized: 'Kak korove sedlo', language: 'Russian', flag: '🇷🇺', meaning: "Something that doesn't suit someone at all", equivalent: 'Like a square peg in a round hole' },
  { id: 'id-tangan', literal: 'Long-handed.', original: 'Panjang tangan.', language: 'Indonesian', flag: '🇮🇩', meaning: 'Someone who steals', equivalent: 'Light-fingered' },

  { id: 'it-lucciole', literal: 'To mistake fireflies for lanterns.', original: 'Prendere lucciole per lanterne.', language: 'Italian', flag: '🇮🇹', meaning: 'To completely misunderstand something', equivalent: 'To get the wrong end of the stick' },
  { id: 'el-papia', literal: 'To do the duck.', original: 'Κάνω την πάπια.', romanized: 'Káno tin pápia', language: 'Greek', flag: '🇬🇷', meaning: 'To pretend not to hear or know anything', equivalent: 'To play dumb' },
  { id: 'pl-gruszki', literal: 'To promise pears on a willow tree.', original: 'Obiecywać gruszki na wierzbie.', language: 'Polish', flag: '🇵🇱', meaning: 'To make promises that can never be kept', equivalent: 'Empty promises' },

  { id: 'ja-kuchi', literal: 'The mouth slips.', original: '口が滑る', romanized: 'Kuchi ga suberu', language: 'Japanese', flag: '🇯🇵', meaning: "To accidentally say something you shouldn't", equivalent: 'A slip of the tongue' },
  { id: 'pt-cao', literal: "Whoever has no dog hunts with a cat.", original: 'Quem não tem cão caça com gato.', language: 'Portuguese', flag: '🇧🇷', meaning: 'Make do with whatever you have', equivalent: 'Beggars can’t be choosers' },
  { id: 'nl-tenen', literal: 'To walk on your toes.', original: 'Op je tenen lopen.', language: 'Dutch', flag: '🇳🇱', meaning: 'To push yourself beyond your limits', equivalent: 'To run yourself ragged' },

  { id: 'fr-moutons', literal: "Let's go back to our sheep.", original: 'Revenons à nos moutons.', language: 'French', flag: '🇫🇷', meaning: "Let's get back to the subject", equivalent: "Back to the matter at hand" },
  { id: 'tr-saman', literal: 'Keep the straw, its time will come.', original: 'Sakla samanı, gelir zamanı.', language: 'Turkish', flag: '🇹🇷', meaning: 'Keep things, one day they will be useful', equivalent: 'Waste not, want not' },
  { id: 'de-gras', literal: 'To bite into the grass.', original: 'Ins Gras beißen.', language: 'German', flag: '🇩🇪', meaning: 'To die', equivalent: 'To bite the dust' },

  { id: 'zh-hualong', literal: 'Painting the eyes on the dragon.', original: '画龙点睛', romanized: 'Huà lóng diǎn jīng', language: 'Mandarin Chinese', flag: '🇨🇳', meaning: 'The finishing touch that brings something to life', equivalent: 'The icing on the cake' },
  { id: 'ar-fat', literal: 'What has passed has died.', original: 'اللي فات مات', romanized: 'Illi fat mat', language: 'Arabic', flag: '🇪🇬', meaning: 'Forget past quarrels and move on', equivalent: 'Let bygones be bygones' },
  { id: 'es-gato', literal: 'To look for three feet on the cat.', original: 'Buscarle tres pies al gato.', language: 'Spanish', flag: '🇪🇸', meaning: 'To make things more complicated than they are', equivalent: 'To split hairs' },

  { id: 'tl-kamatis', literal: 'A tomato turning green again.', original: 'Nagmumurang kamatis.', language: 'Tagalog', flag: '🇵🇭', meaning: 'An older person acting much younger than their age', equivalent: 'Mutton dressed as lamb' },
  { id: 'ja-nekokaburu', literal: 'To wear a cat on your head.', original: '猫をかぶる', romanized: 'Neko o kaburu', language: 'Japanese', flag: '🇯🇵', meaning: 'To hide your true personality behind a sweet act', equivalent: "Butter wouldn't melt in their mouth" },
  { id: 'de-pfeift', literal: 'I think my pig is whistling.', original: 'Ich glaub, mein Schwein pfeift!', language: 'German', flag: '🇩🇪', meaning: 'I can hardly believe what I am seeing', equivalent: "Well, I'll be!" },
];

/** Puzzle #1 is the launch day (UTC). */
export const LAUNCH_DAY_UTC = Date.UTC(2026, 11, 1);
export const IDIOMS_PER_DAY = 3;
export const OPTIONS_PER_IDIOM = 4;
export const MAX_POINTS = 3;
