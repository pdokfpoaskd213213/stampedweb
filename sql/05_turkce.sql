-- stamped · örnek içeriği Türkçeleştirir (şarkı sözleri, sanatçı/albüm/şarkı adları değişmez).
-- 02_veriler.sql'den sonra SQL Editor'da bir kez çalıştırın.
-- Dikkat: bu örnek kayıtlarda elle yaptığınız metin değişikliklerinin üzerine yazar.

begin;

update public.genres set name = 'Bağımsız Folk' where id = 'g-folk';
update public.genres set name = 'Sanat Popu' where id = 'g-artpop';
update public.genres set name = 'Ambiyans' where id = 'g-ambient';
update public.genres set name = 'Latin Alternatif' where id = 'g-latalt';
update public.genres set name = 'Elektronik' where id = 'g-electronic';
update public.contributors set bio = 'Karşılaştırmalı edebiyat dersi veriyor; şarkı sözlerinde su imgesi üzerine yazıyor.' where id = 'c-iris';
update public.contributors set bio = 'Gdańsk''ta ses mühendisi. Sözleri devre şeması gibi okur.' where id = 'c-marek';
update public.contributors set bio = 'Şair, gece vardiyası hemşiresi, köprü kısmı koleksiyoncusu.' where id = 'c-june';
update public.contributors set bio = 'İbadan ile Peckham arasında büyüdü. Afrika diasporası müziklerini yorumluyor.' where id = 'c-dami';
update public.contributors set bio = 'Valensiyalı çevirmen. Dillerin arasındaki boşluğu önemser.' where id = 'c-sol';
update public.contributors set bio = 'Yorumladığı her şarkının eskizini çizen bir illüstratör.' where id = 'c-wren';
update public.contributors set bio = 'Sheffield''lı emek tarihçisi. Ömürlük post-punk''çı.' where id = 'c-theo';
update public.contributors set name = 'İsimsiz dinleyici', bio = 'Görünen ad girilmeden yapılan katkılar.' where id = 'c-anon';
update public.artists set location = 'Duluth, Minnesota', bio = 'Ada ve Caleb Rusk kardeşler; miras, hava durumu ve çiftçi ailelerinin yüksek sesle söylemediği şeyler üzerine yakın armonili şarkılar yazıyor.', about = 'Hollow Orchard, Duluth dışında dönüştürülmüş bir tahıl ambarında doğdu. Ada ve Caleb Rusk ilk EP''lerini, ailelerinin meyve bahçesinden kalan son toprağı sattığı kış, ödünç bir dört kanallı kayıt cihazıyla orada kaydetti.

Şarkıları yakın iki sesli armoni, parmakla çalınan gitar ve arada bir duyulan pompalı org üzerine kurulu. Eleştirmenler yazılarını sözlü tarihe benzetiyor: her kıta, kimin kime ne borçlu olduğunu tutan bir defterle geliyor gibi.

İkinci albümleri Salt in the Well on bir günde canlı olarak banda kaydedildi ve Marginalia arşivinde en çok yorumlanan folk albümü olmayı sürdürüyor.' where id = 'ar-hollow';
update public.artists set location = 'Rotterdam, Hollanda', bio = 'Görünürlük, gözetim ve alçak sesli isyan üzerine kırılgan, camsı bir sanat popu yapan prodüktör ve vokalist.', about = 'Nadia Vos, ilk synthesizer''ını almadan önce cam üfleme eğitimi aldı; kayıtlarının sesi bu geçmişi taşıyor: pesleştirilmiş vokalinin altında çanlar, tınlayan kâseler ve işlenmiş pencere camları var.

İlk albümü Glass Weather, Maas nehrine bakan kiralık bir stüdyoda yazıldı. Şeffaflığı hem bir hava olayı hem toplumsal bir durum olarak ele alıyor; albüme adını veren şarkı, bakılmaktan yorulanların beklenmedik marşı oldu.' where id = 'ar-nadia';
update public.artists set location = 'Oakland, Kaliforniya', bio = 'Soul şarkıcısı ve bahçıvan. Ağır ağır yanan şarkıları sabır, geç başlangıçlar ve kendi takviminde büyümenin onuru üzerine.', about = 'Teo Marisol, müzik yayımlamadan önce Doğu Oakland''da bir mahalle fidanlığında neredeyse on yıl çalıştı. Yazısındaki bitki benzetmeleri süs değil; kullandığı dilin ta kendisi.

