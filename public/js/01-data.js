"use strict";
/* =========================================================
   DATA · demonstration seed (all artists, songs and lyrics are fictional)
   ========================================================= */
const SEED = (() => {
  const DAY = 864e5;
  const ago = (d, h = 0) => new Date(Date.now() - d * DAY - h * 36e5).toISOString();

  const genres = [
    { id: "g-folk", name: "Indie Folk" },
    { id: "g-artpop", name: "Art Pop" },
    { id: "g-rnb", name: "R&B / Soul" },
    { id: "g-postpunk", name: "Post-Punk" },
    { id: "g-hiphop", name: "Hip-Hop" },
    { id: "g-ambient", name: "Ambient" },
    { id: "g-latalt", name: "Latin Alternative" },
    { id: "g-electronic", name: "Electronic" }
  ];

  const contributors = [
    { id: "c-iris", name: "Iris Okafor", role: "Editor", bio: "Teaches comparative literature; writes about water imagery in songwriting.", color: "#7A000C", joined: ago(620) },
    { id: "c-marek", name: "Marek Lind", role: "Contributor", bio: "Sound engineer in Gdańsk. Reads lyrics like circuit diagrams.", color: "#2B4C7E", joined: ago(410) },
    { id: "c-june", name: "June Halpern", role: "Contributor", bio: "Poet, night-shift nurse, collector of bridge sections.", color: "#2F6B4F", joined: ago(300) },
    { id: "c-dami", name: "Dami Oyelaran", role: "Editor", bio: "Grew up between Ibadan and Peckham. Annotates Afro-diasporic music.", color: "#A86A12", joined: ago(510) },
    { id: "c-sol", name: "Sol Ferrer", role: "Contributor", bio: "Valencian translator. Cares about the space between languages.", color: "#7A3B69", joined: ago(220) },
    { id: "c-wren", name: "Wren Castellane", role: "Contributor", bio: "Illustrator who sketches every song she annotates.", color: "#3A5A40", joined: ago(160) },
    { id: "c-theo", name: "Theo Brandt", role: "Contributor", bio: "Labour historian from Sheffield. Post-punk lifer.", color: "#45413A", joined: ago(380) },
    { id: "c-anon", name: "Anonymous listener", role: "Visitor", bio: "Contributions made without a display name.", color: "#7E786C", joined: ago(900) }
  ];

  const artists = [
    { id: "ar-hollow", name: "Hollow Orchard", slug: "hollow-orchard", genreIds: ["g-folk"], location: "Duluth, Minnesota", featured: true, status: "published", image: "", createdAt: ago(400),
      bio: "Siblings Ada and Caleb Rusk write close-harmony songs about inheritance, weather, and the things farm families never say out loud.",
      about: "Hollow Orchard began in a converted grain shed outside Duluth, where Ada and Caleb Rusk recorded their first EP on a borrowed four-track during the winter their family sold the last of its orchard land.\n\nTheir songs are built from close two-part harmony, fingerpicked guitar and the occasional pump organ. Critics have compared their writing to oral history: every verse seems to come with a ledger of who owed what to whom.\n\nSalt in the Well, their second album, was recorded live to tape over eleven days and remains the most annotated folk record in the Marginalia archive." },
    { id: "ar-nadia", name: "Nadia Vos", slug: "nadia-vos", genreIds: ["g-artpop", "g-electronic"], location: "Rotterdam, Netherlands", featured: true, status: "published", image: "", createdAt: ago(320),
      bio: "Producer and vocalist making brittle, glassy art pop about visibility, surveillance and soft-spoken rebellion.",
      about: "Nadia Vos trained as a glassblower before she ever owned a synthesizer, and the sound of her records carries that history: chimes, resonant bowls and processed window panes sit beneath her pitched-down vocals.\n\nGlass Weather, her debut album, was written in a rented studio overlooking the Maas. It treats transparency as both a weather system and a social condition, and its title track became an unlikely anthem for people tired of being looked at." },
    { id: "ar-teo", name: "Teo Marisol", slug: "teo-marisol", genreIds: ["g-rnb"], location: "Oakland, California", featured: true, status: "published", image: "", createdAt: ago(510),
      bio: "Soul singer and gardener whose slow-burning songs are about patience, late starts and the dignity of growing up on your own schedule.",
      about: "Teo Marisol worked for nearly a decade at a community nursery in East Oakland before releasing music. Plant metaphors are not decoration in his writing; they are a working vocabulary.\n\nLate Bloom was produced with a small live band in a single room, keeping the bleed between microphones as part of the sound." },
    { id: "ar-quiet", name: "The Quiet Engines", slug: "the-quiet-engines", genreIds: ["g-postpunk"], location: "Leeds, England", featured: false, status: "published", image: "", createdAt: ago(700),
      bio: "Four-piece post-punk band chronicling deindustrialised Yorkshire with wiry guitars and plain-spoken anger.",
      about: "The Quiet Engines formed in a social club above a closed textile mill. Their lyrics read like dispatches: bus routes, redundancy letters, the smell of the river after rain.\n\nSignal Fires is their most direct record, a set of short songs about communities that keep the lights on for each other when nobody else will." },
    { id: "ar-kiro", name: "Kiro Adeyemi", slug: "kiro-adeyemi", genreIds: ["g-hiphop"], location: "Lagos / London", featured: true, status: "published", image: "", createdAt: ago(90),
      bio: "Rapper and producer splitting his life and his verses between Lagos and South London.",
      about: "Kiro Adeyemi raps in English, Yoruba and Pidgin, often in the same bar. His productions sample highlife records from his mother's collection, chopped into loops that sit somewhere between nostalgia and argument.\n\nPaper Crowns is a record about borrowed status: what it costs to be celebrated in a place that still asks where you are really from." },
    { id: "ar-lumen", name: "Lumen Halloway", slug: "lumen-halloway", genreIds: ["g-ambient"], location: "Tromsø, Norway", featured: false, status: "published", image: "", createdAt: ago(40),
      bio: "Ambient songwriter recording near the Arctic Circle; songs measured in breaths rather than bars.",
      about: "Lumen Halloway records almost exclusively during the polar night, using a church harmonium, field recordings of sea ice and a voice kept just above a whisper.\n\nHer singles are released without albums, one at a time, the way letters arrive." },
    { id: "ar-saffron", name: "Saffron Aldea", slug: "saffron-aldea", genreIds: ["g-latalt"], location: "Valencia, Spain", featured: false, status: "published", image: "", createdAt: ago(150),
      bio: "Latin alternative songwriter writing heat-struck songs about citrus country, family and leaving.",
      about: "Saffron Aldea grew up in an orange-farming village south of Valencia. Her music mixes nylon-string guitar with tape-saturated drum machines and lyrics that drift between English and Valencian.\n\nCitrus & Smoke documents the long summers of her childhood and the friends who left for cities that never quite became home." }
  ];

  const albums = [
    { id: "al-salt", artistId: "ar-hollow", title: "Salt in the Well", artwork: "", releaseDate: "2023-03-17", genreIds: ["g-folk"], status: "published", createdAt: ago(380), songIds: ["s-salt", "s-lantern", "s-wheat"],
      description: "Recorded live to tape over eleven days in a grain shed, the Rusk siblings' second album is a family history told through water, weather and debt." },
    { id: "al-glass", artistId: "ar-nadia", title: "Glass Weather", artwork: "", releaseDate: "2024-05-03", genreIds: ["g-artpop", "g-electronic"], status: "published", createdAt: ago(290), songIds: ["s-glass", "s-static", "s-orbit"],
      description: "Nadia Vos's debut uses resonant glass and processed windows to build a pop record about being seen, and choosing what to show." },
    { id: "al-bloom", artistId: "ar-teo", title: "Late Bloom", artwork: "", releaseDate: "2022-09-09", genreIds: ["g-rnb"], status: "published", createdAt: ago(480), songIds: ["s-bloom", "s-porch"],
      description: "A one-room soul record about patience, porch lights and growing on your own schedule." },
    { id: "al-signal", artistId: "ar-quiet", title: "Signal Fires", artwork: "", releaseDate: "2021-10-22", genreIds: ["g-postpunk"], status: "published", createdAt: ago(690), songIds: ["s-signal", "s-psalm"],
      description: "Short, furious songs from a Yorkshire band about towns that keep their own lights on." },
    { id: "al-paper", artistId: "ar-kiro", title: "Paper Crowns", artwork: "", releaseDate: "2025-11-14", genreIds: ["g-hiphop"], status: "published", createdAt: ago(32), songIds: ["s-crowns", "s-radio", "s-toll"],
      description: "Kiro Adeyemi's debut album chops his mother's highlife records into a meditation on borrowed status and the price of belonging." },
    { id: "al-citrus", artistId: "ar-saffron", title: "Citrus & Smoke", artwork: "", releaseDate: "2024-07-26", genreIds: ["g-latalt"], status: "published", createdAt: ago(140), songIds: ["s-siesta", "s-azahar"],
      description: "Heat-struck songs from orange-farming country, about the friends who left and the grandmothers who stayed." }
  ];

  const L = {};
  L["s-salt"] = `[Verse 1]
My father dug this well the summer I was born
He said the water keeps whatever it is sworn
We dropped a penny in for every year we stayed
And listened for the echo that the dark ground made
[Chorus]
There's salt in the well, salt in the well
Every secret that we buried, every lie we couldn't tell
You can draw it up in buckets, you can pray it into wine
There's salt in the well, and it's yours and it's mine
[Verse 2]
The orchard went to auction when the frost came early in
Mother kept the ledger, every loss a little sin
I learned to read the weather from the way she held her cup
Some things you don't drown, love, you only cover up
[Bridge]
And if the rope breaks, let it break
I'll lower down my hands
[Outro]
Salt in the well
Yours and mine`;
  L["s-lantern"] = `[Verse 1]
Down by the river where the lantern-men stand
Counting out the coppers in the palm of each hand
I brought you a lantern made of paper and of pine
You said you'd cross over, but you wouldn't cross the line
[Chorus]
Light one for the ferryman, light one for the shore
Light one for the version of me you don't need anymore
The water doesn't argue and the boat doesn't wait
Light one for the ferryman, I'm already late
[Verse 2]
I kept your winter coat on the back of the door
It still remembers shoulders that it doesn't hold no more
[Outro]
The water doesn't argue
The water doesn't wait`;
  L["s-wheat"] = `[Verse 1]
We plant it in October when the ground is going cold
It sleeps beneath the snow like something too afraid to fold
[Chorus]
Winter wheat, winter wheat
Grow where nobody can see
Winter wheat, winter wheat
Wait out the dark with me
[Verse 2]
Mama says that patience is a field you cannot rush
The loudest kind of growing happens underneath the hush`;
  L["s-glass"] = `[Intro]
Forecast says clear
Forecast says clear
[Verse 1]
I live in a house where the windows are walls
Every neighbor a witness, every footstep recalls
I paint on a smile in the morning reflection
And it holds till the light finds a different direction
[Pre-Chorus]
Don't throw stones, don't throw stones
Not while I'm still made of this
[Chorus]
It's glass weather, baby
Everything shows
Every crack in the ceiling
Every face that I chose
It's glass weather, baby
Nowhere to hide
I can see you through me
You can see me inside
[Bridge]
Maybe breaking is the only way to breathe
Let it shatter, let the morning in`;
  L["s-static"] = `[Verse 1]
Television priest in the corner of the room
Blue light blessing every bedroom into bloom
We kneel at the screen with our thumbs pressed in prayer
Refreshing for a god who is never quite there
[Chorus]
Static saints, static saints
Halo made of signal fade
Static saints, static saints
Love me till the battery's dead
[Verse 2]
Scroll through the gospel of strangers at night
Everyone glowing, nobody bright
[Outro]
Nobody bright`;
  L["s-orbit"] = `[Verse 1]
You said I'm a satellite circling your name
Close enough to burn up, far enough to stay the same
[Chorus]
Low orbit, low orbit
Falling but I never land
Low orbit, low orbit
Gravity is holding hands
[Verse 2]
Every sixty minutes I pass over your town
I flash like a star but I never come down
[Bridge]
Pull me in, pull me in
Or let me drift where I began`;
  L["s-bloom"] = `[Verse 1]
Twenty-nine and still I'm learning how to water my own name
Everybody round me blossomed early, I was late to the game
Grandma said the jasmine only opens after dark
Some of us were built to glow, not built to make a spark
[Chorus]
I'm a late bloom, late bloom
Open slow in a quiet room
Don't you rush me, don't you prune
I'll be flowers by the end of June
[Verse 2]
Used to measure my whole life against the timeline on my phone
Now I'm sitting with the seed and finally leaving it alone
[Outro]
Late bloom
Still blooming`;
  L["s-porch"] = `[Verse 1]
I leave the porch light on, call it theory, call it hope
If you're coming home tonight you won't be fumbling for the rope
Moths are writing letters in the circle of the glow
Every one of them says something that I already know
[Chorus]
Porch light theory, porch light theory
If I keep it burning, you'll find me
Porch light theory, porch light theory
Electric bill says I'm still lonely
[Bridge]
And the neighbors think I'm crazy
But the neighbors never waited up for anyone`;
  L["s-signal"] = `[Verse 1]
On the hills above the motorway they're burning tyres again
Black smoke spelling out the names of all the jobless men
Factory clock still running though the factory is gone
Ticking out a shift that nobody clocks on
[Chorus]
Signal fires, signal fires
Can you see us from the city
Signal fires, signal fires
We don't want your pity
[Verse 2]
My brother kept his overalls folded on the chair
Like a flag you never lower when there's nothing flying there
[Outro]
We don't want your pity
We want the lights back on`;
  L["s-psalm"] = `[Verse 1]
Blessed are the tower blocks for they shall reach the sky
Blessed are the lift shafts where the pigeons learn to fly
[Chorus]
Concrete psalm, concrete psalm
Sing it with your fists unclenched
Concrete psalm, concrete psalm
Holy is the bus stop bench
[Verse 2]
Graffiti on the underpass reads like scripture in the rain
Someone wrote we were here and someone wrote it once again`;
  L["s-crowns"] = `[Intro]
Yeah, Lagos to the Lewisham line
[Verse 1]
Mama sold akara so I could sell a dream
Now they want a picture of the boy behind the screen
Crown made out of paper, I been folding it with care
Every edge a lesson from the nights I wasn't there
[Chorus]
Paper crowns, paper crowns
Wear 'em till the rain comes down
Paper crowns, paper crowns
King for a minute in a borrowed town
[Verse 2]
Uncle said the money's like the harmattan, it's dry
Blows in from the desert and it's gone before July
I don't need a throne, I need a table with a chair
For everyone who carried me when nobody was there
[Outro]
Borrowed town
But it's mine now`;
  L["s-radio"] = `[Verse 1]
Mama's radio was tuned to stations far away
Highlife in the kitchen every single Saturday
She would dance between the onions and the pot of jollof rice
Said a song can make a small room feel like paradise
[Chorus]
Turn it up, turn it up
Mama's radio
Static in the speaker but the rhythm doesn't go
Turn it up, turn it up
Every flat we called a home
Mama's radio was the one thing we could always own
[Verse 2]
Now I'm in a studio with faders by the score
Chasing down the frequency she found on that kitchen floor
[Outro]
Mama, can you hear me
On the radio`;
  L["s-toll"] = `[Verse 1]
Every road to somewhere got a man with an open hand
Pay to cross the river, pay to stand upon the land
[Chorus]
Tollgate, tollgate
How much is the way
Tollgate, tollgate
Everybody's got to pay
[Verse 2]
I paid with my accent, I paid with my name
Paid with every version that they told me was a shame
[Bridge]
One day I'll build a road
And leave the barrier up`;
  L["s-north"] = `[Verse 1]
Twenty hours of darkness, four hours of grey
I count what the sun owes me, she never repays
[Chorus]
Northern arithmetic
Subtract the light, add the snow
Northern arithmetic
Carry the one I used to know
[Verse 2]
The kettle, the candle, the letters unsent
I've done all the math on the years that we spent
[Outro]
Carry the one
Carry the one`;
  L["s-small"] = `[Verse 1]
In the small hours the house is a ship
Every floorboard creaks like a sail
[Chorus]
Small hours, small hours
Hold me like a held breath
Small hours, small hours
Nothing's over yet
[Verse 2]
I've been rehearsing what I'll say to you in daylight
Most of it dissolves before the dawn, the rest I write`;
  L["s-siesta"] = `[Verse 1]
Shutters closed at two o'clock, the city holds its breath
Grandmother's fan is ticking out the minutes that are left
Oranges are sleeping in a bowl upon the sill
Everything is moving but the afternoon is still
[Chorus]
Siesta fever, siesta fever
Heat like a hand on my chest
Siesta fever, siesta fever
Nobody here gets any rest
[Verse 2]
Dreaming of a boy who swam the harbor every June
Now he's in an office in a city with no moon
[Outro]
Nobody rests
Nobody rests`;
  L["s-azahar"] = `[Verse 1]
Orange blossom on the windscreen of the car
I drove all night to tell you where the flowers are
[Chorus]
Azahar, azahar
I can smell it on the coat you left
Azahar, azahar
Sweetest thing is what is kept`;

  const S = (id, artistId, albumId, title, duration, releaseDate, genreId, views, createdDays, description, credits) =>
    ({ id, artistId, albumId, title, duration, releaseDate, genreId, views, artwork: "", status: "published", createdAt: ago(createdDays), description, credits, lyricsText: L[id] });

  const cr = (w, p, l, rec) => [
    { role: "Written by", name: w }, { role: "Produced by", name: p }, { role: "Label", name: l }, { role: "Recorded at", name: rec }
  ];

  const songs = [
    S("s-salt", "ar-hollow", "al-salt", "Salt in the Well", "3:58", "2023-03-17", "g-folk", 18420, 380,
      "The album's title track is a two-voice account of a family well, a lost orchard and the secrets a household agrees to keep.", cr("Ada Rusk, Caleb Rusk", "Caleb Rusk", "Grain Shed Records", "The Shed, Duluth MN")),
    S("s-lantern", "ar-hollow", "al-salt", "Lanterns for the Ferryman", "4:21", "2023-03-17", "g-folk", 9310, 380,
      "A break-up song staged on a riverbank, borrowing its imagery from crossing-over myths.", cr("Ada Rusk", "Caleb Rusk", "Grain Shed Records", "The Shed, Duluth MN")),
    S("s-wheat", "ar-hollow", "al-salt", "Winter Wheat", "3:12", "2023-03-17", "g-folk", 4120, 380,
      "A short hymn to dormancy, sung almost entirely in unison.", cr("Caleb Rusk", "Caleb Rusk", "Grain Shed Records", "The Shed, Duluth MN")),
    S("s-glass", "ar-nadia", "al-glass", "Glass Weather", "4:05", "2024-05-03", "g-artpop", 22870, 290,
      "Built on samples of resonating window glass, the title track treats emotional transparency as a forecast nobody asked for.", cr("Nadia Vos", "Nadia Vos, Pieter Brands", "Lichtval", "Maaskade Studio, Rotterdam")),
    S("s-static", "ar-nadia", "al-glass", "Static Saints", "3:31", "2024-05-03", "g-electronic", 11240, 290,
      "A choral pop song about screens as devotional objects.", cr("Nadia Vos", "Nadia Vos", "Lichtval", "Maaskade Studio, Rotterdam")),
    S("s-orbit", "ar-nadia", "al-glass", "Low Orbit", "3:47", "2024-05-03", "g-artpop", 8020, 290,
      "A love song told from the point of view of a satellite that can neither leave nor land.", cr("Nadia Vos", "Pieter Brands", "Lichtval", "Maaskade Studio, Rotterdam")),
    S("s-bloom", "ar-teo", "al-bloom", "Late Bloom", "3:40", "2022-09-09", "g-rnb", 15630, 480,
      "Teo Marisol's signature song, a gentle refusal to measure a life against anybody else's timeline.", cr("Teo Marisol", "Lena Oduya", "Nightjar Soul", "Room 4, Oakland CA")),
    S("s-porch", "ar-teo", "al-bloom", "Porch Light Theory", "4:02", "2022-09-09", "g-rnb", 7740, 480,
      "A wry slow jam about waiting up, with one of the funniest lines on the record.", cr("Teo Marisol", "Lena Oduya", "Nightjar Soul", "Room 4, Oakland CA")),
    S("s-signal", "ar-quiet", "al-signal", "Signal Fires", "3:22", "2021-10-22", "g-postpunk", 10980, 690,
      "Two-chord fury about deindustrialised Yorkshire and the people who refuse to be pitied.", cr("The Quiet Engines", "Hattie Moss", "Mill Lane", "Chapel Studios, Leeds")),
    S("s-psalm", "ar-quiet", "al-signal", "Concrete Psalm", "2:58", "2021-10-22", "g-postpunk", 5120, 690,
      "Beatitudes for tower blocks, underpasses and bus stop benches.", cr("The Quiet Engines", "Hattie Moss", "Mill Lane", "Chapel Studios, Leeds")),
    S("s-crowns", "ar-kiro", "al-paper", "Paper Crowns", "3:36", "2025-11-14", "g-hiphop", 26410, 32,
      "The title track of Kiro Adeyemi's debut weighs fame in London against everything it took to get there from Lagos.", cr("Kiro Adeyemi", "Kiro Adeyemi, Tobi Lane", "Harmattan House", "Deptford Works, London")),
    S("s-radio", "ar-kiro", "al-paper", "Mama's Radio", "3:54", "2025-11-14", "g-hiphop", 12900, 32,
      "Built around a looped highlife guitar from his mother's records; a love letter to the one possession that moved with them.", cr("Kiro Adeyemi", "Tobi Lane", "Harmattan House", "Deptford Works, London")),
    S("s-toll", "ar-kiro", "al-paper", "Tollgate", "2:49", "2025-11-14", "g-hiphop", 6210, 32,
      "A short, sharp track about the hidden costs of crossing borders.", cr("Kiro Adeyemi", "Kiro Adeyemi", "Harmattan House", "Deptford Works, London")),
    S("s-north", "ar-lumen", null, "Northern Arithmetic", "5:12", "2025-12-01", "g-ambient", 4830, 15,
      "A standalone single recorded during the polar night, counting light the way other songs count money.", cr("Lumen Halloway", "Lumen Halloway", "Self-released", "Elvebakken Church, Tromsø")),
    S("s-small", "ar-lumen", null, "Small Hours", "4:44", "2024-11-20", "g-ambient", 3190, 60,
      "A whispered song about rehearsing conversations at night.", cr("Lumen Halloway", "Lumen Halloway", "Self-released", "Home recording, Tromsø")),
    S("s-siesta", "ar-saffron", "al-citrus", "Siesta Fever", "3:29", "2024-07-26", "g-latalt", 9020, 140,
      "A heat-struck afternoon in a shuttered town, and the boy who swam away from it.", cr("Saffron Aldea", "Jordi Mas", "Taronja Discos", "Estudi Rec, Sueca")),
    S("s-azahar", "ar-saffron", "al-citrus", "Azahar", "2:51", "2024-07-26", "g-latalt", 3880, 8,
      "Named for orange blossom; a two-minute drive through the night with the windows down.", cr("Saffron Aldea", "Jordi Mas", "Taronja Discos", "Estudi Rec, Sueca"))
  ];

  // annotations: anchored by exact text; indices resolved at load
  const A = (id, songId, quote, contributorId, content, votes, days, opts = {}) =>
    ({ id, songId, quote, contributorId, content, votes, createdAt: ago(days, opts.h || 0), status: opts.status || "approved", featured: !!opts.featured, refs: opts.refs || [], source: opts.source || "community" });

  const annotations = [
    A("a-01", "s-salt", "There's salt in the well, salt in the well", "c-iris",
      "<p>Salt does two opposite things at once: it <strong>preserves</strong> and it <strong>poisons</strong>. The chorus treats family secrets the same way. Keeping them is what holds the household together, and it is also what makes the water undrinkable.</p><p>Notice that the line refuses to say whose salt it is until the very end of the chorus: \"yours and mine\". Nobody in this family gets to be innocent.</p>", 214, 41, { featured: true }),
    A("a-02", "s-salt", "There's salt in the well, salt in the well", "c-marek",
      "<p>A more literal reading: wells across northern Minnesota have been going brackish from road-salt runoff for decades. Caleb Rusk has mentioned in interviews that their family well actually failed a water test the year the orchard was sold.</p><p>So the metaphor grows out of a real, chemical loss, which makes it hit harder rather than softer.</p>", 96, 33, { refs: ["https://example.org/minnesota-groundwater-chloride"] }),
    A("a-03", "s-salt", "Some things you don't drown, love, you only cover up", "c-june",
      "<p>This is the mother's philosophy, learned by watching her hold a cup. Grief in this house isn't drowned (done away with) but <em>covered</em>, the way you'd cover a well. Still there, still deep, just out of sight.</p>", 131, 12),
    A("a-04", "s-salt", "We dropped a penny in for every year we stayed", "c-wren",
      "<p>A wishing well turned into an accounting system. Each coin is a year, and the narrator is counting how long the family held on. It quietly sets up the ledger the mother keeps in verse two.</p>", 58, 6),
    A("a-05", "s-lantern", "Light one for the version of me you don't need anymore", "c-june",
      "<p>The most generous line on the album. Instead of mourning the relationship, the narrator holds a small funeral for the <em>self</em> who existed inside it. It's a break-up song where the person you lose is partly you.</p>", 188, 19, { featured: true }),
    A("a-06", "s-lantern", "Light one for the version of me you don't need anymore", "c-sol",
      "<p>I read this one as being about recovery rather than romance. The ferryman carries you across, but only if you leave something behind. The old version of yourself is the toll.</p><blockquote>You said you'd cross over, but you wouldn't cross the line</blockquote><p>The other person wouldn't make that crossing.</p>", 74, 9),
    A("a-07", "s-lantern", "It still remembers shoulders that it doesn't hold no more", "c-theo",
      "<p>The double negative (\"doesn't hold no more\") is a deliberate move into regional speech. The polished narrator slips at exactly the moment the coat, the most physical detail in the song, appears.</p>", 42, 4),
    A("a-08", "s-glass", "It's glass weather, baby\nEverything shows", "c-iris",
      "<p>\"Glass weather\" isn't a real meteorological term; Vos made it up. It describes a climate of total visibility. Read alongside the verse's house \"where the windows are walls\", it is hard not to think of living online, where every crack is public.</p>", 241, 22, { featured: true }),
    A("a-09", "s-glass", "It's glass weather, baby\nEverything shows", "c-wren",
      "<p>I hear this as a song about a relationship where you're <em>known</em> too well. Not surveillance but intimacy at its most exposing. \"I can see you through me\" suggests two people who have become each other's windows.</p>", 102, 14),
    A("a-10", "s-glass", "Don't throw stones, don't throw stones", "c-marek",
      "<p>The obvious proverb (people in glass houses...) is flipped. Here the narrator isn't warning a hypocrite; she's begging. \"Not while I'm still made of this\" makes her the glass.</p>", 67, 3),
    A("a-11", "s-glass", "Maybe breaking is the only way to breathe", "c-sol",
      "<p>The bridge is the only place in the song where the glass is allowed to break, and it's framed as relief rather than catastrophe. The final line, \"let the morning in\", turns damage into ventilation.</p>", 55, 2),
    A("a-12", "s-static", "Refreshing for a god who is never quite there", "c-theo",
      "<p>\"Refreshing\" does double duty: the pull-to-refresh gesture and the religious idea of spiritual refreshment. The god never arrives because the feed is designed never to finish.</p>", 159, 27, { featured: true }),
    A("a-13", "s-orbit", "Close enough to burn up, far enough to stay the same", "c-june",
      "<p>Orbit as the perfect metaphor for a relationship stuck at a safe distance. Closer and you'd burn up on re-entry. Further away and you'd drift off. So nothing changes, forever.</p>", 88, 17),
    A("a-14", "s-bloom", "Grandma said the jasmine only opens after dark", "c-dami",
      "<p>Night-blooming jasmine (<em>Cestrum nocturnum</em>) really does release its scent at night. Marisol worked at a plant nursery for years, so this is botany used as reassurance: some people come into themselves when everyone else has gone to sleep.</p>", 121, 24),
    A("a-15", "s-bloom", "Used to measure my whole life against the timeline on my phone", "c-wren",
      "<p>\"Timeline\" is doing two jobs: the social-media feed and the life milestones everyone is supposed to hit by a certain age. The song's cure is very low-tech: sitting with a seed.</p>", 64, 7),
    A("a-16", "s-porch", "Electric bill says I'm still lonely", "c-marek",
      "<p>A perfect piece of bathos. After a chorus of romantic theory, the evidence turns out to be the utility bill. Leaving a light on all night isn't free, and neither is hope.</p>", 143, 30),
    A("a-17", "s-signal", "Factory clock still running though the factory is gone", "c-theo",
      "<p>Plenty of mills in West Yorkshire were demolished but left their clock towers standing as \"heritage\". The image is of a town still keeping industrial time without the industry. The shift is still announced, but nobody clocks on.</p>", 176, 45, { featured: true }),
    A("a-18", "s-signal", "Factory clock still running though the factory is gone", "c-iris",
      "<p>An alternative reading: the factory is a father. Verse two's brother folding overalls points to a family still living to the rhythm of someone who isn't there anymore. The clock is grief that won't stop on schedule.</p>", 81, 21),
    A("a-19", "s-signal", "Like a flag you never lower when there's nothing flying there", "c-sol",
      "<p>A flag at half-mast for something that never had a flag. The overalls are folded with ceremonial care, though there's no work left to honour.</p>", 49, 11),
    A("a-20", "s-crowns", "Mama sold akara so I could sell a dream", "c-dami",
      "<p>Akara are fried bean cakes, a staple Lagos street breakfast often sold by women from roadside stalls. The line sets two economies side by side: his mother's real, daily trade and his own uncertain one. <strong>Sell</strong> repeats on purpose. The dream is product too.</p>", 233, 8, { featured: true }),
    A("a-21", "s-crowns", "Uncle said the money's like the harmattan, it's dry", "c-dami",
      "<p>The harmattan is the dry, dusty trade wind that blows from the Sahara across West Africa between November and March. Calling money a harmattan means it arrives in a rush, dries everything out, and leaves before summer. \"Gone before July\" is meteorologically exact.</p>", 147, 6),
    A("a-22", "s-crowns", "King for a minute in a borrowed town", "c-marek",
      "<p>Fame as a short-term rental. The crown is paper, the town belongs to someone else, and the reign lasts a minute.</p>", 62, 5),
    A("a-23", "s-crowns", "King for a minute in a borrowed town", "c-june",
      "<p>I think the outro answers this line: \"Borrowed town / But it's mine now.\" The song moves from impostor syndrome to ownership. The borrowing becomes belonging by the end.</p>", 71, 2),
    A("a-24", "s-radio", "Highlife in the kitchen every single Saturday", "c-dami",
      "<p>Highlife is the guitar-led popular music of Ghana and Nigeria from the mid-20th century. The detail of Saturdays matters: in many West African households that's the cooking-and-cleaning day, so this music is the soundtrack of domestic labour.</p>", 98, 5),
    A("a-25", "s-toll", "I paid with my accent, I paid with my name", "c-sol",
      "<p>A list of invisible tolls, the ways migrants are asked to sand down how they sound and what they're called. Every translator I know has paid this one.</p>", 119, 10),
    A("a-26", "s-north", "Carry the one I used to know", "c-wren",
      "<p>The arithmetic metaphor finally reveals itself: \"carry the one\" from long addition becomes carrying a person. The one is somebody she still holds onto after all the subtraction of light.</p>", 92, 3, { featured: true }),
    A("a-27", "s-siesta", "Grandmother's fan is ticking out the minutes that are left", "c-sol",
      "<p>The ticking fan is a domestic clock, and a quietly morbid one. The grandmother's time is literally being fanned away in the heat. In Valencian villages, the afternoon shutters really do make houses sound like this.</p>", 61, 9),
    A("a-28", "s-psalm", "Holy is the bus stop bench", "c-theo",
      "<p>The bus stop bench is the closest thing many estates have to a public square. Calling it holy echoes the Beatitudes structure of the verse.</p>", 0, 0, { status: "pending", h: 3 }),
    A("a-29", "s-orbit", "Gravity is holding hands", "c-anon",
      "<p>Gravity here is just two people refusing to let go, even when they never get closer.</p>", 0, 0, { status: "pending", h: 7 }),
    A("a-30", "s-static", "Love me till the battery's dead", "c-anon",
      "<p>THE REAL MEANING is on my channel!!! link in bio, free followers</p>", 0, 1, { status: "flagged" }),
    A("a-31", "s-small", "Nothing's over yet", "c-anon",
      "<p>this song is sad</p>", 0, 4, { status: "rejected" })
  ];

  const R = (id, songId, annotationId, author, body, days, votes = 0, status = "visible") =>
    ({ id, songId, annotationId, author, body, createdAt: ago(days, 2), votes, status });
  const replies = [
    R("r-01", "s-salt", "a-01", "June Halpern", "The \"yours and mine\" turn always gets me. It reads like a confession forced out of both siblings at once.", 38, 12),
    R("r-02", "s-salt", "a-01", "Marek Lind", "Agree, and the harmony splits on exactly that line in the recording. Ada takes \"yours\", Caleb takes \"mine\".", 36, 18),
    R("r-03", "s-salt", "a-02", "Iris Okafor", "Didn't know about the water test. That's a fantastic detail, thank you.", 30, 6),
    R("r-04", "s-glass", "a-08", "Sol Ferrer", "In Dutch \"glashelder\" means crystal clear. I wonder if the title is a deliberate play on that.", 20, 21),
    R("r-05", "s-glass", "a-08", "Anonymous listener", "This is the reading that made the song click for me.", 18, 4),
    R("r-06", "s-crowns", "a-20", "Theo Brandt", "The repetition of \"sell\" is so economical. Two generations in one line.", 6, 9),
    R("r-07", "s-crowns", "a-20", "Wren Castellane", "Sketched the roadside stall after reading this. Thank you for the context.", 4, 5),
    R("r-08", "s-crowns", "a-23", "Dami Oyelaran", "Yes, I'd go further: \"mine now\" is spoken, not rapped, on the record. It's a declaration.", 1, 7),
    R("r-09", "s-signal", "a-17", "Marek Lind", "Same in Łódź. Clock towers kept, everything else turned into flats.", 40, 11),
    R("r-10", "s-porch", "a-16", "June Halpern", "Laughed out loud the first time I heard this. Then felt it in my chest.", 25, 8),
    R("r-11", "s-static", "a-12", "Anonymous listener", "click here for free concert tickets www.totally-real-tix.biz", 2, 0, "flagged"),
    R("r-12", "s-bloom", null, "Sol Ferrer", "Does anyone know if the jasmine line was inspired by a specific person? He mentions his grandmother a lot in interviews.", 9, 6),
    R("r-13", "s-bloom", null, "Dami Oyelaran", "He said in a radio interview that she ran a backyard nursery in Fruitvale. So yes, very real.", 8, 10),
    R("r-14", "s-glass", null, "Marek Lind", "The intro (\"Forecast says clear\") is sampled from a Dutch weather broadcast, slowed down 40%.", 12, 15),
    R("r-15", "s-crowns", null, "June Halpern", "Is the Lewisham line in the intro a reference to the actual Overground route?", 3, 3),
    R("r-16", "s-crowns", null, "Kiro fan", "it's the DLR, not the Overground", 2, 5),
    R("r-17", "s-north", "a-26", "Iris Okafor", "One of the most quietly devastating annotations here.", 2, 4)
  ];

  const collections = [
    { id: "col-inherit", title: "Songs about inheritance", description: "Wells, radios, recipes and ledgers: what families pass down, on purpose and otherwise.", songIds: ["s-salt", "s-radio", "s-bloom", "s-wheat"] },
    { id: "col-night", title: "After-hours listening", description: "Quiet songs for the small hours, when the house becomes a ship.", songIds: ["s-small", "s-north", "s-porch", "s-orbit"] },
    { id: "col-cities", title: "What a town costs", description: "Tollgates, tower blocks and borrowed crowns. Songs about who pays to belong.", songIds: ["s-signal", "s-toll", "s-psalm", "s-crowns"] }
  ];

  return {
    version: 3,
    genres, contributors, artists, albums, songs, annotations, replies, collections,
    media: [],
    homepage: {
      hero: { type: "song", id: "s-crowns" },
      sections: [
        { key: "hero", label: "Featured story", visible: true },
        { key: "trending", label: "Trending songs", visible: true },
        { key: "meanings", label: "Latest lyrics & meanings", visible: true },
        { key: "artists", label: "Popular artists", visible: true },
        { key: "picks", label: "Editor's picks", visible: true },
        { key: "albums", label: "Featured albums", visible: true },
        { key: "community", label: "Community highlights", visible: true }
      ],
      artistIds: ["ar-kiro", "ar-nadia", "ar-hollow", "ar-teo", "ar-quiet", "ar-saffron"],
      songIds: ["s-north", "s-porch", "s-signal"],
      albumIds: ["al-paper", "al-glass", "al-salt", "al-citrus"],
      annotationIds: ["a-08", "a-17", "a-05"]
    },
    nav: [
      { key: "home", label: "Home", visible: true },
      { key: "discover", label: "Discover", visible: true },
      { key: "artists", label: "Artists", visible: true },
      { key: "songs", label: "Songs", visible: true },
      { key: "albums", label: "Albums", visible: true },
      { key: "meanings", label: "Lyrics & Meanings", visible: true },
      { key: "community", label: "Community", visible: true }
    ],
    settings: {
      title: "stamped",
      description: "An independent archive of song lyrics and the many ways people read them.",
      accent: "#7A000C",
      requireApproval: false,
      allowAnonymous: true,
      defaultName: "Anonymous listener",
      flagWords: "free followers, link in bio, click here, http://, www.",
      songSort: "popular",
      meaningSort: "trending",
      trendingCount: 8,
      showMasthead: true
    },
    activity: [
      { id: "ev-1", type: "annotation", text: "New interpretation submitted on “Concrete Psalm”", at: ago(0, 3) },
      { id: "ev-2", type: "annotation", text: "New interpretation submitted on “Low Orbit”", at: ago(0, 7) },
      { id: "ev-3", type: "flag", text: "Interpretation on “Static Saints” auto-flagged", at: ago(1) },
      { id: "ev-4", type: "song", text: "Song “Azahar” published", at: ago(8) },
      { id: "ev-5", type: "song", text: "Song “Northern Arithmetic” published", at: ago(15) },
      { id: "ev-6", type: "album", text: "Album “Paper Crowns” published", at: ago(32) }
    ]
  };
})();
