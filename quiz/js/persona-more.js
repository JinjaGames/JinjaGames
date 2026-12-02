// Ek kişilik testleri (builder ile üretildi; her sorudaki dört şık dört farklı kişilik eğilimini temsil eder).
// Biçim persona-data.js ile aynıdır: soru [TR, EN, şıklar [TR, EN, [sosyal, planlı, mantık, macera]], emoji].
export const MORE = [
{
"id": "oyun",
"emoji": "🎲",
"hue": 262,
"name": [
"Hangi oyun türüsün?",
"Which game genre are you?"
],
"intro": [
"Cuma akşamı eve geldin, oyun zamanı. On soru, tek bir tür: hangisi sen?",
"Friday night, you're home and it's game time. Ten questions, one genre: which one is you?"
],
"q": [
[
"Cuma akşamı eve geldin ve önünde boş bir akşam var. Oyuna nasıl başlarsın?",
"It's Friday night and an empty evening stretches ahead. How do you start playing?",
[
[
"Önce rehbere bakar, bir strateji kurarım",
"Check a guide first and set a strategy",
[
0,
2,
2,
-1
]
],
[
"Arkadaşları çağırır, hep beraber açarız",
"Call friends over and play together",
[
1,
0,
-1,
1
]
],
[
"Battaniyeyi alır, tek başıma rahatça oynarım",
"Grab a blanket and play comfortably alone",
[
-2,
1,
-1,
-2
]
],
[
"Hiçbir şeye bakmadan dalarım",
"Dive in without reading anything",
[
1,
-2,
0,
1
]
]
],
"🎯"
],
[
"Oyunda zor bir bölümde dakikalardır takıldın. Ne yaparsın?",
"You've been stuck on a hard level for minutes. What do you do?",
[
[
"Bir arkadaşı çağırıp birlikte çözeriz",
"Call a friend and solve it together",
[
2,
0,
0,
1
]
],
[
"Düşmanın hareketlerini not edip plan yaparım",
"Note the enemy's patterns and plan",
[
1,
2,
2,
-1
]
],
[
"Aklıma gelen her yolu deneyip şansımı zorlarım",
"Try every wild idea and push my luck",
[
1,
-2,
0,
2
]
],
[
"Ara verir, çay koyar, sonra sakince dönerim",
"Take a break, make tea, come back calm",
[
-2,
0,
-1,
-2
]
]
],
"😤"
],
[
"Yeni bir oyunun karakter ekranındasın. Karakterini nasıl seçersin?",
"You're on a new game's character screen. How do you build your character?",
[
[
"Sevimli görünen ve rahat oynananı",
"The cute one that plays comfortably",
[
-1,
0,
-1,
-2
]
],
[
"Garip ve hızlı olanı, ne olursa olsun",
"The odd, fast one, whatever happens",
[
1,
-2,
-1,
2
]
],
[
"Takıma en çok yarayacak destek karakterini",
"The support character the team needs most",
[
2,
-1,
-1,
1
]
],
[
"İstatistiklere bakıp en verimli seçimi yaparım",
"Check the stats and pick the most efficient build",
[
0,
1,
2,
-1
]
]
],
"🔮"
],
[
"Oyunda gizli bir kapı buldun. İlk tepkin?",
"You've found a hidden door in the game. Your first reaction?",
[
[
"Hemen arkadaşlara yazıp birlikte girelim derim",
"Message friends right away to go in together",
[
2,
1,
-1,
1
]
],
[
"Önce envanterimi ve canımı kontrol ederim",
"Check my inventory and health first",
[
0,
2,
2,
-2
]
],
[
"Yerini kaydeder, bir sonraki oturuma saklarım",
"Mark it and save it for the next session",
[
-2,
1,
-1,
-2
]
],
[
"Hemen içeri dalarım, bakalım ne çıkacak",
"Rush in to see what happens",
[
1,
-2,
0,
1
]
]
],
"🕳"
],
[
"Haftasonu uzun bir oyun maratonu planladın. Gece kaçta bırakırsın?",
"You've planned a long weekend game marathon. When do you stop at night?",
[
[
"Belirlediğim saatte, alarm kurarım",
"At my set time, with an alarm",
[
0,
2,
2,
0
]
],
[
"Arkadaşlar uyuyana kadar, sohbet bitmesin",
"When my friends sleep, so the chat never ends",
[
2,
0,
-2,
1
]
],
[
"Gözüm kapanınca, huzurla kapatırım",
"When my eyes close, I switch off peacefully",
[
-2,
1,
-1,
-2
]
],
[
"Sabaha kadar, gün ışığını görürüm",
"Till morning, I'll see the sunrise",
[
1,
-1,
0,
2
]
]
],
"🌛"
],
[
"Bir turnuvaya davet edildin. Tutumun nedir?",
"You've been invited to a tournament. What's your attitude?",
[
[
"Rakiplerin geçmiş maçlarını inceleyip hazırlanırım",
"I study opponents' past matches and prepare",
[
0,
2,
2,
-1
]
],
[
"Kimseye göstermeden kendi çapımda bir deneme yaparım",
"Quietly try it on my own terms",
[
-2,
0,
-1,
-1
]
],
[
"Doğaçlama, ne olursa olsun, heyecan önemli",
"Improvise; the thrill is what matters",
[
1,
-2,
0,
1
]
],
[
"Takım ruhuyla katılırım, eğlence önemli",
"I join for the team spirit; fun matters",
[
1,
0,
-1,
1
]
]
],
"🏆"
],
[
"Oyundaki ganimet paylaşımı sırası geldi. Ne yaparsın?",
"It's loot-sharing time in your game. What do you do?",
[
[
"Kimin neye ihtiyacı olduğunu tabloya dökerim",
"Map out who needs what",
[
0,
2,
2,
-2
]
],
[
"Payımı alıp sessizce çekilirim",
"Take my share and slip away quietly",
[
-2,
0,
-1,
-1
]
],
[
"Hepsini adilce bölüştürürüm",
"Split it all fairly",
[
2,
1,
-1,
1
]
],
[
"En nadir olanı kapıp sonrasını düşünürüm",
"Grab the rarest item first, think later",
[
0,
-2,
0,
2
]
]
],
"💎"
],
[
"Telefon bildirimi geldi: ücretsiz yeni bir oyun çıktı. Ne yaparsın?",
"A notification pops up: a new free game just dropped. What do you do?",
[
[
"Arkadaşlara gönderip oynayacak olanları ararım",
"Forward it to friends to see who's in",
[
2,
0,
-1,
2
]
],
[
"Hemen indirip ilk bölümü açarım",
"Download instantly and start level one",
[
1,
-2,
1,
2
]
],
[
"Yorumlara ve puanlara bakıp karar veririm",
"Read reviews and ratings before deciding",
[
0,
2,
2,
-1
]
],
[
"Şimdilik listeye eklerim, sakin bir günü beklerim",
"Add it to the list for a calm day",
[
-2,
0,
-1,
-1
]
]
],
"💬"
],
[
"Oyunda düşman seni köşeye sıkıştırdı. Ne yaparsın?",
"The enemy has cornered you in the game. What do you do?",
[
[
"Takımı yardıma çağırırım",
"Call the team for help",
[
2,
0,
-1,
0
]
],
[
"Saklanıp sessizce fırsat kollarım",
"Hide and quietly wait for an opening",
[
-2,
0,
-1,
-2
]
],
[
"Delice bir hamleyle üzerine atılırım",
"Charge with a wild move",
[
2,
-2,
0,
2
]
],
[
"Kaçış yolunu hesaplayıp geri çekilirim",
"Calculate an escape route and retreat",
[
0,
2,
2,
-1
]
]
],
"⚡"
],
[
"Oyundan çıkarken en çok ne hissetmek istersin?",
"As you log off, what do you most want to feel?",
[
[
"Birlikte güldük, ne güzeldi",
"We laughed together, how lovely",
[
2,
-1,
-1,
1
]
],
[
"Hedefi tamamladım, tatmin oldum",
"I hit my goal, satisfied",
[
0,
2,
2,
-1
]
],
[
"Huzurlu ve rahatım",
"Peaceful and relaxed",
[
-2,
0,
-2,
-2
]
],
[
"Muhteşem bir macera yaşadım!",
"What an amazing adventure!",
[
1,
-1,
0,
2
]
]
],
"🌟"
]
],
"r": [
{
"e": "🎉",
"n": [
"Parti oyunu",
"Party game"
],
"v": [
1,
-0.1,
-0.7,
0.7
],
"d": [
"Sen ortamı birleştirensin. İyi oyun, güzel sohbetle birleşince senin için tamamdır; kazanmaktan çok birlikte eğlenmeyi seversin.",
"You're the one who brings everyone together. A good game plus good company is perfect for you; you play for the laughs, not the win."
]
},
{
"e": "♟️",
"n": [
"Strateji oyunu",
"Strategy game"
],
"v": [
-0.1,
1.3,
1.5,
-0.7
],
"d": [
"Plan, analiz ve sabırla ilerlersin. Rakip henüz hamlesini düşünürken sen üç adım ilerisini görürsün.",
"You move through planning, analysis and patience. While others think of their next move, you already see three ahead."
]
},
{
"e": "🌍",
"n": [
"Açık dünya macerası",
"Open-world adventure"
],
"v": [
0.5,
-1.3,
0,
1.1
],
"d": [
"Haritanın kenarına gitmeden duramazsın. Rota yok, kural yok; keşfetmek senin oyunun.",
"You can't resist the edge of the map. No route, no rules; exploring is your game."
]
},
{
"e": "🌱",
"n": [
"Sakin çiftçilik oyunu",
"Cozy farming sim"
],
"v": [
-1.4,
0.1,
-0.8,
-1.1
],
"d": [
"Acele etmezsin, küçük şeylerde mutlu olursun. Yavaş, huzurlu bir ritim sana çok iyi gelir.",
"You never rush and find joy in small things. A slow, peaceful rhythm is exactly what you need."
]
},
{
"e": "🏁",
"n": [
"Yarış oyunu",
"Racing game"
],
"v": [
0.8,
-0.7,
-0.4,
0.8
],
"d": [
"Hız, heyecan ve yanında bir dost; yarışın tadı senin için paylaşmakta. Her virajda gülüyorsun.",
"Speed, excitement and a friend beside you; racing is about sharing it. You laugh at every corner."
]
},
{
"e": "🎲",
"n": [
"Bulmaca oyunu",
"Puzzle game"
],
"v": [
-0.8,
0.6,
0.3,
-0.8
],
"d": [
"Sessiz ama keskin bir zihnin var. Bir sorunu çözünce hissettiğin o küçük zafer seni besler.",
"You have a quiet but sharp mind. That small victory of cracking a problem is what feeds you."
]
}
]
},
{
"id": "meslek",
"emoji": "📈",
"hue": 215,
"name": [
"Hangi meslek sana yakışır?",
"Which career suits you?"
],
"intro": [
"Yeni bir ofis, yeni bir sabah. On küçük iş anı, tek bir meslek: hangisi seni tarif ediyor?",
"A new office, a new morning. Ten small work moments, one career: which one describes you?"
],
"q": [
[
"Pazartesi sabahı iş yerinde ilk saatinde ne yaparsın?",
"It's Monday morning at work. What do you do in the first hour?",
[
[
"Önce takvimi ve yapılacaklar listesini açarım",
"Open my calendar and to-do list first",
[
0,
1,
2,
-1
]
],
[
"Kulaklığı takıp sessizce işe başlarım",
"Put on headphones and quietly start",
[
-2,
0,
-1,
-2
]
],
[
"Herkese günaydın der, hafta sonunu sorarım",
"Greet everyone and ask about their weekend",
[
2,
0,
-1,
1
]
],
[
"Aklıma gelen ilk işe atlarım",
"Jump into whatever idea hits me first",
[
1,
-2,
1,
2
]
]
],
"🌞"
],
[
"Müşteri, projede son dakika değişiklik istiyor. Ne yaparsın?",
"A client wants a last-minute change to the project. What do you do?",
[
[
"Kimseyi rahatsız etmeden en az değişiklikle çözerim",
"Solve it with minimum fuss, quietly",
[
-2,
0,
-1,
-1
]
],
[
"Etkisini hesaplayıp yeni bir takvim çıkarırım",
"Estimate the impact and draw a new schedule",
[
0,
2,
2,
0
]
],
[
"Hemen yeni fikirler çizmeye başlarım",
"Start sketching new ideas immediately",
[
1,
-2,
0,
2
]
],
[
"Onunla konuşup ihtiyacını gerçekten anlarım",
"Talk to them to really understand the need",
[
2,
0,
-1,
1
]
]
],
"💬"
],
[
"Ekibe yeni biri katıldı. Ne yaparsın?",
"A newcomer joins your team. What do you do?",
[
[
"Öğle yemeğine çağırıp tanıştırırım",
"Invite them to lunch and introduce everyone",
[
2,
-1,
-1,
1
]
],
[
"Hemen küçük bir göreve dahil ederim",
"Throw them into a small task right away",
[
1,
-2,
-1,
2
]
],
[
"Soru sormasını beklerim, yardım ederim",
"Wait for their questions and help then",
[
-2,
-1,
-1,
-2
]
],
[
"Hazırladığım bir rehberi paylaşırım",
"Share a guide I prepared",
[
0,
2,
2,
0
]
]
],
"👋"
],
[
"Bir toplantıda herkes sustu ve sana baktı. Ne yaparsın?",
"In a meeting everyone goes quiet and looks at you. What do you do?",
[
[
"Gülümseyip konuşmayı akışa sokarım",
"Smile and get the conversation flowing",
[
2,
-1,
-1,
1
]
],
[
"Kısa tutup konuyu başkasına devrederim",
"Keep it brief and pass it on",
[
-2,
0,
-1,
-2
]
],
[
"Notlarıma bakıp net bir cevap veririm",
"Check my notes and give a clear answer",
[
0,
2,
2,
-1
]
],
[
"Doğaçlama, aklıma geleni söylerim",
"Improvise and say what comes to mind",
[
1,
-1,
0,
2
]
]
],
"🎶"
],
[
"Öğle arasında yarım saatin var. Ne yaparsın?",
"You have thirty minutes at lunchtime. What do you do?",
[
[
"Hızlıca yer, kalan süreyi işe ayırırım",
"Eat quickly and use the rest for work",
[
0,
2,
1,
-1
]
],
[
"Parkta tek başıma yürürüm",
"Walk in the park alone",
[
-2,
-1,
-1,
-2
]
],
[
"Masadakilerle sohbet ederek yerim",
"Eat while chatting with the table",
[
2,
-1,
-1,
1
]
],
[
"Dışarı çıkıp tanımadığım bir yere bakarım",
"Head out and check a place I don't know",
[
1,
-2,
-1,
2
]
]
],
"🍔"
],
[
"Yeni bir proje için sana serbest bütçe verildi. Neye harcarsın?",
"You're handed a free budget for a new project. What do you spend it on?",
[
[
"Araştırma ve doğru araçlara",
"Research and the right tools",
[
0,
2,
2,
-2
]
],
[
"Odaklanabileceğim sessiz bir kuruluma",
"A quiet setup where I can focus",
[
-2,
0,
-1,
-2
]
],
[
"Denenmemiş, riskli bir prototipe",
"An untested, risky prototype",
[
1,
-1,
0,
2
]
],
[
"Ekibin moralini ve birlikte çalışma alanına",
"Team morale and a shared workspace",
[
2,
0,
-1,
0
]
]
],
"💸"
],
[
"Büyük bir hata yaptığını fark ettin. Ne yaparsın?",
"You notice you made a big mistake. What do you do?",
[
[
"Nedenini bulur, tekrar etmesin diye süreci düzeltirim",
"Find the cause and fix the process so it can't repeat",
[
0,
2,
1,
-1
]
],
[
"Sessizce düzeltir, sonra bildiririm",
"Fix it quietly and report afterwards",
[
-2,
0,
-1,
-2
]
],
[
"Hemen ekibe söyleyip birlikte düzeltirim",
"Tell the team at once and fix it together",
[
1,
0,
-1,
1
]
],
[
"Hızlıca bir çözüm bulup denemeye girişirim",
"Quickly find a fix and just try it",
[
1,
-2,
1,
2
]
]
],
"🙈"
],
[
"Çalışma masanın hali nasıl?",
"What does your desk look like?",
[
[
"Minimal, bitki ve bir fincan çay",
"Minimal, a plant and a cup of tea",
[
-2,
1,
-1,
-2
]
],
[
"Düzenli, her şey yerli yerinde",
"Tidy, everything in its place",
[
0,
2,
2,
-2
]
],
[
"Fotoğraflar, notlar, ortak hatıralar",
"Photos, notes, shared memories",
[
1,
0,
-1,
1
]
],
[
"Karışık ama yaratıcı bir kaos",
"Messy but creative chaos",
[
1,
-2,
-1,
2
]
]
],
"🌱"
],
[
"Terfi teklifi geldi ama daha çok sorumluluk getiriyor. Ne yaparsın?",
"You're offered a promotion with much more responsibility. What do you do?",
[
[
"Rahatımı bozar mı diye uzun düşünürüm",
"Think long about whether it disturbs my peace",
[
-2,
1,
-1,
-2
]
],
[
"Hemen kabul ederim, yeni bir macera",
"Accept instantly, a new adventure",
[
1,
-2,
0,
2
]
],
[
"Ekibimle konuşup onların fikrini alırım",
"Talk with my team and hear their view",
[
2,
0,
-1,
0
]
],
[
"Artıları ve eksileri listelerim",
"List the pros and cons",
[
-1,
2,
2,
-1
]
]
],
"📈"
],
[
"Mesai bitti. Eve giderken ne yaparsın?",
"Work is over. What do you do on the way home?",
[
[
"Birine telefon edip günümü anlatırım",
"Call someone and tell them about my day",
[
2,
0,
0,
1
]
],
[
"Yarının planını gözden geçiririm",
"Review tomorrow's plan",
[
0,
2,
2,
-2
]
],
[
"Müzik açar, hiç konuşmam",
"Play music and say nothing",
[
-2,
0,
-1,
-2
]
],
[
"Farklı bir yoldan gidip yeni bir sokağa bakarım",
"Take a different route and see a new street",
[
1,
-2,
0,
2
]
]
],
"🚌"
]
],
"r": [
{
"e": "🎓",
"n": [
"Öğretmen",
"Teacher"
],
"v": [
1.1,
-0.2,
-0.7,
0.5
],
"d": [
"İnsanları anlamak ve onlarla birlikte büyümek senin işin. Sıcaklığın bir sınıfı, bir ekibi bir arada tutar.",
"Understanding people and growing alongside them is your thing. Your warmth holds a classroom, or a team, together."
]
},
{
"e": "⚙",
"n": [
"Mimar",
"Architect"
],
"v": [
-0.2,
1.4,
1.5,
-0.6
],
"d": [
"Plan, ölçü ve düzen. Hayallerini sağlam temeller üzerine kurarsın; yaptığın işin kalıcı olmasını istersin.",
"Plans, measurements, order. You build dreams on solid foundations and want your work to last."
]
},
{
"e": "🚀",
"n": [
"Girişimci",
"Entrepreneur"
],
"v": [
0.5,
-1.2,
0,
1.2
],
"d": [
"Fikir geldi mi durmazsın. Risk, hız ve cesaret; sıfırdan bir şey kurmak seni canlı tutar.",
"When an idea strikes, you don't stop. Risk, speed and nerve; building something from scratch keeps you alive."
]
},
{
"e": "🔎",
"n": [
"Araştırmacı",
"Researcher"
],
"v": [
-1.4,
0,
-0.8,
-1.1
],
"d": [
"Derin düşünür, sessizce çalışırsın. Bir konuya gömülüp yeni bir şey bulduğunda en mutlu hissedersin.",
"You think deeply and work quietly. You're happiest buried in a subject and discovering something new."
]
},
{
"e": "🎬",
"n": [
"Yapımcı",
"Producer"
],
"v": [
0.8,
-0.7,
-0.4,
0.9
],
"d": [
"İnsanları ve fikirleri bir araya getirirsin. Enerjin bulaşıcı; ortada bir şey olacaksa, sen oradasındır.",
"You bring people and ideas together. Your energy is contagious; if something is happening, you're there."
]
},
{
"e": "🩺",
"n": [
"Doktor",
"Doctor"
],
"v": [
-0.8,
0.7,
0.3,
-0.8
],
"d": [
"Sakin, dikkatli ve titizsin. Baskı altında bile net kalır, doğru kararı verirsin.",
"Calm, careful and thorough. Even under pressure you stay clear and make the right call."
]
}
]
},
{
"id": "yemek",
"emoji": "🍜",
"hue": 24,
"name": [
"Hangi Türk yemeğisin?",
"Which Turkish dish are you?"
],
"intro": [
"Mutfakta, sofrada, pazarda... On yemek anı, tek bir tabak: hangisi senin ruhunu anlatıyor?",
"In the kitchen, at the table, in the market... Ten food moments, one dish: which one is your spirit?"
],
"q": [
[
"Pazar sabahı erkenden uyandın. Kahvaltı sofrası nasıl kurulsun?",
"You wake up early on Sunday. How should breakfast be set?",
[
[
"Herkesi çağırır, kocaman bir sofra kurarız",
"Invite everyone for a huge spread",
[
2,
-1,
-1,
1
]
],
[
"Her şey tabaklarda, düzgün ve zamanında",
"Everything neatly plated and on time",
[
0,
2,
1,
-1
]
],
[
"Tek kişilik, çay ve sade bir tabak",
"A solo plate with tea",
[
-2,
0,
-1,
-1
]
],
[
"Ne bulursam, ne olursa, doğaçlama",
"Whatever I find, improvised",
[
1,
-2,
0,
2
]
]
],
"🍳"
],
[
"Misafirlerin geliyor, yemek senin işin. İlk adımın ne olur?",
"Guests are coming and dinner is on you. What's your first step?",
[
[
"Menü yapar, alışveriş listesini çıkarırım",
"Plan a menu and write the shopping list",
[
1,
2,
2,
-1
]
],
[
"Herkesin neyi sevdiğini sorarım",
"Ask what everyone likes",
[
2,
1,
-1,
1
]
],
[
"Basit ve güvenli, bildiğim tarifi seçerim",
"Pick a simple, safe recipe I know",
[
-1,
0,
-1,
-2
]
],
[
"Pazara gidip ne taze ise onu alırım",
"Go to the market and grab whatever's fresh",
[
2,
-2,
0,
2
]
]
],
"🛒"
],
[
"Mutfakta bir tarif eksik malzemeyle kaldı. Ne yaparsın?",
"A recipe is missing an ingredient. What do you do?",
[
[
"Komşuya gidip ödünç alırım",
"Borrow it from a neighbour",
[
2,
0,
0,
1
]
],
[
"Eldekiyle sade bir şey yaparım",
"Make something plain with what I have",
[
-2,
-1,
-1,
-2
]
],
[
"Yerine geçecek doğru oranı hesaplarım",
"Calculate the correct substitute",
[
0,
2,
2,
-2
]
],
[
"Aklıma gelen başka bir şeyi katarım",
"Throw in whatever else comes to mind",
[
2,
-2,
0,
2
]
]
],
"🧂"
],
[
"Lokantada menüyü açtın. Nasıl seçersin?",
"You open the menu in a restaurant. How do you choose?",
[
[
"Hep sipariş ettiğim yemeği isterim",
"My usual dish",
[
-1,
0,
-1,
-2
]
],
[
"En garip görüneni sipariş ederim",
"Order the weirdest-looking thing",
[
2,
-2,
0,
2
]
],
[
"Masadakilerle paylaşılacak şeyleri seçeriz",
"We pick things to share around the table",
[
2,
0,
-2,
1
]
],
[
"Önerilere ve fiyat dengesine bakarım",
"Check recommendations and value for money",
[
0,
2,
2,
-1
]
]
],
"📚"
],
[
"Yemek yaparken müziği nasıl açarsın?",
"How do you play music while cooking?",
[
[
"Rastgele bir liste, ne çıkarsa",
"A random playlist, whatever comes up",
[
1,
-1,
0,
2
]
],
[
"Sessiz, sadece tencere sesi",
"Silence, just the sound of pots",
[
-2,
0,
-1,
-1
]
],
[
"Yüksek sesle, sevdiğim herkesle şarkı söylerek",
"Loud, singing with everyone I love",
[
1,
0,
-1,
1
]
],
[
"Hafifçe, tarifle ritim tutturarak",
"Softly, in rhythm with the recipe",
[
0,
2,
2,
-2
]
]
],
"🎶"
],
[
"Yemek yanmak üzere, tam o sırada telefon çaldı. Ne yaparsın?",
"The food is about to burn and the phone rings. What do you do?",
[
[
"Telefonu açar, yemeği bir arkadaşa emanet ederim",
"Pick up and hand the food to a friend",
[
2,
0,
0,
1
]
],
[
"Telefonu görmezden gelirim",
"Ignore the phone",
[
-2,
0,
-2,
-2
]
],
[
"Ocağı kapatır, sonra telefona bakarım",
"Turn off the heat, then check the phone",
[
-1,
2,
2,
-1
]
],
[
"Telefonu açar, tavayı da kurtarırım",
"Answer and rescue the pan at once",
[
0,
-2,
0,
2
]
]
],
"🔥"
],
[
"Bayram sofrasında oturuyorsun. En sevdiğin şey ne?",
"You sit at a holiday table. What do you love most?",
[
[
"Sofranın düzeni ve doğru sırayla gelen yemekler",
"The table's order and dishes arriving in the right sequence",
[
0,
1,
2,
-1
]
],
[
"Tüm ailenin bir arada olması",
"Having the whole family together",
[
2,
-1,
-1,
1
]
],
[
"Beklenmedik bir yemek ya da yeni bir tarif",
"An unexpected dish or a new recipe",
[
1,
-2,
0,
2
]
],
[
"Kalabalıktan uzak, sessiz bir köşe ve tatlı",
"A quiet corner away from the crowd, and dessert",
[
-2,
-1,
-1,
-2
]
]
],
"🎊"
],
[
"Acı biber koyarken ne yaparsın?",
"How do you handle chilli?",
[
[
"Hiç koymam, yumuşak lezzet daha iyi",
"None, mellow is better",
[
-1,
0,
-1,
-2
]
],
[
"Bol bol, ne kadar acı o kadar iyi",
"Lots, the hotter the better",
[
1,
-2,
0,
2
]
],
[
"Ölçülü, dengeli koyarım",
"Add a measured, balanced amount",
[
0,
2,
1,
-1
]
],
[
"Herkesin tabağına ayrı ayrı sorarım",
"Ask each person separately",
[
2,
-1,
-1,
1
]
]
],
"🔥"
],
[
"Gece yarısı acıktın. Ne yaparsın?",
"You're hungry at midnight. What do you do?",
[
[
"Buzdolabına bakıp dengeli bir şey hazırlarım",
"Check the fridge and prepare something balanced",
[
0,
2,
2,
-1
]
],
[
"Sokakta açık ilk yere girerim",
"Walk into the first open place on the street",
[
1,
-1,
0,
2
]
],
[
"Arkadaşlara yazıp dışarı çıkarız",
"Text friends and go out",
[
2,
0,
-1,
1
]
],
[
"Kendime sessiz bir tost yaparım",
"Make myself a quiet toast",
[
-2,
0,
-1,
-1
]
]
],
"🌛"
],
[
"Bir yemeğin hikâyesi sana en çok ne anlatır?",
"What does a dish's story tell you most?",
[
[
"Nostaljik bir anıyı",
"A nostalgic memory",
[
-2,
0,
-1,
-2
]
],
[
"Yöntemini ve doğru uygulama sırasını",
"The method and the right sequence",
[
0,
2,
2,
-2
]
],
[
"Kimlerle, kimler için yapıldığını",
"Who made it and for whom",
[
2,
0,
-1,
1
]
],
[
"Nasıl keşfedildiğini ve değiştiğini",
"How it was discovered and how it changed",
[
1,
-2,
0,
1
]
]
],
"📚"
]
],
"r": [
{
"e": "🍝",
"n": [
"Mantı",
"Manti"
],
"v": [
1,
-0.1,
-0.7,
0.6
],
"d": [
"Emek, sabır ve paylaşım. Küçük küçük katlanan her parça sevdiklerin için; sofranı kalabalık tutarsın.",
"Effort, patience and sharing. Every tiny fold is for the people you love; you keep your table full."
]
},
{
"e": "🍳",
"n": [
"Güveç",
"Clay-pot stew"
],
"v": [
-0.2,
1.4,
1.5,
-0.8
],
"d": [
"Yavaş ve doğru pişen bir bütün: düzenli, güvenilir, her seferinde tutan. Herkes sana güvenir.",
"Slow and well-cooked: orderly, dependable, it works every time. Everyone trusts you."
]
},
{
"e": "🌯",
"n": [
"Lahmacun",
"Lahmacun"
],
"v": [
0.6,
-1.2,
0,
1.2
],
"d": [
"Hızlı, cesur ve baharatlı. Sokakta, ayakta, anında; hayat senin için tam böyle yaşanır.",
"Quick, bold and spicy. On the street, standing, in the moment; that's exactly how you live life."
]
},
{
"e": "🍜",
"n": [
"Mercimek çorbası",
"Lentil soup"
],
"v": [
-1.4,
-0.1,
-0.8,
-1
],
"d": [
"Sade, sıcak, iyi gelen. Gösterişi sevmezsin ama senin yanında insanlar şifa bulur.",
"Simple, warm and comforting. You don't like show, but people feel healed around you."
]
},
{
"e": "🍢",
"n": [
"Kebap",
"Kebab"
],
"v": [
0.8,
-0.8,
-0.3,
0.9
],
"d": [
"Coşkulu, kalabalık ve ateşli. Ortamın yıldızı sensin; sen girince masaya hareket gelir.",
"Lively, big and fiery. You're the star of any room; when you walk in, the table comes alive."
]
},
{
"e": "🍩",
"n": [
"Sütlaç",
"Rice pudding"
],
"v": [
-0.7,
0.7,
0.3,
-1
],
"d": [
"Sakin, tatlı ve titiz. Küçük detaylara özen gösterir, huzuru en güzel şekilde saklarsın.",
"Calm, sweet and careful. You tend to the small details and keep peace in the loveliest way."
]
}
]
},
{
"id": "gezegen",
"emoji": "🪐",
"hue": 275,
"name": [
"Hangi gezegensin?",
"Which planet are you?"
],
"intro": [
"Gökyüzüne baktığın bir gece. On soru, güneş sistemindeki yerin: hangisi sensin?",
"A night under the open sky. Ten questions, your place in the solar system: which one are you?"
],
"q": [
[
"Gece gökyüzüne baktığında ilk ne düşünürsün?",
"When you look at the night sky, what's your first thought?",
[
[
"Keşke herkes bu manzarayı birlikte görse",
"I wish everyone could see this together",
[
2,
0,
-1,
1
]
],
[
"Gidip oraya bakmak isterim",
"I want to go and see it up close",
[
1,
-2,
0,
2
]
],
[
"Sessizce izlemekten huzur bulurum",
"I find peace in watching it silently",
[
-2,
0,
-1,
-2
]
],
[
"Hangi takımyıldız hangisi diye bakarım",
"Work out which constellation is which",
[
0,
2,
2,
0
]
]
],
"🌌"
],
[
"Bir kamp ateşinin başındasın. Ne yaparsın?",
"You're sitting by a campfire. What do you do?",
[
[
"Alevleri sessizce izlerim",
"Watch the flames in silence",
[
-2,
0,
-1,
-2
]
],
[
"Hikâye anlatır, şarkı söylerim",
"Tell stories and sing songs",
[
2,
0,
-1,
2
]
],
[
"Odunu düzenler, ateşi sürdürürüm",
"Arrange the wood and keep the fire going",
[
0,
2,
1,
-1
]
],
[
"Karanlığa yürüyüp çevreyi keşfederim",
"Walk into the dark to explore",
[
1,
-2,
1,
2
]
]
],
"🔥"
],
[
"Sürpriz bir uzay yolculuğu teklifi aldın. İlk tepkin?",
"You get a surprise offer for a space trip. First reaction?",
[
[
"Arkadaşlarımla birlikte gidebilir miyim diye sorarım",
"Ask if I can go with friends",
[
2,
0,
-2,
1
]
],
[
"Süreyi, güvenliği ve programı sorarım",
"Ask about duration, safety and schedule",
[
0,
2,
1,
-1
]
],
[
"Biraz düşünmem lazım, evden uzak kalmak zor",
"I need to think, being away from home is hard",
[
-2,
0,
-1,
-2
]
],
[
"Hemen evet derim",
"Say yes immediately",
[
1,
-2,
0,
2
]
]
],
"🚀"
],
[
"Yeni bir ortamda tanımadığın insanlarla karşılaştın. Nasıl davranırsın?",
"You meet strangers in a new setting. How do you act?",
[
[
"Kenarda dururum, gözlemlerim",
"Stay on the edge and watch",
[
-2,
0,
-2,
-2
]
],
[
"Hemen sohbet başlatırım",
"Start chatting right away",
[
2,
0,
-1,
1
]
],
[
"Kimlerin ne iş yaptığını gözlemlerim",
"Observe who does what",
[
1,
2,
2,
-1
]
],
[
"Garip bir soruyla buzu kırarım",
"Break the ice with a quirky question",
[
2,
-2,
0,
2
]
]
],
"🤝"
],
[
"Bir arkadaşın büyük bir başarı kazandı. Tepkin?",
"A friend achieved something big. Your reaction?",
[
[
"Sarılır, hemen kutlama yaparım",
"Hug them and throw a celebration",
[
2,
0,
-1,
0
]
],
[
"Hadi macera: hemen bir kutlama yolculuğu",
"Let's go: an instant celebration trip",
[
1,
-2,
0,
1
]
],
[
"Onunla emeğin detaylarını konuşurum",
"Talk through the details of their effort",
[
-1,
2,
2,
-1
]
],
[
"İçten bir not bırakırım",
"Leave a heartfelt note",
[
-2,
0,
-1,
-2
]
]
],
"🥇"
],
[
"Bir günde yapabileceğin tek bir şey olsa ne yapardın?",
"If you could do just one thing in a day, what would it be?",
[
[
"Sevdiklerimle uzun bir yemek",
"A long meal with loved ones",
[
1,
0,
-1,
1
]
],
[
"Bilmediğim bir yere gitmek",
"Go somewhere I don't know",
[
1,
-1,
0,
2
]
],
[
"Kitap ve sessizlik",
"A book and silence",
[
-1,
0,
-1,
-2
]
],
[
"Kafamı toparlayıp planlarımı yazmak",
"Clear my head and write my plans",
[
0,
2,
1,
-1
]
]
],
"⏰"
],
[
"Işığın ve sıcaklığın sana göre ne anlama gelir?",
"What do warmth and light mean to you?",
[
[
"Düzen ve netlik",
"Order and clarity",
[
0,
2,
2,
0
]
],
[
"Dinlenme ve huzur",
"Rest and peace",
[
-2,
0,
-1,
-2
]
],
[
"İnsanlar arası sıcaklık",
"The warmth between people",
[
2,
0,
-2,
1
]
],
[
"Enerji ve hareket",
"Energy and movement",
[
1,
-2,
-1,
2
]
]
],
"🌞"
],
[
"Bir toplantıda sana mikrofon uzatıldı. Ne yaparsın?",
"Someone hands you a microphone at a gathering. What do you do?",
[
[
"Teşekkür edip mikrofonu geri veririm",
"Thank them and hand it back",
[
-2,
1,
-1,
-2
]
],
[
"Hepsini güldürüp alkış alırım",
"Make everyone laugh and get applause",
[
2,
0,
-1,
1
]
],
[
"Doğaçlama bir şeyler söylerim",
"Improvise something",
[
2,
-2,
0,
2
]
],
[
"Hazırlıklı ve net bir konuşma yaparım",
"Give a prepared, clear speech",
[
0,
2,
2,
0
]
]
],
"🎶"
],
[
"Bir yolculukta rota kapalıydı. Ne yaparsın?",
"On a trip, the route is closed. What do you do?",
[
[
"Yoldakilerle konuşup alternatif ararız",
"Talk to others and look for alternatives together",
[
2,
0,
-1,
0
]
],
[
"Bilinmeyen yola dalarım",
"Plunge down the unknown road",
[
2,
-2,
0,
2
]
],
[
"Haritadan yeni bir rota çizerim",
"Chart a new route on the map",
[
0,
2,
1,
-1
]
],
[
"Durup beklerim, yol açılır",
"Stop and wait for it to clear",
[
-2,
0,
-2,
-2
]
]
],
"🚗"
],
[
"Yıldızlar sana bir şey fısıldasa ne olurdu?",
"If the stars whispered something to you, what would it be?",
[
[
"'Her şey planlandığı gibi.'",
"'Everything is going to plan.'",
[
1,
2,
2,
-1
]
],
[
"'Dinlen, acele yok.'",
"'Rest, there's no hurry.'",
[
-2,
0,
-1,
-2
]
],
[
"'Yalnız değilsin.'",
"'You're not alone.'",
[
2,
0,
-1,
0
]
],
[
"'Yeni bir dünya seni bekliyor.'",
"'A new world awaits you.'",
[
1,
-2,
-1,
2
]
]
],
"✨"
]
],
"r": [
{
"e": "🌍",
"n": [
"Dünya",
"Earth"
],
"v": [
1,
0,
-0.8,
0.5
],
"d": [
"Sıcak, canlı ve herkesi barındıran. Etrafındaki herkes seninle kendini evinde hisseder.",
"Warm, alive and welcoming to all. Everyone around you feels at home."
]
},
{
"e": "🪐",
"n": [
"Satürn",
"Saturn"
],
"v": [
-0.2,
1.3,
1.4,
-0.4
],
"d": [
"Halkaların gibi düzenli ve zarifsin. Her şeyin bir yeri, her işin bir sırası var.",
"Orderly and elegant like your rings. Everything has a place, every task a sequence."
]
},
{
"e": "❤",
"n": [
"Mars",
"Mars"
],
"v": [
0.6,
-1.3,
0.1,
1.2
],
"d": [
"Kırmızı, cesur, kâşif. Sınırların ötesini görmek istiyorsun ve oraya ilk sen gitmek istiyorsun.",
"Red, bold, an explorer. You want to see beyond the boundaries and be the first to get there."
]
},
{
"e": "🌛",
"n": [
"Ay",
"The Moon"
],
"v": [
-1.4,
0,
-0.8,
-1.3
],
"d": [
"Sakin, parlayan ve düşünceli. Geceleri en çok sen oradasın; sessizce gelgit yaratırsın.",
"Calm, glowing and thoughtful. You're most present at night, quietly shifting the tides."
]
},
{
"e": "🌞",
"n": [
"Güneş",
"The Sun"
],
"v": [
0.9,
-0.6,
-0.4,
0.8
],
"d": [
"Her şeyin çevresinde döndüğü merkez. Işığın ve enerjin herkesi ısıtır, hep hareket halindesin.",
"The center everything revolves around. Your light and energy warm everyone, and you're always in motion."
]
},
{
"e": "💙",
"n": [
"Neptün",
"Neptune"
],
"v": [
-0.9,
0.7,
0.3,
-0.8
],
"d": [
"Derin, uzak ve dingin. Dışarıdan sessiz, içeride koca bir okyanus var.",
"Deep, distant and serene. Quiet outside, a whole ocean inside."
]
}
]
},
{
"id": "cocuk",
"emoji": "🎲",
"hue": 150,
"name": [
"Hangi çocukluk oyunusun?",
"Which childhood game are you?"
],
"intro": [
"Sokakta, bahçede, okul çıkışında... On anı, tek bir oyun: hangisi sensin?",
"On the street, in the garden, after school... Ten memories, one game: which one are you?"
],
"q": [
[
"Okul çıkışında dışarı fırladın. İlk ne yaparsın?",
"School's out and you burst outside. What do you do first?",
[
[
"Arkadaşları toplar, ne oynayacağımıza karar veririm",
"Gather friends and decide what to play",
[
2,
0,
-1,
2
]
],
[
"Çantamı düzeltir, doğru yola yürürüm",
"Fix my bag and walk the right way",
[
0,
2,
2,
-1
]
],
[
"Kenarda tek başıma bir şeyler çizerim",
"Draw something alone on the side",
[
-2,
-1,
-1,
-2
]
],
[
"Kuralsız bir yarışa girerim",
"Jump into a race with no rules",
[
1,
-2,
0,
1
]
]
],
"🎓"
],
[
"Mahallede yeni bir çocuk geldi. Ne yaparsın?",
"A new kid moved into the neighbourhood. What do you do?",
[
[
"Önce tanışırım, adını ve okulunu sorarım",
"Introduce myself and ask their name and school",
[
0,
2,
2,
-1
]
],
[
"Uzaktan izler, sonra yaklaşırım",
"Watch from a distance and approach later",
[
-2,
1,
-1,
-2
]
],
[
"Hemen oyuna katarım",
"Pull them into the game at once",
[
2,
0,
-1,
2
]
],
[
"Beraber bir keşfe çıkarız",
"Go exploring together",
[
1,
-2,
-1,
2
]
]
],
"🏠"
],
[
"Oyunda kuralları kim koyar?",
"In a game, who makes the rules?",
[
[
"Birlikte karar veririz",
"We decide together",
[
2,
0,
-1,
0
]
],
[
"Ben, çünkü kurallar net olmalı",
"Me, because rules must be clear",
[
0,
2,
1,
-1
]
],
[
"Kural yok, oynarken buluruz",
"No rules, we'll find them as we play",
[
2,
-2,
0,
2
]
],
[
"Başkası koysun, ben uyarım",
"Someone else, I'll follow",
[
-2,
0,
0,
-2
]
]
],
"⚖"
],
[
"Oyun sırasında yere düştün ve dizin kanadı. Ne yaparsın?",
"You fall during a game and scrape your knee. What do you do?",
[
[
"Bir kenarda oturup dinlenirim",
"Sit aside and rest",
[
-2,
1,
-1,
-2
]
],
[
"Arkadaşlar yardım eder, sonra gülüşürüz",
"Friends help me, then we laugh",
[
1,
0,
-1,
1
]
],
[
"Silkinip oyuna devam ederim",
"Shake it off and keep playing",
[
1,
-2,
0,
2
]
],
[
"Eve gidip temizler, geri gelirim",
"Go home to clean it and come back",
[
1,
2,
2,
-1
]
]
],
"❤"
],
[
"Yağmur başladı. Ne yaparsın?",
"It starts to rain. What do you do?",
[
[
"Pencereden yağmuru izlerim",
"Watch the rain from the window",
[
-2,
0,
-1,
-2
]
],
[
"Eve koşar, sıcak kalırım",
"Run home and stay warm",
[
0,
2,
1,
-1
]
],
[
"Hep birlikte yağmurda koşarız",
"We all run in the rain together",
[
2,
0,
-1,
0
]
],
[
"Su birikintilerine atlarım",
"Jump in the puddles",
[
1,
-2,
0,
2
]
]
],
"🌧️"
],
[
"Gizli bir mağara buldunuz. Ne yaparsınız?",
"You found a secret cave. What do you do?",
[
[
"İçeri dalarım, ilk giren ben olurum",
"Dive in, first one inside",
[
1,
-2,
1,
2
]
],
[
"Hemen herkese söyler, beraber gireriz",
"Tell everyone and go in together",
[
1,
0,
-1,
1
]
],
[
"Fener ve ip alıp hazırlıklı gireriz",
"Come back with a torch and rope",
[
1,
2,
2,
-1
]
],
[
"Gizli yer olarak saklarım",
"Keep it as my hidden spot",
[
-2,
0,
-1,
-2
]
]
],
"🕳️"
],
[
"Akşam ezanı okundu, eve çağırılıyorsun. Tepkin?",
"It's evening and you're called home. Your reaction?",
[
[
"İyi ki eve gidiyorum, yoruldum",
"Glad to go home, I'm tired",
[
-2,
-1,
-1,
-2
]
],
[
"Zamanında gidiyorum, söz vermiştim",
"I go on time, I promised",
[
0,
2,
2,
-1
]
],
[
"Son bir tur daha, olur mu?",
"One more round, please?",
[
1,
-1,
0,
2
]
],
[
"Oyun bitmesin, arkadaşlar da bizde kalsın",
"Don't let the game end, let friends stay",
[
2,
0,
-1,
1
]
]
],
"🏠"
],
[
"Yaz tatilinin ilk günü. Ne yaparsın?",
"First day of summer holiday. What do you do?",
[
[
"Tüm arkadaşlarla buluşma ayarlarım",
"Arrange meetups with all my friends",
[
2,
0,
-1,
0
]
],
[
"Tatil için küçük bir program yaparım",
"Make a little holiday schedule",
[
-1,
2,
2,
-1
]
],
[
"Aklıma ne gelirse, ilk sokağa çıkarım",
"Run out into the street, whatever comes to mind",
[
1,
-2,
1,
2
]
],
[
"Kitap ve ağaç gölgesi",
"A book and a shady tree",
[
-2,
0,
-1,
-1
]
]
],
"🌞"
],
[
"Bir oyunda kaybettin. Ne yaparsın?",
"You lost a game. What do you do?",
[
[
"Biraz küsüp kenara çekilirim",
"Sulk a little and step aside",
[
-2,
0,
0,
-2
]
],
[
"Gülüp kazananı tebrik ederim",
"Laugh and congratulate the winner",
[
2,
0,
-1,
0
]
],
[
"Hemen rövanş isterim",
"Demand a rematch immediately",
[
1,
-2,
0,
2
]
],
[
"Hatamı analiz edip bir dahaki sefere hazırlanırım",
"Analyze my mistakes and prepare for next time",
[
1,
2,
2,
-1
]
]
],
"😅"
],
[
"Oyun gününü en iyi ne anlatır?",
"What best describes your play day?",
[
[
"Çok kalabalık ve gürültülü",
"Crowded and noisy",
[
2,
0,
0,
1
]
],
[
"Koşuşturmalı ve sürprizli",
"Hectic and full of surprises",
[
1,
-2,
0,
2
]
],
[
"Dengeli, her şey sırasında",
"Balanced, everything in turn",
[
0,
2,
2,
0
]
],
[
"Sakin ve içine dönük",
"Calm and inward",
[
-2,
1,
-1,
-2
]
]
],
"🎈"
]
],
"r": [
{
"e": "🙈",
"n": [
"Saklambaç",
"Hide and seek"
],
"v": [
1,
0,
-0.8,
0.5
],
"d": [
"Sıcak bir enerjin ve gizli bir yanın var. Hem kalabalıkta olmayı hem de sessizce kaybolmayı seversin.",
"You have warm energy and a hidden side. You like being in the crowd and slipping away quietly."
]
},
{
"e": "🎯",
"n": [
"Misket",
"Marbles"
],
"v": [
0,
1.3,
1.4,
-0.5
],
"d": [
"Hedef, hesap ve dikkat. Her atışı ölçersin; kazanmak kadar doğru oynamak da önemli.",
"Target, calculation and focus. You measure every shot; playing right matters as much as winning."
]
},
{
"e": "👟",
"n": [
"Ebelemece",
"Tag"
],
"v": [
0.5,
-1.3,
0,
1.2
],
"d": [
"Hızlı, cesur ve hareketlisin. Durmak yok; kovalamak ya da kaçmak, hepsi bir macera.",
"Fast, bold and always moving. No stopping; chasing or fleeing, it's all an adventure."
]
},
{
"e": "🪁",
"n": [
"Uçurtma",
"Kite"
],
"v": [
-1.5,
0,
-0.7,
-1.2
],
"d": [
"Sessiz ve hayalperestsin. Gökyüzüne bakıp düşünmek, ipi ince ayarla tutmak seni dinlendirir.",
"Quiet and dreamy. Looking at the sky and holding the string just right is how you relax."
]
},
{
"e": "🎈",
"n": [
"İp atlama",
"Jump rope"
],
"v": [
0.8,
-0.7,
-0.4,
0.8
],
"d": [
"Neşeli ve birlikte oynanan bir ritim; herkes sırasını bekler, sen de ortamın ritmisin.",
"A joyful rhythm played together; everyone waits their turn and you're the beat of the group."
]
},
{
"e": "🛠",
"n": [
"Yapı blokları",
"Building blocks"
],
"v": [
-0.8,
0.8,
0.2,
-0.9
],
"d": [
"Sabırlı bir mimarsın. Yavaş yavaş, parça parça bir şey kurmak ve bitirmek seni mutlu eder.",
"A patient builder. You love creating something piece by piece, slowly, and finishing it."
]
}
]
},
{
"id": "bitki",
"emoji": "🌱",
"hue": 128,
"name": [
"Hangi ev bitkisisin?",
"Which houseplant are you?"
],
"intro": [
"Pencere kenarı, saksı, biraz güneş. On soru, tek bir bitki: hangisi sana benziyor?",
"A windowsill, a pot, a little sun. Ten questions, one plant: which one looks like you?"
],
"q": [
[
"Sabah uyandın ve evde kimse yok. Ne yaparsın?",
"You wake up and nobody else is home. What do you do?",
[
[
"Kahve yapar, sessizliğin tadını çıkarırım",
"Make coffee and savour the silence",
[
-2,
1,
-1,
-2
]
],
[
"Güne programım ve yapılacaklarla başlarım",
"Start the day with my schedule and tasks",
[
0,
2,
2,
-2
]
],
[
"Hemen birine mesaj atıp sohbet başlatırım",
"Text someone right away to start a chat",
[
2,
0,
-1,
0
]
],
[
"Pencereyi açıp dışarı çıkmak için bir bahane bulurum",
"Open the window and find a reason to head out",
[
1,
-2,
1,
2
]
]
],
"🏠"
],
[
"Evine gelen misafirlere ne ikram edersin?",
"What do you serve guests who visit?",
[
[
"Ne varsa, hızlıca ve neşeyle",
"Whatever's there, quick and cheerful",
[
1,
-2,
0,
1
]
],
[
"Önceden hazırladığım küçük bir menü",
"A small menu I prepared in advance",
[
0,
2,
2,
-1
]
],
[
"Çay, bir de sessiz bir sohbet",
"Tea and quiet conversation",
[
-2,
0,
-1,
-1
]
],
[
"Kapıdan girer girmez sofra kurarım",
"Set the table the moment they walk in",
[
2,
0,
-2,
1
]
]
],
"🍪"
],
[
"Bir hafta tatile gidiyorsun. Evi nasıl bırakırsın?",
"You're leaving for a week-long trip. How do you leave the house?",
[
[
"Kapıyı çekip çıkarım, gerisi nasılsa olur",
"Pull the door shut; the rest will sort itself out",
[
1,
-2,
-1,
2
]
],
[
"Her şey yerli yerinde, sakin ve temiz",
"Everything in place, calm and clean",
[
-2,
0,
-1,
-2
]
],
[
"Listeyi kontrol eder, her şeyi sırayla kapatırım",
"Check my list and switch everything off in order",
[
0,
2,
2,
0
]
],
[
"Komşuyu ya da arkadaşı anahtarla bırakırım",
"Leave a key with a neighbour or friend",
[
2,
0,
-1,
2
]
]
],
"✈"
],
[
"Yağmurlu bir pazar günü. Ne yaparsın?",
"A rainy Sunday. What do you do?",
[
[
"Evi düzenleyip yapılacakları bitirmek için fırsat bilirim",
"See it as a chance to tidy and get things done",
[
0,
2,
2,
-1
]
],
[
"Arkadaşları eve çağırıp oyun gecesi yaparım",
"Invite friends over for game night",
[
2,
0,
-2,
1
]
],
[
"Şemsiyesiz çıkıp yağmurda yürürüm",
"Go out without an umbrella and walk in the rain",
[
2,
-2,
0,
2
]
],
[
"Battaniye, çay ve bir film",
"Blanket, tea and a film",
[
-2,
0,
-1,
-2
]
]
],
"☂"
],
[
"Sana bir saksı çiçek hediye ettiler. İlk tepkin?",
"Someone gives you a potted flower. First reaction?",
[
[
"Nasıl bakılacağını araştırır, takvim yaparım",
"Research how to care for it and make a schedule",
[
0,
2,
1,
-1
]
],
[
"Teşekkür edip herkese gösteririm",
"Thank them and show it to everyone",
[
2,
0,
-2,
1
]
],
[
"Hemen yeni bir yere koyup denerim",
"Try it somewhere new right away",
[
1,
-1,
0,
2
]
],
[
"Pencerenin yanına koyup izlerim",
"Put it by the window and just watch it",
[
-2,
0,
-1,
-2
]
]
],
"🌸"
],
[
"Arkadaşınla bir anlaşmazlık yaşadın. Sonrasında ne yaparsın?",
"You've had a disagreement with a friend. What do you do afterward?",
[
[
"Bir süre uzaklaşır, kafamı dağıtırım",
"Step away for a while to clear my head",
[
1,
-2,
-1,
2
]
],
[
"Ne olduğunu düşünür, sonra net bir şekilde konuşurum",
"Think it through, then speak clearly",
[
0,
2,
2,
-1
]
],
[
"Zamana bırakır, kendiliğinden geçer derim",
"Leave it to time, it will pass",
[
-2,
1,
-1,
-2
]
],
[
"Bir an önce konuşup barışmak isterim",
"Talk it out soon and make peace",
[
2,
1,
-1,
1
]
]
],
"💬"
],
[
"Yeni bir mekâna gittiğinde nerede durursun?",
"Where do you stand in a new place?",
[
[
"Kalabalığın ortasında",
"In the middle of the crowd",
[
2,
0,
-2,
1
]
],
[
"Bir köşede, gözlemleyerek",
"In a corner, observing",
[
-2,
0,
0,
-2
]
],
[
"Çıkışa yakın, her şeyi görebileceğim bir yerde",
"Near the exit where I can see everything",
[
0,
2,
2,
-1
]
],
[
"Her yeri gezip dolaşıyorum",
"Wandering everywhere",
[
1,
-1,
0,
2
]
]
],
"🚩"
],
[
"Sabahları sana ilk kim iyi gelir?",
"Who feels best first thing in the morning?",
[
[
"Planı hatırlatan bir not",
"A note reminding me of the plan",
[
1,
2,
2,
-1
]
],
[
"Sessizlik",
"Silence",
[
-2,
1,
-1,
-2
]
],
[
"Beni gülümseten biri",
"Someone who makes me smile",
[
2,
-1,
-1,
1
]
],
[
"Beni dışarı çağıran bir ses",
"A voice calling me outside",
[
1,
-2,
-1,
2
]
]
],
"🌅"
],
[
"Kendine bir ödül verecek olsan bu ne olurdu?",
"If you gave yourself a reward, what would it be?",
[
[
"Bilinmeyen bir yere gezi",
"A trip somewhere unknown",
[
1,
-2,
0,
2
]
],
[
"Düzenli bir ev ve bitmiş bir liste",
"A tidy home and a finished list",
[
0,
2,
1,
-1
]
],
[
"Bir gün tamamen yalnız ve sessiz",
"A day completely alone and quiet",
[
-2,
1,
-1,
-2
]
],
[
"Sevdiklerimle bir akşam yemeği",
"A dinner with loved ones",
[
2,
0,
0,
1
]
]
],
"🎁"
],
[
"Seni en çok ne besler?",
"What nourishes you most?",
[
[
"İnsanların sıcaklığı",
"The warmth of people",
[
2,
0,
-1,
0
]
],
[
"Değişim ve yenilik",
"Change and novelty",
[
0,
-2,
0,
2
]
],
[
"Dinginlik",
"Stillness",
[
-2,
0,
-1,
-2
]
],
[
"Düzenli bir yaşam",
"An orderly life",
[
0,
2,
2,
-2
]
]
],
"💧"
]
],
"r": [
{
"e": "🌼",
"n": [
"Ayçiçeği",
"Sunflower"
],
"v": [
1.1,
-0.1,
-0.9,
0.6
],
"d": [
"Sen ışığa dönenlerdensin; insanlar senin etrafında toplanır, enerjin onları da büyütür.",
"You turn toward the light, and people gather around you; your energy helps them grow."
]
},
{
"e": "🌵",
"n": [
"Kaktüs",
"Cactus"
],
"v": [
-0.1,
1.3,
1.4,
-0.6
],
"d": [
"Dayanıklı, düzenli ve bağımsızsın. Az şeyle çok iş yaparsın; kimseye yük olmazsın.",
"Resilient, orderly and independent. You do a lot with little and never burden anyone."
]
},
{
"e": "🌿",
"n": [
"Sarmaşık",
"Ivy"
],
"v": [
0.5,
-1.3,
0,
1.2
],
"d": [
"Her yere uzanırsın; yeni yerler, yeni fırsatlar. Duvar da olsa yolunu bulursun.",
"You reach everywhere; new places, new chances. Even a wall won't stop you."
]
},
{
"e": "🪷",
"n": [
"Nilüfer",
"Water lily"
],
"v": [
-1.4,
0.2,
-0.6,
-1.1
],
"d": [
"Sakin, zarif ve derin. Yüzeyde dingin, altında güçlü bir kök yatar.",
"Calm, graceful and deep. Still on the surface, with a strong root beneath."
]
},
{
"e": "🌸",
"n": [
"Hibiskus",
"Hibiscus"
],
"v": [
0.8,
-0.8,
-0.5,
0.9
],
"d": [
"Renkli, canlı ve dikkat çeken. Gittiğin her yeri bir tatile çevirirsin.",
"Colourful, vivid and eye-catching. You turn every place into a holiday."
]
},
{
"e": "🌱",
"n": [
"Bambu",
"Bamboo"
],
"v": [
-0.8,
0.7,
0.3,
-0.8
],
"d": [
"Sessizce, kararlı büyürsün. Fırtınada eğilir, sonra dimdik kalkarsın.",
"You grow quietly and steadily. You bend in a storm, then stand straight again."
]
}
]
},
{
"id": "spor",
"emoji": "👟",
"hue": 100,
"name": [
"Hangi spor sana uygun?",
"Which sport suits you?"
],
"intro": [
"Sabah antrenman, akşam maç ya da sessiz bir yürüyüş. On soru, tek bir spor: hangisi sen?",
"Morning training, evening match or a quiet walk. Ten questions, one sport: which is you?"
],
"q": [
[
"Pazar sabahı erken kalkıp spor yapmaya karar verdin. Nasıl?",
"You decide to get up early on Sunday and exercise. How?",
[
[
"Tek başıma, sakin bir tempoda",
"Alone, at a calm pace",
[
-2,
0,
-1,
-1
]
],
[
"Bir program ve süre belirleyip uyarım",
"Set a program and time and stick to it",
[
0,
2,
1,
-1
]
],
[
"Arkadaşlarla sözleşip birlikte giderim",
"Agree with friends and go together",
[
2,
-1,
-1,
1
]
],
[
"Nereye gideceğimi bilmeden çıkarım",
"Head out without knowing where",
[
1,
-1,
0,
2
]
]
],
"⏰"
],
[
"Takım maçında kaptan olarak seçildin. Ne yaparsın?",
"You're chosen captain in a team match. What do you do?",
[
[
"Kaptanlığı bir başkasına bırakırım",
"Hand the captaincy to someone else",
[
-2,
0,
-1,
-2
]
],
[
"Atak yaparım, risk almaktan korkmam",
"Attack and don't fear risks",
[
1,
-2,
1,
2
]
],
[
"Herkesi motive eder, moral veririm",
"Motivate everyone and lift morale",
[
2,
0,
-2,
1
]
],
[
"Taktiği çizer, rolleri dağıtırım",
"Draw the tactics and assign roles",
[
0,
2,
2,
0
]
]
],
"🏆"
],
[
"Antrenman sırasında yorgunluk bastırdı. Ne yaparsın?",
"Fatigue hits during training. What do you do?",
[
[
"Nefesimi ayarlar, ritmi düşürürüm",
"Regulate my breathing and lower the pace",
[
0,
2,
2,
-1
]
],
[
"Dinlenir, sonra devam ederim",
"Rest, then continue",
[
-2,
0,
0,
-2
]
],
[
"Sınırı zorlamak için hızlanırım",
"Speed up to push my limit",
[
1,
-2,
-1,
2
]
],
[
"Birlikte çalıştığım kişilerden güç alırım",
"Draw strength from the people around me",
[
2,
0,
-1,
2
]
]
],
"😮‍💨"
],
[
"Spor ayakkabını nasıl seçersin?",
"How do you choose sports shoes?",
[
[
"Arkadaşlar ne giyiyorsa",
"Whatever my friends wear",
[
2,
0,
0,
1
]
],
[
"En renkli ve ilginç olanı",
"The most colourful, interesting pair",
[
1,
-2,
0,
1
]
],
[
"En rahat ve sade olanı",
"The most comfortable, plain pair",
[
-2,
-1,
-1,
-2
]
],
[
"Özelliklere ve yorumlara bakarak",
"By specs and reviews",
[
0,
2,
2,
-1
]
]
],
"👟"
],
[
"Hedefin nedir?",
"What's your goal?",
[
[
"Zihnimi dinlendirmek",
"Rest my mind",
[
-2,
-1,
-1,
-2
]
],
[
"Eğlenmek ve insanlarla tanışmak",
"Have fun and meet people",
[
2,
0,
-1,
2
]
],
[
"Gelişmek ve ilerlemeyi ölçmek",
"Improve and measure progress",
[
0,
2,
2,
-1
]
],
[
"Adrenalin ve yeni deneyimler",
"Adrenaline and new experiences",
[
0,
-2,
0,
2
]
]
],
"🎯"
],
[
"Yağmur yağıyor ve antrenmanın var. Ne yaparsın?",
"It's raining and you have training. What do you do?",
[
[
"Takıma yazıp kapalı salonda buluşalım derim",
"Message the team to meet indoors",
[
2,
0,
-2,
1
]
],
[
"Evde esneme ve hafif hareketlerle yetinirim",
"Do light stretching at home",
[
-2,
0,
-1,
-2
]
],
[
"Planı değiştirip kapalı alanda yaparım",
"Change the plan and train indoors",
[
0,
2,
1,
-1
]
],
[
"Yağmurda koşmak daha eğlenceli!",
"Running in rain is more fun!",
[
1,
-2,
-1,
2
]
]
],
"🌧️"
],
[
"Maç kaybedildi. Tepkin?",
"Your team lost the match. Your reaction?",
[
[
"Rövanş maçı ayarlarım",
"Arrange a rematch",
[
0,
-2,
0,
2
]
],
[
"Hataları listeler, sonraki maça hazırlanırım",
"List mistakes and prepare for the next match",
[
0,
2,
1,
-1
]
],
[
"Bir süre sessiz kalırım",
"Stay silent for a while",
[
-2,
0,
-1,
-2
]
],
[
"Hep birlikte yemeğe çıkıp moral buluruz",
"We go out together and cheer each other up",
[
2,
-1,
-1,
1
]
]
],
"😞"
],
[
"Spor çantanda mutlaka ne bulunur?",
"What's always in your gym bag?",
[
[
"Bir sürü gereksiz şey",
"A lot of random stuff",
[
1,
-2,
-1,
2
]
],
[
"Arkadaşlara ikram edecek bir şeyler",
"Snacks to share with friends",
[
2,
1,
-1,
1
]
],
[
"Havlu, su, yedek kıyafet, hepsi düzenli",
"Towel, water, spare clothes, all organized",
[
0,
2,
1,
-1
]
],
[
"Kulaklık ve bir kitap",
"Headphones and a book",
[
-2,
0,
-1,
-1
]
]
],
"👟"
],
[
"Seyircilerin önünde oynuyorsun. Ne hissedersin?",
"You're playing in front of a crowd. How do you feel?",
[
[
"Biraz gergin, tek başına olmak isterdim",
"A bit tense, I'd rather be alone",
[
-2,
0,
-1,
-1
]
],
[
"Daha çok risk alırım",
"I take more risks",
[
1,
-2,
0,
2
]
],
[
"Odaklanırım, dış sesleri kapatırım",
"I focus and tune out the noise",
[
0,
1,
2,
-1
]
],
[
"Heyecan! Kalabalık enerji verir",
"Thrilled! The crowd gives me energy",
[
2,
1,
-1,
1
]
]
],
"🏆"
],
[
"Bir spor hikâyesinin kahramanı olsan ne olurdu?",
"If you were the hero of a sports story, which would it be?",
[
[
"Her şeyi deneyen gezgin sporcu",
"The roaming athlete who tries everything",
[
1,
-2,
0,
2
]
],
[
"Sessiz ama güçlü uzun mesafeci",
"The quiet, strong long-distance runner",
[
-2,
0,
-1,
-1
]
],
[
"Takımı birleştiren kaptan",
"The captain who unites the team",
[
1,
0,
-1,
1
]
],
[
"Disiplinli, planlı şampiyon",
"The disciplined, methodical champion",
[
0,
2,
2,
-1
]
]
],
"📚"
]
],
"r": [
{
"e": "⚽",
"n": [
"Futbol",
"Football"
],
"v": [
1.1,
0,
-0.8,
0.7
],
"d": [
"Takımın nabzı sensin. Birlikte kazanmak, birlikte kaybetmek; tribünle bile bağ kurarsın.",
"You're the heartbeat of the team. Winning together, losing together; you even bond with the stands."
]
},
{
"e": "♟️",
"n": [
"Satranç ya da okçuluk",
"Chess or archery"
],
"v": [
-0.1,
1.3,
1.5,
-0.7
],
"d": [
"Odak, strateji ve sakinlik. Hedefi görür, doğru anda hareket edersin.",
"Focus, strategy and calm. You see the target and move at exactly the right moment."
]
},
{
"e": "🌊",
"n": [
"Sörf ya da tırmanış",
"Surfing or climbing"
],
"v": [
0.4,
-1.2,
0,
1.1
],
"d": [
"Doğayla ve kendinle yarışırsın. Risk, hız ve özgürlük: sınırların senin için yalnızca bir başlangıç.",
"You compete with nature and yourself. Risk, speed and freedom: limits are only a start for you."
]
},
{
"e": "☯",
"n": [
"Yoga ya da yüzme",
"Yoga or swimming"
],
"v": [
-1.4,
-0.1,
-0.6,
-1.1
],
"d": [
"Nefes, ritim ve dinginlik. Zihnin ve bedenin birlikte dinlenir; kendine zaman ayırırsın.",
"Breath, rhythm and calm. Your mind and body rest together; you take time for yourself."
]
},
{
"e": "🏀",
"n": [
"Basketbol",
"Basketball"
],
"v": [
0.9,
-0.7,
-0.4,
0.9
],
"d": [
"Hızlı, enerjik ve gösterişli. Maçın ritmi seninle yükselir, sahnede olmayı seversin.",
"Fast, energetic and flashy. The game's rhythm rises with you; you love being on stage."
]
},
{
"e": "🚲",
"n": [
"Bisiklet",
"Cycling"
],
"v": [
-0.8,
0.6,
0.4,
-0.9
],
"d": [
"Düzenli pedallar, sakin yollar. Kendi hızında, planlı ama özgür ilerlersin.",
"Steady pedalling, quiet roads. You move at your own pace, planned yet free."
]
}
]
},
{
"id": "kitap",
"emoji": "📚",
"hue": 35,
"name": [
"Hangi kitap türüsün?",
"Which book genre are you?"
],
"intro": [
"Kütüphanede raflar arasında dolaşıyorsun. On soru, tek bir tür: hangisi sensin?",
"You wander the shelves of a library. Ten questions, one genre: which one are you?"
],
"q": [
[
"Kitapçıya girdin ve bir saatin var. Ne yaparsın?",
"You step into a bookshop with an hour to spare. What do you do?",
[
[
"Tavsiye isteyip satıcıyla sohbet ederim",
"Ask the clerk for recommendations and chat",
[
2,
-1,
-1,
1
]
],
[
"Önceden yazdığım listeye bakarım",
"Check the list I wrote earlier",
[
0,
2,
2,
-1
]
],
[
"Köşede sessizce rafları incelerim",
"Quietly look through the shelves in a corner",
[
-2,
1,
-1,
-2
]
],
[
"Rastgele raflara dalıp ilgimi çekeni alırım",
"Browse random shelves and grab what catches my eye",
[
1,
-2,
0,
2
]
]
],
"🛒"
],
[
"Bir kitabı yarısında bıraktın. Neden?",
"You abandoned a book halfway. Why?",
[
[
"Arkadaşların tavsiyesine uymadı",
"It didn't match my friends' recommendations",
[
2,
0,
-1,
0
]
],
[
"Yeterince hızlı ilerlemedi",
"It didn't move fast enough",
[
1,
-2,
1,
2
]
],
[
"Yapısı dağınıktı, bir planı yoktu",
"It was disorganised, it had no plan",
[
0,
2,
2,
-2
]
],
[
"O an için fazla yoğundu",
"It was too heavy for the moment",
[
-2,
0,
-1,
-2
]
]
],
"📚"
],
[
"Bir kitabı kiminle konuşmak istersin?",
"Who do you most want to talk with about a book?",
[
[
"Yazarla, dönüştüğü teknikler hakkında",
"The author, about their technique",
[
0,
2,
2,
-1
]
],
[
"Bir kitap kulübüyle, hep beraber",
"A book club, all together",
[
2,
0,
-2,
1
]
],
[
"Fikir ayrılığında olduğum biriyle",
"Someone who disagrees with me",
[
1,
-2,
0,
2
]
],
[
"Kimseyle, kendi içimde yaşarım",
"Nobody, I live it inside me",
[
-2,
1,
-1,
-2
]
]
],
"💬"
],
[
"Yolculukta okumak için hangisi?",
"Which would you read on a journey?",
[
[
"Kahkahalı, sürükleyici bir hikâye",
"A funny, gripping story",
[
2,
0,
-1,
2
]
],
[
"Sürprizli bir macera",
"An adventure full of surprises",
[
1,
-2,
0,
2
]
],
[
"Düzenli ve bilgilendirici bir kitap",
"An orderly, informative book",
[
1,
2,
2,
-1
]
],
[
"Sakin bir roman, belki şiir",
"A calm novel, maybe poetry",
[
-2,
0,
0,
-2
]
]
],
"✈️"
],
[
"Bir kitapta hangi karakter seni çeker?",
"Which character draws you in a book?",
[
[
"İçine kapanık, derin biri",
"Introspective, deep",
[
-2,
0,
-1,
-2
]
],
[
"Maceraya atılan cesur biri",
"Brave, throws themselves into adventure",
[
1,
-2,
0,
2
]
],
[
"Herkesle arası iyi, cana yakın biri",
"Warm, someone everyone gets along with",
[
2,
0,
-1,
1
]
],
[
"Zeki, strateji kuran biri",
"Clever, scheming ahead",
[
-1,
2,
2,
-1
]
]
],
"💪"
],
[
"Kitabı nasıl okursun?",
"How do you read a book?",
[
[
"Tek tek, sessizce, yavaş yavaş",
"Page by page, quietly, slowly",
[
-2,
0,
-1,
-2
]
],
[
"Not alıp altını çizerim",
"Take notes and underline",
[
-1,
2,
2,
-1
]
],
[
"Sayfaları atlar, sona bakarım",
"Skip pages and peek at the end",
[
0,
-2,
0,
2
]
],
[
"Okurken arkadaşa sesli parçalar okurum",
"Read passages aloud to friends",
[
2,
0,
-1,
1
]
]
],
"🔮"
],
[
"Bir kitabın sonu seni üzdü. Ne yaparsın?",
"A book's ending upsets you. What do you do?",
[
[
"Neden böyle bittiğini analiz ederim",
"Analyze why it ended that way",
[
0,
2,
2,
-1
]
],
[
"Hemen yenisini alıp bu hissi unuturum",
"Grab a new one to forget the feeling",
[
1,
-2,
0,
2
]
],
[
"Hemen birine anlatıp tartışırım",
"Tell someone right away and discuss it",
[
2,
-1,
-1,
1
]
],
[
"Bir süre kitaba bakıp sessiz kalırım",
"Stare at the book in silence for a while",
[
-2,
1,
-1,
-2
]
]
],
"😢"
],
[
"Bir kitabı hediye edeceksin. Seçerken ne düşünürsün?",
"You'll gift a book. What do you consider?",
[
[
"Sakin bir anı yaşatmasını",
"That it offers a calm moment",
[
-2,
0,
-1,
-2
]
],
[
"Ona bambaşka bir dünya göstermesini",
"That it shows them an entirely new world",
[
0,
-2,
0,
2
]
],
[
"O kişiyle ortak anılarımızı",
"Memories we share with that person",
[
2,
0,
-1,
2
]
],
[
"Faydalı ve ilgi alanına uygun olmasını",
"That it's useful and fits their interests",
[
0,
2,
2,
0
]
]
],
"🎁"
],
[
"Okurken en sevdiğin yer neresi?",
"Where do you love to read most?",
[
[
"Masamda, düzenli ve ışığı doğru",
"At my desk, tidy and well-lit",
[
-1,
2,
2,
-1
]
],
[
"Kafede, insanların arasında",
"In a café among people",
[
2,
0,
-1,
0
]
],
[
"Yolda, otobüste, sokakta",
"On the road, bus, street",
[
2,
-2,
0,
2
]
],
[
"Yatağımda, battaniye ve çay",
"In bed with a blanket and tea",
[
-2,
1,
-1,
-2
]
]
],
"🏠"
],
[
"Hayatını bir kitap olarak yazsan türü ne olurdu?",
"If you wrote your life as a book, what genre would it be?",
[
[
"Şiirsel bir günlük",
"A poetic diary",
[
-2,
0,
-1,
-2
]
],
[
"Komedi ve dostluk hikâyesi",
"A comedy and a story of friendship",
[
2,
0,
-1,
2
]
],
[
"Gerilim ve bir çözüm planı",
"A thriller with a plan for the solution",
[
0,
2,
1,
-1
]
],
[
"Macera ve keşif",
"Adventure and discovery",
[
1,
-2,
1,
2
]
]
],
"✍️"
]
],
"r": [
{
"e": "😄",
"n": [
"Mizah",
"Humour"
],
"v": [
1.1,
-0.2,
-0.9,
0.6
],
"d": [
"Hayata gülerek bakarsın. Seninle okumak da, konuşmak da eğlencelidir; ortamı hafifletirsin.",
"You face life with a laugh. Reading and talking with you is fun; you lighten any room."
]
},
{
"e": "🔎",
"n": [
"Polisiye",
"Crime & mystery"
],
"v": [
-0.2,
1.3,
1.4,
-0.6
],
"d": [
"Her detayı fark eder, parçaları birleştirirsin. Çözülmemiş bir şey seni rahatsız eder.",
"You notice every detail and connect the pieces. An unsolved thing bothers you."
]
},
{
"e": "🌋",
"n": [
"Macera",
"Adventure"
],
"v": [
0.5,
-1.3,
0.1,
1.1
],
"d": [
"Sayfa çevirdikçe hızlanırsın. Dünyanın uzak köşeleri senin için sadece bir sonraki bölüm.",
"You speed up with every page. The far corners of the world are just your next chapter."
]
},
{
"e": "🌛",
"n": [
"Şiir ve edebiyat",
"Poetry & literature"
],
"v": [
-1.4,
0.2,
-0.7,
-1.2
],
"d": [
"Derin, duygusal ve sessiz. Küçük cümlelerde koca dünyalar bulursun.",
"Deep, emotional and quiet. You find whole worlds in small sentences."
]
},
{
"e": "💞",
"n": [
"Romantik",
"Romance"
],
"v": [
0.7,
-0.8,
-0.3,
0.8
],
"d": [
"İnsanlara ve duygulara açık bir kalbin var. Hikâyelerde de hayatta da sıcaklığı ararsın.",
"You have a heart open to people and feelings. In stories and in life, you seek warmth."
]
},
{
"e": "🪐",
"n": [
"Bilim kurgu",
"Science fiction"
],
"v": [
-0.9,
0.6,
0.4,
-0.9
],
"d": [
"Merak, plan ve hayal gücü. Bir fikri sonuna kadar düşünüp yeni bir dünya kurarsın.",
"Curiosity, planning and imagination. You follow an idea to its end and build a new world."
]
}
]
},
{
"id": "yaratik",
"emoji": "🐉",
"hue": 310,
"name": [
"Hangi efsanevi yaratıksın?",
"Which mythical creature are you?"
],
"intro": [
"Gizemli bir ormanın kıyısındasın. On soru, tek bir yaratık: hangisi senin ruhun?",
"You stand at the edge of a mysterious forest. Ten questions, one creature: which is your spirit?"
],
"q": [
[
"Gece orman yolunda tek başına yürüyorsun. Ne yaparsın?",
"You're walking alone on a forest path at night. What do you do?",
[
[
"Şarkı söyler, arkadaşları çağırırım",
"Sing and call for friends",
[
2,
1,
-1,
1
]
],
[
"Haritaya bakıp rotamı doğrularım",
"Check the map and confirm my route",
[
0,
2,
2,
-2
]
],
[
"Ağaçların arasında sessizce yürürüm",
"Walk quietly among the trees",
[
-2,
0,
-1,
-2
]
],
[
"Patikadan çıkıp yeni bir yola dalarım",
"Leave the path for a new route",
[
1,
-2,
1,
2
]
]
],
"🌲"
],
[
"Bir köyde seni kahraman ilan ettiler. Ne yaparsın?",
"A village declares you a hero. What do you do?",
[
[
"Yeni bir göreve hemen çıkarım",
"Head out on a new quest right away",
[
1,
-2,
0,
2
]
],
[
"Teşekkür edip kimsenin görmediği bir yere çekilirim",
"Thank them and retreat somewhere unseen",
[
-2,
0,
-1,
-2
]
],
[
"Sorumlulukları düzenler, plan yaparım",
"Organize responsibilities and make a plan",
[
-1,
2,
2,
-1
]
],
[
"Köylülerle kutlama yapar, hepsiyle konuşurum",
"Celebrate with the villagers and talk to everyone",
[
2,
0,
-2,
1
]
]
],
"👑"
],
[
"Bir gizli hazine haritası buldun. Ne yaparsın?",
"You found a secret treasure map. What do you do?",
[
[
"Dostlarımı toplayıp birlikte çıkarız",
"Gather friends and go together",
[
2,
1,
-1,
1
]
],
[
"Aynı gün yola çıkarım",
"Set off the same day",
[
1,
-2,
0,
1
]
],
[
"Haritayı saklar, kimseye söylemem",
"Hide it and tell no one",
[
-2,
0,
-2,
-2
]
],
[
"Haritayı inceler, malzeme listesi yaparım",
"Study the map and make a supplies list",
[
0,
2,
2,
-1
]
]
],
"🌍"
],
[
"Bir düello teklifi aldın. Cevabın?",
"You're challenged to a duel. Your answer?",
[
[
"Kuralları ve zamanı net olarak belirleriz",
"Set clear rules and timing",
[
0,
2,
2,
-1
]
],
[
"Arkadaşça bir yarışa çevirmeyi öneririm",
"Suggest turning it into a friendly contest",
[
2,
0,
-1,
1
]
],
[
"Hemen kabul ederim",
"Accept right away",
[
1,
-2,
1,
2
]
],
[
"Kaçmak yerine sessizce reddederim",
"Quietly decline",
[
-2,
0,
0,
-2
]
]
],
"⚡"
],
[
"Güçlerinin bir sınırı var. Hangi sınır seni en çok zorlar?",
"Your powers have a limit. Which limit challenges you most?",
[
[
"Kalabalık ve gürültü",
"Crowds and noise",
[
-2,
-1,
-1,
-2
]
],
[
"Yalnız kalmak",
"Being alone",
[
1,
0,
-1,
1
]
],
[
"Plansız bir durum",
"A situation without a plan",
[
-1,
2,
2,
-1
]
],
[
"Aynı yerde kalmak",
"Staying in one place",
[
1,
-2,
1,
2
]
]
],
"⚡"
],
[
"Sürü seni lider olarak seçti. Nasıl yönetirsin?",
"The pack chooses you as leader. How do you lead?",
[
[
"Net kurallar ve roller koyarım",
"Set clear rules and roles",
[
1,
2,
2,
-1
]
],
[
"Öne geçip cesaretle yol açarım",
"Lead from the front with courage",
[
1,
-2,
0,
1
]
],
[
"Herkesin sesini dinler, beraber karar veririm",
"Hear every voice and decide together",
[
2,
0,
-2,
1
]
],
[
"Geriden destek verir, gerektiğinde ortaya çıkarım",
"Support from behind and step up when needed",
[
-2,
0,
-1,
-1
]
]
],
"👑"
],
[
"Gökyüzünde garip bir ışık belirdi. Ne yaparsın?",
"A strange light appears in the sky. What do you do?",
[
[
"Işığın geldiği yere giderim",
"Head toward where it came from",
[
1,
-2,
-1,
2
]
],
[
"Neyin ne olduğunu araştırırım",
"Investigate what it is",
[
-1,
2,
2,
-1
]
],
[
"Herkesi çağırıp birlikte izleriz",
"Call everyone to watch together",
[
2,
0,
-1,
1
]
],
[
"Uzaktan izleyip huzur bulurum",
"Watch from afar and find peace",
[
-2,
-1,
-1,
-2
]
]
],
"🌟"
],
[
"Bir efsanede en çok hangi rolü alırdın?",
"In a legend, which role would you take?",
[
[
"Stratejiyi kuran büyücü",
"The wizard who devises the strategy",
[
-1,
2,
2,
-1
]
],
[
"Köyü bir arada tutan bilge",
"The sage who keeps the village together",
[
2,
0,
-1,
0
]
],
[
"Ejderhayla savaşan gezgin",
"The wanderer who fights the dragon",
[
1,
-2,
-1,
2
]
],
[
"Ormanı koruyan sessiz bekçi",
"The silent guardian of the forest",
[
-2,
-1,
-1,
-2
]
]
],
"📚"
],
[
"Yeni bir ittifaka katılman gerekiyor. Neye bakarsın?",
"You must join a new alliance. What do you look at?",
[
[
"Kendi alanıma saygı gösterilmesine",
"Whether my space is respected",
[
-2,
1,
-1,
-2
]
],
[
"Yeni maceralara açık mı",
"Whether it's open to new adventures",
[
1,
-2,
-1,
2
]
],
[
"Güç dengesi ve avantaj ve dezavantajlara",
"The balance of power, pros and cons",
[
0,
1,
2,
-1
]
],
[
"Kimlerle dostluk kurabileceğime",
"Who I can befriend",
[
1,
0,
-1,
1
]
]
],
"🤝"
],
[
"Efsanenin sonunda ne olsun istersin?",
"How would you like your legend to end?",
[
[
"Her şey yerli yerine otursun",
"Everything falls into place",
[
-1,
2,
2,
-1
]
],
[
"Herkes toplanıp şölen yapsın",
"Everyone gathers for a feast",
[
2,
0,
-1,
1
]
],
[
"Sessizce bir bulutun içinde kaybolayım",
"I vanish quietly into a cloud",
[
-2,
0,
-1,
-2
]
],
[
"Yeni bir macera başlasın",
"A new adventure begins",
[
1,
-2,
0,
2
]
]
],
"🌅"
]
],
"r": [
{
"e": "🦄",
"n": [
"Tek boynuzlu at",
"Unicorn"
],
"v": [
1.1,
0.1,
-0.8,
0.6
],
"d": [
"Sıcak, parlak ve neşe saçan birisin. Gittiğin yere renk ve umut götürürsün.",
"Warm, bright and joyful. You carry colour and hope wherever you go."
]
},
{
"e": "🦉",
"n": [
"Baykuş bilge",
"Wise owl"
],
"v": [
-0.3,
1.3,
1.5,
-0.6
],
"d": [
"Plan, gözlem ve sabır. Karanlıkta bile doğru yolu bulursun; insanlar sana danışır.",
"Planning, observation and patience. You find the right path even in the dark; people consult you."
]
},
{
"e": "🐉",
"n": [
"Ejderha",
"Dragon"
],
"v": [
0.6,
-1.3,
0,
1.2
],
"d": [
"Güçlü, cesur ve hareketli. Gökleri ve dağları aşmak için doğmuşsun; durmayı sevmezsin.",
"Strong, bold and always moving. You were born to cross skies and mountains; you hate standing still."
]
},
{
"e": "🦋",
"n": [
"Orman perisi",
"Forest sprite"
],
"v": [
-1.3,
-0.1,
-0.7,
-1.1
],
"d": [
"Sessiz, gizemli ve duyarlı. Doğayla ve kendinle barışıksın; görünmeden iyilik yaparsın.",
"Quiet, mysterious and sensitive. You're at peace with nature and yourself; you do good unseen."
]
},
{
"e": "🔥",
"n": [
"Anka kuşu",
"Phoenix"
],
"v": [
0.8,
-0.5,
-0.3,
0.9
],
"d": [
"Küllerinden yeniden doğan, yaşam dolu bir kalpsin. Cesursun ve insanlara ilham verirsin.",
"A heart full of life that is reborn from ashes. You're bold and inspire people."
]
},
{
"e": "🐢",
"n": [
"Kadim kaplumbağa",
"Ancient turtle"
],
"v": [
-0.8,
0.5,
0.5,
-0.9
],
"d": [
"Yavaş, bilge ve kararlı. Zamanı kendi lehine kullanır, her şeyi sağlam temelle kurarsın.",
"Slow, wise and determined. You use time in your favour and build everything on a solid base."
]
}
]
},
{
"id": "arkadas",
"emoji": "🎭",
"hue": 345,
"name": [
"Arkadaş grubunda hangi roldesin?",
"Which role do you play in your friend group?"
],
"intro": [
"Grup sohbeti, buluşmalar, ortak şakalar. On soru, tek bir rol: grubun neresindesin?",
"Group chat, meetups, shared jokes. Ten questions, one role: where are you in the group?"
],
"q": [
[
"Grup sohbetinde sabah 8'de bir mesaj geldi. Ne yaparsın?",
"At 8 a.m. a message pops up in the group chat. What do you do?",
[
[
"Önce okurum, gerekirse net bir cevap veririm",
"Read first and reply clearly if needed",
[
1,
2,
2,
-1
]
],
[
"Daha sonra sessizce bakarım",
"Check it quietly later",
[
-2,
0,
-1,
-2
]
],
[
"Hemen espriyle cevap yazarım",
"Reply instantly with a joke",
[
2,
1,
-1,
1
]
],
[
"Sesli mesaj atıp herkesi uyandırırım",
"Send a voice note and wake everyone up",
[
1,
-2,
0,
2
]
]
],
"💬"
],
[
"Hafta sonu için plan yapılacak. Rolün ne?",
"A weekend plan is in the works. What's your role?",
[
[
"Son dakikada 'hadi şuraya gidelim' derim",
"At the last minute I say 'let's go there'",
[
1,
-2,
0,
1
]
],
[
"Ne karar verilirse gelirim",
"I'll come along with whatever's decided",
[
-2,
0,
-1,
-2
]
],
[
"Tarihi, saati ve mekânı ben ayarlarım",
"I sort out date, time and venue",
[
0,
2,
2,
-2
]
],
[
"Herkesi toplar, buluşmayı onaylatırım",
"Gather everyone and confirm the meetup",
[
2,
0,
-2,
1
]
]
],
"⏰"
],
[
"Bir arkadaşın kötü bir gün geçirdi. Ne yaparsın?",
"A friend had a bad day. What do you do?",
[
[
"Onu dışarı çıkarıp neşelendiririm",
"Take them out and cheer them up",
[
0,
-2,
0,
2
]
],
[
"Sessizce yanında otururum",
"Sit quietly beside them",
[
-2,
0,
-1,
-1
]
],
[
"Sarılır, yanında kalırım",
"Hug them and stay by their side",
[
1,
0,
-1,
1
]
],
[
"Çözüm önerir, destek olurum",
"Offer solutions and help",
[
0,
2,
2,
0
]
]
],
"🫂"
],
[
"Grupta bir tartışma çıktı. Ne yaparsın?",
"An argument breaks out in the group. What do you do?",
[
[
"Ortamı yumuşatır, herkesi barıştırırım",
"Soften the mood and reconcile everyone",
[
2,
0,
-1,
1
]
],
[
"Konuyu başka bir şeye çekerim",
"Steer the topic to something else",
[
1,
-1,
0,
2
]
],
[
"Kenara çekilip beklerim",
"Step aside and wait",
[
-2,
0,
-2,
-2
]
],
[
"Tarafların haklılık noktalarını tartarım",
"Weigh the merits on each side",
[
0,
2,
2,
0
]
]
],
"🔥"
],
[
"Yeni bir mekâna gidiliyor. Ne yaparsın?",
"The group goes to a new venue. What do you do?",
[
[
"Güvenli, bildiğim bir şey seçerim",
"Pick something safe I know",
[
-2,
0,
-2,
-2
]
],
[
"Herkes için sipariş verir, paylaştırırım",
"Order for everyone and share",
[
1,
0,
-1,
1
]
],
[
"Önceden menüyü ve yorumları incelerim",
"Check the menu and reviews in advance",
[
1,
2,
2,
-1
]
],
[
"En garip şeyi ben denerim",
"Try the weirdest thing myself",
[
1,
-2,
-1,
2
]
]
],
"🍽️"
],
[
"Fotoğraf çekilecek. Neredesin?",
"A photo's about to be taken. Where are you?",
[
[
"Kamerayı ayarlayan benim",
"I'm the one setting up the camera",
[
0,
1,
2,
-1
]
],
[
"Ortada, kollar omuzlarda",
"In the middle, arms around shoulders",
[
2,
1,
-1,
1
]
],
[
"Kenarda ya da fotoğrafı çeken",
"On the edge, or the one taking it",
[
-1,
0,
-1,
-2
]
],
[
"Pozdan kaçıp komik bir ifade yaparım",
"Dodge the pose and pull a funny face",
[
0,
-2,
0,
2
]
]
],
"📸"
],
[
"Sürpriz doğum günü partisi düzenleniyor. Rolün?",
"A surprise birthday party is being arranged. Your role?",
[
[
"Aklıma gelen çılgın bir fikri uygularım",
"Execute a wild idea I just had",
[
1,
-1,
0,
2
]
],
[
"Liste, bütçe, saat: her şey bende",
"List, budget, time: all mine",
[
0,
2,
2,
0
]
],
[
"Herkesi davet edip ortamı kızıştırırım",
"Invite everyone and get the party going",
[
2,
-1,
-1,
1
]
],
[
"Hediyeyi hazırlar, arkadan destek olurum",
"Prepare the gift and support from behind",
[
-2,
0,
-1,
-1
]
]
],
"🎂"
],
[
"Arkadaşların bir sır tuttu mu diye soruldu. Cevabın?",
"Asked if you keep secrets, you say?",
[
[
"Mutlaka, güvenebilirsiniz",
"Absolutely, you can trust me",
[
0,
2,
1,
-1
]
],
[
"Sır küpüyüm",
"I'm a vault",
[
-2,
1,
-1,
-2
]
],
[
"Tutarım ama söylemek çok zor olur",
"I do, but it's hard not to tell",
[
1,
0,
-1,
1
]
],
[
"Çoğunlukla, bazen ağzımdan kaçar",
"Mostly, sometimes it slips out",
[
0,
-2,
0,
2
]
]
],
"🤫"
],
[
"Grup uzun bir yolculuğa çıkıyor. Ne yaparsın?",
"The group is off on a long road trip. What do you do?",
[
[
"Rotayı, molaları ve masrafları planlarım",
"Plan the route, breaks and costs",
[
-1,
2,
2,
-1
]
],
[
"Haritadan bakmadan rastgele bir çıkışa sapmak isterim",
"Want to take a random exit without checking the map",
[
1,
-2,
-1,
2
]
],
[
"Camdan dışarı bakıp rahatlarım",
"Relax and gaze out the window",
[
-2,
0,
-2,
-2
]
],
[
"Müzik listesi hazırlar, şarkı söylerim",
"Make a playlist and sing along",
[
2,
0,
-1,
0
]
]
],
"🚗"
],
[
"Seni arkadaşların en çok ne için sever?",
"What do your friends love you most for?",
[
[
"Neşemiz ve sıcaklığım",
"My cheer and warmth",
[
1,
0,
-1,
1
]
],
[
"Sürprizlerim ve cesaretim",
"My surprises and boldness",
[
1,
-1,
0,
2
]
],
[
"Sakinliğim ve dinleyişim",
"My calm and my listening",
[
-1,
0,
-1,
-2
]
],
[
"Güvenilirliğim ve fikir verişim",
"My reliability and advice",
[
0,
2,
1,
-1
]
]
],
"💖"
]
],
"r": [
{
"e": "🤗",
"n": [
"Grubun kalbi",
"The heart of the group"
],
"v": [
1,
0,
-0.7,
0.5
],
"d": [
"Herkesi birbirine bağlarsın. Mesajların, davetlerin ve sıcaklığınla grup seninle yaşar.",
"You tie everyone together. The group lives through your messages, invitations and warmth."
]
},
{
"e": "🚩",
"n": [
"Organizatör",
"The organiser"
],
"v": [
0,
1.3,
1.5,
-0.5
],
"d": [
"Plan, saat, rezervasyon: sen yoksan buluşma da yok. Ortak hayatı sen yürütürsün.",
"Plans, times, bookings: without you, no meetup. You keep the shared life running."
]
},
{
"e": "🎢",
"n": [
"Kaos ustası",
"The chaos agent"
],
"v": [
0.4,
-1.3,
0,
1.2
],
"d": [
"Planları bozar, anıları yaratırsın. Hayatın tadı seninle fışkırır, herkes sonra hep bunu anlatır.",
"You wreck the plans and make the memories. Life fizzes with you, and everyone retells the stories later."
]
},
{
"e": "🔮",
"n": [
"Sır küpü",
"The confidant"
],
"v": [
-1.4,
0,
-0.8,
-1.2
],
"d": [
"Az konuşur, çok dinlersin. İnsanlar kalplerini sana açar çünkü sende huzur bulur.",
"You talk little and listen a lot. People open their hearts to you because they find peace in you."
]
},
{
"e": "🎶",
"n": [
"Komedyen",
"The comedian"
],
"v": [
0.7,
-0.6,
-0.2,
0.8
],
"d": [
"Her ortamı güldürürsün. Şakaların grubu birleştirir, sen girince neşe de gelir.",
"You make every setting laugh. Your jokes unite the group, and joy arrives when you do."
]
},
{
"e": "🧠",
"n": [
"Akıl hocası",
"The mentor"
],
"v": [
-0.6,
0.7,
0.4,
-0.9
],
"d": [
"Sakin ve sağduyulu bir danışmansın. Zor durumlarda herkes önce sana bakar.",
"A calm, sensible advisor. In tough times everyone looks to you first."
]
}
]
},
{
"id": "tatli",
"emoji": "🎂",
"hue": 335,
"name": [
"Hangi tatlısın?",
"Which dessert are you?"
],
"intro": [
"Pastane vitrininin önündesin. On soru, tek bir tatlı: hangisi tam sen?",
"You're standing in front of a bakery window. Ten questions, one dessert: which one is you?"
],
"q": [
[
"Pastaneye girdin ve vitrin dolu. Nasıl seçersin?",
"You step into a bakery with a full display. How do you choose?",
[
[
"Yanımdakilerin ne seçtiğine bakıp onlarla paylaşırım",
"See what my companions pick and share with them",
[
1,
0,
-1,
1
]
],
[
"Hiç tanımadığım, en garip olanı alırım",
"Order the strangest one I don't know",
[
1,
-2,
0,
2
]
],
[
"Hep aldığım tatlıyı alırım",
"Order my usual",
[
-2,
-1,
-1,
-2
]
],
[
"Önce fiyat, içerik ve boyuta bakarım",
"Check price, ingredients and size first",
[
0,
2,
2,
-2
]
]
],
"🍩"
],
[
"Doğum günü için pasta seçilecek. Ne dersin?",
"A cake is needed for a birthday. What do you say?",
[
[
"Basit, klasik bir şey olsun",
"Something simple and classic",
[
-2,
1,
-1,
-2
]
],
[
"Hiç görülmemiş bir tasarım yaptıralım",
"Commission a design nobody has seen",
[
1,
-2,
0,
1
]
],
[
"Herkesin sevebileceği bir pasta olsun",
"Something everyone will love",
[
2,
0,
-1,
1
]
],
[
"Alerjileri ve porsiyonu hesaplayıp sipariş edelim",
"Count allergies and portions, then order",
[
1,
2,
2,
-1
]
]
],
"🎂"
],
[
"Yeni bir tarif denemek istiyorsun. Nasıl başlarsın?",
"You want to try a new recipe. How do you start?",
[
[
"Sakin bir akşam, tek başıma",
"A calm evening on my own",
[
-2,
0,
-1,
-2
]
],
[
"Arkadaşla birlikte yaparım",
"Cook it with a friend",
[
2,
0,
-1,
0
]
],
[
"Gözümle karıştırır, doğaçlama giderim",
"Eyeball it and improvise",
[
1,
-1,
0,
2
]
],
[
"Ölçüleri tartıp tarifi harfiyen uygularım",
"Weigh the amounts and follow it to the letter",
[
0,
2,
1,
-1
]
]
],
"🍳"
],
[
"Tatlı yerken ne yapmayı seversin?",
"What do you like to do while eating dessert?",
[
[
"Yavaşça tadını analiz etmek",
"Slowly analysing the flavour",
[
0,
2,
1,
-1
]
],
[
"Sohbet etmek",
"Chatting",
[
2,
0,
-1,
2
]
],
[
"Sessizce, gözlerimi kapatarak",
"Quietly, eyes closed",
[
-2,
0,
-1,
-2
]
],
[
"Hareket halinde yürürken yemek",
"Eating while walking around",
[
1,
-2,
-1,
2
]
]
],
"🍨"
],
[
"Bir günde sadece tek bir tatlı yiyebileceksin. Hangisi?",
"You can only eat one dessert today. Which?",
[
[
"Alevli ya da sürprizli bir sunumu olan",
"One with a flambé or surprise presentation",
[
1,
-1,
0,
2
]
],
[
"Sade ve sıcak bir kek",
"A plain, warm cake",
[
-2,
1,
-1,
-2
]
],
[
"Paylaşılabilecek büyük bir porsiyon",
"A big shareable portion",
[
2,
0,
-2,
1
]
],
[
"Hesabı kitabı belli, dengeli bir tatlı",
"A balanced, well-measured dessert",
[
0,
2,
2,
0
]
]
],
"🍩"
],
[
"Yoğun bir günün sonunda ne istersin?",
"After a hectic day, what do you want?",
[
[
"Birine anlatmak ve tatlı yemek",
"To tell someone and eat dessert",
[
2,
0,
-2,
1
]
],
[
"Sessizlik ve sıcak bir şey",
"Silence and something warm",
[
-2,
0,
-1,
-2
]
],
[
"Düzenli bir akşam ve küçük bir ödül",
"An orderly evening and a small reward",
[
0,
2,
2,
-1
]
],
[
"Bir kaçamak ve ani bir plan",
"A quick getaway and an impromptu plan",
[
2,
-2,
0,
2
]
]
],
"😮‍💨"
],
[
"Pasta hamurunu açarken ellerin nasıl?",
"How are your hands when rolling out dough?",
[
[
"Konuşuyorum, hamur yerde",
"I'm chatting and dough ends up on the floor",
[
2,
0,
0,
1
]
],
[
"Düzgün, simetrik, ölçülü",
"Neat, symmetrical, measured",
[
0,
2,
1,
-1
]
],
[
"Yavaş ve dikkatli",
"Slow and careful",
[
-2,
0,
-1,
-2
]
],
[
"Hızlı ve cesur, biraz dağınık",
"Quick and bold, a bit messy",
[
1,
-2,
1,
2
]
]
],
"🍞"
],
[
"Hediyelik tatlı seçiyorsun. Ne düşünürsün?",
"You're picking a dessert gift. What do you think of?",
[
[
"Kaliteli, şık ve düzgün paketlenmiş",
"Quality, elegant and well wrapped",
[
0,
2,
2,
-1
]
],
[
"Küçük, samimi ve sade",
"Small, sincere and plain",
[
-2,
0,
-1,
-2
]
],
[
"Kişinin sevdiği, sıcak bir tat",
"A warm flavour the person loves",
[
2,
1,
-1,
1
]
],
[
"Alışılmadık, konuşulacak bir şey",
"Something unusual that sparks talk",
[
2,
-2,
0,
2
]
]
],
"🎁"
],
[
"Şeker mi, yoksa tuz mu?",
"Sweet or savoury?",
[
[
"Dengeli, ikisi de olsun",
"Balanced, a bit of both",
[
1,
2,
2,
-1
]
],
[
"Acı ya da ekşi, heyecan olsun",
"Spicy or sour, give me thrills",
[
0,
-2,
0,
2
]
],
[
"Şeker! Hayat tatlı olsun",
"Sweet! Life should be sweet",
[
2,
0,
-1,
2
]
],
[
"Tuz, sakin ve derin",
"Savoury, calm and deep",
[
-2,
0,
-1,
-1
]
]
],
"🧂"
],
[
"Seni en çok ne rahatlatır?",
"What relaxes you most?",
[
[
"Yarınki planı bitirip düzenli bir akşam",
"Finishing tomorrow's plan and an orderly evening",
[
0,
2,
2,
-2
]
],
[
"Evde kitap ve çay",
"A book and tea at home",
[
-2,
0,
-1,
-1
]
],
[
"Bir arkadaşla uzun sohbet",
"A long chat with a friend",
[
2,
0,
0,
1
]
],
[
"Dışarı çıkıp yürümek",
"Going out for a walk",
[
2,
-2,
0,
2
]
]
],
"☕"
]
],
"r": [
{
"e": "🎂",
"n": [
"Pasta",
"Layer cake"
],
"v": [
1,
0,
-0.8,
0.6
],
"d": [
"Kutlamanın ta kendisisin. Etrafında insanlar toplanır; hayatı birlikte tatlandırmayı seversin.",
"You're the celebration itself. People gather around you; you love sweetening life together."
]
},
{
"e": "🥧",
"n": [
"Tart",
"Tart"
],
"v": [
-0.1,
1.3,
1.4,
-0.7
],
"d": [
"Düzgün, ölçülü, güzel görünen. İşlerini kusursuz yaparsın, ayrıntıda gizli güzellik bulursun.",
"Neat, measured and pretty. You do things impeccably and find beauty in detail."
]
},
{
"e": "🍦",
"n": [
"Dondurma",
"Ice cream"
],
"v": [
0.5,
-1.3,
0.1,
1.1
],
"d": [
"Serin, cesur ve eğlenceli. Yeni tatlar denemeyi, yürürken keyif almayı seversin.",
"Cool, bold and fun. You love trying new flavours and enjoying life on the move."
]
},
{
"e": "🍵",
"n": [
"Sütlaç",
"Rice pudding"
],
"v": [
-1.5,
0,
-0.8,
-1.1
],
"d": [
"Sakin, sıcak ve içten. Küçük anlarda huzuru bulur, bunu sessizce yayarsın.",
"Calm, warm and sincere. You find peace in small moments and quietly spread it."
]
},
{
"e": "🍩",
"n": [
"Çikolatalı fondü",
"Chocolate fondue"
],
"v": [
0.9,
-0.8,
-0.4,
0.8
],
"d": [
"Paylaşmanın en lezzetli hali. Sen varsan ortam şenlenir, herkes yaklaşır.",
"Sharing at its most delicious. With you around the party perks up and everyone draws near."
]
},
{
"e": "🍪",
"n": [
"Baklava",
"Baklava"
],
"v": [
-0.8,
0.7,
0.3,
-0.9
],
"d": [
"Katman katman emek, sabır ve zarafet. Dışarıdan sakin, içinde tatlı bir derinlik var.",
"Layer upon layer of effort, patience and grace. Calm outside, sweetly deep within."
]
}
]
},
{
"id": "renk",
"emoji": "🌈",
"hue": 190,
"name": [
"Hangi renksin?",
"Which colour are you?"
],
"intro": [
"Bir tuvalin önündesin. On soru, tek bir renk: hangisi senin tonun?",
"You stand before a blank canvas. Ten questions, one colour: which one is your shade?"
],
"q": [
[
"Yeni bir odayı boyuyorsun. İlk karar ne olur?",
"You're painting a new room. What's your first decision?",
[
[
"Misafirler rahat etsin diye sıcak bir ton",
"A warm tone so guests feel comfortable",
[
1,
0,
-1,
1
]
],
[
"En beklenmedik, cesur bir renk",
"The most unexpected, daring colour",
[
1,
-1,
0,
2
]
],
[
"Sade ve dinlendirici bir ton",
"A simple, soothing tone",
[
-2,
0,
-2,
-2
]
],
[
"Işığa ve eşyalara uygun dengeli bir ton",
"A balanced tone that suits the light and furniture",
[
0,
2,
2,
0
]
]
],
"🌈"
],
[
"Bir kıyafet alıyorsun. Mağazada neye bakarsın?",
"You're buying clothes. What catches your eye in the shop?",
[
[
"Arkadaşlarımla uyumlu bir şey",
"Something that matches my friends",
[
2,
-1,
-1,
1
]
],
[
"Rahat ve nötr",
"Comfortable and neutral",
[
-2,
0,
-1,
-2
]
],
[
"Dikkat çeken ve cesur bir desen",
"An eye-catching, bold pattern",
[
1,
-2,
0,
1
]
],
[
"Uzun yıllar giyilecek, klasik bir parça",
"A classic piece to wear for years",
[
0,
2,
1,
-1
]
]
],
"👟"
],
[
"Bir arkadaşının evinde partiye gittin. Ne yaparsın?",
"You attend a party at a friend's home. What do you do?",
[
[
"Müziği değiştirip dans ettiririm",
"Change the music and get everyone dancing",
[
0,
-2,
0,
2
]
],
[
"Misafir listesine ve zamana bakarım",
"Check the guest list and timing",
[
0,
2,
2,
-1
]
],
[
"Herkesle konuşur, ortamı canlandırırım",
"Talk to everyone and liven the place up",
[
2,
0,
-1,
2
]
],
[
"Bir köşede birkaç kişiyle sohbet ederim",
"Chat with a few people in a corner",
[
-2,
0,
-1,
-2
]
]
],
"🎉"
],
[
"Bir hafta sonu fotoğraf çekeceksin. Neyi çekersin?",
"You're taking photos this weekend. What do you shoot?",
[
[
"İnsanları ve anları",
"People and moments",
[
2,
0,
0,
1
]
],
[
"Hareketi, yolu, gökyüzünü",
"Motion, roads, the sky",
[
1,
-1,
0,
2
]
],
[
"Tek başına duran bir nesneyi",
"A lone object",
[
-2,
0,
-1,
-2
]
],
[
"Mimariyi ve geometrik detayları",
"Architecture and geometric details",
[
0,
1,
2,
-1
]
]
],
"📸"
],
[
"Bir toplantıda renkli bir kalem listesi önüne geldi. Hangisini alırsın?",
"A box of coloured pens lands in front of you. Which do you take?",
[
[
"Sarı: neşe için",
"Yellow, for cheer",
[
2,
0,
-1,
1
]
],
[
"Yeşil ya da gri: huzur için",
"Green or grey, for calm",
[
-2,
0,
0,
-2
]
],
[
"Mavi: net yazı için",
"Blue, for clear writing",
[
0,
2,
1,
-1
]
],
[
"Kırmızı: cesaret için",
"Red, for boldness",
[
1,
-2,
0,
2
]
]
],
"🌈"
],
[
"Seni en çok hangi mevsim ifade eder?",
"Which season expresses you best?",
[
[
"Yaz, kalabalık ve sıcak",
"Summer, crowded and warm",
[
1,
0,
-1,
1
]
],
[
"İlkbahar, düzenli ve taze",
"Spring, orderly and fresh",
[
0,
2,
2,
-1
]
],
[
"Kış, sessiz ve dingin",
"Winter, quiet and still",
[
-2,
0,
-2,
-2
]
],
[
"Sonbahar, rüzgâr ve değişim",
"Autumn, wind and change",
[
1,
-1,
0,
2
]
]
],
"🍃"
],
[
"Sinirli olduğunda renk olarak neye dönüşürsün?",
"When angry, which colour do you turn into?",
[
[
"Turuncu, ateşli",
"Orange, fiery",
[
1,
-2,
1,
2
]
],
[
"Gri, kendi içime çekilirim",
"Grey, I withdraw into myself",
[
-2,
1,
-1,
-2
]
],
[
"Kırmızı, ama çabuk geçer",
"Red, but it passes quickly",
[
2,
0,
-2,
1
]
],
[
"Koyu mavi, soğukkanlı",
"Dark blue, cool-headed",
[
0,
2,
2,
-1
]
]
],
"😤"
],
[
"Işıklı bir şehre geldin. Hangi renkli ışığa dönersin?",
"You arrive in a city of lights. Which colour do you turn toward?",
[
[
"Sıcak sarı pencereler",
"Warm yellow windows",
[
2,
0,
0,
1
]
],
[
"Parlak neon",
"Bright neon",
[
1,
-2,
0,
2
]
],
[
"Yumuşak mavi gece ışığı",
"Soft blue night light",
[
-2,
-1,
-1,
-2
]
],
[
"Beyaz ve düzenli aydınlatmalar",
"Clean, orderly white lights",
[
0,
2,
2,
-1
]
]
],
"🌌"
],
[
"Bir sanat galerisinde ne yaparsın?",
"What do you do in an art gallery?",
[
[
"Yazılı bilgiyi okur, sırayla gezerim",
"Read the labels and tour in order",
[
-1,
2,
2,
-1
]
],
[
"Bir esere uzun uzun bakarım",
"Gaze at one piece for a long time",
[
-2,
0,
-2,
-2
]
],
[
"Beni çeken esere yönelirim",
"Drift toward whatever grabs me",
[
1,
-2,
0,
1
]
],
[
"Yanımdakiyle yorum yaparım",
"Comment on pieces with whoever is beside me",
[
2,
0,
-2,
1
]
]
],
"🎭"
],
[
"Bir rengi herkes sana atfetse bu ne olurdu?",
"If everyone assigned you a colour, which would it be?",
[
[
"Lacivert",
"Navy",
[
0,
1,
2,
-1
]
],
[
"Kırmızı",
"Red",
[
0,
-2,
0,
2
]
],
[
"Yeşil",
"Green",
[
-2,
0,
-1,
-1
]
],
[
"Sarı",
"Yellow",
[
2,
0,
-1,
2
]
]
],
"💫"
]
],
"r": [
{
"e": "💛",
"n": [
"Sarı",
"Yellow"
],
"v": [
1.1,
-0.1,
-0.7,
0.7
],
"d": [
"Neşe, sıcaklık ve umut. Odaya girdiğinde ışık yanar; insanlar seninle gülümser.",
"Joy, warmth and hope. When you enter a room, the light turns on; people smile with you."
]
},
{
"e": "💙",
"n": [
"Lacivert",
"Navy"
],
"v": [
-0.1,
1.3,
1.4,
-0.6
],
"d": [
"Güvenilir, derin ve düzenli. Sakin bir otorite taşırsın; sözün ağırlığı vardır.",
"Trustworthy, deep and orderly. You carry quiet authority; your word has weight."
]
},
{
"e": "❤️",
"n": [
"Kırmızı",
"Red"
],
"v": [
0.4,
-1.3,
0.1,
1.1
],
"d": [
"Tutkulu, cesur ve hareketli. Ne yaparsan sonuna kadar yaparsın; asla gözden kaçmazsın.",
"Passionate, bold and active. Whatever you do, you go all in; you're never overlooked."
]
},
{
"e": "💚",
"n": [
"Yeşil",
"Green"
],
"v": [
-1.4,
0,
-0.8,
-1.2
],
"d": [
"Dingin, doğal ve dengeli. Yanında olanlar nefes alır; huzurlu bir tonun var.",
"Calm, natural and balanced. People near you breathe easier; you have a peaceful shade."
]
},
{
"e": "🧡",
"n": [
"Turuncu",
"Orange"
],
"v": [
0.8,
-0.6,
-0.5,
0.9
],
"d": [
"Enerjik, sosyal ve maceracı. Kalabalıkta ışıldar, yeni bir şeye hemen atılırsın.",
"Energetic, social and adventurous. You shine in a crowd and leap at anything new."
]
},
{
"e": "🩶",
"n": [
"Gri",
"Grey"
],
"v": [
-0.8,
0.7,
0.3,
-0.8
],
"d": [
"Dengeli, sakin ve derin. Gösterişsiz ama kalıcı; sessiz çözümlerin ustasısın.",
"Balanced, calm and deep. Understated but lasting; a master of quiet solutions."
]
}
]
},
{
"id": "evarkadasi",
"emoji": "🏠",
"hue": 55,
"name": [
"Ev arkadaşı olarak nasılsın?",
"What kind of housemate are you?"
],
"intro": [
"Ortak bir daire, ortak bir buzdolabı. On soru, tek bir ev arkadaşı tipi: hangisisin?",
"A shared flat and a shared fridge. Ten questions, one housemate type: which are you?"
],
"q": [
[
"Yeni ev arkadaşın taşındı. Ne yaparsın?",
"Your new housemate moves in. What do you do?",
[
[
"Eşyalarını yerleştirsin, yer açarım",
"Make room and let them settle in",
[
-2,
0,
-1,
-2
]
],
[
"Hoş geldin yemeği yaparım",
"Cook a welcome dinner",
[
2,
0,
-2,
1
]
],
[
"Ev kurallarını ve temizlik çizelgesini paylaşırım",
"Share house rules and a cleaning schedule",
[
-1,
2,
2,
-1
]
],
[
"Hemen birlikte dışarı çıkıp şehri gezdiririm",
"Take them out to show them the city",
[
0,
-2,
0,
2
]
]
],
"📦"
],
[
"Bulaşıklar birikti. Ne yaparsın?",
"The dishes have piled up. What do you do?",
[
[
"Çizelgeye bakıp sırası kimdeyse ona hatırlatırım",
"Check the rota and remind whoever's turn it is",
[
0,
2,
2,
-1
]
],
[
"Sessizce yıkayıp işi bitiririm",
"Quietly wash them and be done",
[
-2,
0,
-2,
-2
]
],
[
"Müzik açıp birlikte yıkamayı teklif ederim",
"Put on music and propose washing together",
[
2,
-1,
-1,
1
]
],
[
"Sonra yaparım, şimdi bir şey olmuyor",
"I'll do it later, nothing's urgent",
[
1,
-2,
-1,
2
]
]
],
"🍽️"
],
[
"Gece yarısı ev arkadaşın arkadaşlarını getirdi. Tepkin?",
"At midnight your housemate brings friends home. Your reaction?",
[
[
"Hemen katılırım, daha neşeli olur",
"I join right in, the more the merrier",
[
1,
0,
-1,
1
]
],
[
"Fena değil, kalabalıkla da olur",
"Not bad, I can handle a crowd",
[
1,
-2,
-1,
2
]
],
[
"Kulaklığı takıp odama çekilirim",
"Put on headphones and retreat to my room",
[
-2,
0,
-1,
-2
]
],
[
"Daha önce haber vermeleri gerekirdi derim",
"I say they should have warned me",
[
0,
2,
2,
-2
]
]
],
"🎶"
],
[
"Buzdolabına kim ne koymuş?",
"What's your approach to the shared fridge?",
[
[
"Herkes her şeyi paylaşsın",
"Everyone shares everything",
[
2,
1,
-1,
1
]
],
[
"Rafları bölüp etiketlerim",
"Divide the shelves and label them",
[
0,
2,
2,
-2
]
],
[
"Kendi rafım var, ona karışmam",
"I have my own shelf and don't touch others",
[
-2,
1,
-1,
-2
]
],
[
"Ne bulursam yerim, sonra alırım",
"Eat whatever I find and replace it later",
[
0,
-2,
0,
2
]
]
],
"❄"
],
[
"Evde bir şey bozuldu. Ne yaparsın?",
"Something broke in the house. What do you do?",
[
[
"Önce kendim bir şeyler denerim",
"Try fixing it myself first",
[
2,
-2,
0,
2
]
],
[
"Ev arkadaşlarıyla çözüm toplantısı yaparım",
"Hold a quick solution meeting with housemates",
[
2,
0,
-1,
1
]
],
[
"Ev sahibine yazıp beklerim",
"Message the landlord and wait",
[
-2,
0,
-1,
-1
]
],
[
"Usta çağırır, masrafı eşit bölerim",
"Call a repairman and split the cost",
[
0,
2,
2,
-1
]
]
],
"🛠"
],
[
"Hafta sonu sabahı canın ne ister?",
"What do you feel like on a weekend morning?",
[
[
"Hemen dışarı çıkıp bir şeyler yapmak",
"Heading out to do something",
[
1,
-2,
-1,
2
]
],
[
"Beraber kahvaltı ve sohbet",
"Breakfast and chat together",
[
2,
1,
-1,
1
]
],
[
"Haftalık temizlik ve alışveriş",
"Weekly cleaning and shopping",
[
-1,
2,
2,
-1
]
],
[
"Odamda kitap ve uzun bir uyku",
"A book and a long sleep in my room",
[
-2,
1,
-1,
-2
]
]
],
"🌞"
],
[
"Ev kirasının bölünmesi konuşuluyor. Tavrın?",
"Splitting the rent comes up. Your attitude?",
[
[
"Ne kadar olursa olsun, sorun değil",
"Whatever it comes to, no problem",
[
2,
-2,
0,
2
]
],
[
"Ne yapılacaksa bana haber verin",
"Just tell me what to do",
[
-2,
0,
0,
-2
]
],
[
"Tabloya dökelim, her şey şeffaf",
"Put it in a table, fully transparent",
[
-1,
2,
2,
-1
]
],
[
"Adil olsun, herkes rahat etsin",
"Fair, so everyone's comfortable",
[
2,
0,
0,
1
]
]
],
"💸"
],
[
"Ev arkadaşının doğum günü yaklaşıyor. Ne yaparsın?",
"Your housemate's birthday is near. What do you do?",
[
[
"Son anda bir şey bulurum",
"Find something last minute",
[
1,
-2,
1,
2
]
],
[
"Küçük, düşünceli bir not yazarım",
"Write a small, thoughtful note",
[
-2,
0,
0,
-2
]
],
[
"Sürpriz parti düzenlerim",
"Throw a surprise party",
[
2,
0,
-1,
1
]
],
[
"Listeye hediye ve bütçe yazarım",
"Add gift and budget to my list",
[
0,
2,
2,
0
]
]
],
"🎁"
],
[
"Gürültülü bir komşu seni uyandırdı. Ne yaparsın?",
"A noisy neighbour woke you up. What do you do?",
[
[
"Kapısını çalıp doğrudan söylerim",
"Knock and tell them directly",
[
2,
-2,
0,
2
]
],
[
"Kulak tıkacı takıp devam ederim",
"Put in earplugs and carry on",
[
-2,
-1,
-1,
-2
]
],
[
"Ev arkadaşlarımla birlikte gülüp geçerim",
"Laugh it off with my housemates",
[
2,
0,
-1,
1
]
],
[
"Nazik ama net bir not bırakırım",
"Leave a polite but firm note",
[
0,
2,
2,
-1
]
]
],
"😤"
],
[
"Evde en çok hangi alanda vakit geçirirsin?",
"Which part of the house do you spend the most time in?",
[
[
"Balkon ya da kapı önü",
"The balcony or doorstep",
[
1,
-2,
1,
2
]
],
[
"Mutfak, düzenli ve işlevsel",
"The kitchen, orderly and functional",
[
1,
2,
2,
-1
]
],
[
"Salon, herkesin olduğu yerde",
"The living room, where everyone is",
[
2,
1,
-1,
1
]
],
[
"Kendi odam",
"My own room",
[
-2,
-1,
-1,
-2
]
]
],
"🏠"
]
],
"r": [
{
"e": "🏠",
"n": [
"Ev sıcaklığı",
"The warm heart"
],
"v": [
1.1,
0.1,
-0.7,
0.6
],
"d": [
"Evi yuva yapan sensin. Yemekler, sohbetler ve küçük jestlerle herkese kendini iyi hissettirirsin.",
"You make the flat a home. Meals, chats and small gestures help everyone feel at ease."
]
},
{
"e": "✅",
"n": [
"Düzen komiseri",
"The rota keeper"
],
"v": [
-0.2,
1.3,
1.5,
-0.7
],
"d": [
"Çizelge, kural, temizlik: her şeyin yolunda gitmesini sağlarsın. Sen olmasan ev dağılırdı.",
"Rotas, rules, cleaning: you keep everything running. Without you the flat would fall apart."
]
},
{
"e": "👟",
"n": [
"Gezgin",
"The wanderer"
],
"v": [
0.6,
-1.3,
-0.1,
1.2
],
"d": [
"Evde az, dışarıda çok bulunursun. Her gelişin yeni bir hikâye, yeni bir enerji getirir.",
"Rarely at home, often out. Each return brings a new story and fresh energy."
]
},
{
"e": "🌛",
"n": [
"Gölge ev arkadaşı",
"The quiet one"
],
"v": [
-1.4,
0,
-0.7,
-1.1
],
"d": [
"Sessiz, saygılı ve görünmez. Kimseyi rahatsız etmez, her şeyi gözlemlersin.",
"Quiet, respectful and invisible. You disturb no one and notice everything."
]
},
{
"e": "🎉",
"n": [
"Parti ev sahibi",
"The party host"
],
"v": [
0.7,
-0.7,
-0.4,
0.9
],
"d": [
"Evi buluşma noktasına çevirirsin. Kapı çalındığında ilk açan sen olursun.",
"You turn the flat into a meeting spot. When the doorbell rings, you're first to open."
]
},
{
"e": "🛠",
"n": [
"Her işe yarayan",
"The fixer"
],
"v": [
-0.9,
0.7,
0.4,
-1
],
"d": [
"Sakin, işe yarar ve güvenilir. Bir şey bozulduğunda ilk akla gelen sensindir.",
"Calm, useful and dependable. When something breaks, you're the first person people think of."
]
}
]
},
{
"id": "gun",
"emoji": "⏰",
"hue": 235,
"name": [
"Haftanın hangi günüsün?",
"Which day of the week are you?"
],
"intro": [
"Pazartesi karamsarlığından Pazar huzuruna. On soru, tek bir gün: hangisi sensin?",
"From Monday blues to Sunday calm. Ten questions, one day: which one are you?"
],
"q": [
[
"Pazartesi sabahı alarm çaldı. Tepkin?",
"The alarm rings on Monday morning. Your reaction?",
[
[
"Alarmı hemen kapatıp listeme bakarım",
"Dismiss it and check my list at once",
[
0,
2,
1,
-1
]
],
[
"Arkadaşa 'günaydın' yazıp güne başlarım",
"Text a friend 'good morning' to start the day",
[
2,
0,
-1,
1
]
],
[
"Beş dakika daha, sakin bir şekilde",
"Five more minutes, calmly",
[
-2,
0,
-2,
-2
]
],
[
"Bugün ne çıkarsa çıksın diye kalkarım",
"Get up for whatever comes",
[
1,
-2,
0,
1
]
]
],
"⏰"
],
[
"Bir arkadaşın ani bir plan teklif etti. Cevabın?",
"A friend proposes a sudden plan. Your answer?",
[
[
"Önce programıma bakayım",
"Let me check my schedule first",
[
-1,
2,
2,
-1
]
],
[
"Evet! Daha kalabalık olalım",
"Yes! The more the merrier",
[
2,
0,
-1,
2
]
],
[
"Bugün evde kalayım",
"I'll stay home today",
[
-2,
0,
-1,
-1
]
],
[
"Tamam, hemen çıkıyorum",
"Okay, I'm leaving now",
[
1,
-1,
0,
2
]
]
],
"💬"
],
[
"Mesai bitiminde seni ne bekler?",
"What awaits you after work?",
[
[
"Sakin bir akşam, tek başıma",
"A calm evening alone",
[
-2,
0,
-1,
-1
]
],
[
"Plan yok, nereye gidersem",
"No plan, wherever I end up",
[
1,
-2,
-1,
2
]
],
[
"Arkadaşlarla bir buluşma",
"A meetup with friends",
[
2,
0,
-1,
1
]
],
[
"Düzenli akşam rutinim",
"My orderly evening routine",
[
-1,
2,
2,
-1
]
]
],
"📈"
],
[
"Hafta ortasında enerjin düştü. Ne yaparsın?",
"Your energy dips midweek. What do you do?",
[
[
"Çay ve biraz sessizlik",
"Tea and a little silence",
[
-2,
0,
0,
-2
]
],
[
"Hızlı bir yürüyüş, havayı değiştiririm",
"A brisk walk to change the air",
[
0,
-2,
0,
2
]
],
[
"Biriyle sohbet edip toparlanırım",
"Chat with someone to recover",
[
2,
0,
-1,
2
]
],
[
"Kısa bir mola ve planlama",
"A short break and some planning",
[
0,
2,
2,
-2
]
]
],
"🔋"
],
[
"Cuma akşamı geldi. Nasıl hissedersin?",
"It's Friday evening. How do you feel?",
[
[
"Haftayı özetleyip yeni haftayı planlarım",
"Summarise the week and plan the next",
[
0,
2,
2,
0
]
],
[
"Evde film, battaniye",
"A film and a blanket at home",
[
-2,
1,
-1,
-2
]
],
[
"Özgürlük! Rotasız bir hafta sonu",
"Freedom! A route-free weekend",
[
1,
-2,
1,
2
]
],
[
"Hadi çıkalım, herkes bir arada",
"Let's go out, everyone together",
[
2,
-1,
-1,
1
]
]
],
"🎊"
],
[
"Cumartesi sabahı ne yaparsın?",
"What do you do on Saturday morning?",
[
[
"Brunch için arkadaşlarla buluşurum",
"Meet friends for brunch",
[
2,
0,
-2,
1
]
],
[
"Sabah erken yola çıkarım",
"Hit the road early",
[
2,
-2,
0,
2
]
],
[
"Alışveriş ve ev işlerini bitiririm",
"Finish shopping and chores",
[
0,
2,
2,
-2
]
],
[
"Geç kalkıp yavaş yavaş başlarım",
"Sleep in and start slowly",
[
-2,
-1,
-1,
-2
]
]
],
"🛒"
],
[
"Pazar akşamı yaklaşıyor. İçinde ne var?",
"Sunday evening approaches. What's inside you?",
[
[
"Huzurlu ama biraz hüzünlü",
"Peaceful but a little sad",
[
-2,
0,
0,
-2
]
],
[
"Hafta sonuna dair konuşmak isterim",
"I want to talk about the weekend",
[
2,
0,
0,
1
]
],
[
"Yarının hazırlığını yapıyorum",
"I prep for tomorrow",
[
0,
2,
2,
-1
]
],
[
"Bir kaçamak daha olsa keşke",
"I wish there were one more escape",
[
2,
-2,
0,
2
]
]
],
"🌇"
],
[
"Takvimde en sevdiğin saat hangisi?",
"Which time slot on the calendar do you love most?",
[
[
"Gece, herkes uyuduktan sonra",
"Night, once everyone's asleep",
[
-2,
0,
0,
-2
]
],
[
"Sabah, güne planla başlarken",
"Morning, starting the day with a plan",
[
-1,
2,
2,
-1
]
],
[
"Akşamüstü, yola çıkarken",
"Late afternoon, heading out",
[
1,
-2,
0,
2
]
],
[
"Öğle arası, arkadaşlarla",
"Lunch break with friends",
[
2,
1,
-1,
1
]
]
],
"⏰"
],
[
"Resmi tatil denk geldi. Ne yaparsın?",
"A public holiday falls midweek. What do you do?",
[
[
"Evde, uzun bir uykuyla",
"At home with a long sleep",
[
-2,
0,
0,
-2
]
],
[
"Valizi alıp yola çıkarım",
"Grab a bag and hit the road",
[
1,
-2,
-1,
2
]
],
[
"Hemen ortak bir tatil planı yaparım",
"Plan a group getaway immediately",
[
2,
0,
-1,
2
]
],
[
"Köprü günlerini hesaplayıp programlarım",
"Calculate bridge days and schedule",
[
0,
2,
2,
-2
]
]
],
"🌊"
],
[
"Seni hangi gün en çok anlatır?",
"Which day describes you best?",
[
[
"Cuma: özgür ve hareketli",
"Friday: free and lively",
[
1,
-2,
0,
2
]
],
[
"Cumartesi: kalabalık ve neşeli",
"Saturday: crowded and cheerful",
[
1,
0,
-1,
1
]
],
[
"Pazar: sakin ve dingin",
"Sunday: calm and still",
[
-2,
0,
-1,
-1
]
],
[
"Pazartesi: planlı ve hazır",
"Monday: planned and ready",
[
0,
1,
2,
-1
]
]
],
"🚩"
]
],
"r": [
{
"e": "🥳",
"n": [
"Cumartesi",
"Saturday"
],
"v": [
1.1,
0,
-0.8,
0.7
],
"d": [
"Eğlence, kalabalık ve neşe. Sen gelince hafta sonu başlar; herkesle birlikte olmak seni besler.",
"Fun, company and cheer. When you arrive the weekend begins; being with everyone feeds you."
]
},
{
"e": "📈",
"n": [
"Pazartesi",
"Monday"
],
"v": [
-0.3,
1.3,
1.5,
-0.8
],
"d": [
"Hazırlıklı, odaklı ve düzenli. Yeni bir başlangıcı seversin; her şey planlandığında rahat edersin.",
"Prepared, focused and orderly. You love a fresh start; you relax when everything is planned."
]
},
{
"e": "🎈",
"n": [
"Cuma",
"Friday"
],
"v": [
0.6,
-1.3,
-0.1,
1.1
],
"d": [
"Özgür, hareketli ve umut dolu. Yeni bir maceraya başlamadan önceki o enerji sende hep var.",
"Free, lively and hopeful. You always carry the energy of just before a new adventure."
]
},
{
"e": "🌿",
"n": [
"Pazar",
"Sunday"
],
"v": [
-1.4,
0,
-0.6,
-1.1
],
"d": [
"Sakin, huzurlu ve içine dönük. Yavaş bir ritmin ve derin bir iç dünyan var.",
"Calm, peaceful and reflective. You have a slow rhythm and a deep inner world."
]
},
{
"e": "🍻",
"n": [
"Perşembe",
"Thursday"
],
"v": [
0.8,
-0.7,
-0.3,
0.9
],
"d": [
"Hafta sonunun habercisi. Enerjik, sosyal ve her ortamda ritmi yükselten birisin.",
"The herald of the weekend. Energetic, social, lifting the rhythm everywhere you go."
]
},
{
"e": "🍵",
"n": [
"Salı",
"Tuesday"
],
"v": [
-0.8,
0.6,
0.5,
-0.8
],
"d": [
"Düzenli ve sakin. Gösterişsiz ama işleri yürüten, sessiz ve güvenilir bir ritmin var.",
"Orderly and calm. Understated, yet the one that keeps things running; a quiet, reliable rhythm."
]
}
]
},
{
"id": "alisveris",
"emoji": "🛒",
"hue": 295,
"name": [
"Nasıl bir alışverişçisin?",
"What kind of shopper are you?"
],
"intro": [
"Vitrin, indirim, sepet. On soru, tek bir alışveriş tipi: hangisi sensin?",
"Windows, sales, a basket. Ten questions, one shopper type: which are you?"
],
"q": [
[
"Hafta sonu alışverişe çıkıyorsun. Nasıl?",
"You're heading out shopping this weekend. How?",
[
[
"Plan yok, ne görürsem",
"No plan, whatever I see",
[
1,
-1,
0,
2
]
],
[
"Listemle, tam hedefe giderim",
"With a list, straight to the target",
[
0,
2,
2,
0
]
],
[
"Arkadaşlarla, sohbet ede ede gezeriz",
"With friends, chatting as we wander",
[
2,
0,
-2,
1
]
],
[
"Kalabalık olmayan bir saatte, tek başıma",
"Alone at a quiet hour",
[
-1,
0,
-1,
-2
]
]
],
"🛒"
],
[
"Bir mağazada indirim tabelası gördün. Ne yaparsın?",
"You see a sale sign in a shop. What do you do?",
[
[
"Normal fiyatla karşılaştırıp hesap yaparım",
"Compare to the normal price and calculate",
[
0,
2,
2,
-1
]
],
[
"Geçip giderim, kalabalık yorar",
"Walk on, crowds tire me",
[
-2,
0,
-1,
-2
]
],
[
"Arkadaşa haber veririm, birlikte bakarız",
"Tell a friend and browse together",
[
2,
0,
-1,
0
]
],
[
"İçeri dalarım, sürpriz bir şey bulurum",
"Dive in to find a surprise",
[
1,
-2,
-1,
2
]
]
],
"💸"
],
[
"Bir hediye alacaksın. Nasıl seçersin?",
"You're buying a gift. How do you choose?",
[
[
"Küçük ve içten bir şey",
"Something small and heartfelt",
[
-2,
0,
0,
-2
]
],
[
"En alışılmadık olanı alırım",
"Buy the most unusual one",
[
1,
-2,
1,
2
]
],
[
"Kişinin sevdiği şeyi arkadaşlarına sorarım",
"Ask friends what the person likes",
[
2,
0,
-2,
1
]
],
[
"Bütçe belirleyip kalite karşılaştırırım",
"Set a budget and compare quality",
[
0,
2,
2,
-2
]
]
],
"🎁"
],
[
"Online alışverişte sepetin dolu. Ne yaparsın?",
"Your online cart is full. What do you do?",
[
[
"Yorumları okur, fiyatları karşılaştırırım",
"Read reviews and compare prices",
[
0,
2,
1,
-1
]
],
[
"Arkadaşlarla paylaşıp fikir alırım",
"Share it with friends and ask their opinion",
[
1,
0,
-1,
1
]
],
[
"Hepsini hemen alırım",
"Buy everything right now",
[
1,
-2,
0,
1
]
],
[
"Birkaç gün bekleyip tekrar bakarım",
"Wait a few days and look again",
[
-2,
0,
-1,
-2
]
]
],
"💻"
],
[
"Aradığın ürün stokta yok. Tepkin?",
"The product you want is out of stock. Your reaction?",
[
[
"Başka mağazaları karşılaştırırım",
"Compare other stores",
[
0,
1,
2,
-1
]
],
[
"Vazgeçerim, ihtiyacım yoktu",
"Give up, I didn't need it",
[
-1,
0,
-1,
-2
]
],
[
"Satıcıyla konuşup öneri isterim",
"Chat with the seller for suggestions",
[
2,
0,
-2,
1
]
],
[
"Başka bir şey bulurum, hallederiz",
"Find something else, we'll manage",
[
1,
-2,
0,
1
]
]
],
"😕"
],
[
"Pazarda dolaşırken bir satıcı seni çağırıyor. Ne yaparsın?",
"At a bazaar a vendor calls you over. What do you do?",
[
[
"Güler yüzle sohbet eder, pazarlık yaparım",
"Chat warmly and haggle",
[
2,
0,
-1,
2
]
],
[
"Eğlenip denerim, bir şey alırım",
"Have fun trying things and buy something",
[
1,
-2,
0,
2
]
],
[
"Fiyat bilgisini bilir, net pazarlık ederim",
"Know the prices and bargain precisely",
[
0,
2,
1,
-1
]
],
[
"Nazikçe geçip giderim",
"Politely walk on",
[
-2,
0,
-1,
-1
]
]
],
"🛒"
],
[
"Kıyafet denerken kabinde ne yaparsın?",
"What do you do in the fitting room?",
[
[
"Ölçü, kumaş ve dikişi incelerim",
"Check the size, fabric and seams",
[
0,
2,
2,
-2
]
],
[
"Fotoğraf çekip arkadaşa gönderirim",
"Take a photo and send it to a friend",
[
2,
0,
-2,
1
]
],
[
"Beklenmedik şeyleri deneyip şaşırırım",
"Try unexpected things and surprise myself",
[
1,
-1,
0,
2
]
],
[
"Hızlıca deneyip çıkarım",
"Try quickly and leave",
[
-2,
0,
-1,
-1
]
]
],
"✨"
],
[
"Cebinde beklenmedik bir para var. Ne yaparsın?",
"You have unexpected money in your pocket. What do you do?",
[
[
"Sakin bir şeye yatırım yaparım",
"Invest in something calm",
[
-2,
0,
-1,
-2
]
],
[
"Arkadaşlara bir yemek ısmarlarım",
"Treat friends to a meal",
[
2,
-1,
-1,
1
]
],
[
"Tasarruf hesabına koyarım",
"Put it into savings",
[
0,
1,
2,
-1
]
],
[
"Hemen bir deneyim için harcarım",
"Spend it on an experience right away",
[
1,
-2,
1,
2
]
]
],
"💸"
],
[
"Ay sonu geldi. Bütçe nasıl?",
"It's the end of the month. How's the budget?",
[
[
"Biraz aşıldı ama çok eğlendik",
"Slightly over, but we had fun",
[
1,
-1,
0,
2
]
],
[
"Hep sade harcadığım için düzenli",
"Orderly because I spend simply",
[
-2,
0,
0,
-2
]
],
[
"İyi ama arkadaşlarla yediğimiz yemekler çok",
"Fine, but lots of meals out with friends",
[
2,
0,
-1,
1
]
],
[
"Tam planladığım gibi",
"Exactly as planned",
[
0,
1,
2,
-1
]
]
],
"📊"
],
[
"Alışveriş sonrası en çok ne hissedersin?",
"What do you feel most after shopping?",
[
[
"Beklenmedik güzel şeyler buldum",
"I found lovely unexpected things",
[
1,
-1,
0,
2
]
],
[
"Yorgun ama huzurlu",
"Tired but peaceful",
[
-2,
0,
0,
-2
]
],
[
"İhtiyacım olan her şeyi aldım",
"I got everything I needed",
[
0,
1,
2,
-1
]
],
[
"Güzel vakit geçirdik",
"We had a lovely time",
[
2,
1,
-1,
1
]
]
],
"😊"
]
],
"r": [
{
"e": "💬",
"n": [
"Sosyal gezgin",
"The social browser"
],
"v": [
1.1,
0,
-1,
0.6
],
"d": [
"Alışveriş senin için bir buluşma. Birlikte gülmek, yorum yapmak; sepet ikinci planda.",
"Shopping is a meetup for you. Laughing and commenting together; the basket comes second."
]
},
{
"e": "✏",
"n": [
"Listeci",
"The list-maker"
],
"v": [
-0.2,
1.3,
1.4,
-0.7
],
"d": [
"Net, planlı ve verimli. Ne alacağını, nereden alacağını bilirsin; zaman ve para kazanırsın.",
"Clear, planned and efficient. You know what to buy and where; you save time and money."
]
},
{
"e": "🎲",
"n": [
"Keşifçi",
"The hunter"
],
"v": [
0.5,
-1.3,
0.1,
1.1
],
"d": [
"Sürpriz buluntu senin tutkun. Bir kenar köşede gizli bir hazine bulmak seni mutlu eder.",
"Surprise finds are your passion. Discovering a hidden treasure in a corner makes you happy."
]
},
{
"e": "☯",
"n": [
"Minimalist",
"The minimalist"
],
"v": [
-1.4,
0,
-0.5,
-1.1
],
"d": [
"Az ve öz. İhtiyacın olanı alır, kalabalıktan uzak durur, sessizce çıkarsın.",
"Little and meaningful. You buy what you need, avoid crowds and exit quietly."
]
},
{
"e": "🎉",
"n": [
"Eğlenceli alışverişçi",
"The fun shopper"
],
"v": [
0.8,
-0.7,
-0.6,
0.9
],
"d": [
"Alışveriş bir parti. Enerjin yüksek, ellerinde poşetler ve yüzünde kocaman bir gülümseme var.",
"Shopping is a party. High energy, bags in hand and a huge smile."
]
},
{
"e": "🔎",
"n": [
"Araştırmacı alıcı",
"The researcher"
],
"v": [
-0.9,
0.6,
0.5,
-0.9
],
"d": [
"Her şeyi okur, karşılaştırır ve sakin kalırsın. Pişman olmadığın alışverişler yaparsın.",
"You read everything, compare, and stay calm. Your purchases are ones you never regret."
]
}
]
}
];
