"use strict";
/* =========================================================
   DATA · demonstration seed (all artists, songs and lyrics are fictional)
   ========================================================= */
const SEED = (() => {
  const DAY = 864e5;
  const ago = (d, h = 0) => new Date(Date.now() - d * DAY - h * 36e5).toISOString();

  const genres = [
    { id: "g-folk", name: "Bağımsız Folk" },
    { id: "g-artpop", name: "Sanat Popu" },
    { id: "g-rnb", name: "R&B / Soul" },
    { id: "g-postpunk", name: "Post-Punk" },
    { id: "g-hiphop", name: "Hip-Hop" },
    { id: "g-ambient", name: "Ambiyans" },
    { id: "g-latalt", name: "Latin Alternatif" },
    { id: "g-electronic", name: "Elektronik" }
  ];

  const contributors = [
    { id: "c-iris", name: "Iris Okafor", role: "Editor", bio: "Karşılaştırmalı edebiyat dersi veriyor; şarkı sözlerinde su imgesi üzerine yazıyor.", color: "#7A000C", joined: ago(620) },
    { id: "c-marek", name: "Marek Lind", role: "Contributor", bio: "Gdańsk'ta ses mühendisi. Sözleri devre şeması gibi okur.", color: "#2B4C7E", joined: ago(410) },
    { id: "c-june", name: "June Halpern", role: "Contributor", bio: "Şair, gece vardiyası hemşiresi, köprü kısmı koleksiyoncusu.", color: "#2F6B4F", joined: ago(300) },
    { id: "c-dami", name: "Dami Oyelaran", role: "Editor", bio: "İbadan ile Peckham arasında büyüdü. Afrika diasporası müziklerini yorumluyor.", color: "#A86A12", joined: ago(510) },
    { id: "c-sol", name: "Sol Ferrer", role: "Contributor", bio: "Valensiyalı çevirmen. Dillerin arasındaki boşluğu önemser.", color: "#7A3B69", joined: ago(220) },
    { id: "c-wren", name: "Wren Castellane", role: "Contributor", bio: "Yorumladığı her şarkının eskizini çizen bir illüstratör.", color: "#3A5A40", joined: ago(160) },
    { id: "c-theo", name: "Theo Brandt", role: "Contributor", bio: "Sheffield'lı emek tarihçisi. Ömürlük post-punk'çı.", color: "#45413A", joined: ago(380) },
    { id: "c-anon", name: "İsimsiz dinleyici", role: "Visitor", bio: "Görünen ad girilmeden yapılan katkılar.", color: "#7E786C", joined: ago(900) }
  ];

  const artists = [
    { id: "ar-hollow", name: "Hollow Orchard", slug: "hollow-orchard", genreIds: ["g-folk"], location: "Duluth, Minnesota", featured: true, status: "published", image: "", createdAt: ago(400),
      bio: "Ada ve Caleb Rusk kardeşler; miras, hava durumu ve çiftçi ailelerinin yüksek sesle söylemediği şeyler üzerine yakın armonili şarkılar yazıyor.",
      about: "Hollow Orchard, Duluth dışında dönüştürülmüş bir tahıl ambarında doğdu. Ada ve Caleb Rusk ilk EP'lerini, ailelerinin meyve bahçesinden kalan son toprağı sattığı kış, ödünç bir dört kanallı kayıt cihazıyla orada kaydetti.\n\nŞarkıları yakın iki sesli armoni, parmakla çalınan gitar ve arada bir duyulan pompalı org üzerine kurulu. Eleştirmenler yazılarını sözlü tarihe benzetiyor: her kıta, kimin kime ne borçlu olduğunu tutan bir defterle geliyor gibi.\n\nİkinci albümleri Salt in the Well on bir günde canlı olarak banda kaydedildi ve Marginalia arşivinde en çok yorumlanan folk albümü olmayı sürdürüyor." },
    { id: "ar-nadia", name: "Nadia Vos", slug: "nadia-vos", genreIds: ["g-artpop", "g-electronic"], location: "Rotterdam, Hollanda", featured: true, status: "published", image: "", createdAt: ago(320),
      bio: "Görünürlük, gözetim ve alçak sesli isyan üzerine kırılgan, camsı bir sanat popu yapan prodüktör ve vokalist.",
      about: "Nadia Vos, ilk synthesizer'ını almadan önce cam üfleme eğitimi aldı; kayıtlarının sesi bu geçmişi taşıyor: pesleştirilmiş vokalinin altında çanlar, tınlayan kâseler ve işlenmiş pencere camları var.\n\nİlk albümü Glass Weather, Maas nehrine bakan kiralık bir stüdyoda yazıldı. Şeffaflığı hem bir hava olayı hem toplumsal bir durum olarak ele alıyor; albüme adını veren şarkı, bakılmaktan yorulanların beklenmedik marşı oldu." },
    { id: "ar-teo", name: "Teo Marisol", slug: "teo-marisol", genreIds: ["g-rnb"], location: "Oakland, Kaliforniya", featured: true, status: "published", image: "", createdAt: ago(510),
      bio: "Soul şarkıcısı ve bahçıvan. Ağır ağır yanan şarkıları sabır, geç başlangıçlar ve kendi takviminde büyümenin onuru üzerine.",
      about: "Teo Marisol, müzik yayımlamadan önce Doğu Oakland'da bir mahalle fidanlığında neredeyse on yıl çalıştı. Yazısındaki bitki benzetmeleri süs değil; kullandığı dilin ta kendisi.\n\nLate Bloom, küçük bir canlı grupla tek odada kaydedildi; mikrofonlar arasındaki ses sızıntısı bilerek korundu." },
    { id: "ar-quiet", name: "The Quiet Engines", slug: "the-quiet-engines", genreIds: ["g-postpunk"], location: "Leeds, İngiltere", featured: false, status: "published", image: "", createdAt: ago(700),
      bio: "Sanayisizleşen Yorkshire'ı sivri gitarlar ve lafını sakınmayan bir öfkeyle anlatan dört kişilik post-punk grubu.",
      about: "The Quiet Engines, kapanmış bir tekstil fabrikasının üstündeki bir lokalde kuruldu. Sözleri saha raporu gibi okunuyor: otobüs hatları, işten çıkarma mektupları, yağmurdan sonra nehrin kokusu.\n\nSignal Fires en dolaysız albümleri: başka kimse yapmadığında birbirinin ışığını açık tutan topluluklar üzerine kısa şarkılar." },
    { id: "ar-kiro", name: "Kiro Adeyemi", slug: "kiro-adeyemi", genreIds: ["g-hiphop"], location: "Lagos / Londra", featured: true, status: "published", image: "", createdAt: ago(90),
      bio: "Hayatını ve dizelerini Lagos ile Güney Londra arasında bölen rapçi ve prodüktör.",
      about: "Kiro Adeyemi İngilizce, Yorubaca ve Pidgin dillerinde, çoğu zaman aynı dizede rap yapıyor. Prodüksiyonlarında annesinin plaklarından aldığı highlife kayıtlarını, özlemle tartışma arasında bir yerde duran döngülere dönüştürüyor.\n\nPaper Crowns ödünç statü üzerine bir albüm: hâlâ asıl nereli olduğunu soran bir yerde el üstünde tutulmanın bedeli." },
    { id: "ar-lumen", name: "Lumen Halloway", slug: "lumen-halloway", genreIds: ["g-ambient"], location: "Tromsø, Norveç", featured: false, status: "published", image: "", createdAt: ago(40),
      bio: "Kuzey Kutup Dairesi yakınında kayıt yapan ambiyans şarkı yazarı; şarkıları ölçüyle değil nefesle sayılıyor.",
      about: "Lumen Halloway neredeyse yalnızca kutup gecesinde kayıt yapıyor: bir kilise harmonyumu, deniz buzunun saha kayıtları ve fısıltının hemen üstünde tutulan bir ses.\n\nTeklileri albümsüz, mektupların gelişi gibi birer birer yayımlanıyor." },
    { id: "ar-saffron", name: "Saffron Aldea", slug: "saffron-aldea", genreIds: ["g-latalt"], location: "Valensiya, İspanya", featured: false, status: "published", image: "", createdAt: ago(150),
      bio: "Narenciye diyarı, aile ve gidişler üzerine sıcaktan bunalmış şarkılar yazan Latin alternatif şarkı yazarı.",
      about: "Saffron Aldea, Valensiya'nın güneyinde portakal yetiştirilen bir köyde büyüdü. Müziği naylon telli gitarı bant doygunluklu davul makineleriyle, İngilizce ile Valensiyaca arasında gezinen sözlerle buluşturuyor.\n\nCitrus & Smoke, çocukluğunun uzun yazlarını ve bir türlü tam yuva olmayan şehirlere giden arkadaşlarını anlatıyor." }
  ];

  const albums = [
    { id: "al-salt", artistId: "ar-hollow", title: "Salt in the Well", artwork: "", releaseDate: "2023-03-17", genreIds: ["g-folk"], status: "published", createdAt: ago(380), songIds: ["s-salt", "s-lantern", "s-wheat"],
      description: "Rusk kardeşlerin bir tahıl ambarında on bir günde canlı kaydedilen ikinci albümü; su, hava ve borç üzerinden anlatılan bir aile tarihi." },
    { id: "al-glass", artistId: "ar-nadia", title: "Glass Weather", artwork: "", releaseDate: "2024-05-03", genreIds: ["g-artpop", "g-electronic"], status: "published", createdAt: ago(290), songIds: ["s-glass", "s-static", "s-orbit"],
      description: "Nadia Vos'un ilk albümü, görülmek ve neyi göstereceğini seçmek üzerine bir pop kaydını tınlayan cam ve işlenmiş pencerelerle kuruyor." },
    { id: "al-bloom", artistId: "ar-teo", title: "Late Bloom", artwork: "", releaseDate: "2022-09-09", genreIds: ["g-rnb"], status: "published", createdAt: ago(480), songIds: ["s-bloom", "s-porch"],
      description: "Sabır, veranda ışıkları ve kendi takviminde büyümek üzerine tek odada kaydedilmiş bir soul albümü." },
    { id: "al-signal", artistId: "ar-quiet", title: "Signal Fires", artwork: "", releaseDate: "2021-10-22", genreIds: ["g-postpunk"], status: "published", createdAt: ago(690), songIds: ["s-signal", "s-psalm"],
      description: "Kendi ışığını açık tutan kasabalar üzerine bir Yorkshire grubundan kısa, öfkeli şarkılar." },
    { id: "al-paper", artistId: "ar-kiro", title: "Paper Crowns", artwork: "", releaseDate: "2025-11-14", genreIds: ["g-hiphop"], status: "published", createdAt: ago(32), songIds: ["s-crowns", "s-radio", "s-toll"],
      description: "Kiro Adeyemi'nin ilk albümü, annesinin highlife plaklarını ödünç statü ve ait olmanın bedeli üzerine bir düşünceye dönüştürüyor." },
    { id: "al-citrus", artistId: "ar-saffron", title: "Citrus & Smoke", artwork: "", releaseDate: "2024-07-26", genreIds: ["g-latalt"], status: "published", createdAt: ago(140), songIds: ["s-siesta", "s-azahar"],
      description: "Portakal diyarından sıcaktan bunalmış şarkılar: giden arkadaşlar ve kalan büyükanneler." }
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
    { role: "Söz-müzik", name: w }, { role: "Prodüktör", name: p }, { role: "Plak şirketi", name: l }, { role: "Kayıt yeri", name: rec }
  ];

  const songs = [
    S("s-salt", "ar-hollow", "al-salt", "Salt in the Well", "3:58", "2023-03-17", "g-folk", 18420, 380,
      "Albüme adını veren şarkı; bir aile kuyusunu, kaybedilen bahçeyi ve bir evin saklamayı kabul ettiği sırları iki sesle anlatıyor.", cr("Ada Rusk, Caleb Rusk", "Caleb Rusk", "Grain Shed Records", "The Shed, Duluth MN")),
    S("s-lantern", "ar-hollow", "al-salt", "Lanterns for the Ferryman", "4:21", "2023-03-17", "g-folk", 9310, 380,
      "Nehir kıyısında geçen bir ayrılık şarkısı; imgelerini karşıya geçiş mitlerinden alıyor.", cr("Ada Rusk", "Caleb Rusk", "Grain Shed Records", "The Shed, Duluth MN")),
    S("s-wheat", "ar-hollow", "al-salt", "Winter Wheat", "3:12", "2023-03-17", "g-folk", 4120, 380,
      "Kış uykusuna adanmış, neredeyse tamamen tek sesle söylenen kısa bir ilahi.", cr("Caleb Rusk", "Caleb Rusk", "Grain Shed Records", "The Shed, Duluth MN")),
    S("s-glass", "ar-nadia", "al-glass", "Glass Weather", "4:05", "2024-05-03", "g-artpop", 22870, 290,
      "Titreşen pencere camı örnekleri üzerine kurulu şarkı, duygusal şeffaflığı kimsenin istemediği bir hava tahmini gibi ele alıyor.", cr("Nadia Vos", "Nadia Vos, Pieter Brands", "Lichtval", "Maaskade Studio, Rotterdam")),
    S("s-static", "ar-nadia", "al-glass", "Static Saints", "3:31", "2024-05-03", "g-electronic", 11240, 290,
      "Ekranları ibadet nesnesi olarak gören korolu bir pop şarkısı.", cr("Nadia Vos", "Nadia Vos", "Lichtval", "Maaskade Studio, Rotterdam")),
    S("s-orbit", "ar-nadia", "al-glass", "Low Orbit", "3:47", "2024-05-03", "g-artpop", 8020, 290,
      "Ne ayrılabilen ne inebilen bir uydunun ağzından anlatılan bir aşk şarkısı.", cr("Nadia Vos", "Pieter Brands", "Lichtval", "Maaskade Studio, Rotterdam")),
    S("s-bloom", "ar-teo", "al-bloom", "Late Bloom", "3:40", "2022-09-09", "g-rnb", 15630, 480,
      "Teo Marisol'un imza şarkısı: bir hayatı başkasının takvimiyle ölçmeyi nazikçe reddediyor.", cr("Teo Marisol", "Lena Oduya", "Nightjar Soul", "Room 4, Oakland CA")),
    S("s-porch", "ar-teo", "al-bloom", "Porch Light Theory", "4:02", "2022-09-09", "g-rnb", 7740, 480,
      "Birini beklemek üzerine muzip, ağır tempolu bir şarkı; albümün en komik dizelerinden biri burada.", cr("Teo Marisol", "Lena Oduya", "Nightjar Soul", "Room 4, Oakland CA")),
    S("s-signal", "ar-quiet", "al-signal", "Signal Fires", "3:22", "2021-10-22", "g-postpunk", 10980, 690,
      "Sanayisizleşen Yorkshire ve acınmayı reddeden insanlar üzerine iki akorluk bir öfke.", cr("The Quiet Engines", "Hattie Moss", "Mill Lane", "Chapel Studios, Leeds")),
    S("s-psalm", "ar-quiet", "al-signal", "Concrete Psalm", "2:58", "2021-10-22", "g-postpunk", 5120, 690,
      "Toplu konut blokları, alt geçitler ve durak bankları için mutluluk duaları.", cr("The Quiet Engines", "Hattie Moss", "Mill Lane", "Chapel Studios, Leeds")),
    S("s-crowns", "ar-kiro", "al-paper", "Paper Crowns", "3:36", "2025-11-14", "g-hiphop", 26410, 32,
      "Kiro Adeyemi'nin ilk albümüne adını veren şarkı, Londra'daki şöhreti Lagos'tan oraya varmak için ödenen her şeyle tartıyor.", cr("Kiro Adeyemi", "Kiro Adeyemi, Tobi Lane", "Harmattan House", "Deptford Works, London")),
    S("s-radio", "ar-kiro", "al-paper", "Mama's Radio", "3:54", "2025-11-14", "g-hiphop", 12900, 32,
      "Annesinin plaklarından döngüye alınmış bir highlife gitarı üzerine; onlarla birlikte taşınan tek eşyaya bir aşk mektubu.", cr("Kiro Adeyemi", "Tobi Lane", "Harmattan House", "Deptford Works, London")),
    S("s-toll", "ar-kiro", "al-paper", "Tollgate", "2:49", "2025-11-14", "g-hiphop", 6210, 32,
      "Sınır geçmenin gizli bedelleri üzerine kısa ve keskin bir parça.", cr("Kiro Adeyemi", "Kiro Adeyemi", "Harmattan House", "Deptford Works, London")),
    S("s-north", "ar-lumen", null, "Northern Arithmetic", "5:12", "2025-12-01", "g-ambient", 4830, 15,
      "Kutup gecesinde kaydedilen bağımsız bir tekli; başka şarkıların para saydığı gibi ışık sayıyor.", cr("Lumen Halloway", "Lumen Halloway", "Bağımsız yayın", "Elvebakken Kilisesi, Tromsø")),
    S("s-small", "ar-lumen", null, "Small Hours", "4:44", "2024-11-20", "g-ambient", 3190, 60,
      "Geceleri konuşma provası yapmak üzerine fısıltıyla söylenen bir şarkı.", cr("Lumen Halloway", "Lumen Halloway", "Bağımsız yayın", "Ev kaydı, Tromsø")),
    S("s-siesta", "ar-saffron", "al-citrus", "Siesta Fever", "3:29", "2024-07-26", "g-latalt", 9020, 140,
      "Kepenkleri inik bir kasabada sıcaktan bunaltan bir öğleden sonra ve oradan yüzerek uzaklaşan çocuk.", cr("Saffron Aldea", "Jordi Mas", "Taronja Discos", "Estudi Rec, Sueca")),
    S("s-azahar", "ar-saffron", "al-citrus", "Azahar", "2:51", "2024-07-26", "g-latalt", 3880, 8,
      "Adını portakal çiçeğinden alıyor; camlar açık, gecenin içinden iki dakikalık bir yolculuk.", cr("Saffron Aldea", "Jordi Mas", "Taronja Discos", "Estudi Rec, Sueca"))
  ];

  // annotations: anchored by exact text; indices resolved at load
  const A = (id, songId, quote, contributorId, content, votes, days, opts = {}) =>
    ({ id, songId, quote, contributorId, content, votes, createdAt: ago(days, opts.h || 0), status: opts.status || "approved", featured: !!opts.featured, refs: opts.refs || [], source: opts.source || "community" });

  const annotations = [
    A("a-01", "s-salt", "There's salt in the well, salt in the well", "c-iris",
      "<p>Tuz aynı anda iki zıt şey yapar: <strong>korur</strong> ve <strong>zehirler</strong>. Nakarat aile sırlarına da böyle yaklaşıyor. Onları saklamak evi bir arada tutuyor, ama suyu içilmez yapan da bu.</p><p>Dizenin, tuzun kimin olduğunu nakaratın en sonuna kadar söylemediğine dikkat edin: \"yours and mine\" (senin ve benim). Bu ailede kimse masum kalamıyor.</p>", 214, 41, { featured: true }),
    A("a-02", "s-salt", "There's salt in the well, salt in the well", "c-marek",
      "<p>Daha düz bir okuma: Kuzey Minnesota'da kuyular yıllardır yol tuzu sızıntısı yüzünden tuzlanıyor. Caleb Rusk röportajlarda, bahçenin satıldığı yıl aile kuyusunun su testinden kaldığını söylemişti.</p><p>Yani benzetme gerçek, kimyasal bir kayıptan doğuyor; bu da etkisini yumuşatmıyor, artırıyor.</p>", 96, 33, { refs: ["https://example.org/minnesota-groundwater-chloride"] }),
    A("a-03", "s-salt", "Some things you don't drown, love, you only cover up", "c-june",
      "<p>Bu, annenin felsefesi; onun fincanı tutuşunu izleyerek öğrenilmiş. Bu evde yas boğulup yok edilmiyor, bir kuyunun üstü örtülür gibi <em>örtülüyor</em>. Hâlâ orada, hâlâ derin, sadece gözden uzak.</p>", 131, 12),
    A("a-04", "s-salt", "We dropped a penny in for every year we stayed", "c-wren",
      "<p>Dilek kuyusu bir muhasebe sistemine dönüşmüş. Her bozukluk bir yıl ve anlatıcı ailenin ne kadar dayandığını sayıyor. İkinci kıtada annenin tuttuğu defteri sessizce hazırlıyor.</p>", 58, 6),
    A("a-05", "s-lantern", "Light one for the version of me you don't need anymore", "c-june",
      "<p>Albümün en cömert dizesi. Anlatıcı ilişkinin yasını tutmak yerine, o ilişkinin içinde var olan <em>benliği</em> için küçük bir cenaze töreni yapıyor. Kaybettiğin kişinin bir kısmının sen olduğu bir ayrılık şarkısı.</p>", 188, 19, { featured: true }),
    A("a-06", "s-lantern", "Light one for the version of me you don't need anymore", "c-sol",
      "<p>Bence bu dize romantizmden çok iyileşmeyle ilgili. Kayıkçı seni karşıya geçirir ama ancak geride bir şey bırakırsan. Eski halin geçiş ücreti.</p><blockquote>You said you'd cross over, but you wouldn't cross the line</blockquote><p>Karşıdaki o geçişi yapmadı.</p>", 74, 9),
    A("a-07", "s-lantern", "It still remembers shoulders that it doesn't hold no more", "c-theo",
      "<p>Çifte olumsuzluk (\"doesn't hold no more\") bilerek yöresel ağza geçiş. Düzgün konuşan anlatıcı, şarkının en somut ayrıntısı olan palto ortaya çıktığı anda tökezliyor.</p>", 42, 4),
    A("a-08", "s-glass", "It's glass weather, baby\nEverything shows", "c-iris",
      "<p>\"Glass weather\" (cam havası) gerçek bir meteoroloji terimi değil; Vos uydurmuş. Tam görünürlük iklimini anlatıyor. Kıtadaki \"pencerelerin duvar olduğu\" evle birlikte okuyunca, her çatlağın herkese açık olduğu internet hayatını düşünmemek zor.</p>", 241, 22, { featured: true }),
    A("a-09", "s-glass", "It's glass weather, baby\nEverything shows", "c-wren",
      "<p>Ben bunu fazla iyi <em>tanındığın</em> bir ilişki şarkısı olarak duyuyorum. Gözetim değil, en savunmasız haliyle yakınlık. \"I can see you through me\" birbirinin penceresi olmuş iki insanı düşündürüyor.</p>", 102, 14),
    A("a-10", "s-glass", "Don't throw stones, don't throw stones", "c-marek",
      "<p>Bildik atasözü (camdan evde oturan...) ters çevrilmiş. Anlatıcı bir ikiyüzlüyü uyarmıyor, yalvarıyor. \"Not while I'm still made of this\" dizesiyle cam kendisi oluyor.</p>", 67, 3),
    A("a-11", "s-glass", "Maybe breaking is the only way to breathe", "c-sol",
      "<p>Köprü, camın kırılmasına izin verilen tek yer ve bu bir felaket değil rahatlama olarak sunuluyor. Son dize \"let the morning in\" hasarı havalandırmaya çeviriyor.</p>", 55, 2),
    A("a-12", "s-static", "Refreshing for a god who is never quite there", "c-theo",
      "<p>\"Refreshing\" iki iş görüyor: ekranı aşağı çekip yenileme hareketi ve dinî anlamda ruhun tazelenmesi. Tanrı hiç gelmiyor, çünkü akış hiç bitmeyecek şekilde tasarlanmış.</p>", 159, 27, { featured: true }),
    A("a-13", "s-orbit", "Close enough to burn up, far enough to stay the same", "c-june",
      "<p>Güvenli mesafede takılıp kalmış bir ilişki için kusursuz bir yörünge benzetmesi. Yaklaşsan atmosfere girerken yanarsın, uzaklaşsan savrulursun. Böylece sonsuza dek hiçbir şey değişmez.</p>", 88, 17),
    A("a-14", "s-bloom", "Grandma said the jasmine only opens after dark", "c-dami",
      "<p>Gece yasemini (<em>Cestrum nocturnum</em>) kokusunu gerçekten gece salar. Marisol yıllarca bir fidanlıkta çalıştı, yani burada botanik teselli olarak kullanılıyor: bazıları herkes uyuduktan sonra kendisi olur.</p>", 121, 24),
    A("a-15", "s-bloom", "Used to measure my whole life against the timeline on my phone", "c-wren",
      "<p>\"Timeline\" iki anlamda: sosyal medya akışı ve herkesin belli bir yaşta tamamlaması beklenen hayat aşamaları. Şarkının çaresi çok sade: bir tohumla oturmak.</p>", 64, 7),
    A("a-16", "s-porch", "Electric bill says I'm still lonely", "c-marek",
      "<p>Kusursuz bir ani düşüş. Romantik teoriyle dolu bir nakarattan sonra kanıt elektrik faturası çıkıyor. Bütün gece ışık yakmak bedava değil, umut da öyle.</p>", 143, 30),
    A("a-17", "s-signal", "Factory clock still running though the factory is gone", "c-theo",
      "<p>Batı Yorkshire'da birçok fabrika yıkıldı ama saat kuleleri \"miras\" diye bırakıldı. Sanayisi gitmiş ama sanayi saatini tutmayı sürdüren bir kasaba imgesi. Vardiya hâlâ duyuruluyor, kart basan yok.</p>", 176, 45, { featured: true }),
    A("a-18", "s-signal", "Factory clock still running though the factory is gone", "c-iris",
      "<p>Başka bir okuma: fabrika bir baba. İkinci kıtada tulumları katlayan kardeş, artık orada olmayan birinin ritmiyle yaşayan bir aileyi gösteriyor. Saat, vakti gelince durmayan bir yas.</p>", 81, 21),
    A("a-19", "s-signal", "Like a flag you never lower when there's nothing flying there", "c-sol",
      "<p>Hiç bayrağı olmamış bir şey için yarıya indirilmiş bayrak. Onurlandıracak iş kalmasa da tulumlar törensel bir özenle katlanıyor.</p>", 49, 11),
    A("a-20", "s-crowns", "Mama sold akara so I could sell a dream", "c-dami",
      "<p>Akara, Lagos'ta sabahları çoğunlukla kadınların yol kenarındaki tezgâhlarda sattığı kızarmış fasulye köftesi. Dize iki ekonomiyi yan yana koyuyor: annesinin gerçek, günlük ticareti ve kendi belirsiz işi. <strong>Sell</strong> (satmak) bilerek tekrarlanıyor. Hayal de bir ürün.</p>", 233, 8, { featured: true }),
    A("a-21", "s-crowns", "Uncle said the money's like the harmattan, it's dry", "c-dami",
      "<p>Harmattan, kasım ile mart arasında Sahra'dan Batı Afrika'ya esen kuru, tozlu rüzgâr. Paraya harmattan demek, birden gelip her şeyi kurutması ve yazdan önce gitmesi demek. \"Gone before July\" meteorolojik olarak tam isabet.</p>", 147, 6),
    A("a-22", "s-crowns", "King for a minute in a borrowed town", "c-marek",
      "<p>Kısa süreliğine kiralanmış şöhret. Taç kâğıttan, şehir başkasının, saltanat bir dakika.</p>", 62, 5),
    A("a-23", "s-crowns", "King for a minute in a borrowed town", "c-june",
      "<p>Bence kapanış bu dizeye cevap veriyor: \"Borrowed town / But it's mine now.\" Şarkı sahtekârlık hissinden sahiplenmeye geçiyor. Ödünç olan sonunda aidiyete dönüşüyor.</p>", 71, 2),
    A("a-24", "s-radio", "Highlife in the kitchen every single Saturday", "c-dami",
      "<p>Highlife, 20. yüzyılın ortasından Gana ve Nijerya'nın gitar öncülüğündeki popüler müziği. Cumartesi ayrıntısı önemli: Batı Afrika'da pek çok evde yemek ve temizlik günüdür, yani bu müzik ev emeğinin fon müziği.</p>", 98, 5),
    A("a-25", "s-toll", "I paid with my accent, I paid with my name", "c-sol",
      "<p>Görünmez geçiş ücretlerinin listesi: göçmenlerden konuşmalarını ve adlarını törpülemeleri istenir. Tanıdığım her çevirmen bunu ödedi.</p>", 119, 10),
    A("a-26", "s-north", "Carry the one I used to know", "c-wren",
      "<p>Aritmetik benzetmesi sonunda kendini açıyor: toplamadaki \"elde var bir\" (carry the one) bir insanı taşımaya dönüşüyor. O \"bir\", ışıktaki onca eksilmeden sonra hâlâ tutunduğu kişi.</p>", 92, 3, { featured: true }),
    A("a-27", "s-siesta", "Grandmother's fan is ticking out the minutes that are left", "c-sol",
      "<p>Tıkırdayan vantilatör evin saati ve sessizce ürkütücü. Büyükannenin zamanı sıcakta kelimenin tam anlamıyla savruluyor. Valensiya köylerinde öğleden sonra kepenkleri evleri gerçekten böyle seslendirir.</p>", 61, 9),
    A("a-28", "s-psalm", "Holy is the bus stop bench", "c-theo",
      "<p>Durak bankı birçok mahallede meydana en yakın şey. Ona kutsal demek, kıtadaki mutluluk duası yapısını yankılıyor.</p>", 0, 0, { status: "pending", h: 3 }),
    A("a-29", "s-orbit", "Gravity is holding hands", "c-anon",
      "<p>Buradaki yerçekimi, hiç yakınlaşmasalar da bırakmayı reddeden iki insan.</p>", 0, 0, { status: "pending", h: 7 }),
    A("a-30", "s-static", "Love me till the battery's dead", "c-anon",
      "<p>GERÇEK ANLAMI kanalımda!!! profildeki linke bak, free followers</p>", 0, 1, { status: "flagged" }),
    A("a-31", "s-small", "Nothing's over yet", "c-anon",
      "<p>bu şarkı üzücü</p>", 0, 4, { status: "rejected" })
  ];

  const R = (id, songId, annotationId, author, body, days, votes = 0, status = "visible") =>
    ({ id, songId, annotationId, author, body, createdAt: ago(days, 2), votes, status });
  const replies = [
    R("r-01", "s-salt", "a-01", "June Halpern", "O \"yours and mine\" dönüşü beni her seferinde yakalıyor. İki kardeşten aynı anda zorla alınmış bir itiraf gibi.", 38, 12),
    R("r-02", "s-salt", "a-01", "Marek Lind", "Katılıyorum, kayıtta armoni tam o dizede ayrılıyor. Ada \"yours\"u, Caleb \"mine\"ı alıyor.", 36, 18),
    R("r-03", "s-salt", "a-02", "Iris Okafor", "Su testinden haberim yoktu. Harika bir ayrıntı, teşekkürler.", 30, 6),
    R("r-04", "s-glass", "a-08", "Sol Ferrer", "Felemenkçede \"glashelder\" apaçık demek. Acaba başlık buna bilerek mi gönderme yapıyor?", 20, 21),
    R("r-05", "s-glass", "a-08", "İsimsiz dinleyici", "Şarkıyı bana oturtan yorum bu oldu.", 18, 4),
    R("r-06", "s-crowns", "a-20", "Theo Brandt", "\"Sell\" tekrarı çok tutumlu. Tek dizede iki kuşak.", 6, 9),
    R("r-07", "s-crowns", "a-20", "Wren Castellane", "Bunu okuyunca yol kenarındaki tezgâhı çizdim. Bağlam için teşekkürler.", 4, 5),
    R("r-08", "s-crowns", "a-23", "Dami Oyelaran", "Evet, hatta daha ileri gideyim: kayıtta \"mine now\" rap'le değil konuşarak söyleniyor. Bir ilan bu.", 1, 7),
    R("r-09", "s-signal", "a-17", "Marek Lind", "Łódź'da da aynı. Saat kuleleri kaldı, gerisi daire oldu.", 40, 11),
    R("r-10", "s-porch", "a-16", "June Halpern", "İlk duyduğumda kahkaha attım. Sonra içime oturdu.", 25, 8),
    R("r-11", "s-static", "a-12", "İsimsiz dinleyici", "bedava konser bileti için tıkla www.totally-real-tix.biz", 2, 0, "flagged"),
    R("r-12", "s-bloom", null, "Sol Ferrer", "Yasemin dizesinin belirli birinden esinlendiğini bilen var mı? Röportajlarda büyükannesinden çok bahsediyor.", 9, 6),
    R("r-13", "s-bloom", null, "Dami Oyelaran", "Bir radyo röportajında büyükannesinin Fruitvale'de arka bahçede fidanlık işlettiğini söylemişti. Yani evet, gayet gerçek.", 8, 10),
    R("r-14", "s-glass", null, "Marek Lind", "Girişteki \"Forecast says clear\", Hollanda'daki bir hava durumu yayınından alınıp %40 yavaşlatılmış.", 12, 15),
    R("r-15", "s-crowns", null, "June Halpern", "Girişteki Lewisham hattı gerçek Overground güzergâhına mı gönderme?", 3, 3),
    R("r-16", "s-crowns", null, "Kiro fan", "o DLR, Overground değil", 2, 5),
    R("r-17", "s-north", "a-26", "Iris Okafor", "Buradaki en sessizce yıkıcı yorumlardan biri.", 2, 4)
  ];

  const collections = [
    { id: "col-inherit", title: "Miras üzerine şarkılar", description: "Kuyular, radyolar, tarifler ve hesap defterleri: ailelerin bilerek ya da bilmeyerek devrettikleri.", songIds: ["s-salt", "s-radio", "s-bloom", "s-wheat"] },
    { id: "col-night", title: "Mesai sonrası", description: "Evin bir gemiye dönüştüğü küçük saatler için sakin şarkılar.", songIds: ["s-small", "s-north", "s-porch", "s-orbit"] },
    { id: "col-cities", title: "Bir kasabanın bedeli", description: "Gişeler, toplu konutlar ve ödünç taçlar. Ait olmanın bedelini kimin ödediğine dair şarkılar.", songIds: ["s-signal", "s-toll", "s-psalm", "s-crowns"] }
  ];

  return {
    version: 4,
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
      { key: "home", label: "Ana sayfa", visible: true },
      { key: "discover", label: "Keşfet", visible: true },
      { key: "artists", label: "Sanatçılar", visible: true },
      { key: "songs", label: "Şarkılar", visible: true },
      { key: "albums", label: "Albümler", visible: true },
      { key: "meanings", label: "Sözler ve Anlamlar", visible: true },
      { key: "community", label: "Topluluk", visible: true }
    ],
    settings: {
      title: "stamped",
      description: "Şarkı sözlerinin ve onları okumanın pek çok yolunun bağımsız arşivi.",
      accent: "#7A000C",
      requireApproval: false,
      allowAnonymous: true,
      defaultName: "İsimsiz dinleyici",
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