Late Bloom, küçük bir canlı grupla tek odada kaydedildi; mikrofonlar arasındaki ses sızıntısı bilerek korundu.' where id = 'ar-teo';
update public.artists set location = 'Leeds, İngiltere', bio = 'Sanayisizleşen Yorkshire''ı sivri gitarlar ve lafını sakınmayan bir öfkeyle anlatan dört kişilik post-punk grubu.', about = 'The Quiet Engines, kapanmış bir tekstil fabrikasının üstündeki bir lokalde kuruldu. Sözleri saha raporu gibi okunuyor: otobüs hatları, işten çıkarma mektupları, yağmurdan sonra nehrin kokusu.

Signal Fires en dolaysız albümleri: başka kimse yapmadığında birbirinin ışığını açık tutan topluluklar üzerine kısa şarkılar.' where id = 'ar-quiet';
update public.artists set location = 'Lagos / Londra', bio = 'Hayatını ve dizelerini Lagos ile Güney Londra arasında bölen rapçi ve prodüktör.', about = 'Kiro Adeyemi İngilizce, Yorubaca ve Pidgin dillerinde, çoğu zaman aynı dizede rap yapıyor. Prodüksiyonlarında annesinin plaklarından aldığı highlife kayıtlarını, özlemle tartışma arasında bir yerde duran döngülere dönüştürüyor.

Paper Crowns ödünç statü üzerine bir albüm: hâlâ asıl nereli olduğunu soran bir yerde el üstünde tutulmanın bedeli.' where id = 'ar-kiro';
update public.artists set location = 'Tromsø, Norveç', bio = 'Kuzey Kutup Dairesi yakınında kayıt yapan ambiyans şarkı yazarı; şarkıları ölçüyle değil nefesle sayılıyor.', about = 'Lumen Halloway neredeyse yalnızca kutup gecesinde kayıt yapıyor: bir kilise harmonyumu, deniz buzunun saha kayıtları ve fısıltının hemen üstünde tutulan bir ses.

Teklileri albümsüz, mektupların gelişi gibi birer birer yayımlanıyor.' where id = 'ar-lumen';
update public.artists set location = 'Valensiya, İspanya', bio = 'Narenciye diyarı, aile ve gidişler üzerine sıcaktan bunalmış şarkılar yazan Latin alternatif şarkı yazarı.', about = 'Saffron Aldea, Valensiya''nın güneyinde portakal yetiştirilen bir köyde büyüdü. Müziği naylon telli gitarı bant doygunluklu davul makineleriyle, İngilizce ile Valensiyaca arasında gezinen sözlerle buluşturuyor.

