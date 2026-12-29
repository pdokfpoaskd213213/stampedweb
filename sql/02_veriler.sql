-- stamped · örnek (kurgusal) veriler. 01_tablolar.sql'den sonra çalıştırın.
-- Tekrar çalıştırmak zarar vermez: var olan kayıtlar atlanır.

begin;

insert into public.genres (id, name) values
  ('g-folk', 'Indie Folk'),
  ('g-artpop', 'Art Pop'),
  ('g-rnb', 'R&B / Soul'),
  ('g-postpunk', 'Post-Punk'),
  ('g-hiphop', 'Hip-Hop'),
  ('g-ambient', 'Ambient'),
  ('g-latalt', 'Latin Alternative'),
  ('g-electronic', 'Electronic')
on conflict do nothing;

insert into public.contributors (id, name, role, bio, color, joined) values
  ('c-iris', 'Iris Okafor', 'Editor', 'Teaches comparative literature; writes about water imagery in songwriting.', '#7A000C', now() - interval '53568000 seconds'),
  ('c-marek', 'Marek Lind', 'Contributor', 'Sound engineer in Gdańsk. Reads lyrics like circuit diagrams.', '#2B4C7E', now() - interval '35424000 seconds'),
  ('c-june', 'June Halpern', 'Contributor', 'Poet, night-shift nurse, collector of bridge sections.', '#2F6B4F', now() - interval '25920000 seconds'),
  ('c-dami', 'Dami Oyelaran', 'Editor', 'Grew up between Ibadan and Peckham. Annotates Afro-diasporic music.', '#A86A12', now() - interval '44064000 seconds'),
  ('c-sol', 'Sol Ferrer', 'Contributor', 'Valencian translator. Cares about the space between languages.', '#7A3B69', now() - interval '19008000 seconds'),
  ('c-wren', 'Wren Castellane', 'Contributor', 'Illustrator who sketches every song she annotates.', '#3A5A40', now() - interval '13824000 seconds'),
  ('c-theo', 'Theo Brandt', 'Contributor', 'Labour historian from Sheffield. Post-punk lifer.', '#45413A', now() - interval '32832000 seconds'),
  ('c-anon', 'Anonymous listener', 'Visitor', 'Contributions made without a display name.', '#7E786C', now() - interval '77760000 seconds')
on conflict do nothing;

insert into public.artists (id, name, slug, genre_ids, location, featured, status, image, bio, about, created_at) values
  ('ar-hollow', 'Hollow Orchard', 'hollow-orchard', array['g-folk'], 'Duluth, Minnesota', true, 'published', '', 'Siblings Ada and Caleb Rusk write close-harmony songs about inheritance, weather, and the things farm families never say out loud.', 'Hollow Orchard began in a converted grain shed outside Duluth, where Ada and Caleb Rusk recorded their first EP on a borrowed four-track during the winter their family sold the last of its orchard land.

Their songs are built from close two-part harmony, fingerpicked guitar and the occasional pump organ. Critics have compared their writing to oral history: every verse seems to come with a ledger of who owed what to whom.

Salt in the Well, their second album, was recorded live to tape over eleven days and remains the most annotated folk record in the Marginalia archive.', now() - interval '34560000 seconds'),
  ('ar-nadia', 'Nadia Vos', 'nadia-vos', array['g-artpop','g-electronic'], 'Rotterdam, Netherlands', true, 'published', '', 'Producer and vocalist making brittle, glassy art pop about visibility, surveillance and soft-spoken rebellion.', 'Nadia Vos trained as a glassblower before she ever owned a synthesizer, and the sound of her records carries that history: chimes, resonant bowls and processed window panes sit beneath her pitched-down vocals.

Glass Weather, her debut album, was written in a rented studio overlooking the Maas. It treats transparency as both a weather system and a social condition, and its title track became an unlikely anthem for people tired of being looked at.', now() - interval '27648000 seconds'),
  ('ar-teo', 'Teo Marisol', 'teo-marisol', array['g-rnb'], 'Oakland, California', true, 'published', '', 'Soul singer and gardener whose slow-burning songs are about patience, late starts and the dignity of growing up on your own schedule.', 'Teo Marisol worked for nearly a decade at a community nursery in East Oakland before releasing music. Plant metaphors are not decoration in his writing; they are a working vocabulary.

Late Bloom was produced with a small live band in a single room, keeping the bleed between microphones as part of the sound.', now() - interval '44064000 seconds'),
  ('ar-quiet', 'The Quiet Engines', 'the-quiet-engines', array['g-postpunk'], 'Leeds, England', false, 'published', '', 'Four-piece post-punk band chronicling deindustrialised Yorkshire with wiry guitars and plain-spoken anger.', 'The Quiet Engines formed in a social club above a closed textile mill. Their lyrics read like dispatches: bus routes, redundancy letters, the smell of the river after rain.

Signal Fires is their most direct record, a set of short songs about communities that keep the lights on for each other when nobody else will.', now() - interval '60480000 seconds'),
  ('ar-kiro', 'Kiro Adeyemi', 'kiro-adeyemi', array['g-hiphop'], 'Lagos / London', true, 'published', '', 'Rapper and producer splitting his life and his verses between Lagos and South London.', 'Kiro Adeyemi raps in English, Yoruba and Pidgin, often in the same bar. His productions sample highlife records from his mother''s collection, chopped into loops that sit somewhere between nostalgia and argument.

Paper Crowns is a record about borrowed status: what it costs to be celebrated in a place that still asks where you are really from.', now() - interval '7776000 seconds'),
  ('ar-lumen', 'Lumen Halloway', 'lumen-halloway', array['g-ambient'], 'Tromsø, Norway', false, 'published', '', 'Ambient songwriter recording near the Arctic Circle; songs measured in breaths rather than bars.', 'Lumen Halloway records almost exclusively during the polar night, using a church harmonium, field recordings of sea ice and a voice kept just above a whisper.

Her singles are released without albums, one at a time, the way letters arrive.', now() - interval '3456000 seconds'),
  ('ar-saffron', 'Saffron Aldea', 'saffron-aldea', array['g-latalt'], 'Valencia, Spain', false, 'published', '', 'Latin alternative songwriter writing heat-struck songs about citrus country, family and leaving.', 'Saffron Aldea grew up in an orange-farming village south of Valencia. Her music mixes nylon-string guitar with tape-saturated drum machines and lyrics that drift between English and Valencian.

Citrus & Smoke documents the long summers of her childhood and the friends who left for cities that never quite became home.', now() - interval '12960000 seconds')
on conflict do nothing;

insert into public.albums (id, artist_id, title, artwork, release_date, genre_ids, status, song_ids, description, created_at) values
  ('al-salt', 'ar-hollow', 'Salt in the Well', '', '2023-03-17', array['g-folk'], 'published', array['s-salt','s-lantern','s-wheat'], 'Recorded live to tape over eleven days in a grain shed, the Rusk siblings'' second album is a family history told through water, weather and debt.', now() - interval '32832000 seconds'),
  ('al-glass', 'ar-nadia', 'Glass Weather', '', '2024-05-03', array['g-artpop','g-electronic'], 'published', array['s-glass','s-static','s-orbit'], 'Nadia Vos''s debut uses resonant glass and processed windows to build a pop record about being seen, and choosing what to show.', now() - interval '25056000 seconds'),
  ('al-bloom', 'ar-teo', 'Late Bloom', '', '2022-09-09', array['g-rnb'], 'published', array['s-bloom','s-porch'], 'A one-room soul record about patience, porch lights and growing on your own schedule.', now() - interval '41472000 seconds'),
  ('al-signal', 'ar-quiet', 'Signal Fires', '', '2021-10-22', array['g-postpunk'], 'published', array['s-signal','s-psalm'], 'Short, furious songs from a Yorkshire band about towns that keep their own lights on.', now() - interval '59616000 seconds'),
  ('al-paper', 'ar-kiro', 'Paper Crowns', '', '2025-11-14', array['g-hiphop'], 'published', array['s-crowns','s-radio','s-toll'], 'Kiro Adeyemi''s debut album chops his mother''s highlife records into a meditation on borrowed status and the price of belonging.', now() - interval '2764800 seconds'),
  ('al-citrus', 'ar-saffron', 'Citrus & Smoke', '', '2024-07-26', array['g-latalt'], 'published', array['s-siesta','s-azahar'], 'Heat-struck songs from orange-farming country, about the friends who left and the grandmothers who stayed.', now() - interval '12096000 seconds')
on conflict do nothing;

insert into public.songs (id, artist_id, album_id, title, duration, release_date, genre_id, views, artwork, status, description, credits, lyrics_text, created_at) values
  ('s-salt', 'ar-hollow', 'al-salt', 'Salt in the Well', '3:58', '2023-03-17', 'g-folk', 18420, '', 'published', 'The album''s title track is a two-voice account of a family well, a lost orchard and the secrets a household agrees to keep.', '[{"role":"Written by","name":"Ada Rusk, Caleb Rusk"},{"role":"Produced by","name":"Caleb Rusk"},{"role":"Label","name":"Grain Shed Records"},{"role":"Recorded at","name":"The Shed, Duluth MN"}]'::jsonb, '[Verse 1]
My father dug this well the summer I was born
He said the water keeps whatever it is sworn
We dropped a penny in for every year we stayed
And listened for the echo that the dark ground made
[Chorus]
There''s salt in the well, salt in the well
Every secret that we buried, every lie we couldn''t tell
You can draw it up in buckets, you can pray it into wine
There''s salt in the well, and it''s yours and it''s mine
[Verse 2]
The orchard went to auction when the frost came early in
Mother kept the ledger, every loss a little sin
I learned to read the weather from the way she held her cup
Some things you don''t drown, love, you only cover up
[Bridge]
And if the rope breaks, let it break
I''ll lower down my hands
[Outro]
Salt in the well
Yours and mine', now() - interval '32832000 seconds'),
  ('s-lantern', 'ar-hollow', 'al-salt', 'Lanterns for the Ferryman', '4:21', '2023-03-17', 'g-folk', 9310, '', 'published', 'A break-up song staged on a riverbank, borrowing its imagery from crossing-over myths.', '[{"role":"Written by","name":"Ada Rusk"},{"role":"Produced by","name":"Caleb Rusk"},{"role":"Label","name":"Grain Shed Records"},{"role":"Recorded at","name":"The Shed, Duluth MN"}]'::jsonb, '[Verse 1]
Down by the river where the lantern-men stand
Counting out the coppers in the palm of each hand
I brought you a lantern made of paper and of pine
You said you''d cross over, but you wouldn''t cross the line
[Chorus]
Light one for the ferryman, light one for the shore
Light one for the version of me you don''t need anymore
The water doesn''t argue and the boat doesn''t wait
Light one for the ferryman, I''m already late
[Verse 2]
I kept your winter coat on the back of the door
It still remembers shoulders that it doesn''t hold no more
[Outro]
The water doesn''t argue
The water doesn''t wait', now() - interval '32832000 seconds'),
  ('s-wheat', 'ar-hollow', 'al-salt', 'Winter Wheat', '3:12', '2023-03-17', 'g-folk', 4120, '', 'published', 'A short hymn to dormancy, sung almost entirely in unison.', '[{"role":"Written by","name":"Caleb Rusk"},{"role":"Produced by","name":"Caleb Rusk"},{"role":"Label","name":"Grain Shed Records"},{"role":"Recorded at","name":"The Shed, Duluth MN"}]'::jsonb, '[Verse 1]
We plant it in October when the ground is going cold
It sleeps beneath the snow like something too afraid to fold
[Chorus]
Winter wheat, winter wheat
Grow where nobody can see
Winter wheat, winter wheat
Wait out the dark with me
[Verse 2]
Mama says that patience is a field you cannot rush
The loudest kind of growing happens underneath the hush', now() - interval '32832000 seconds'),
  ('s-glass', 'ar-nadia', 'al-glass', 'Glass Weather', '4:05', '2024-05-03', 'g-artpop', 22870, '', 'published', 'Built on samples of resonating window glass, the title track treats emotional transparency as a forecast nobody asked for.', '[{"role":"Written by","name":"Nadia Vos"},{"role":"Produced by","name":"Nadia Vos, Pieter Brands"},{"role":"Label","name":"Lichtval"},{"role":"Recorded at","name":"Maaskade Studio, Rotterdam"}]'::jsonb, '[Intro]
Forecast says clear
Forecast says clear
[Verse 1]
I live in a house where the windows are walls
Every neighbor a witness, every footstep recalls
I paint on a smile in the morning reflection
And it holds till the light finds a different direction
[Pre-Chorus]
Don''t throw stones, don''t throw stones
Not while I''m still made of this
[Chorus]
It''s glass weather, baby
Everything shows
Every crack in the ceiling
Every face that I chose
It''s glass weather, baby
Nowhere to hide
I can see you through me
You can see me inside
[Bridge]
Maybe breaking is the only way to breathe
Let it shatter, let the morning in', now() - interval '25056000 seconds'),
  ('s-static', 'ar-nadia', 'al-glass', 'Static Saints', '3:31', '2024-05-03', 'g-electronic', 11240, '', 'published', 'A choral pop song about screens as devotional objects.', '[{"role":"Written by","name":"Nadia Vos"},{"role":"Produced by","name":"Nadia Vos"},{"role":"Label","name":"Lichtval"},{"role":"Recorded at","name":"Maaskade Studio, Rotterdam"}]'::jsonb, '[Verse 1]
Television priest in the corner of the room
Blue light blessing every bedroom into bloom
We kneel at the screen with our thumbs pressed in prayer
Refreshing for a god who is never quite there
[Chorus]
Static saints, static saints
Halo made of signal fade
Static saints, static saints
Love me till the battery''s dead
[Verse 2]
Scroll through the gospel of strangers at night
Everyone glowing, nobody bright
[Outro]
Nobody bright', now() - interval '25056000 seconds'),
  ('s-orbit', 'ar-nadia', 'al-glass', 'Low Orbit', '3:47', '2024-05-03', 'g-artpop', 8020, '', 'published', 'A love song told from the point of view of a satellite that can neither leave nor land.', '[{"role":"Written by","name":"Nadia Vos"},{"role":"Produced by","name":"Pieter Brands"},{"role":"Label","name":"Lichtval"},{"role":"Recorded at","name":"Maaskade Studio, Rotterdam"}]'::jsonb, '[Verse 1]
You said I''m a satellite circling your name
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
Or let me drift where I began', now() - interval '25056000 seconds'),
  ('s-bloom', 'ar-teo', 'al-bloom', 'Late Bloom', '3:40', '2022-09-09', 'g-rnb', 15630, '', 'published', 'Teo Marisol''s signature song, a gentle refusal to measure a life against anybody else''s timeline.', '[{"role":"Written by","name":"Teo Marisol"},{"role":"Produced by","name":"Lena Oduya"},{"role":"Label","name":"Nightjar Soul"},{"role":"Recorded at","name":"Room 4, Oakland CA"}]'::jsonb, '[Verse 1]
Twenty-nine and still I''m learning how to water my own name
Everybody round me blossomed early, I was late to the game
Grandma said the jasmine only opens after dark
Some of us were built to glow, not built to make a spark
[Chorus]
I''m a late bloom, late bloom
Open slow in a quiet room
Don''t you rush me, don''t you prune
I''ll be flowers by the end of June
[Verse 2]
Used to measure my whole life against the timeline on my phone
Now I''m sitting with the seed and finally leaving it alone
[Outro]
Late bloom
Still blooming', now() - interval '41472000 seconds'),
  ('s-porch', 'ar-teo', 'al-bloom', 'Porch Light Theory', '4:02', '2022-09-09', 'g-rnb', 7740, '', 'published', 'A wry slow jam about waiting up, with one of the funniest lines on the record.', '[{"role":"Written by","name":"Teo Marisol"},{"role":"Produced by","name":"Lena Oduya"},{"role":"Label","name":"Nightjar Soul"},{"role":"Recorded at","name":"Room 4, Oakland CA"}]'::jsonb, '[Verse 1]
I leave the porch light on, call it theory, call it hope
If you''re coming home tonight you won''t be fumbling for the rope
Moths are writing letters in the circle of the glow
Every one of them says something that I already know
[Chorus]
Porch light theory, porch light theory
If I keep it burning, you''ll find me
Porch light theory, porch light theory
Electric bill says I''m still lonely
[Bridge]
And the neighbors think I''m crazy
But the neighbors never waited up for anyone', now() - interval '41472000 seconds'),
  ('s-signal', 'ar-quiet', 'al-signal', 'Signal Fires', '3:22', '2021-10-22', 'g-postpunk', 10980, '', 'published', 'Two-chord fury about deindustrialised Yorkshire and the people who refuse to be pitied.', '[{"role":"Written by","name":"The Quiet Engines"},{"role":"Produced by","name":"Hattie Moss"},{"role":"Label","name":"Mill Lane"},{"role":"Recorded at","name":"Chapel Studios, Leeds"}]'::jsonb, '[Verse 1]
On the hills above the motorway they''re burning tyres again
Black smoke spelling out the names of all the jobless men
Factory clock still running though the factory is gone
Ticking out a shift that nobody clocks on
[Chorus]
Signal fires, signal fires
Can you see us from the city
Signal fires, signal fires
We don''t want your pity
[Verse 2]
My brother kept his overalls folded on the chair
Like a flag you never lower when there''s nothing flying there
[Outro]
We don''t want your pity
We want the lights back on', now() - interval '59616000 seconds'),
  ('s-psalm', 'ar-quiet', 'al-signal', 'Concrete Psalm', '2:58', '2021-10-22', 'g-postpunk', 5120, '', 'published', 'Beatitudes for tower blocks, underpasses and bus stop benches.', '[{"role":"Written by","name":"The Quiet Engines"},{"role":"Produced by","name":"Hattie Moss"},{"role":"Label","name":"Mill Lane"},{"role":"Recorded at","name":"Chapel Studios, Leeds"}]'::jsonb, '[Verse 1]
Blessed are the tower blocks for they shall reach the sky
Blessed are the lift shafts where the pigeons learn to fly
[Chorus]
Concrete psalm, concrete psalm
Sing it with your fists unclenched
Concrete psalm, concrete psalm
Holy is the bus stop bench
[Verse 2]
Graffiti on the underpass reads like scripture in the rain
Someone wrote we were here and someone wrote it once again', now() - interval '59616000 seconds'),
  ('s-crowns', 'ar-kiro', 'al-paper', 'Paper Crowns', '3:36', '2025-11-14', 'g-hiphop', 26410, '', 'published', 'The title track of Kiro Adeyemi''s debut weighs fame in London against everything it took to get there from Lagos.', '[{"role":"Written by","name":"Kiro Adeyemi"},{"role":"Produced by","name":"Kiro Adeyemi, Tobi Lane"},{"role":"Label","name":"Harmattan House"},{"role":"Recorded at","name":"Deptford Works, London"}]'::jsonb, '[Intro]
Yeah, Lagos to the Lewisham line
[Verse 1]
Mama sold akara so I could sell a dream
Now they want a picture of the boy behind the screen
Crown made out of paper, I been folding it with care
Every edge a lesson from the nights I wasn''t there
[Chorus]
Paper crowns, paper crowns
Wear ''em till the rain comes down
Paper crowns, paper crowns
King for a minute in a borrowed town
[Verse 2]
Uncle said the money''s like the harmattan, it''s dry
Blows in from the desert and it''s gone before July
I don''t need a throne, I need a table with a chair
For everyone who carried me when nobody was there
[Outro]
Borrowed town
But it''s mine now', now() - interval '2764800 seconds'),
  ('s-radio', 'ar-kiro', 'al-paper', 'Mama''s Radio', '3:54', '2025-11-14', 'g-hiphop', 12900, '', 'published', 'Built around a looped highlife guitar from his mother''s records; a love letter to the one possession that moved with them.', '[{"role":"Written by","name":"Kiro Adeyemi"},{"role":"Produced by","name":"Tobi Lane"},{"role":"Label","name":"Harmattan House"},{"role":"Recorded at","name":"Deptford Works, London"}]'::jsonb, '[Verse 1]
Mama''s radio was tuned to stations far away
Highlife in the kitchen every single Saturday
She would dance between the onions and the pot of jollof rice
Said a song can make a small room feel like paradise
[Chorus]
Turn it up, turn it up
Mama''s radio
Static in the speaker but the rhythm doesn''t go
Turn it up, turn it up
Every flat we called a home
Mama''s radio was the one thing we could always own
[Verse 2]
Now I''m in a studio with faders by the score
Chasing down the frequency she found on that kitchen floor
[Outro]
Mama, can you hear me
On the radio', now() - interval '2764800 seconds'),
  ('s-toll', 'ar-kiro', 'al-paper', 'Tollgate', '2:49', '2025-11-14', 'g-hiphop', 6210, '', 'published', 'A short, sharp track about the hidden costs of crossing borders.', '[{"role":"Written by","name":"Kiro Adeyemi"},{"role":"Produced by","name":"Kiro Adeyemi"},{"role":"Label","name":"Harmattan House"},{"role":"Recorded at","name":"Deptford Works, London"}]'::jsonb, '[Verse 1]
Every road to somewhere got a man with an open hand
Pay to cross the river, pay to stand upon the land
[Chorus]
Tollgate, tollgate
How much is the way
Tollgate, tollgate
Everybody''s got to pay
[Verse 2]
I paid with my accent, I paid with my name
Paid with every version that they told me was a shame
[Bridge]
One day I''ll build a road
And leave the barrier up', now() - interval '2764800 seconds'),
  ('s-north', 'ar-lumen', null, 'Northern Arithmetic', '5:12', '2025-12-01', 'g-ambient', 4830, '', 'published', 'A standalone single recorded during the polar night, counting light the way other songs count money.', '[{"role":"Written by","name":"Lumen Halloway"},{"role":"Produced by","name":"Lumen Halloway"},{"role":"Label","name":"Self-released"},{"role":"Recorded at","name":"Elvebakken Church, Tromsø"}]'::jsonb, '[Verse 1]
Twenty hours of darkness, four hours of grey
I count what the sun owes me, she never repays
[Chorus]
Northern arithmetic
Subtract the light, add the snow
Northern arithmetic
Carry the one I used to know
[Verse 2]
The kettle, the candle, the letters unsent
I''ve done all the math on the years that we spent
[Outro]
Carry the one
Carry the one', now() - interval '1296000 seconds'),
  ('s-small', 'ar-lumen', null, 'Small Hours', '4:44', '2024-11-20', 'g-ambient', 3190, '', 'published', 'A whispered song about rehearsing conversations at night.', '[{"role":"Written by","name":"Lumen Halloway"},{"role":"Produced by","name":"Lumen Halloway"},{"role":"Label","name":"Self-released"},{"role":"Recorded at","name":"Home recording, Tromsø"}]'::jsonb, '[Verse 1]
In the small hours the house is a ship
Every floorboard creaks like a sail
[Chorus]
Small hours, small hours
Hold me like a held breath
Small hours, small hours
Nothing''s over yet
[Verse 2]
I''ve been rehearsing what I''ll say to you in daylight
Most of it dissolves before the dawn, the rest I write', now() - interval '5184000 seconds'),
  ('s-siesta', 'ar-saffron', 'al-citrus', 'Siesta Fever', '3:29', '2024-07-26', 'g-latalt', 9020, '', 'published', 'A heat-struck afternoon in a shuttered town, and the boy who swam away from it.', '[{"role":"Written by","name":"Saffron Aldea"},{"role":"Produced by","name":"Jordi Mas"},{"role":"Label","name":"Taronja Discos"},{"role":"Recorded at","name":"Estudi Rec, Sueca"}]'::jsonb, '[Verse 1]
Shutters closed at two o''clock, the city holds its breath
Grandmother''s fan is ticking out the minutes that are left
Oranges are sleeping in a bowl upon the sill
Everything is moving but the afternoon is still
[Chorus]
Siesta fever, siesta fever
Heat like a hand on my chest
Siesta fever, siesta fever
Nobody here gets any rest
[Verse 2]
Dreaming of a boy who swam the harbor every June
Now he''s in an office in a city with no moon
[Outro]
Nobody rests
Nobody rests', now() - interval '12096000 seconds'),
  ('s-azahar', 'ar-saffron', 'al-citrus', 'Azahar', '2:51', '2024-07-26', 'g-latalt', 3880, '', 'published', 'Named for orange blossom; a two-minute drive through the night with the windows down.', '[{"role":"Written by","name":"Saffron Aldea"},{"role":"Produced by","name":"Jordi Mas"},{"role":"Label","name":"Taronja Discos"},{"role":"Recorded at","name":"Estudi Rec, Sueca"}]'::jsonb, '[Verse 1]
Orange blossom on the windscreen of the car
I drove all night to tell you where the flowers are
[Chorus]
Azahar, azahar
I can smell it on the coat you left
Azahar, azahar
Sweetest thing is what is kept', now() - interval '691200 seconds')
on conflict do nothing;

insert into public.annotations (id, song_id, selected_lyric, start_index, end_index, content, contributor_id, votes, status, featured, refs, created_at) values
  ('a-01', 's-salt', 'There''s salt in the well, salt in the well', 39, 47, '<p>Salt does two opposite things at once: it <strong>preserves</strong> and it <strong>poisons</strong>. The chorus treats family secrets the same way. Keeping them is what holds the household together, and it is also what makes the water undrinkable.</p><p>Notice that the line refuses to say whose salt it is until the very end of the chorus: "yours and mine". Nobody in this family gets to be innocent.</p>', 'c-iris', 214, 'approved', true, '{}', now() - interval '3542400 seconds'),
  ('a-02', 's-salt', 'There''s salt in the well, salt in the well', 39, 47, '<p>A more literal reading: wells across northern Minnesota have been going brackish from road-salt runoff for decades. Caleb Rusk has mentioned in interviews that their family well actually failed a water test the year the orchard was sold.</p><p>So the metaphor grows out of a real, chemical loss, which makes it hit harder rather than softer.</p>', 'c-marek', 96, 'approved', false, array['https://example.org/minnesota-groundwater-chloride'], now() - interval '2851200 seconds'),
  ('a-03', 's-salt', 'Some things you don''t drown, love, you only cover up', 115, 124, '<p>This is the mother''s philosophy, learned by watching her hold a cup. Grief in this house isn''t drowned (done away with) but <em>covered</em>, the way you''d cover a well. Still there, still deep, just out of sight.</p>', 'c-june', 131, 'approved', false, '{}', now() - interval '1036800 seconds'),
  ('a-04', 's-salt', 'We dropped a penny in for every year we stayed', 19, 28, '<p>A wishing well turned into an accounting system. Each coin is a year, and the narrator is counting how long the family held on. It quietly sets up the ledger the mother keeps in verse two.</p>', 'c-wren', 58, 'approved', false, '{}', now() - interval '518400 seconds'),
  ('a-05', 's-lantern', 'Light one for the version of me you don''t need anymore', 50, 60, '<p>The most generous line on the album. Instead of mourning the relationship, the narrator holds a small funeral for the <em>self</em> who existed inside it. It''s a break-up song where the person you lose is partly you.</p>', 'c-june', 188, 'approved', true, '{}', now() - interval '1641600 seconds'),
  ('a-06', 's-lantern', 'Light one for the version of me you don''t need anymore', 50, 60, '<p>I read this one as being about recovery rather than romance. The ferryman carries you across, but only if you leave something behind. The old version of yourself is the toll.</p><blockquote>You said you''d cross over, but you wouldn''t cross the line</blockquote><p>The other person wouldn''t make that crossing.</p>', 'c-sol', 74, 'approved', false, '{}', now() - interval '777600 seconds'),
  ('a-07', 's-lantern', 'It still remembers shoulders that it doesn''t hold no more', 89, 98, '<p>The double negative ("doesn''t hold no more") is a deliberate move into regional speech. The polished narrator slips at exactly the moment the coat, the most physical detail in the song, appears.</p>', 'c-theo', 42, 'approved', false, '{}', now() - interval '345600 seconds'),
  ('a-08', 's-glass', 'It''s glass weather, baby
Everything shows', 55, 60, '<p>"Glass weather" isn''t a real meteorological term; Vos made it up. It describes a climate of total visibility. Read alongside the verse''s house "where the windows are walls", it is hard not to think of living online, where every crack is public.</p>', 'c-iris', 241, 'approved', true, '{}', now() - interval '1900800 seconds'),
  ('a-09', 's-glass', 'It''s glass weather, baby
Everything shows', 55, 60, '<p>I hear this as a song about a relationship where you''re <em>known</em> too well. Not surveillance but intimacy at its most exposing. "I can see you through me" suggests two people who have become each other''s windows.</p>', 'c-wren', 102, 'approved', false, '{}', now() - interval '1209600 seconds'),
  ('a-10', 's-glass', 'Don''t throw stones, don''t throw stones', 42, 47, '<p>The obvious proverb (people in glass houses...) is flipped. Here the narrator isn''t warning a hypocrite; she''s begging. "Not while I''m still made of this" makes her the glass.</p>', 'c-marek', 67, 'approved', false, '{}', now() - interval '259200 seconds'),
  ('a-11', 's-glass', 'Maybe breaking is the only way to breathe', 89, 96, '<p>The bridge is the only place in the song where the glass is allowed to break, and it''s framed as relief rather than catastrophe. The final line, "let the morning in", turns damage into ventilation.</p>', 'c-sol', 55, 'approved', false, '{}', now() - interval '172800 seconds'),
  ('a-12', 's-static', 'Refreshing for a god who is never quite there', 26, 34, '<p>"Refreshing" does double duty: the pull-to-refresh gesture and the religious idea of spiritual refreshment. The god never arrives because the feed is designed never to finish.</p>', 'c-theo', 159, 'approved', true, '{}', now() - interval '2332800 seconds'),
  ('a-13', 's-orbit', 'Close enough to burn up, far enough to stay the same', 8, 18, '<p>Orbit as the perfect metaphor for a relationship stuck at a safe distance. Closer and you''d burn up on re-entry. Further away and you''d drift off. So nothing changes, forever.</p>', 'c-june', 88, 'approved', false, '{}', now() - interval '1468800 seconds'),
  ('a-14', 's-bloom', 'Grandma said the jasmine only opens after dark', 22, 29, '<p>Night-blooming jasmine (<em>Cestrum nocturnum</em>) really does release its scent at night. Marisol worked at a plant nursery for years, so this is botany used as reassurance: some people come into themselves when everyone else has gone to sleep.</p>', 'c-dami', 121, 'approved', false, '{}', now() - interval '2073600 seconds'),
  ('a-15', 's-bloom', 'Used to measure my whole life against the timeline on my phone', 70, 81, '<p>"Timeline" is doing two jobs: the social-media feed and the life milestones everyone is supposed to hit by a certain age. The song''s cure is very low-tech: sitting with a seed.</p>', 'c-wren', 64, 'approved', false, '{}', now() - interval '604800 seconds'),
  ('a-16', 's-porch', 'Electric bill says I''m still lonely', 64, 69, '<p>A perfect piece of bathos. After a chorus of romantic theory, the evidence turns out to be the utility bill. Leaving a light on all night isn''t free, and neither is hope.</p>', 'c-marek', 143, 'approved', false, '{}', now() - interval '2592000 seconds'),
  ('a-17', 's-signal', 'Factory clock still running though the factory is gone', 21, 29, '<p>Plenty of mills in West Yorkshire were demolished but left their clock towers standing as "heritage". The image is of a town still keeping industrial time without the industry. The shift is still announced, but nobody clocks on.</p>', 'c-theo', 176, 'approved', true, '{}', now() - interval '3888000 seconds'),
  ('a-18', 's-signal', 'Factory clock still running though the factory is gone', 21, 29, '<p>An alternative reading: the factory is a father. Verse two''s brother folding overalls points to a family still living to the rhythm of someone who isn''t there anymore. The clock is grief that won''t stop on schedule.</p>', 'c-iris', 81, 'approved', false, '{}', now() - interval '1814400 seconds'),
  ('a-19', 's-signal', 'Like a flag you never lower when there''s nothing flying there', 67, 77, '<p>A flag at half-mast for something that never had a flag. The overalls are folded with ceremonial care, though there''s no work left to honour.</p>', 'c-sol', 49, 'approved', false, '{}', now() - interval '950400 seconds'),
  ('a-20', 's-crowns', 'Mama sold akara so I could sell a dream', 6, 14, '<p>Akara are fried bean cakes, a staple Lagos street breakfast often sold by women from roadside stalls. The line sets two economies side by side: his mother''s real, daily trade and his own uncertain one. <strong>Sell</strong> repeats on purpose. The dream is product too.</p>', 'c-dami', 233, 'approved', true, '{}', now() - interval '691200 seconds'),
  ('a-21', 's-crowns', 'Uncle said the money''s like the harmattan, it''s dry', 70, 78, '<p>The harmattan is the dry, dusty trade wind that blows from the Sahara across West Africa between November and March. Calling money a harmattan means it arrives in a rush, dries everything out, and leaves before summer. "Gone before July" is meteorologically exact.</p>', 'c-dami', 147, 'approved', false, '{}', now() - interval '518400 seconds'),
  ('a-22', 's-crowns', 'King for a minute in a borrowed town', 62, 69, '<p>Fame as a short-term rental. The crown is paper, the town belongs to someone else, and the reign lasts a minute.</p>', 'c-marek', 62, 'approved', false, '{}', now() - interval '432000 seconds'),
  ('a-23', 's-crowns', 'King for a minute in a borrowed town', 62, 69, '<p>I think the outro answers this line: "Borrowed town / But it''s mine now." The song moves from impostor syndrome to ownership. The borrowing becomes belonging by the end.</p>', 'c-june', 71, 'approved', false, '{}', now() - interval '172800 seconds'),
  ('a-24', 's-radio', 'Highlife in the kitchen every single Saturday', 8, 14, '<p>Highlife is the guitar-led popular music of Ghana and Nigeria from the mid-20th century. The detail of Saturdays matters: in many West African households that''s the cooking-and-cleaning day, so this music is the soundtrack of domestic labour.</p>', 'c-dami', 98, 'approved', false, '{}', now() - interval '432000 seconds'),
  ('a-25', 's-toll', 'I paid with my accent, I paid with my name', 35, 44, '<p>A list of invisible tolls, the ways migrants are asked to sand down how they sound and what they''re called. Every translator I know has paid this one.</p>', 'c-sol', 119, 'approved', false, '{}', now() - interval '864000 seconds'),
  ('a-26', 's-north', 'Carry the one I used to know', 28, 34, '<p>The arithmetic metaphor finally reveals itself: "carry the one" from long addition becomes carrying a person. The one is somebody she still holds onto after all the subtraction of light.</p>', 'c-wren', 92, 'approved', true, '{}', now() - interval '259200 seconds'),
  ('a-27', 's-siesta', 'Grandmother''s fan is ticking out the minutes that are left', 10, 19, '<p>The ticking fan is a domestic clock, and a quietly morbid one. The grandmother''s time is literally being fanned away in the heat. In Valencian villages, the afternoon shutters really do make houses sound like this.</p>', 'c-sol', 61, 'approved', false, '{}', now() - interval '777600 seconds'),
  ('a-28', 's-psalm', 'Holy is the bus stop bench', 36, 41, '<p>The bus stop bench is the closest thing many estates have to a public square. Calling it holy echoes the Beatitudes structure of the verse.</p>', 'c-theo', 0, 'pending', false, '{}', now() - interval '10800 seconds'),
  ('a-29', 's-orbit', 'Gravity is holding hands', 32, 35, '<p>Gravity here is just two people refusing to let go, even when they never get closer.</p>', 'c-anon', 0, 'pending', false, '{}', now() - interval '25200 seconds'),
  ('a-30', 's-static', 'Love me till the battery''s dead', 48, 53, '<p>THE REAL MEANING is on my channel!!! link in bio, free followers</p>', 'c-anon', 0, 'flagged', false, '{}', now() - interval '86400 seconds'),
  ('a-31', 's-small', 'Nothing''s over yet', 29, 31, '<p>this song is sad</p>', 'c-anon', 0, 'rejected', false, '{}', now() - interval '345600 seconds')
on conflict do nothing;

insert into public.replies (id, song_id, annotation_id, author, body, votes, status, created_at) values
  ('r-01', 's-salt', 'a-01', 'June Halpern', 'The "yours and mine" turn always gets me. It reads like a confession forced out of both siblings at once.', 12, 'visible', now() - interval '3290400 seconds'),
  ('r-02', 's-salt', 'a-01', 'Marek Lind', 'Agree, and the harmony splits on exactly that line in the recording. Ada takes "yours", Caleb takes "mine".', 18, 'visible', now() - interval '3117600 seconds'),
  ('r-03', 's-salt', 'a-02', 'Iris Okafor', 'Didn''t know about the water test. That''s a fantastic detail, thank you.', 6, 'visible', now() - interval '2599200 seconds'),
  ('r-04', 's-glass', 'a-08', 'Sol Ferrer', 'In Dutch "glashelder" means crystal clear. I wonder if the title is a deliberate play on that.', 21, 'visible', now() - interval '1735200 seconds'),
  ('r-05', 's-glass', 'a-08', 'Anonymous listener', 'This is the reading that made the song click for me.', 4, 'visible', now() - interval '1562400 seconds'),
  ('r-06', 's-crowns', 'a-20', 'Theo Brandt', 'The repetition of "sell" is so economical. Two generations in one line.', 9, 'visible', now() - interval '525600 seconds'),
  ('r-07', 's-crowns', 'a-20', 'Wren Castellane', 'Sketched the roadside stall after reading this. Thank you for the context.', 5, 'visible', now() - interval '352800 seconds'),
  ('r-08', 's-crowns', 'a-23', 'Dami Oyelaran', 'Yes, I''d go further: "mine now" is spoken, not rapped, on the record. It''s a declaration.', 7, 'visible', now() - interval '93600 seconds'),
  ('r-09', 's-signal', 'a-17', 'Marek Lind', 'Same in Łódź. Clock towers kept, everything else turned into flats.', 11, 'visible', now() - interval '3463200 seconds'),
  ('r-10', 's-porch', 'a-16', 'June Halpern', 'Laughed out loud the first time I heard this. Then felt it in my chest.', 8, 'visible', now() - interval '2167200 seconds'),
  ('r-11', 's-static', 'a-12', 'Anonymous listener', 'click here for free concert tickets www.totally-real-tix.biz', 0, 'flagged', now() - interval '180000 seconds'),
  ('r-12', 's-bloom', null, 'Sol Ferrer', 'Does anyone know if the jasmine line was inspired by a specific person? He mentions his grandmother a lot in interviews.', 6, 'visible', now() - interval '784800 seconds'),
  ('r-13', 's-bloom', null, 'Dami Oyelaran', 'He said in a radio interview that she ran a backyard nursery in Fruitvale. So yes, very real.', 10, 'visible', now() - interval '698400 seconds'),
  ('r-14', 's-glass', null, 'Marek Lind', 'The intro ("Forecast says clear") is sampled from a Dutch weather broadcast, slowed down 40%.', 15, 'visible', now() - interval '1044000 seconds'),
  ('r-15', 's-crowns', null, 'June Halpern', 'Is the Lewisham line in the intro a reference to the actual Overground route?', 3, 'visible', now() - interval '266400 seconds'),
  ('r-16', 's-crowns', null, 'Kiro fan', 'it''s the DLR, not the Overground', 5, 'visible', now() - interval '180000 seconds'),
  ('r-17', 's-north', 'a-26', 'Iris Okafor', 'One of the most quietly devastating annotations here.', 4, 'visible', now() - interval '180000 seconds')
on conflict do nothing;

insert into public.collections (id, title, description, song_ids) values
  ('col-inherit', 'Songs about inheritance', 'Wells, radios, recipes and ledgers: what families pass down, on purpose and otherwise.', array['s-salt','s-radio','s-bloom','s-wheat']),
  ('col-night', 'After-hours listening', 'Quiet songs for the small hours, when the house becomes a ship.', array['s-small','s-north','s-porch','s-orbit']),
  ('col-cities', 'What a town costs', 'Tollgates, tower blocks and borrowed crowns. Songs about who pays to belong.', array['s-signal','s-toll','s-psalm','s-crowns'])
on conflict do nothing;

insert into public.site_content (key, value) values
  ('homepage', '{"hero":{"type":"song","id":"s-crowns"},"sections":[{"key":"hero","label":"Featured story","visible":true},{"key":"trending","label":"Trending songs","visible":true},{"key":"meanings","label":"Latest lyrics & meanings","visible":true},{"key":"artists","label":"Popular artists","visible":true},{"key":"picks","label":"Editor''s picks","visible":true},{"key":"albums","label":"Featured albums","visible":true},{"key":"community","label":"Community highlights","visible":true}],"artistIds":["ar-kiro","ar-nadia","ar-hollow","ar-teo","ar-quiet","ar-saffron"],"songIds":["s-north","s-porch","s-signal"],"albumIds":["al-paper","al-glass","al-salt","al-citrus"],"annotationIds":["a-08","a-17","a-05"]}'::jsonb),
  ('nav', '[{"key":"home","label":"Home","visible":true},{"key":"discover","label":"Discover","visible":true},{"key":"artists","label":"Artists","visible":true},{"key":"songs","label":"Songs","visible":true},{"key":"albums","label":"Albums","visible":true},{"key":"meanings","label":"Lyrics & Meanings","visible":true},{"key":"community","label":"Community","visible":true}]'::jsonb),
  ('settings', '{"title":"stamped","description":"An independent archive of song lyrics and the many ways people read them.","accent":"#7A000C","requireApproval":true,"allowAnonymous":true,"defaultName":"Anonymous listener","flagWords":"free followers, link in bio, click here, http://, www.","songSort":"popular","meaningSort":"trending","trendingCount":8,"showMasthead":true}'::jsonb)
on conflict do nothing;

commit;