Citrus & Smoke, çocukluğunun uzun yazlarını ve bir türlü tam yuva olmayan şehirlere giden arkadaşlarını anlatıyor.' where id = 'ar-saffron';
update public.albums set description = 'Rusk kardeşlerin bir tahıl ambarında on bir günde canlı kaydedilen ikinci albümü; su, hava ve borç üzerinden anlatılan bir aile tarihi.' where id = 'al-salt';
update public.albums set description = 'Nadia Vos''un ilk albümü, görülmek ve neyi göstereceğini seçmek üzerine bir pop kaydını tınlayan cam ve işlenmiş pencerelerle kuruyor.' where id = 'al-glass';
update public.albums set description = 'Sabır, veranda ışıkları ve kendi takviminde büyümek üzerine tek odada kaydedilmiş bir soul albümü.' where id = 'al-bloom';
update public.albums set description = 'Kendi ışığını açık tutan kasabalar üzerine bir Yorkshire grubundan kısa, öfkeli şarkılar.' where id = 'al-signal';
update public.albums set description = 'Kiro Adeyemi''nin ilk albümü, annesinin highlife plaklarını ödünç statü ve ait olmanın bedeli üzerine bir düşünceye dönüştürüyor.' where id = 'al-paper';
update public.albums set description = 'Portakal diyarından sıcaktan bunalmış şarkılar: giden arkadaşlar ve kalan büyükanneler.' where id = 'al-citrus';
update public.collections set title = 'Miras üzerine şarkılar', description = 'Kuyular, radyolar, tarifler ve hesap defterleri: ailelerin bilerek ya da bilmeyerek devrettikleri.' where id = 'col-inherit';
update public.collections set title = 'Mesai sonrası', description = 'Evin bir gemiye dönüştüğü küçük saatler için sakin şarkılar.' where id = 'col-night';
update public.collections set title = 'Bir kasabanın bedeli', description = 'Gişeler, toplu konutlar ve ödünç taçlar. Ait olmanın bedelini kimin ödediğine dair şarkılar.' where id = 'col-cities';
update public.songs set description = 'Albüme adını veren şarkı; bir aile kuyusunu, kaybedilen bahçeyi ve bir evin saklamayı kabul ettiği sırları iki sesle anlatıyor.', credits = '[{"role":"Söz-müzik","name":"Ada Rusk, Caleb Rusk"},{"role":"Prodüktör","name":"Caleb Rusk"},{"role":"Plak şirketi","name":"Grain Shed Records"},{"role":"Kayıt yeri","name":"The Shed, Duluth MN"}]'::jsonb where id = 's-salt';
update public.songs set description = 'Nehir kıyısında geçen bir ayrılık şarkısı; imgelerini karşıya geçiş mitlerinden alıyor.', credits = '[{"role":"Söz-müzik","name":"Ada Rusk"},{"role":"Prodüktör","name":"Caleb Rusk"},{"role":"Plak şirketi","name":"Grain Shed Records"},{"role":"Kayıt yeri","name":"The Shed, Duluth MN"}]'::jsonb where id = 's-lantern';
update public.songs set description = 'Kış uykusuna adanmış, neredeyse tamamen tek sesle söylenen kısa bir ilahi.', credits = '[{"role":"Söz-müzik","name":"Caleb Rusk"},{"role":"Prodüktör","name":"Caleb Rusk"},{"role":"Plak şirketi","name":"Grain Shed Records"},{"role":"Kayıt yeri","name":"The Shed, Duluth MN"}]'::jsonb where id = 's-wheat';
update public.songs set description = 'Titreşen pencere camı örnekleri üzerine kurulu şarkı, duygusal şeffaflığı kimsenin istemediği bir hava tahmini gibi ele alıyor.', credits = '[{"role":"Söz-müzik","name":"Nadia Vos"},{"role":"Prodüktör","name":"Nadia Vos, Pieter Brands"},{"role":"Plak şirketi","name":"Lichtval"},{"role":"Kayıt yeri","name":"Maaskade Studio, Rotterdam"}]'::jsonb where id = 's-glass';
update public.songs set description = 'Ekranları ibadet nesnesi olarak gören korolu bir pop şarkısı.', credits = '[{"role":"Söz-müzik","name":"Nadia Vos"},{"role":"Prodüktör","name":"Nadia Vos"},{"role":"Plak şirketi","name":"Lichtval"},{"role":"Kayıt yeri","name":"Maaskade Studio, Rotterdam"}]'::jsonb where id = 's-static';
update public.songs set description = 'Ne ayrılabilen ne inebilen bir uydunun ağzından anlatılan bir aşk şarkısı.', credits = '[{"role":"Söz-müzik","name":"Nadia Vos"},{"role":"Prodüktör","name":"Pieter Brands"},{"role":"Plak şirketi","name":"Lichtval"},{"role":"Kayıt yeri","name":"Maaskade Studio, Rotterdam"}]'::jsonb where id = 's-orbit';
update public.songs set description = 'Teo Marisol''un imza şarkısı: bir hayatı başkasının takvimiyle ölçmeyi nazikçe reddediyor.', credits = '[{"role":"Söz-müzik","name":"Teo Marisol"},{"role":"Prodüktör","name":"Lena Oduya"},{"role":"Plak şirketi","name":"Nightjar Soul"},{"role":"Kayıt yeri","name":"Room 4, Oakland CA"}]'::jsonb where id = 's-bloom';
update public.songs set description = 'Birini beklemek üzerine muzip, ağır tempolu bir şarkı; albümün en komik dizelerinden biri burada.', credits = '[{"role":"Söz-müzik","name":"Teo Marisol"},{"role":"Prodüktör","name":"Lena Oduya"},{"role":"Plak şirketi","name":"Nightjar Soul"},{"role":"Kayıt yeri","name":"Room 4, Oakland CA"}]'::jsonb where id = 's-porch';
update public.songs set description = 'Sanayisizleşen Yorkshire ve acınmayı reddeden insanlar üzerine iki akorluk bir öfke.', credits = '[{"role":"Söz-müzik","name":"The Quiet Engines"},{"role":"Prodüktör","name":"Hattie Moss"},{"role":"Plak şirketi","name":"Mill Lane"},{"role":"Kayıt yeri","name":"Chapel Studios, Leeds"}]'::jsonb where id = 's-signal';
update public.songs set description = 'Toplu konut blokları, alt geçitler ve durak bankları için mutluluk duaları.', credits = '[{"role":"Söz-müzik","name":"The Quiet Engines"},{"role":"Prodüktör","name":"Hattie Moss"},{"role":"Plak şirketi","name":"Mill Lane"},{"role":"Kayıt yeri","name":"Chapel Studios, Leeds"}]'::jsonb where id = 's-psalm';
update public.songs set description = 'Kiro Adeyemi''nin ilk albümüne adını veren şarkı, Londra''daki şöhreti Lagos''tan oraya varmak için ödenen her şeyle tartıyor.', credits = '[{"role":"Söz-müzik","name":"Kiro Adeyemi"},{"role":"Prodüktör","name":"Kiro Adeyemi, Tobi Lane"},{"role":"Plak şirketi","name":"Harmattan House"},{"role":"Kayıt yeri","name":"Deptford Works, London"}]'::jsonb where id = 's-crowns';
update public.songs set description = 'Annesinin plaklarından döngüye alınmış bir highlife gitarı üzerine; onlarla birlikte taşınan tek eşyaya bir aşk mektubu.', credits = '[{"role":"Söz-müzik","name":"Kiro Adeyemi"},{"role":"Prodüktör","name":"Tobi Lane"},{"role":"Plak şirketi","name":"Harmattan House"},{"role":"Kayıt yeri","name":"Deptford Works, London"}]'::jsonb where id = 's-radio';
update public.songs set description = 'Sınır geçmenin gizli bedelleri üzerine kısa ve keskin bir parça.', credits = '[{"role":"Söz-müzik","name":"Kiro Adeyemi"},{"role":"Prodüktör","name":"Kiro Adeyemi"},{"role":"Plak şirketi","name":"Harmattan House"},{"role":"Kayıt yeri","name":"Deptford Works, London"}]'::jsonb where id = 's-toll';
update public.songs set description = 'Kutup gecesinde kaydedilen bağımsız bir tekli; başka şarkıların para saydığı gibi ışık sayıyor.', credits = '[{"role":"Söz-müzik","name":"Lumen Halloway"},{"role":"Prodüktör","name":"Lumen Halloway"},{"role":"Plak şirketi","name":"Bağımsız yayın"},{"role":"Kayıt yeri","name":"Elvebakken Kilisesi, Tromsø"}]'::jsonb where id = 's-north';
update public.songs set description = 'Geceleri konuşma provası yapmak üzerine fısıltıyla söylenen bir şarkı.', credits = '[{"role":"Söz-müzik","name":"Lumen Halloway"},{"role":"Prodüktör","name":"Lumen Halloway"},{"role":"Plak şirketi","name":"Bağımsız yayın"},{"role":"Kayıt yeri","name":"Ev kaydı, Tromsø"}]'::jsonb where id = 's-small';
update public.songs set description = 'Kepenkleri inik bir kasabada sıcaktan bunaltan bir öğleden sonra ve oradan yüzerek uzaklaşan çocuk.', credits = '[{"role":"Söz-müzik","name":"Saffron Aldea"},{"role":"Prodüktör","name":"Jordi Mas"},{"role":"Plak şirketi","name":"Taronja Discos"},{"role":"Kayıt yeri","name":"Estudi Rec, Sueca"}]'::jsonb where id = 's-siesta';
update public.songs set description = 'Adını portakal çiçeğinden alıyor; camlar açık, gecenin içinden iki dakikalık bir yolculuk.', credits = '[{"role":"Söz-müzik","name":"Saffron Aldea"},{"role":"Prodüktör","name":"Jordi Mas"},{"role":"Plak şirketi","name":"Taronja Discos"},{"role":"Kayıt yeri","name":"Estudi Rec, Sueca"}]'::jsonb where id = 's-azahar';
update public.annotations set content = '<p>Tuz aynı anda iki zıt şey yapar: <strong>korur</strong> ve <strong>zehirler</strong>. Nakarat aile sırlarına da böyle yaklaşıyor. Onları saklamak evi bir arada tutuyor, ama suyu içilmez yapan da bu.</p><p>Dizenin, tuzun kimin olduğunu nakaratın en sonuna kadar söylemediğine dikkat edin: "yours and mine" (senin ve benim). Bu ailede kimse masum kalamıyor.</p>' where id = 'a-01';
update public.annotations set content = '<p>Daha düz bir okuma: Kuzey Minnesota''da kuyular yıllardır yol tuzu sızıntısı yüzünden tuzlanıyor. Caleb Rusk röportajlarda, bahçenin satıldığı yıl aile kuyusunun su testinden kaldığını söylemişti.</p><p>Yani benzetme gerçek, kimyasal bir kayıptan doğuyor; bu da etkisini yumuşatmıyor, artırıyor.</p>' where id = 'a-02';
update public.annotations set content = '<p>Bu, annenin felsefesi; onun fincanı tutuşunu izleyerek öğrenilmiş. Bu evde yas boğulup yok edilmiyor, bir kuyunun üstü örtülür gibi <em>örtülüyor</em>. Hâlâ orada, hâlâ derin, sadece gözden uzak.</p>' where id = 'a-03';
update public.annotations set content = '<p>Dilek kuyusu bir muhasebe sistemine dönüşmüş. Her bozukluk bir yıl ve anlatıcı ailenin ne kadar dayandığını sayıyor. İkinci kıtada annenin tuttuğu defteri sessizce hazırlıyor.</p>' where id = 'a-04';
update public.annotations set content = '<p>Albümün en cömert dizesi. Anlatıcı ilişkinin yasını tutmak yerine, o ilişkinin içinde var olan <em>benliği</em> için küçük bir cenaze töreni yapıyor. Kaybettiğin kişinin bir kısmının sen olduğu bir ayrılık şarkısı.</p>' where id = 'a-05';
update public.annotations set content = '<p>Bence bu dize romantizmden çok iyileşmeyle ilgili. Kayıkçı seni karşıya geçirir ama ancak geride bir şey bırakırsan. Eski halin geçiş ücreti.</p><blockquote>You said you''d cross over, but you wouldn''t cross the line</blockquote><p>Karşıdaki o geçişi yapmadı.</p>' where id = 'a-06';
update public.annotations set content = '<p>Çifte olumsuzluk ("doesn''t hold no more") bilerek yöresel ağza geçiş. Düzgün konuşan anlatıcı, şarkının en somut ayrıntısı olan palto ortaya çıktığı anda tökezliyor.</p>' where id = 'a-07';
update public.annotations set content = '<p>"Glass weather" (cam havası) gerçek bir meteoroloji terimi değil; Vos uydurmuş. Tam görünürlük iklimini anlatıyor. Kıtadaki "pencerelerin duvar olduğu" evle birlikte okuyunca, her çatlağın herkese açık olduğu internet hayatını düşünmemek zor.</p>' where id = 'a-08';
update public.annotations set content = '<p>Ben bunu fazla iyi <em>tanındığın</em> bir ilişki şarkısı olarak duyuyorum. Gözetim değil, en savunmasız haliyle yakınlık. "I can see you through me" birbirinin penceresi olmuş iki insanı düşündürüyor.</p>' where id = 'a-09';
update public.annotations set content = '<p>Bildik atasözü (camdan evde oturan...) ters çevrilmiş. Anlatıcı bir ikiyüzlüyü uyarmıyor, yalvarıyor. "Not while I''m still made of this" dizesiyle cam kendisi oluyor.</p>' where id = 'a-10';
update public.annotations set content = '<p>Köprü, camın kırılmasına izin verilen tek yer ve bu bir felaket değil rahatlama olarak sunuluyor. Son dize "let the morning in" hasarı havalandırmaya çeviriyor.</p>' where id = 'a-11';
update public.annotations set content = '<p>"Refreshing" iki iş görüyor: ekranı aşağı çekip yenileme hareketi ve dinî anlamda ruhun tazelenmesi. Tanrı hiç gelmiyor, çünkü akış hiç bitmeyecek şekilde tasarlanmış.</p>' where id = 'a-12';
update public.annotations set content = '<p>Güvenli mesafede takılıp kalmış bir ilişki için kusursuz bir yörünge benzetmesi. Yaklaşsan atmosfere girerken yanarsın, uzaklaşsan savrulursun. Böylece sonsuza dek hiçbir şey değişmez.</p>' where id = 'a-13';
update public.annotations set content = '<p>Gece yasemini (<em>Cestrum nocturnum</em>) kokusunu gerçekten gece salar. Marisol yıllarca bir fidanlıkta çalıştı, yani burada botanik teselli olarak kullanılıyor: bazıları herkes uyuduktan sonra kendisi olur.</p>' where id = 'a-14';
update public.annotations set content = '<p>"Timeline" iki anlamda: sosyal medya akışı ve herkesin belli bir yaşta tamamlaması beklenen hayat aşamaları. Şarkının çaresi çok sade: bir tohumla oturmak.</p>' where id = 'a-15';
update public.annotations set content = '<p>Kusursuz bir ani düşüş. Romantik teoriyle dolu bir nakarattan sonra kanıt elektrik faturası çıkıyor. Bütün gece ışık yakmak bedava değil, umut da öyle.</p>' where id = 'a-16';
update public.annotations set content = '<p>Batı Yorkshire''da birçok fabrika yıkıldı ama saat kuleleri "miras" diye bırakıldı. Sanayisi gitmiş ama sanayi saatini tutmayı sürdüren bir kasaba imgesi. Vardiya hâlâ duyuruluyor, kart basan yok.</p>' where id = 'a-17';
update public.annotations set content = '<p>Başka bir okuma: fabrika bir baba. İkinci kıtada tulumları katlayan kardeş, artık orada olmayan birinin ritmiyle yaşayan bir aileyi gösteriyor. Saat, vakti gelince durmayan bir yas.</p>' where id = 'a-18';
update public.annotations set content = '<p>Hiç bayrağı olmamış bir şey için yarıya indirilmiş bayrak. Onurlandıracak iş kalmasa da tulumlar törensel bir özenle katlanıyor.</p>' where id = 'a-19';
update public.annotations set content = '<p>Akara, Lagos''ta sabahları çoğunlukla kadınların yol kenarındaki tezgâhlarda sattığı kızarmış fasulye köftesi. Dize iki ekonomiyi yan yana koyuyor: annesinin gerçek, günlük ticareti ve kendi belirsiz işi. <strong>Sell</strong> (satmak) bilerek tekrarlanıyor. Hayal de bir ürün.</p>' where id = 'a-20';
update public.annotations set content = '<p>Harmattan, kasım ile mart arasında Sahra''dan Batı Afrika''ya esen kuru, tozlu rüzgâr. Paraya harmattan demek, birden gelip her şeyi kurutması ve yazdan önce gitmesi demek. "Gone before July" meteorolojik olarak tam isabet.</p>' where id = 'a-21';
update public.annotations set content = '<p>Kısa süreliğine kiralanmış şöhret. Taç kâğıttan, şehir başkasının, saltanat bir dakika.</p>' where id = 'a-22';
update public.annotations set content = '<p>Bence kapanış bu dizeye cevap veriyor: "Borrowed town / But it''s mine now." Şarkı sahtekârlık hissinden sahiplenmeye geçiyor. Ödünç olan sonunda aidiyete dönüşüyor.</p>' where id = 'a-23';
update public.annotations set content = '<p>Highlife, 20. yüzyılın ortasından Gana ve Nijerya''nın gitar öncülüğündeki popüler müziği. Cumartesi ayrıntısı önemli: Batı Afrika''da pek çok evde yemek ve temizlik günüdür, yani bu müzik ev emeğinin fon müziği.</p>' where id = 'a-24';
update public.annotations set content = '<p>Görünmez geçiş ücretlerinin listesi: göçmenlerden konuşmalarını ve adlarını törpülemeleri istenir. Tanıdığım her çevirmen bunu ödedi.</p>' where id = 'a-25';
update public.annotations set content = '<p>Aritmetik benzetmesi sonunda kendini açıyor: toplamadaki "elde var bir" (carry the one) bir insanı taşımaya dönüşüyor. O "bir", ışıktaki onca eksilmeden sonra hâlâ tutunduğu kişi.</p>' where id = 'a-26';
update public.annotations set content = '<p>Tıkırdayan vantilatör evin saati ve sessizce ürkütücü. Büyükannenin zamanı sıcakta kelimenin tam anlamıyla savruluyor. Valensiya köylerinde öğleden sonra kepenkleri evleri gerçekten böyle seslendirir.</p>' where id = 'a-27';
update public.annotations set content = '<p>Durak bankı birçok mahallede meydana en yakın şey. Ona kutsal demek, kıtadaki mutluluk duası yapısını yankılıyor.</p>' where id = 'a-28';
update public.annotations set content = '<p>Buradaki yerçekimi, hiç yakınlaşmasalar da bırakmayı reddeden iki insan.</p>' where id = 'a-29';
update public.annotations set content = '<p>GERÇEK ANLAMI kanalımda!!! profildeki linke bak, free followers</p>' where id = 'a-30';
update public.annotations set content = '<p>bu şarkı üzücü</p>' where id = 'a-31';
update public.replies set body = 'O "yours and mine" dönüşü beni her seferinde yakalıyor. İki kardeşten aynı anda zorla alınmış bir itiraf gibi.' where id = 'r-01';
update public.replies set body = 'Katılıyorum, kayıtta armoni tam o dizede ayrılıyor. Ada "yours"u, Caleb "mine"ı alıyor.' where id = 'r-02';
update public.replies set body = 'Su testinden haberim yoktu. Harika bir ayrıntı, teşekkürler.' where id = 'r-03';
update public.replies set body = 'Felemenkçede "glashelder" apaçık demek. Acaba başlık buna bilerek mi gönderme yapıyor?' where id = 'r-04';
update public.replies set body = 'Şarkıyı bana oturtan yorum bu oldu.' where id = 'r-05';
update public.replies set body = '"Sell" tekrarı çok tutumlu. Tek dizede iki kuşak.' where id = 'r-06';
update public.replies set body = 'Bunu okuyunca yol kenarındaki tezgâhı çizdim. Bağlam için teşekkürler.' where id = 'r-07';
update public.replies set body = 'Evet, hatta daha ileri gideyim: kayıtta "mine now" rap''le değil konuşarak söyleniyor. Bir ilan bu.' where id = 'r-08';
update public.replies set body = 'Łódź''da da aynı. Saat kuleleri kaldı, gerisi daire oldu.' where id = 'r-09';
update public.replies set body = 'İlk duyduğumda kahkaha attım. Sonra içime oturdu.' where id = 'r-10';
update public.replies set body = 'bedava konser bileti için tıkla www.totally-real-tix.biz' where id = 'r-11';
update public.replies set body = 'Yasemin dizesinin belirli birinden esinlendiğini bilen var mı? Röportajlarda büyükannesinden çok bahsediyor.' where id = 'r-12';
update public.replies set body = 'Bir radyo röportajında büyükannesinin Fruitvale''de arka bahçede fidanlık işlettiğini söylemişti. Yani evet, gayet gerçek.' where id = 'r-13';
update public.replies set body = 'Girişteki "Forecast says clear", Hollanda''daki bir hava durumu yayınından alınıp %40 yavaşlatılmış.' where id = 'r-14';
update public.replies set body = 'Girişteki Lewisham hattı gerçek Overground güzergâhına mı gönderme?' where id = 'r-15';
update public.replies set body = 'o DLR, Overground değil' where id = 'r-16';
update public.replies set body = 'Buradaki en sessizce yıkıcı yorumlardan biri.' where id = 'r-17';

update public.site_content set value = value || jsonb_build_object('description', 'Şarkı sözlerinin ve onları okumanın pek çok yolunun bağımsız arşivi.', 'defaultName', 'İsimsiz dinleyici') where key = 'settings';
update public.site_content set value = '[{"key":"home","label":"Ana sayfa","visible":true},{"key":"discover","label":"Keşfet","visible":true},{"key":"artists","label":"Sanatçılar","visible":true},{"key":"songs","label":"Şarkılar","visible":true},{"key":"albums","label":"Albümler","visible":true},{"key":"meanings","label":"Sözler ve Anlamlar","visible":true},{"key":"community","label":"Topluluk","visible":true}]'::jsonb where key = 'nav';

commit;

-- örnek yanıtlardaki isimsiz yazar adı
update public.replies set author = 'İsimsiz dinleyici' where author = 'Anonymous listener';
