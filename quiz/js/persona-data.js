// Kişilik testleri (tek kişilik; çevrimiçi oynanmaz, sıralaması yok). Metinler [Türkçe, İngilizce].
// Her şık dört eksene ağırlık verir: [sosyal, planlı, mantık, macera] (−2…2). Bir sorudaki şıkların ağırlıkları
// birbirinden farklıdır; bu yüzden tek bir cevap değişince eksen yüzdeleri ve eşleşme oranı da değişir
// (tests/quiz/persona.test.mjs bunu denetler). Sonuç, cevapların çizdiği profile en yakın tiptir.
// Soru: [TR, EN, şıklar, emoji]; emoji soru ekranında hareketli görsel olarak çizilir (persona.js).
export const AXES = [
  { id: "e", lo: ["Kendi başına", "Solo"], hi: ["Sosyal", "Social"] },
  { id: "p", lo: ["Akışına", "Go-with-the-flow"], hi: ["Planlı", "Planner"] },
  { id: "m", lo: ["Duygu", "Heart"], hi: ["Mantık", "Head"] },
  { id: "a", lo: ["Konfor", "Comfort"], hi: ["Macera", "Adventure"] },
];
import { MORE } from "./persona-more.js?v=8cceee55";
import { NEW } from "./persona-new.js?v=4cc509f1";
const o = (tr, en, w) => [tr, en, w];
const BASE = [
  {
    id: "sehir", emoji: "🌇", hue: 12,
    name: ["Hangi Türk şehrisin?", "Which Turkish city are you?"],
    intro: ["Sabah rutininden tatil hayaline kadar on soru. Cevapların seni hangi şehrin sokaklarına götürüyor?", "Ten questions, from your morning routine to your dream holiday. Which city's streets do your answers lead to?"],
    q: [
      ["Cumartesi sabahı uyandın. İlk iş?", "You wake up on a Saturday morning. First thing?", [
        o("Arkadaşlara yaz, kahvaltıya çıkalım", "Text friends, let's go out for breakfast", [2, 0, 0, 0]),
        o("Dün yaptığım listeye göre güne başla", "Start the day with yesterday's to-do list", [0, 2, 1, 0]),
        o("Tek başıma uzun bir yürüyüş", "A long walk on my own", [-2, 0, 0, 1]),
        o("Yataktan çıkma, bugün tembellik günü", "Stay in bed, it's a lazy day", [0, -1, 0, -2]),
      ], "🌞"],
      ["Yabancı bir şehirde bir sokakta kayboldun. Ne yaparsın?", "You're lost on a street in an unfamiliar city. What do you do?", [
        o("Haritayı açar, en kısa yolu bulurum", "Open the map and find the shortest route", [0, 1, 2, -1]),
        o("Esnafa sorarım, sohbet de ederiz", "Ask a shopkeeper and have a chat too", [2, -1, -1, 0]),
        o("Keyfini çıkarırım, kaybolmak güzeldir", "Enjoy it, getting lost is fun", [0, -2, -1, 2]),
        o("Taksi çağırırım, uğraşamam", "Call a taxi, not worth the hassle", [-1, 0, 1, -2]),
      ], "🌍"],
      ["Bu akşam yemek için hangisini seçersin?", "Which would you pick for dinner tonight?", [
        o("Kalabalık bir meyhane sofrası", "A busy, crowded meze table", [2, -1, -1, 1]),
        o("Evde tarifine sadık kaldığım yemek", "A home dish, following the recipe exactly", [-1, 2, 1, -1]),
        o("Hiç denemediğim bir sokak lezzeti", "Street food I've never tried", [0, -1, 0, 2]),
        o("Annemin yemeği, başka bir şey istemem", "Mom's cooking, nothing else", [0, 0, -2, -1]),
      ], "🍽️"],
      ["Arkadaş grubunda genelde hangi kişisin?", "Which person are you usually in your friend group?", [
        o("Planı yapan, saati ayarlayan", "The one who plans and sets the time", [1, 2, 1, 0]),
        o("Ortamı ısıtan, herkesi güldüren", "The one who livens things up", [2, -1, -1, 1]),
        o("Az konuşan ama hep dinleyen", "Quiet, but always listening", [-2, 0, -1, 0]),
        o("Son anda 'hadi gidelim' diyen", "The one who says 'let's go' last-minute", [0, -2, 0, 2]),
      ], "🥳"],
      ["Hafta sonu için kısa bir kaçamak yapacaksın. Hangi manzara seni en çok dinlendirir?", "You're taking a short weekend getaway. Which view rests you most?", [
        o("Gece ışıklarıyla bir şehir silueti", "A city skyline lit up at night", [1, 0, 0, 2]),
        o("Taş evler ve dar sokaklar", "Stone houses and narrow alleys", [-1, 1, -2, 0]),
        o("Ufka kadar uzanan deniz", "Sea stretching to the horizon", [0, -1, -1, -2]),
        o("Sisli, yeşil yaylalar", "Misty green highlands", [-1, -1, 0, 1]),
      ], "🌄"],
      ["Biriyle tartışırken senin için en önemli şey ne?", "When arguing with someone, what matters most to you?", [
        o("Kimin haklı olduğuna, verilere", "Who's right, the facts", [0, 1, 2, 0]),
        o("Kimsenin kırılmamasına", "That nobody gets hurt", [1, 0, -2, -1]),
        o("Lafı uzatmadan bitirmeye", "Ending it quickly", [-1, 0, 1, -1]),
        o("Tutkuyla savunmaya, sesim yükselebilir", "Defending it passionately, even loudly", [1, -2, -1, 1]),
      ], "🗣️"],
      ["Hafta içi bir akşam hiçbir planın yok. Ne yaparsın?", "A weekday evening with no plans. What do you do?", [
        o("Konsere ya da etkinliğe giderim", "Go to a concert or an event", [2, 0, -1, 2]),
        o("Kitap ve çay, sessizlik", "Book and tea, silence", [-2, 0, 0, -2]),
        o("Yarım kalan işimi bitiririm", "Finish my unfinished work", [-1, 2, 2, 0]),
        o("Sahilde ya da parkta oturur, insanları izlerim", "Sit by the shore or in a park, people-watching", [0, -1, -1, -1]),
      ], "🌛"],
      ["Uzun bir seyahatten döndün ve kapıdan içeri girdin. Hangi ses sana 'işte evdeyim' dedirtir?", "You just got back from a long trip and walked in the door. Which sound makes you think 'finally, home'?", [
        o("Vapur düdüğü ve martılar", "Ferry horns and seagulls", [1, -1, -1, 1]),
        o("Ezan ve kilise çanının birbirine karışması", "Call to prayer blending with church bells", [-1, 1, -2, 0]),
        o("Kemençe çalarken oynanan horon", "Kemençe music and the horon dance", [2, -2, -1, 2]),
        o("Kafede fincan şıngırtısı", "Cups clinking in a café", [1, 1, 1, -1]),
      ], "🎶"],
      ["Yeni bir şehre taşınacaksın. İlk neye bakarsın?", "You're moving to a new city. What do you check first?", [
        o("Ulaşım, işe yakınlık, kira", "Transport, commute, rent", [0, 2, 2, -1]),
        o("Etrafta kimler yaşıyor, sosyal hayat", "Who lives around, social life", [2, 0, -1, 0]),
        o("Manzara ve iç huzuru", "The view and peace of mind", [-2, -1, -2, -1]),
        o("Yeni bir hayat heyecanı, gerisi detay", "The thrill of a new life, the rest is detail", [0, -2, 0, 2]),
      ], "📦"],
      ["Seni en iyi anlatan kelime hangisi?", "Which word describes you best?", [
        o("Hareketli", "Lively", [2, -1, 0, 2]),
        o("Düzenli", "Orderly", [0, 2, 1, -1]),
        o("Sıcakkanlı", "Warm-hearted", [1, 0, -2, 0]),
        o("Sakin", "Calm", [-2, 0, 0, -2]),
      ], "💬"],
    ],
    r: [
      { e: "🐦", n: ["İstanbul", "Istanbul"], v: [2, -1, 0, 2], d: ["Kalabalık seni yormaz, besler. Hiç durmayan bir ritmin var; her gün yeni bir sokak, yeni bir insan, yeni bir plan.", "Crowds don't tire you, they fuel you. Your rhythm never stops: a new street, a new person, a new plan every day."] },
      { e: "🐐", n: ["Ankara", "Ankara"], v: [0, 2, 2, -1], d: ["Düzen, netlik, güven. Herkes paniklerken sen soğukkanlı kalan, işi bitiren kişisin; göründüğünden çok daha esprilisin.", "Order, clarity, reliability. When everyone panics you stay cool and get it done, and you're funnier than you look."] },
      { e: "🌅", n: ["İzmir", "Izmir"], v: [2, -1, -1, 0], d: ["Rahat, sıcak ve özgür. Hayatı akşamüstü kordonda yürür gibi yaşıyorsun; insanlar yanında kendini evinde hisseder.", "Relaxed, warm and free. You live like it's always an evening stroll by the sea; people feel at home around you."] },
      { e: "🎓", n: ["Eskişehir", "Eskişehir"], v: [1, 0, -1, 1], d: ["Genç ruhlu, meraklı ve yaratıcı. Her şeye bir kez denemeye değer gözüyle bakıyorsun; enerjin bulaşıcı.", "Young at heart, curious and creative. Everything is worth trying once to you, and your energy is contagious."] },
      { e: "🎈", n: ["Kapadokya", "Cappadocia"], v: [-1, 0, -2, 1], d: ["Hayalperest ve romantiksin. Gündoğumunu kaçırmayan, küçük anlarda büyük anlam bulan birisin.", "A romantic dreamer. You never miss a sunrise and you find big meaning in small moments."] },
      { e: "🌄", n: ["Mardin", "Mardin"], v: [-1, 1, -1, -1], d: ["Köklerine bağlı, derin ve sabırlı. Az ama öz konuşursun; insanlar sana sırlarını emanet eder.", "Rooted, deep and patient. You speak little but meaningfully; people trust you with their secrets."] },
      { e: "🌊", n: ["Trabzon", "Trabzon"], v: [1, -2, -1, 1], d: ["Coşkulu ve dobrasın. Ne hissediyorsan onu yaşarsın, yarım iş sevmezsin; sevdiğine sonuna kadar bağlısın.", "Passionate and outspoken. You live what you feel, hate half-measures and stay loyal to the end."] },
      { e: "😎", n: ["Antalya", "Antalya"], v: [1, -1, 0, -2], d: ["Hayatın tadını çıkarmayı biliyorsun. Güneş, deniz, iyi bir yemek; sen keyfin peşindesin ve bunda haklısın.", "You know how to enjoy life. Sun, sea, a good meal: you chase comfort, and rightly so."] },
    ],
  },
  {
    id: "kahve", emoji: "☕", hue: 28,
    name: ["Hangi kahvesin?", "Which coffee are you?"],
    intro: ["Fincanına bakmadan karakterini okuyoruz. On soru, sekiz kahve.", "We read your character without looking at your cup. Ten questions, eight coffees."],
    q: [
      ["Sabah alarm çaldı. İlk ne yaparsın?", "The morning alarm rings. What do you do first?", [
        o("Hemen kalkarım, günüm zaten planlı", "Get up right away, my day is planned", [0, 2, 1, 0]),
        o("Üç kez ertelerim", "Snooze three times", [0, -2, -1, -1]),
        o("Kalkar kalkmaz spora giderim", "Get up and go straight to a workout", [-1, 1, 0, 2]),
        o("Önce telefondan mesajlara bakarım", "Check messages on my phone first", [2, 0, 0, 0]),
      ], "⏰"],
      ["Pazar öğleden sonrası kalabalık bir kafeye girdin, birkaç masa boş. Nereye oturursun?", "It's Sunday afternoon in a busy café with a few free tables. Where do you sit?", [
        o("Pencere kenarındaki tek kişilik masaya", "At the single table by the window", [-2, 0, -1, -1]),
        o("Büyük masaya, arkadaşları toplarım", "At the big table, I gather my friends", [2, 0, 0, 1]),
        o("Prizin yanına, laptopumu açarım", "Next to a socket, laptop open", [-1, 2, 2, 0]),
        o("Oturmam, kahvemi alıp yürürüm", "I don't sit, I grab my coffee and walk", [0, -1, 1, 2]),
      ], "☕"],
      ["İş ya da okulda öğle arasını nasıl geçirirsin?", "How do you spend your lunch break at work or school?", [
        o("Bütün ekiple birlikte yemeğe çıkarım", "Go out to eat with the whole team", [2, 0, -1, 0]),
        o("Masamda yer, çalışmaya devam ederim", "Eat at my desk and keep working", [-1, 2, 2, -1]),
        o("Yeni bir mekân keşfederim", "I discover a new spot", [0, -1, 0, 2]),
        o("Her gün aynı yer, aynı sipariş", "Same place, same order every day", [0, 1, 0, -2]),
      ], "🍔"],
      ["En yakın arkadaşının doğum günü yarın ve hâlâ hediye almadın. Hediye seçerken neye dikkat edersin?", "Your best friend's birthday is tomorrow and you still have no gift. What guides your choice?", [
        o("İhtiyaç listesine bakarım, işe yarasın", "Check their wishlist, it should be useful", [0, 2, 2, -1]),
        o("Duygusal, el yapımı bir şey", "Something sentimental and handmade", [0, 0, -2, 0]),
        o("Deneyim hediye ederim: konser, atölye", "I gift an experience: a concert, a workshop", [1, -1, -1, 2]),
        o("Son dakika, ama hep tutturuyorum", "Last minute, but I always nail it", [1, -2, 0, 1]),
      ], "🎁"],
      ["Kafede kahveni aldın, vitrinde dört tatlı duruyor. Hangisine uzanırsın?", "You've ordered your coffee and four desserts sit in the display. Which one do you reach for?", [
        o("Sade bir lokum yeter", "A plain Turkish delight is enough", [-1, 1, 0, -2]),
        o("Bol kremalı, çikolatalı, hepsinden", "Extra cream, chocolate, everything", [1, -1, -2, 0]),
        o("Hiç bilmediğim bir şey", "Something I don't know", [0, -1, 0, 2]),
        o("Tatlı yemem, kahve yeter", "No dessert, coffee is enough", [-1, 1, 2, 0]),
      ], "🎂"],
      ["Önemli bir toplantıdan 20 dakika önce bilgisayarın açılmıyor. İlk tepkin ne olur?", "Twenty minutes before an important meeting, your computer won't turn on. What's your first reaction?", [
        o("Sakinleşir, adım adım çözerim", "Calm down, solve it step by step", [-1, 2, 2, 0]),
        o("Bir arkadaşı ararım", "Call a friend", [2, 0, -1, 0]),
        o("Önce bir kahve, sonra bakarız", "First a coffee, then we'll see", [0, -2, 0, -1]),
        o("Hemen aksiyon, düşünmek sonra", "Act now, think later", [0, -1, -1, 2]),
      ], "🚨"],
      ["Bu hafta sonu için planın ne?", "What's your plan for this weekend?", [
        o("Evde battaniyenin altında dizi izlemek", "Binge a series under a blanket at home", [-2, 0, -1, -2]),
        o("Doğa yürüyüşü ya da kamp", "Hiking or camping", [0, 0, 0, 2]),
        o("Arkadaşlarla brunch ve gezme", "Brunch and wandering with friends", [2, -1, -1, 0]),
        o("Hafta içi yetiştiremediğim işleri bitirmek", "Catch up on things I didn't finish during the week", [0, 2, 1, -1]),
      ], "😴"],
      ["Bir tanışma akşamında odaya girdin ve herkes sana baktı. İnsanlar seni ilk görünce ne düşünür?", "You walk into a get-together and heads turn. What do people think when they first see you?", [
        o("Ciddi, biraz mesafeli", "Serious, a bit distant", [-2, 1, 2, 0]),
        o("Tatlı, sıcak", "Sweet, warm", [1, 0, -2, -1]),
        o("Enerjik, biraz çılgın", "Energetic, a bit wild", [2, -2, 0, 2]),
        o("Sakin, güven veren", "Calm and reassuring", [0, 1, 0, -2]),
      ], "👀"],
      ["Cuma akşamı yeni çıkan bir filmi izlemeye oturdun. Filmin ortasında genelde nasılsındır?", "It's Friday night and you've sat down to watch a new film. What are you usually like halfway through?", [
        o("Ağlarım, saklamam", "I cry, openly", [0, 0, -2, -1]),
        o("Senaryo hatalarını yakalarım", "I spot plot holes", [-1, 1, 2, 0]),
        o("Yarısında uyuyakalırım", "I fall asleep halfway through", [0, -2, 0, -2]),
        o("Arkadaşlarla yorum yaparak izlerim", "Watch with friends, commenting", [2, 0, 0, 1]),
      ], "🎬"],
      ["Çok yoğun bir haftanın sonunda tükendin. Seni en çok ne yormuştur?", "You're drained at the end of a very busy week. What wore you out most?", [
        o("Düzensizlik ve belirsizlik", "Mess and uncertainty", [0, 2, 1, -2]),
        o("Yalnız kalmak", "Being alone", [2, 0, -1, 0]),
        o("Kalabalık ve gürültü", "Crowds and noise", [-2, 0, 0, -1]),
        o("Rutin, her günün aynı olması", "Routine, every day the same", [0, -2, 0, 2]),
      ], "😮‍💨"],
    ],
    r: [
      { e: "🫖", n: ["Türk kahvesi", "Turkish coffee"], v: [1, 1, -1, -2], d: ["Geleneksel, sabırlı ve sohbet insanısın. Seninle içilen bir fincanın kırk yıl hatırı var.", "Traditional, patient, a great conversationalist. A cup with you is remembered for forty years."] },
      { e: "⚡", n: ["Espresso", "Espresso"], v: [-1, 2, 2, 0], d: ["Kısa, net, etkili. Lafı dolandırmazsın; hedefe kilitlenince kimse seni durduramaz.", "Short, sharp, effective. You don't beat around the bush; once you lock onto a goal, no one stops you."] },
      { e: "🤎", n: ["Latte", "Latte"], v: [1, 0, -2, -1], d: ["Yumuşak, sıcak ve sevilen. Ortamı yumuşatan, herkesin derdini dinleyen kişi sensin.", "Soft, warm and loved. You're the one who calms the room and listens to everyone."] },
      { e: "☁️", n: ["Cappuccino", "Cappuccino"], v: [2, 0, 0, 0], d: ["Dengeli ve sosyal. Hem eğlenmeyi hem iş yapmayı bilirsin; köpüğün kadar hafif bir neşen var.", "Balanced and social. You know how to have fun and get things done; your cheer is as light as foam."] },
      { e: "🥶", n: ["Soğuk demleme", "Cold brew"], v: [-1, -1, 1, 1], d: ["Sakin, kendine özgü, havalı. Acelen yok ama yaptığın her şey derin ve sağlam.", "Calm, unique and cool. You're never in a rush, but everything you do runs deep."] },
      { e: "🍪", n: ["Mocha", "Mocha"], v: [1, -2, -1, 1], d: ["Tatlıya düşkün bir maceraperest. Plan yapmazsın ama her anı keyifli hale getirmeyi bilirsin.", "A sweet-toothed adventurer. You don't plan, but you make every moment enjoyable."] },
      { e: "☕", n: ["Filtre kahve", "Filter coffee"], v: [-1, 1, 1, -1], d: ["Güvenilir ve sade. Gösterişten hoşlanmazsın; her sabah orada olan, sözünü tutan kişisin.", "Reliable and simple. You don't like showing off; you're there every morning and keep your word."] },
      { e: "🌋", n: ["Double shot", "Double shot"], v: [1, -1, 0, 2], d: ["Yüksek enerji, yüksek tempo. Sınırları zorlamayı seversin; sıkıcı an sana göre değil.", "High energy, high tempo. You love pushing limits; boring moments are not for you."] },
    ],
  },
  {
    id: "hayvan", emoji: "🐺", hue: 140,
    name: ["Ruh hayvanın hangisi?", "What is your spirit animal?"],
    intro: ["İçgüdülerin ne söylüyor? On soruda içindeki hayvanı buluyoruz.", "What do your instincts say? In ten questions we find the animal inside you."],
    q: [
      ["Ormanda yalnızsın ve hava karardı. Ne yaparsın?", "You're alone in a forest and it gets dark. What do you do?", [
        o("Ateş yakar, sabahı beklerim", "Light a fire and wait for morning", [0, 2, 1, -1]),
        o("Yıldızlara bakıp yolu bulurum", "Read the stars and find the way", [-1, 0, 2, 1]),
        o("Sesleri takip edip keşfe çıkarım", "Follow the sounds and explore", [0, -2, 0, 2]),
        o("Ağaca tırmanır, saklanırım", "Climb a tree and hide", [-2, 0, 0, -2]),
      ], "🌲"],
      ["Arkadaş grubun tehlikede. Sen ne yaparsın?", "Your group of friends is in danger. What do you do?", [
        o("Öne geçer, yolu gösteririm", "Step up front and lead", [2, 1, 1, 1]),
        o("Herkesi sakinleştiririm", "Calm everyone down", [1, 0, -2, -1]),
        o("Sessizce bir çıkış planı kurarım", "Quietly make an escape plan", [-2, 2, 2, 0]),
        o("Dikkatleri üstüme çekerim", "Draw attention to myself", [1, -2, -1, 2]),
      ], "⚠️"],
      ["Yaz tatilinde kamp yapıyorsun. Günün hangi saatinde kendini en canlı hissedersin?", "You're camping on a summer trip. At what time of day do you feel most alive?", [
        o("Gün doğumu", "Sunrise", [0, 2, 0, 0]),
        o("Öğle, güneşin tepesi", "Noon, sun at its peak", [2, 0, 0, 1]),
        o("Gün batımı", "Sunset", [0, 0, -2, -1]),
        o("Gece yarısı", "Midnight", [-2, -1, 1, 1]),
      ], "⏰"],
      ["Seni çok üzen bir şey yaşadın ve içinde tutamıyorsun. Bunu kime anlatırsın?", "Something upsetting happened and you can't keep it inside. Who do you tell?", [
        o("Kimseye", "No one", [-2, 1, 1, 0]),
        o("En yakın tek bir dostuma", "My one closest friend", [0, 0, -1, -1]),
        o("Kime denk gelirse, saklamam", "Whoever's around, I don't hide", [2, -2, -1, 1]),
        o("Günlüğüme yazarım", "I write it in my journal", [-1, 1, -2, 0]),
      ], "🤫"],
      ["Kimseyi tanımadığın bir ortama girdin. Ne yaparsın?", "You walk into a room where you know no one. What do you do?", [
        o("Önce izler, kimin kim olduğunu çözerim", "Watch first, figure out who's who", [-1, 0, 2, 0]),
        o("Hemen birkaç kişiyle tanışırım", "Meet a few people right away", [2, 0, 0, 1]),
        o("Tanıdık birini bulup yanına giderim", "Find someone I know and stick close", [0, 0, -1, -2]),
        o("Köşede kendi işime bakarım", "Mind my own business in a corner", [-2, 1, 0, -1]),
      ], "👋"],
      ["Bir hedefe ulaşmak için nasıl ilerlersin?", "How do you go after a goal?", [
        o("Sabırla, yıllarca beklerim", "Wait patiently, for years if needed", [0, 2, 0, -2]),
        o("Kurnazlıkla kestirme yol bulurum", "Find a clever shortcut", [0, -1, 2, 1]),
        o("Ekibimle birlikte saldırırım", "Charge with my team", [2, 0, 0, 2]),
        o("İçimden geldiği an harekete geçerim", "Move when it feels right", [0, -2, -2, 1]),
      ], "🎯"],
      ["Bir gün boyunca her şey ters gitti. Seni en çok ne kızdırır?", "Everything goes wrong in a single day. What makes you angriest?", [
        o("Haksızlık", "Injustice", [1, 0, -1, 1]),
        o("Saygısızlık ve ihanet", "Disrespect and betrayal", [0, 1, -2, 0]),
        o("Aptalca hatalar", "Stupid mistakes", [-1, 2, 2, 0]),
        o("Kısıtlanmak", "Being restricted", [0, -2, 0, 2]),
      ], "😠"],
      ["Yoğun bir yılın ardından tek bir yere kaçabilsen, nerede huzur bulurdun?", "After a hectic year, if you could escape to one place, where would you find peace?", [
        o("Dağlar ve karlı ormanlar", "Mountains and snowy forests", [-1, 0, 1, 2]),
        o("Sıcak bir ev, yumuşak bir koltuk", "A warm home, a soft couch", [-1, 0, -1, -2]),
        o("Açık deniz", "The open sea", [1, -2, -1, 1]),
        o("Kalabalık, canlı bir pazar", "A busy, lively market", [2, 0, 0, 0]),
      ], "🏞️"],
      ["Doğum günü konuşmasında arkadaşların seni tek kelimeyle anlatıyor. O kelime ne olur?", "At your birthday toast, friends describe you in a single word. What is it?", [
        o("Sadık", "Loyal", [1, 1, -1, -1]),
        o("Bilge", "Wise", [-1, 1, 2, -1]),
        o("Özgür ruhlu", "Free-spirited", [0, -2, 0, 2]),
        o("Gizemli", "Mysterious", [-2, -1, 0, 0]),
      ], "🫂"],
      ["Bir sabah uyandın ve bir süper duyun var. Hangisini isterdin?", "You wake up one morning with a super-sense. Which would you want?", [
        o("Karanlıkta görmek", "Seeing in the dark", [-2, 0, 1, 1]),
        o("Kilometrelerce uzağı koklamak", "Smelling from miles away", [0, 1, 0, 1]),
        o("İnsanların duygularını hissetmek", "Sensing people's emotions", [1, 0, -2, 0]),
        o("Tehlikeyi önceden sezmek", "Sensing danger in advance", [0, 2, 1, -2]),
      ], "👃"],
    ],
    r: [
      { e: "🐺", n: ["Kurt", "Wolf"], v: [1, 1, 0, 2], d: ["Sürüsüne bağlı bir lider. Sevdiklerin için her şeyi göze alırsın; yalnız yürümeyi de bilirsin.", "A leader loyal to the pack. You'd risk anything for your people, but you can walk alone too."] },
      { e: "🦉", n: ["Baykuş", "Owl"], v: [-2, 1, 2, 0], d: ["Sessiz bir gözlemci, gece aklı. Herkes konuşurken sen görürsün; söylediğin tek cümle odayı susturur.", "A quiet observer with a night mind. While others talk you see; your one sentence silences the room."] },
      { e: "🐱", n: ["Kedi", "Cat"], v: [-1, -1, 0, -2], d: ["Bağımsız, rahat ve seçici. Sevgini herkese vermezsin ama verdiğinde değerlidir.", "Independent, relaxed and picky. You don't give your love to everyone, but when you do it's precious."] },
      { e: "🐬", n: ["Yunus", "Dolphin"], v: [2, -1, -1, 1], d: ["Neşeli, zeki ve oyuncu. Girdiğin her ortamı aydınlatır, insanları birbirine bağlarsın.", "Joyful, clever and playful. You light up every room and bring people together."] },
      { e: "🦊", n: ["Tilki", "Fox"], v: [0, -1, 2, 1], d: ["Kurnaz ve uyumlu. Her kapalı kapının bir anahtarını bulursun; esprin keskin.", "Clever and adaptable. You find a key for every locked door; your wit is sharp."] },
      { e: "🐻", n: ["Ayı", "Bear"], v: [-1, 2, -1, -1], d: ["Güçlü ama yumuşak kalpli. Koruyucusun; sabırlısın ama sınırını aşan pişman olur.", "Strong but soft-hearted. You're protective and patient, but whoever crosses the line regrets it."] },
      { e: "🦅", n: ["Kartal", "Eagle"], v: [-1, 1, 1, 2], d: ["Büyük resmi görürsün. Hedefin yüksektir, odağın keskin; küçük şeylerle vakit kaybetmezsin.", "You see the big picture. Your goals are high and your focus sharp; you don't waste time on small things."] },
      { e: "🐕", n: ["Köpek", "Dog"], v: [2, 0, -2, 0], d: ["Sadık, sıcak ve içten. Senin sevgin koşulsuz; yanında olan herkes kendini güvende hisseder.", "Loyal, warm and sincere. Your love is unconditional; everyone around you feels safe."] },
    ],
  },
  {
    id: "ekip", emoji: "🤝", hue: 205,
    name: ["Ekipteki rolün ne?", "What's your role on a team?"],
    intro: ["Okul projesinden iş toplantısına: ekip içinde gerçekte hangi rolü üstleniyorsun?", "From school projects to work meetings: what role do you really take on a team?"],
    q: [
      ["Yeni bir ekip projesi başladı. İlk adımın ne olur?", "A new team project starts. What's your first step?", [
        o("Görev dağılımı ve takvim", "Task split and schedule", [1, 2, 1, 0]),
        o("Çılgın fikirlerle beyin fırtınası", "Brainstorm wild ideas", [1, -2, -1, 2]),
        o("Hemen bir parçasını yapmaya başlarım", "Start building a piece right away", [-1, 0, 1, 1]),
        o("Herkesin ne istediğini sorarım", "Ask what everyone wants", [2, 0, -2, -1]),
      ], "🚀"],
      ["Toplantılarda genelde ne yaparsın?", "What do you usually do in meetings?", [
        o("Notları ben tutarım", "I take the notes", [-1, 2, 1, -1]),
        o("Konuşmayı yönetirim", "I run the conversation", [2, 1, 0, 0]),
        o("Sessizce dinleyip sonda tek bir şey söylerim", "Listen quietly, say one thing at the end", [-2, 0, 2, 0]),
        o("Ortam gerilirse espri yaparım", "Crack a joke when it gets tense", [1, -1, -2, 0]),
      ], "💬"],
      ["Ekipten iki kişi tartışmaya başladı. Ne yaparsın?", "Two teammates start arguing. What do you do?", [
        o("Arabulucu olurum", "I mediate", [2, 0, -2, 0]),
        o("Kim haklıysa açıkça onun tarafını tutarım", "I openly side with whoever is right", [0, 0, 2, 1]),
        o("Karışmam, işime bakarım", "I stay out of it and work", [-2, 1, 0, -1]),
        o("Bir daha olmasın diye ekip kuralları koyarım", "Set team rules so it doesn't happen again", [0, 2, 1, 0]),
      ], "⚡"],
      ["Teslime bir gün kaldı ve iş bitmedi. Ne yaparsın?", "One day to the deadline and it's not done. What do you do?", [
        o("Gece sabahlarız, bitireceğiz", "We pull an all-nighter, we'll finish", [1, -1, 0, 2]),
        o("Önceliklendirir, kapsamı küçültürüm", "Prioritize and cut scope", [0, 2, 2, -1]),
        o("Ekibi motive ederim", "Motivate the team", [2, 0, -1, 0]),
        o("Ek süre isterim", "Ask for an extension", [0, 0, 1, -2]),
      ], "⏳"],
      ["Dönem sonu değerlendirmesinde ekip arkadaşların seni övüyor. En çok neyini överler?", "At the end-of-term review your teammates praise you. What do they praise most?", [
        o("Fikirlerimle", "My ideas", [0, -2, -1, 2]),
        o("Güvenilirliğimle", "My reliability", [0, 2, 0, -1]),
        o("Analizlerimle", "My analysis", [-1, 1, 2, 0]),
        o("İnsan ilişkilerimle", "My people skills", [2, 0, -2, 0]),
      ], "👏"],
      ["İşte bir hata yaptın. Ne yaparsın?", "You made a mistake at work. What do you do?", [
        o("Hemen söyler, düzeltirim", "Say it right away and fix it", [1, 1, 1, 0]),
        o("Kimse fark etmeden düzeltirim", "Fix it before anyone notices", [-2, 1, 1, -1]),
        o("Çok üzülürüm, aklımdan çıkmaz", "Feel terrible, can't stop thinking of it", [0, 0, -2, -1]),
        o("Gülüp geçerim, olur böyle şeyler", "Laugh it off, it happens", [1, -2, 0, 1]),
      ], "😬"],
      ["Hafta sonu gönüllü bir proje yapacaksın. Hangi tür iş sana daha keyifli gelir?", "You're doing a weekend volunteer project. Which kind of task sounds most fun?", [
        o("Sunum yapmak", "Presenting", [2, 0, 0, 1]),
        o("Tablolar, sayılar, rapor", "Spreadsheets, numbers, reports", [-1, 1, 2, -1]),
        o("Tasarım ve fikir üretmek", "Designing and ideating", [0, -1, -1, 1]),
        o("Kurmak, yapmak, elle tutulur iş", "Building, making, hands-on work", [-1, 1, 0, 0]),
      ], "🛠️"],
      ["Ekip yemeği düzenlenecek. Senin rolün ne?", "There's a team dinner to organize. What's your part?", [
        o("Ben ayarlarım, rezervasyon dahil", "I'll set it up, reservations included", [1, 2, 0, 0]),
        o("Yeni açılan bir yer öneririm", "Suggest a newly opened spot", [1, -1, 0, 2]),
        o("Nereye giderseniz gelirim", "I'll come wherever you go", [0, -1, 0, -2]),
        o("Gelemeyebilirim, bakacağım", "Might not make it, I'll see", [-2, 0, 1, 0]),
      ], "🍕"],
      ["Yöneticin senin için referans mektubu yazıyor. Seni nasıl tanımlar?", "Your manager is writing you a reference letter. How do they describe you?", [
        o("Sorunları önceden gören", "Sees problems coming", [-1, 2, 2, 0]),
        o("Ekibin enerjisi", "The team's energy", [2, -1, -1, 1]),
        o("Sessiz ama vazgeçilmez", "Quiet but indispensable", [-2, 1, 0, -1]),
        o("Kalıpların dışında düşünen", "Thinks outside the box", [0, -2, 0, 2]),
      ], "😎"],
      ["Yıl sonunda işini düşünürken 'iyi bir yıl oldu' demen için ne olmalı?", "Looking back at your work year, what must have happened for you to call it a success?", [
        o("Ekipçe kutlamak", "Celebrating as a team", [2, 0, -1, 0]),
        o("Kusursuz bir sonuç", "A flawless result", [-1, 2, 2, -1]),
        o("Daha önce yapılmamış bir şey", "Something never done before", [0, -1, 0, 2]),
        o("Herkesin mutlu olması", "Everyone being happy", [1, 0, -2, -1]),
      ], "🏆"],
    ],
    r: [
      { e: "👑", n: ["Lider", "Leader"], v: [2, 1, 1, 1], d: ["Yön veren, kararı alan kişisin. Belirsizlikte herkes sana bakar ve sen bunu taşıyabilirsin.", "You set the direction and make the call. In uncertainty everyone looks to you, and you can carry it."] },
      { e: "💡", n: ["Fikir babası", "Idea generator"], v: [0, -2, -1, 2], d: ["Kimsenin aklına gelmeyeni bulursun. Kurallar seni sıkar ama ekibin en parlak anları senden çıkar.", "You come up with what no one else thinks of. Rules bore you, but the team's brightest moments come from you."] },
      { e: "🤝", n: ["Arabulucu", "Mediator"], v: [2, 0, -2, -1], d: ["Ekibin yapıştırıcısısın. İnsanları anlarsın; sen varken kırgınlıklar büyümez.", "You're the team's glue. You understand people; resentments don't grow while you're around."] },
      { e: "🛠️", n: ["Uygulayıcı", "Doer"], v: [-1, 1, -1, 1], d: ["Konuşmaz, yaparsın. Fikirler havada uçuşurken işi gerçekten bitiren sensin.", "You don't talk, you do. While ideas fly around, you're the one who actually finishes the work."] },
      { e: "📊", n: ["Analist", "Analyst"], v: [-1, 2, 2, -1], d: ["Detaylar senden kaçmaz. Riskleri görür, verilerle konuşursun; ekibin pusulası sensin.", "No detail escapes you. You see risks and speak with data; you're the team's compass."] },
      { e: "🎉", n: ["Neşe kaynağı", "Spark"], v: [2, -2, -1, 1], d: ["Ekibin morali sende. En zor günde bile herkesi güldürür, enerjiyi yukarı çekersin.", "Team morale lives with you. Even on the hardest day you make everyone laugh and lift the energy."] },
      { e: "🙏", n: ["Sessiz kahraman", "Quiet hero"], v: [-2, 1, 1, -1], d: ["Görünmeden her şeyi ayakta tutarsın. Teşekkür beklemezsin ama sen olmasan her şey dağılır.", "You keep everything standing unseen. You don't wait for thanks, but without you it all falls apart."] },
    ],
  },
  {
    id: "film", emoji: "🎬", hue: 270,
    name: ["Hayatın hangi film türü?", "Which film genre is your life?"],
    intro: ["Hayatın bir film olsaydı afişinde ne yazardı? On sahne, sekiz tür.", "If your life were a film, what would the poster say? Ten scenes, eight genres."],
    q: [
      ["Hayatının filmi başlıyor. İlk sahnede neredesin?", "The film of your life begins. Where are you in the first scene?", [
        o("Bir uzay istasyonunda", "On a space station", [-1, 1, 2, 2]),
        o("Kalabalık bir düğünde", "At a crowded wedding", [2, 0, -1, 0]),
        o("Yağmurlu bir pencere önünde", "By a rainy window", [-2, 0, -2, -1]),
        o("Bir tren peronunda, bavulla", "On a train platform with a suitcase", [0, -2, 0, 2]),
      ], "🎬"],
      ["Filmde yanındaki yardımcı karakter kim?", "Who is your sidekick in the film?", [
        o("Konuşan bir robot", "A talking robot", [0, 1, 2, 1]),
        o("Komik en yakın arkadaş", "A funny best friend", [2, -1, -1, 0]),
        o("Gizemli bir yabancı", "A mysterious stranger", [-1, -1, 0, 2]),
        o("Bir kedi", "A cat", [-2, 0, -1, -2]),
      ], "🤖"],
      ["Filmin müzikleri nasıl olsun?", "What should the film's soundtrack be like?", [
        o("Epik orkestra", "Epic orchestra", [0, 1, 0, 2]),
        o("Piyano ve yaylılar", "Piano and strings", [-1, 1, -2, -1]),
        o("Pop şarkılar, dans sahneleri", "Pop songs, dance scenes", [2, -1, -1, 0]),
        o("Gerilim dolu synth", "Tense synths", [-1, 0, 2, 1]),
      ], "🎶"],
      ["Filmin ortasında büyük bir sır ortaya çıkıyor. Ne yaparsın?", "A big secret is revealed halfway through. What do you do?", [
        o("Çözmek için ipuçlarını birleştiririm", "I piece the clues together", [-1, 1, 2, 0]),
        o("Ağlar, sarılırım", "I cry and hug", [1, 0, -2, -1]),
        o("Gülerim, zaten tahmin ediyordum", "I laugh, I saw it coming", [1, -1, 1, -1]),
        o("Peşine düşer, tehlikeye atılırım", "I chase it, into danger", [0, -2, 0, 2]),
      ], "🤯"],
      ["Kötü karakterle yüz yüze geldin. Ne yaparsın?", "You come face to face with the villain. What do you do?", [
        o("Zekâmla alt ederim", "Outsmart them", [-1, 1, 2, 0]),
        o("Onu iyiliğe döndürürüm", "Turn them good", [1, 0, -2, 0]),
        o("Lafı uzatmam, savaşırım", "No talking, I fight", [0, -1, -1, 2]),
        o("Kaçarım, kahramanlık bana göre değil", "Run, heroics aren't for me", [0, 0, 0, -2]),
      ], "😈"],
      ["Filmin hangi mekânda çekilsin?", "Where should your film be shot?", [
        o("Büyülü bir orman", "An enchanted forest", [-1, -1, -2, 1]),
        o("Gerçek bir şehir, gerçek insanlar", "A real city, real people", [1, 0, 1, -1]),
        o("Küçük bir kasaba evi", "A small-town house", [0, 1, -1, -2]),
        o("Bilinmeyen bir gezegen", "An unknown planet", [-1, 0, 1, 2]),
      ], "🌍"],
      ["Yapım şirketi sana film süresini soruyor. Filmin ne kadar uzun olsun?", "The studio asks how long your film should be. What do you say?", [
        o("90 dakika, tam kıvamında", "90 minutes, just right", [1, 2, 0, -1]),
        o("Üç saat, destansı", "Three hours, epic", [-1, 1, 0, 2]),
        o("Dizi olsun, bitmesin", "Make it a series, never end", [0, -2, -1, 0]),
        o("Kısa film, vurucu", "A short film, punchy", [0, 0, 2, 0]),
      ], "⏰"],
      ["Film bitti ve salonun ışıkları yandı. Seyirci nasıl bir hisle çıksın?", "The film ends and the lights come up. How should the audience feel leaving?", [
        o("Gülerek", "Laughing", [2, -1, 0, 0]),
        o("Gözleri dolu", "Teary-eyed", [0, 0, -2, -1]),
        o("Kafası karışık, tartışarak", "Confused and arguing", [0, -1, 2, 1]),
        o("Adrenalin dolu", "Full of adrenaline", [1, -1, 0, 2]),
      ], "🍿"],
      ["Geçen yılı geriye sarsan, gerçek hayatta en sevdiğin an hangisi olurdu?", "If you rewound the past year, which real-life moment would you pick as your favourite?", [
        o("Bir şeyi ilk kez anlamak", "Understanding something for the first time", [-1, 0, 2, 1]),
        o("Sevdiklerinle uzun bir akşam yemeği", "A long dinner with loved ones", [2, 0, -1, -1]),
        o("Bilmediğin bir yerde uyanmak", "Waking up somewhere unknown", [0, -2, 0, 2]),
        o("Pazar sabahı, sessizlik", "Sunday morning silence", [-2, 1, -1, -2]),
      ], "✨"],
      ["Filmin son repliği senin. Ne dersin?", "You get the film's last line. What do you say?", [
        o("“Bu daha başlangıç.”", "“This is only the beginning.”", [0, -1, 0, 2]),
        o("“Evdeyim.”", "“I'm home.”", [0, 1, -2, -2]),
        o("“Hesap tutuyor.”", "“The numbers add up.”", [-1, 2, 2, 0]),
        o("“Hadi bir tur daha!”", "“One more round!”", [2, -2, 0, 1]),
      ], "🎞️"],
    ],
    r: [
      { e: "🚀", n: ["Bilim kurgu", "Sci-fi"], v: [-1, 1, 2, 2], d: ["Geleceği düşünen, merak eden bir zihin. Sorular sorar, sınırları aşmak istersin.", "A curious, future-minded brain. You ask questions and want to cross boundaries."] },
      { e: "💞", n: ["Romantik komedi", "Rom-com"], v: [2, -1, -1, 0], d: ["Hayatın sıcak, komik ve biraz karmakarışık. Ama her sahnede seni seven biri var.", "Your life is warm, funny and a bit messy, but every scene has someone who loves you."] },
      { e: "😱", n: ["Gerilim", "Thriller"], v: [-1, 0, 2, 1], d: ["Detaycı, keskin ve gizemlisin. Herkesten bir adım önde düşünürsün.", "Detail-oriented, sharp and mysterious. You think one step ahead of everyone."] },
      { e: "🌍", n: ["Macera", "Adventure"], v: [1, -2, 0, 2], d: ["Bavulun hep hazır. Hayat senin için keşfedilecek kocaman bir harita.", "Your bag is always packed. Life is a huge map waiting to be explored."] },
      { e: "🎭", n: ["Dram", "Drama"], v: [-1, 0, -2, -1], d: ["Derin hissediyorsun. Her duygunu sonuna kadar yaşar, insanları gerçekten anlarsın.", "You feel deeply. You live every emotion fully and truly understand people."] },
      { e: "🦄", n: ["Animasyon", "Animation"], v: [1, -1, -1, -1], d: ["İçindeki çocuk hiç büyümedi. Renkli, sıcak ve umut dolu bakıyorsun dünyaya.", "Your inner child never grew up. You see the world colorful, warm and hopeful."] },
      { e: "🎞️", n: ["Belgesel", "Documentary"], v: [-1, 2, 2, -1], d: ["Gerçeklerin peşindesin. Gözlemcisin, sabırlısın; anlattığın her şey sağlam.", "You chase the truth. Observant and patient, everything you say holds up."] },
      { e: "🐉", n: ["Fantastik", "Fantasy"], v: [0, -1, -2, 2], d: ["Hayal gücün sınırsız. Sıradan bir günü bile efsaneye çevirebilirsin.", "Your imagination is limitless. You can turn even an ordinary day into a legend."] },
    ],
  },
  {
    id: "muzik", emoji: "🎶", hue: 330,
    name: ["Hangi müzik türüsün?", "Which music genre are you?"],
    intro: ["Kulaklığını tak, on soruya cevap ver; ruhunun çaldığı türü bulalım.", "Put on your headphones and answer ten questions; let's find the genre your soul plays."],
    q: [
      ["Bir konserde nerede durursun?", "Where do you stand at a concert?", [
        o("En önde, pogonun ortasında", "Front row, in the mosh pit", [2, -2, -1, 2]),
        o("Arkada, sesi en iyi duyan yerde", "At the back, where the sound is best", [-1, 1, 2, 0]),
        o("Arkadaşlarla dans ederken", "Dancing with friends", [2, 0, -1, 0]),
        o("Konsere gitmem, evde dinlerim", "I don't go, I listen at home", [-2, 0, 0, -2]),
      ], "🎶"],
      ["Arabada yeni bir şarkı çalıyor ve ilk saniyelerde kulağına takıldı. Önce neye dikkat edersin?", "A new song comes on in the car and catches your ear. What do you notice first?", [
        o("Sözlerine", "The lyrics", [0, 0, -2, 0]),
        o("Ritmine", "The beat", [1, -1, 0, 1]),
        o("Enstrüman tekniğine", "The instrumental technique", [-1, 2, 2, 0]),
        o("Söyleyenin enerjisine", "The singer's energy", [2, -1, -1, 1]),
      ], "🎶"],
      ["Uzun bir araba yolculuğunda ne dinlersin?", "What do you listen to on a long road trip?", [
        o("Önceden hazırlanmış, sıralı", "Prepared in advance, ordered", [0, 2, 1, -1]),
        o("Karışık, ne gelirse", "Shuffle, whatever comes", [0, -2, 0, 1]),
        o("Hep birlikte bağırarak söyleyeceğimiz şarkılar", "Songs we'll all scream along to", [2, 0, -1, 1]),
        o("Sessizlik, bazen bir podcast", "Silence, sometimes a podcast", [-2, 1, 2, -1]),
      ], "🚗"],
      ["Kalbin kırıldığında ne dinlersin?", "What do you listen to when your heart is broken?", [
        o("Ağır bir türkü", "A heavy folk ballad", [-1, 0, -2, -1]),
        o("Sinirli, gürültülü bir şey", "Something angry and loud", [0, -1, -1, 2]),
        o("Dans pistinde unuturum", "I forget it on the dance floor", [2, -1, 0, 1]),
        o("Sözsüz, sakin bir parça", "A calm instrumental piece", [-1, 1, 1, -2]),
      ], "💔"],
      ["Bir müzik mağazasında tek bir enstrümanı eve götürebiliyorsun. Hangisini seçersin?", "In a music shop you may take exactly one instrument home. Which one?", [
        o("Elektro gitar", "Electric guitar", [1, -1, 0, 2]),
        o("Piyano", "Piano", [-1, 2, 1, -1]),
        o("Bağlama", "Bağlama (saz)", [0, 1, -2, 0]),
        o("Davul makinesi ve synth", "Drum machine and synth", [0, 0, 2, 1]),
      ], "🎻"],
      ["Gece saat 3 ve uyuyamıyorsun. Ne yaparsın?", "It's 3 a.m. and you can't sleep. What do you do?", [
        o("Kulaklıkla yeni şarkılar keşfederim", "Discover new songs with headphones", [-1, -1, 1, 1]),
        o("Arkadaşa sesli mesaj atarım", "Send a voice note to a friend", [2, -1, -1, 0]),
        o("Kalkıp bir şey üretirim", "Get up and make something", [-1, 0, 0, 2]),
        o("Hep aynı sakin listeyi açarım", "Play the same calm playlist", [0, 2, -1, -2]),
      ], "🌌"],
      ["Dolabını açıp haftanın kıyafetini seçiyorsun. Genelde hangi tarza uzanırsın?", "You open your wardrobe to pick this week's outfit. Which style do you usually grab?", [
        o("Siyah, deri, botlar", "Black, leather, boots", [0, -1, 0, 2]),
        o("Rahat, oversize", "Comfy, oversized", [1, -1, 0, -1]),
        o("Şık ve zamansız", "Elegant and timeless", [-1, 2, 1, -1]),
        o("Renkli, dikkat çekici", "Colorful and eye-catching", [2, -1, -1, 1]),
      ], "👟"],
      ["Yaz geldi ve elinde tek bir festival bileti var. Hangisini seçersin?", "Summer is here and you hold one festival ticket. Which do you pick?", [
        o("Çamurlu, üç günlük rock festivali", "A muddy three-day rock fest", [1, -2, -1, 2]),
        o("Sahilde gün batımı DJ seti", "A sunset DJ set on the beach", [2, 0, -1, 0]),
        o("Opera ya da senfoni gecesi", "An opera or symphony night", [-1, 2, 1, -1]),
        o("Küçük bir kafede akustik gece", "An acoustic night in a small café", [-1, 0, -1, -2]),
      ], "🎡"],
      ["Gün boyu kulaklığını çıkarmadın. Müzik senin için en çok ne ifade eder?", "You've kept your headphones on all day. What does music mean to you most?", [
        o("Kaçış", "An escape", [-2, -1, -1, 0]),
        o("Parti", "A party", [2, -1, 0, 1]),
        o("Sanat ve emek", "Art and craft", [0, 2, 2, 0]),
        o("Hikâye ve anı", "Stories and memories", [0, 0, -2, -1]),
      ], "💿"],
      ["Arkadaşlarınla bir garaj grubu kurdunuz. Grupta rolün ne olur?", "You and your friends start a garage band. What's your role?", [
        o("Solist, kalabalığı coştururum", "Lead singer, hyping the crowd", [2, -1, 0, 2]),
        o("Arkada, bas gitarda", "In the back, on bass", [-1, 1, 1, 0]),
        o("Söz yazarı, sahneye çıkmam", "Songwriter, I stay off stage", [-2, 0, -2, -1]),
        o("Prodüktör, her şeyi ben ayarlarım", "Producer, I control everything", [0, 2, 2, 0]),
      ], "🗣️"],
    ],
    r: [
      { e: "🎸", n: ["Rock", "Rock"], v: [1, -2, -1, 2], d: ["Asi, tutkulu ve dürüst. Sesini yükseltmekten korkmazsın; hayatı tam gaz yaşarsın.", "Rebellious, passionate and honest. You're not afraid to be loud; you live life at full volume."] },
      { e: "🎶", n: ["Pop", "Pop"], v: [2, 0, -1, 0], d: ["Sevilmeyi ve sevmeyi bilirsin. Enerjin herkesi içine çeker; hep bir nakarat gibi akılda kalırsın.", "You know how to love and be loved. Your energy pulls everyone in; you stick like a chorus."] },
      { e: "🗣️", n: ["Rap", "Rap"], v: [1, 0, 1, 1], d: ["Kelimelerle aran iyi, aklın hızlı. Söyleyecek bir derdin var ve onu tam yerine söylersin.", "You're good with words and quick-witted. You have something to say and you say it right."] },
      { e: "🎷", n: ["Caz", "Jazz"], v: [-1, -2, 1, 1], d: ["Doğaçlamanın ustasısın. Kuralları bilir, sonra güzelce bozarsın.", "A master of improvisation. You know the rules and then break them beautifully."] },
      { e: "🎻", n: ["Klasik", "Classical"], v: [-1, 2, 2, -1], d: ["Disiplinli, derin ve zarif. Her şeyin bir yapısı olduğuna inanırsın.", "Disciplined, deep and elegant. You believe everything has a structure."] },
      { e: "🪩", n: ["Elektronik", "Electronic"], v: [0, 1, 2, 1], d: ["Teknolojiyle iç içe, geleceğe dönük. Tekrarın içinde bile yenilik bulursun.", "Tech-savvy and future-facing. You find novelty even inside repetition."] },
      { e: "🪕", n: ["Türkü", "Folk"], v: [0, 1, -2, -1], d: ["Köklerine bağlı, hikâyesi olan birisin. Hislerini saklamaz, sözle anlatırsın.", "Rooted and full of stories. You don't hide your feelings; you put them into words."] },
      { e: "🌛", n: ["Indie", "Indie"], v: [-2, -1, -1, 0], d: ["Kendi yolunu çizersin. Popüler olanı değil, sana dokunanı seçersin.", "You walk your own path. You choose what touches you, not what's popular."] },
    ],
  },
  {
    id: "tatil", emoji: "✈️", hue: 185,
    name: ["Senin tatil tarzın ne?", "What's your travel style?"],
    intro: ["Bavul mu, sırt çantası mı? On soruda sana en uygun tatili buluyoruz.", "Suitcase or backpack? In ten questions we find the trip that suits you."],
    q: [
      ["Yaz tatili kararı verildi. Tatili ne zaman ve nasıl planlarsın?", "The summer trip is decided. When and how do you plan it?", [
        o("Aylar önce, her gün dakika dakika", "Months ahead, every day by the minute", [0, 2, 1, -1]),
        o("Bilet alınır, gerisi orada", "Buy the ticket, the rest happens there", [0, -2, 0, 2]),
        o("Arkadaşlar ne derse", "Whatever friends decide", [2, -1, -1, 0]),
        o("Hep aynı yere giderim, plana gerek yok", "Same place every time, no plan needed", [-1, 1, 0, -2]),
      ], "✏️"],
      ["Tatil bütçeni belirledin. Nerede kalmayı tercih edersin?", "You've set your holiday budget. Where would you rather stay?", [
        o("Her şey dahil otel", "All-inclusive resort", [1, 1, 0, -2]),
        o("Çadır ya da karavan", "Tent or camper van", [-1, -1, 0, 2]),
        o("Kalabalık bir hostel", "A busy hostel", [2, -2, 0, 1]),
        o("Butik, sakin bir pansiyon", "A quiet boutique guesthouse", [-2, 1, -1, -1]),
      ], "😴"],
      ["Valiz kapanmak üzere ve son bir şeye yer var. Neyi koyarsın?", "The suitcase is nearly shut and there's room for one last thing. What goes in?", [
        o("Kitap", "A book", [-2, 0, 1, -1]),
        o("Kamera", "A camera", [0, 0, -1, 1]),
        o("Hoparlör", "A speaker", [2, -1, -1, 1]),
        o("Ecza çantası ve yedek şarj", "First-aid kit and a power bank", [0, 2, 2, -1]),
      ], "✈️"],
      ["Tatilin üçüncü günü ve hiçbir zorunluluğun yok. İdeal bir gün nasıl geçer?", "It's day three of your holiday and you have no obligations. How does your ideal day go?", [
        o("Sabah müze, öğlen tarihi yerler", "Museums in the morning, historic sites at noon", [-1, 2, 2, 0]),
        o("Şezlong, kitap, deniz", "Sun lounger, book, sea", [-1, 0, 0, -2]),
        o("Dağ yürüyüşü, rafting, dalış", "Hiking, rafting, diving", [0, 0, 0, 2]),
        o("Yerel insanlarla tanışıp onların gittiği yerler", "Meet locals and go where they go", [2, -2, -1, 1]),
      ], "💬"],
      ["Tatilde akşam yemeği vakti geldi. Ne yemek istersin?", "On holiday, dinner time arrives. What do you want to eat?", [
        o("Sokak yemekleri, ne varsa denerim", "Street food, I try everything", [1, -1, 0, 2]),
        o("Önceden araştırdığım ünlü restoranlar", "Famous restaurants I researched", [0, 2, 1, 0]),
        o("Otelin açık büfesi yeter", "The hotel buffet is fine", [0, 0, 0, -2]),
        o("Kendi yemeğimi pişiririm", "I cook my own", [-2, 1, 1, 0]),
      ], "🍜"],
      ["Uçağın 6 saat rötar yaptı. Ne yaparsın?", "Your flight is delayed 6 hours. What do you do?", [
        o("Şehre inip gezerim", "Go into the city and explore", [0, -2, 0, 2]),
        o("Alternatif uçuşları araştırırım", "Research alternative flights", [-1, 2, 2, 0]),
        o("Yanımdakilerle sohbet ederim", "Chat with people around me", [2, 0, -1, 0]),
        o("Uyurum", "Sleep", [-1, 0, 0, -2]),
      ], "✈️"],
      ["Tatilden döndün ve telefonunun galerisini açtın. Fotoğraflarının hali nedir?", "You're back from holiday and open your gallery. What do your photos look like?", [
        o("Yüzlerce manzara", "Hundreds of landscapes", [-1, 0, -1, 1]),
        o("Hep grup selfie", "All group selfies", [2, 0, -1, 0]),
        o("Hiç çekmem, anı yaşarım", "I don't take any, I live it", [0, -2, -1, 0]),
        o("Düzenli bir albüm, tarih tarih", "An organized album, by date", [0, 2, 1, -1]),
      ], "📸"],
      ["Hayalindeki yolculuk hangisi?", "Which trip is your dream?", [
        o("Japonya'da tapınaklar", "Temples in Japan", [-1, 1, 1, 1]),
        o("Yunan adaları, ada ada", "Greek islands, hopping", [1, -1, -1, 0]),
        o("Güney Amerika, sırt çantasıyla", "South America, backpacking", [0, -2, 0, 2]),
        o("Maldivler, bungalov", "Maldives, bungalow", [-1, 0, -1, -2]),
      ], "🌏"],
      ["Tatilden döndüğün gün ne yaparsın?", "What do you do the day you get back?", [
        o("Hemen bir sonrakini planlarım", "Plan the next one right away", [0, 2, 0, 1]),
        o("Dinlenmek için bir tatil daha lazım", "Need a vacation to recover", [1, -1, -1, 1]),
        o("Huzurla evime dönerim", "Happily back home", [-1, 0, 0, -2]),
        o("Herkese uzun uzun anlatırım", "Tell everyone at length", [2, 0, -1, 0]),
      ], "🏠"],
      ["Bir yıllık yoğun tempodan sonra nihayet tatildesin. Tatil senin için en çok ne demek?", "After a year of hard work you're finally on holiday. What does it mean to you most?", [
        o("Dinlenmek", "Resting", [-1, 0, 0, -2]),
        o("Öğrenmek", "Learning", [-1, 1, 2, 0]),
        o("Kendini kaybetmek", "Losing yourself", [0, -2, -1, 2]),
        o("Sevdiklerinle vakit", "Time with loved ones", [2, 0, -2, -1]),
      ], "🤔"],
    ],
    r: [
      { e: "🌍", n: ["Sırt çantalı gezgin", "Backpacker"], v: [1, -2, 0, 2], d: ["Plansız, özgür, cesur. En güzel anıların hiç planlamadığın anlardan çıkar.", "Unplanned, free and brave. Your best memories come from moments you never planned."] },
      { e: "🍹", n: ["Her şey dahil", "All-inclusive"], v: [1, 0, 0, -2], d: ["Tatil dinlenmek içindir ve sen bunu iyi bilirsin. Şezlong senin tahtın.", "A vacation is for resting, and you know it. The sun lounger is your throne."] },
      { e: "🏕️", n: ["Kampçı", "Camper"], v: [-1, 0, 0, 2], d: ["Doğada huzur bulursun. Yıldızların altında uyumak sana her otelden iyi gelir.", "You find peace in nature. Sleeping under the stars beats any hotel."] },
      { e: "📚", n: ["Kültür turisti", "Culture seeker"], v: [-1, 2, 2, 0], d: ["Her yolculuk bir ders. Müzeler, tarih, mimari; dönünce bir ansiklopedi gibisin.", "Every trip is a lesson. Museums, history, architecture; you come back like an encyclopedia."] },
      { e: "🚗", n: ["Yol tripçisi", "Road tripper"], v: [2, -1, -1, 1], d: ["Varış değil yol önemli. Arkadaşlar, müzik, mola yerleri; hepsi hikâye.", "It's the journey, not the destination. Friends, music, pit stops; all stories."] },
      { e: "🐢", n: ["Ada kaçamakçısı", "Island escaper"], v: [-2, 0, -1, -1], d: ["Kalabalıktan uzak, sessiz bir koy senin için cennet. Kafa dinlemeyi bilirsin.", "A quiet cove far from crowds is paradise. You know how to clear your head."] },
      { e: "🌇", n: ["Şehir kaşifi", "City explorer"], v: [1, 1, 1, 1], d: ["Kafeler, sokaklar, pazarlar. Bir şehri yerlisi gibi tanımadan dönmezsin.", "Cafés, streets, markets. You don't leave a city before knowing it like a local."] },
    ],
  },
  {
    id: "element", emoji: "🔥", hue: 18,
    name: ["Hangi elementsin?", "Which element are you?"],
    intro: ["Ateş, su, toprak, hava ve ötesi. On soruda doğandaki elementi bul.", "Fire, water, earth, air and beyond. Find your nature's element in ten questions."],
    q: [
      ["Biri sana haksızlık yaptı ve içten içe kaynıyorsun. Öfkelendiğinde nasıl davranırsın?", "Someone wronged you and you're seething. How do you behave when angry?", [
        o("Patlarım ama çabuk geçer", "I explode but it passes fast", [1, -2, -1, 2]),
        o("İçime atarım, sessizleşirim", "Bottle it up, go quiet", [-2, 0, -1, -1]),
        o("Mantıklı bir dille konuşurum", "Talk it through logically", [0, 1, 2, 0]),
        o("Uzaklaşır, kafamı dağıtırım", "Walk away, clear my head", [-1, -1, 0, 1]),
      ], "😤"],
      ["Önemli bir karar verirken nasıl ilerlersin?", "How do you make an important decision?", [
        o("İçgüdüm ne derse", "Whatever my gut says", [0, -2, -2, 1]),
        o("Artı-eksi listesi", "A pros and cons list", [-1, 2, 2, 0]),
        o("Güvendiğim birine danışırım", "Ask someone I trust", [2, 0, -1, -1]),
        o("Aceleye getirmem, zamana bırakırım", "Don't rush, let time decide", [0, 1, 0, -2]),
      ], "🤔"],
      ["Gökyüzü kararıyor ve hava değişiyor. Kendini hangi doğa olayına daha yakın hissedersin?", "The sky darkens and the weather turns. Which natural force do you feel closest to?", [
        o("Volkan", "A volcano", [1, -1, -1, 2]),
        o("Okyanus dalgası", "An ocean wave", [0, -1, -2, 0]),
        o("Dağ", "A mountain", [-1, 2, 1, -1]),
        o("Rüzgâr", "The wind", [1, -2, 1, 1]),
      ], "🌋"],
      ["Yakın arkadaşın sana derdini anlatırken ağlamaya başladı. İlk tepkin ne olur?", "Your close friend starts crying while telling you their problem. What is your first reaction?", [
        o("Sarılır, yanında ağlarım", "Hug them and cry too", [1, 0, -2, 0]),
        o("Sorunu çözmek için plan yaparız", "We make a plan to fix it", [0, 2, 2, 0]),
        o("Onu dışarı çıkarıp güldürürüm", "Take them out and make them laugh", [2, -1, 0, 1]),
        o("Sessizce yanında otururum", "Sit with them quietly", [-1, 0, -1, -2]),
      ], "😢"],
      ["Planın olmayan bir hafta içi günündesin. Enerjin günün hangi saatinde en yüksek?", "It's a weekday with no plans. At what time of day is your energy highest?", [
        o("Gece geç saatlerde", "Late at night", [-1, -1, 0, 1]),
        o("Sabah erken", "Early morning", [0, 2, 1, 0]),
        o("Öğleden sonra", "Afternoon", [1, 0, 0, -1]),
        o("Her gün değişir, belli olmaz", "It changes every day", [0, -2, -1, 1]),
      ], "🔋"],
      ["Çok yorucu bir günün ardından eve geldin ve tek bir şey yapabilirsin. Seni en iyi ne dinlendirir?", "After a draining day you can do just one thing at home. What restores you best?", [
        o("Uzun bir duş ya da yüzmek", "A long shower or swim", [-1, 0, -1, -1]),
        o("Bahçe işi, toprakla uğraşmak", "Gardening, working with soil", [-1, 2, 0, -1]),
        o("Hızlı bir koşu", "A fast run", [0, 0, 0, 2]),
        o("Arkadaşlarla uzun sohbet", "A long chat with friends", [2, -1, 0, 0]),
      ], "😌"],
      ["Arkadaşlarınla bir konuda fikir ayrılığına düştün, tartışma kızıştı. Nasıl davranırsın?", "You disagree with friends and the argument heats up. How do you act?", [
        o("Ateşli, sesim yükselir", "Fiery, I get loud", [1, -1, -2, 2]),
        o("Esnek, karşı tarafı anlarım", "Flexible, I understand the other side", [1, 0, -1, -1]),
        o("Kararlı, kolay kolay vazgeçmem", "Firm, I don't give up easily", [-1, 2, 1, 0]),
        o("Konuyu değiştiririm", "I change the subject", [0, -2, 1, 0]),
      ], "😡"],
      ["Odanı yeniden boyatacaksın, renk seçme zamanı. Hangi renkleri seçersin?", "You're repainting your room and it's time to choose colours. Which do you pick?", [
        o("Kırmızı, turuncu", "Red, orange", [1, -1, -1, 2]),
        o("Mavi, turkuaz", "Blue, turquoise", [0, 0, -2, -1]),
        o("Yeşil, kahverengi", "Green, brown", [-1, 2, 0, -1]),
        o("Beyaz, açık gri", "White, light gray", [0, -1, 2, 0]),
      ], "🌈"],
      ["İş yerinde ya da okulda köklü bir değişiklik duyuruldu. Değişikliklere nasıl bakarsın?", "A big change is announced at work or school. How do you take it?", [
        o("Bayılırım, yenilik şart", "Love it, novelty is a must", [1, -2, 0, 2]),
        o("Akışına bırakırım", "I go with it", [0, -1, -2, 0]),
        o("Temkinliyim, önce güven", "Cautious, safety first", [-1, 2, 1, -2]),
        o("Mantıklıysa olur", "If it makes sense, fine", [0, 0, 2, 0]),
      ], "🌀"],
      ["Bir doğa gücünü kontrol edebilseydin hangisi olurdu?", "If you could control one force of nature, which would it be?", [
        o("Alev", "Flame", [1, -1, -1, 2]),
        o("Gelgit", "Tides", [-1, 0, -2, 0]),
        o("Deprem", "Earthquake", [-1, 2, 1, 0]),
        o("Fırtına", "Storm", [2, -2, 1, 1]),
      ], "🪄"],
    ],
    r: [
      { e: "🔥", n: ["Ateş", "Fire"], v: [1, -1, -1, 2], d: ["Tutkulu, cesur ve hızlı. Girdiğin her işe ruh katarsın; sönmeyen bir enerjin var.", "Passionate, brave and fast. You put soul into everything; your energy never dies out."] },
      { e: "🌊", n: ["Su", "Water"], v: [0, -1, -2, -1], d: ["Duygusal, uyumlu ve derin. İnsanları sezgiyle anlarsın; yumuşaksın ama güçlüsün.", "Emotional, adaptive and deep. You read people by intuition; soft but powerful."] },
      { e: "🌍", n: ["Toprak", "Earth"], v: [-1, 2, 1, -1], d: ["Sağlam, sabırlı ve güvenilir. Herkes sana dayanır çünkü sen kolay kolay sarsılmazsın.", "Solid, patient and dependable. Everyone leans on you because you rarely shake."] },
      { e: "🌬️", n: ["Hava", "Air"], v: [1, -2, 2, 1], d: ["Özgür, zeki ve meraklı. Fikirden fikre uçarsın; kimse seni bir kalıba sokamaz.", "Free, clever and curious. You fly from idea to idea; no one can box you in."] },
      { e: "⚡", n: ["Şimşek", "Lightning"], v: [2, -1, 1, 2], d: ["Ani, parlak ve etkileyici. Bir anda gelir, herkesi kendine bakarsın.", "Sudden, bright and striking. You arrive in a flash and turn every head."] },
      { e: "🌿", n: ["Orman", "Forest"], v: [-1, 1, -1, -2], d: ["Huzur veren, besleyen, büyüten. Yanında herkes nefes alır.", "Calming, nurturing, growing. Everyone breathes easier near you."] },
    ],
  },
  {
    id: "guc", emoji: "💥", hue: 250,
    name: ["Hangi süper güç senin?", "Which superpower is yours?"],
    intro: ["Bir sabah süper güçle uyandın. Hangisi olduğunu cevapların belirleyecek.", "You wake up one morning with a superpower. Your answers decide which one."],
    q: [
      ["Bir sabah süper güçlerin olduğunu fark ettin. İlk ne yaparsın?", "One morning you discover you have superpowers. What do you do first?", [
        o("Hemen herkese söylerim", "Tell everyone right away", [2, -2, -1, 1]),
        o("Kimseye söylemem, gizlice denerim", "Tell no one and secretly test them", [-2, 1, 1, 0]),
        o("Sınırlarını ölçen bir deney planlarım", "Plan experiments to test the limits", [-1, 2, 2, 0]),
        o("Korkarım, normal hayatım dursun", "I'm scared, I want my normal life", [0, 0, -1, -2]),
      ], "😲"],
      ["Güçlerini ne için kullanırsın?", "What do you use your powers for?", [
        o("İnsanlara yardım", "Helping people", [2, 0, -2, 0]),
        o("Dünyayı gezmek", "Seeing the world", [0, -2, 0, 2]),
        o("Bilgiye ulaşmak", "Reaching knowledge", [-1, 1, 2, 0]),
        o("Kendi hayatımı kolaylaştırmak için", "To make my own life easier", [-1, 0, 0, -2]),
      ], "💥"],
      ["Bir kahraman ekibine katıldın. Ekipteki rolün ne?", "You join a team of heroes. What's your role?", [
        o("Lider olurum", "I become the leader", [2, 2, 1, 0]),
        o("Stratejiyi kurarım", "I design the strategy", [-1, 2, 2, -1]),
        o("Sahada en öndeyim", "I'm first on the field", [1, -1, 0, 2]),
        o("Yaralıları iyileştiririm", "I heal the injured", [1, 0, -2, -1]),
      ], "🙏"],
      ["Kötü karakter seni kendi tarafına davet etti. Ne yaparsın?", "The villain invites you to their side. What do you do?", [
        o("Ajan olup içeriden çökertirim", "Go undercover and bring it down", [-1, 1, 2, 1]),
        o("Onu ikna etmeye çalışırım", "Try to talk them around", [1, 0, -2, 0]),
        o("Hemen savaşırım", "Fight immediately", [1, -2, -1, 2]),
        o("Görmezden gelip uzaklaşırım", "Ignore it and leave", [-2, 0, 0, -2]),
      ], "😈"],
      ["Süper kahramanlığın bir sır; gündüzleri sıradan bir işin var. Hangi işi yaparsın?", "Your hero life is secret; by day you have an ordinary job. Which one?", [
        o("Kütüphaneci", "Librarian", [-2, 1, 1, -1]),
        o("Barista", "Barista", [2, 0, -1, 0]),
        o("Pilot", "Pilot", [0, 1, 1, 2]),
        o("Sokak sanatçısı", "Street artist", [0, -2, -1, 1]),
      ], "😎"],
      ["Büyük bir görev sırasında rakibin bir zayıf noktanı fark ediyor. Zayıflığın ne?", "During a big mission your rival spots a weakness of yours. What is it?", [
        o("Sevdiklerim", "My loved ones", [1, 0, -2, 0]),
        o("Sabırsızlığım", "My impatience", [0, -2, 0, 2]),
        o("Her şeyi kontrol etme isteğim", "My need to control everything", [0, 2, 1, -1]),
        o("Yalnız kalma ihtiyacım", "My need to be alone", [-2, 0, 0, -1]),
      ], "🪨"],
      ["Kostüm tasarımcısı sana renkleri soruyor. Kahraman kostümün hangi renkte olsun?", "The costume designer asks about colours. What colour should your hero suit be?", [
        o("Kırmızı ve altın", "Red and gold", [2, 0, 0, 2]),
        o("Siyah", "Black", [-2, 0, 1, 1]),
        o("Beyaz ve gümüş", "White and silver", [0, 1, -1, -1]),
        o("Mor ve yeşil", "Purple and green", [0, -1, 1, 0]),
      ], "🌈"],
      ["Şehre bir felaket yaklaşıyor. Ne yaparsın?", "A disaster is heading for the city. What do you do?", [
        o("Önceden sezer, herkesi uyarırım", "Sense it early and warn everyone", [1, 2, 1, -1]),
        o("Zamanı durdurup düşünürüm", "Stop time and think", [-1, 1, 2, 0]),
        o("İçine dalar, insanları kurtarırım", "Dive in and save people", [1, -1, -1, 2]),
        o("Herkesi güvenli bir yere ışınlarım", "Teleport everyone to safety", [1, 0, 0, -1]),
      ], "🌪️"],
      ["Güçlerin yarın yok olacak. Son gününde ne yaparsın?", "Your powers vanish tomorrow. What do you do on the last day?", [
        o("Sevdiklerimle geçiririm", "Spend it with loved ones", [2, 0, -2, -1]),
        o("Hiç görmediğim yerlere giderim", "Go places I've never seen", [0, -2, 0, 2]),
        o("Bildiğim her şeyi yazarım", "Write down everything I know", [-2, 2, 1, -1]),
        o("Kimseye çaktırmadan son bir iyilik yaparım", "Do one last secret good deed", [-1, 0, -1, 0]),
      ], "🌅"],
      ["Kameralar karşında ve sloganını söylemen gerekiyor. Kahraman sloganın ne olurdu?", "The cameras are on you and you need your catchphrase. What would it be?", [
        o("“Bir planım var.”", "“I have a plan.”", [0, 2, 2, 0]),
        o("“Bırak ben hallederim!”", "“Leave it to me!”", [1, -2, 0, 2]),
        o("“Yalnız değilsin.”", "“You're not alone.”", [2, 0, -2, 0]),
        o("Hiçbir şey demem, iş konuşur", "I say nothing, actions speak", [-2, 0, 0, -1]),
      ], "📣"],
    ],
    r: [
      { e: "⏳", n: ["Zamanı durdurmak", "Time stop"], v: [-1, 2, 2, 0], d: ["Kontrol sende. Her şey koşarken sen durup düşünürsün; en doğru hamle hep seninki.", "You're in control. While everything rushes, you pause and think; the right move is always yours."] },
      { e: "👻", n: ["Görünmezlik", "Invisibility"], v: [-2, 0, 1, 0], d: ["Gözlemci ve gizemli. Kalabalığın içinde kaybolmayı, her şeyi sessizce görmeyi seversin.", "Observant and mysterious. You like to vanish in crowds and see everything quietly."] },
      { e: "🌀", n: ["Işınlanma", "Teleportation"], v: [1, -2, 0, 2], d: ["Bir yerde duramazsın. Dünya senin için tek bir adım uzaklıkta.", "You can't stay put. The whole world is one step away for you."] },
      { e: "🧠", n: ["Zihin okuma", "Mind reading"], v: [0, 1, 1, -1], d: ["İnsanları anlamakta ustasın. Söylenmeyeni duyar, satır aralarını okursun.", "A master at understanding people. You hear the unsaid and read between the lines."] },
      { e: "🕊️", n: ["Uçmak", "Flight"], v: [0, -1, -1, 2], d: ["Özgürlük senin her şeyin. Yüksekten bakmak sana hem huzur hem heyecan verir.", "Freedom is everything to you. Looking from above brings you peace and thrill."] },
      { e: "💚", n: ["İyileştirme", "Healing"], v: [2, 0, -2, -1], d: ["Merhametin süper gücün. Yanına gelen herkes biraz daha iyi hissederek ayrılır.", "Compassion is your superpower. Everyone leaves your side feeling a little better."] },
      { e: "🪐", n: ["Telekinezi", "Telekinesis"], v: [1, 1, 0, 1], d: ["İrade gücün yüksek. İstediğin şeyi kafana koyunca dünya yerinden oynar.", "Your willpower is strong. When you set your mind on something, the world moves."] },
      { e: "🔮", n: ["Geleceği görmek", "Precognition"], v: [-1, 2, 0, -2], d: ["Temkinli ve öngörülü. Herkes şimdiyi yaşarken sen yarını hazırlarsın.", "Cautious and far-sighted. While others live the now, you prepare for tomorrow."] },
    ],
  },
  {
    id: "mevsim", emoji: "🍂", hue: 40,
    name: ["Hangi mevsimsin?", "Which season are you?"],
    intro: ["Kar mı, güneş mi, yağmur mu? On soruda içindeki mevsimi buluyoruz.", "Snow, sun or rain? In ten questions we find the season inside you."],
    q: [
      ["Mevsim ne olursa olsun, kafede sıra sana geldi. Hangi içeceği söylersin?", "Whatever the season, it's your turn at the café counter. Which drink do you order?", [
        o("Sıcak çikolata", "Hot chocolate", [-1, 0, -1, -2]),
        o("Buzlu limonata", "Iced lemonade", [2, -1, 0, 1]),
        o("Bitki çayı", "Herbal tea", [-1, 1, 0, -1]),
        o("Taze sıkılmış meyve suyu", "Fresh-squeezed juice", [1, 1, 0, 0]),
      ], "🧃"],
      ["Sabah perdeyi açtığında pencereden ne görmek istersin?", "When you open the curtains in the morning, what do you want to see?", [
        o("Karla kaplı çatılar", "Snow-covered roofs", [-2, 0, 0, -1]),
        o("Çiçek açmış ağaçlar", "Trees in bloom", [1, 0, -2, 0]),
        o("Kumsal ve dalgalar", "A beach and waves", [1, -2, 0, 1]),
        o("Sarı yapraklar ve yağmur", "Yellow leaves and rain", [-1, 1, -1, -1]),
      ], "🏠"],
      ["Yeni bir başlangıç sana ne hissettirir?", "How does a fresh start make you feel?", [
        o("Heyecan verici", "Exciting", [1, -1, 0, 2]),
        o("Planlanması gereken bir süreç", "A process to plan", [0, 2, 2, -1]),
        o("Biraz hüzünlü", "A little sad", [-1, 0, -2, -1]),
        o("Huzurlu bir yenilenme", "A calm renewal", [0, 1, -1, 0]),
      ], "🌱"],
      ["İdeal bir akşamı nasıl geçirirsin?", "How do you spend an ideal evening?", [
        o("Şömine başında film", "A film by the fireplace", [-2, 0, -1, -2]),
        o("Balkonda arkadaşlarla mangal", "Barbecue on the balcony with friends", [2, -1, 0, 0]),
        o("Uzun bir yürüyüş", "A long walk", [-1, 0, 0, 1]),
        o("Ertesi günün planını yapmak", "Planning the next day", [0, 2, 2, 0]),
      ], "🌇"],
      ["Dolabın karşısında hiç düşünmeden giydiğin en rahat kıyafetler hangileri?", "Which clothes do you put on without a thought because they're the comfiest?", [
        o("Kat kat, atkı, bere", "Layers, scarf, beanie", [-1, 1, 0, -1]),
        o("Şort ve tişört, rahat", "Shorts and tee, relaxed", [1, -2, 0, 1]),
        o("Trençkot ve bot", "Trench coat and boots", [0, 1, 1, 0]),
        o("Renkli, hafif kumaşlar", "Colorful, light fabrics", [1, -1, -1, 0]),
      ], "❄️"],
      ["Akşam pencerenin önünde dururken içinde en sık beliren duygu hangisi?", "Standing at the window in the evening, which feeling most often rises in you?", [
        o("Nostalji", "Nostalgia", [-1, 0, -2, -1]),
        o("Coşku", "Excitement", [2, -1, -1, 2]),
        o("Huzur", "Peace", [-1, 1, 0, -2]),
        o("Merak", "Curiosity", [0, -1, 2, 1]),
      ], "🤔"],
      ["Hafta sonu sana bir sürpriz yapılsa hangisi olsun?", "If you got a weekend surprise, which would you want?", [
        o("Ani bir deniz tatili", "A spontaneous beach trip", [1, -2, 0, 2]),
        o("Evde sessiz bir gün", "A quiet day at home", [-2, 0, 0, -2]),
        o("Bir kitap fuarı", "A book fair", [-1, 1, 2, 0]),
        o("Bahçede piknik", "A picnic in the garden", [2, 0, -1, -1]),
      ], "🎉"],
      ["Hangi koku sana en iyi gelir?", "Which scent do you like best?", [
        o("Tarçın ve portakal", "Cinnamon and orange", [0, 1, -1, -2]),
        o("Güneş kremi ve tuzlu su", "Sunscreen and salt water", [1, -2, 0, 1]),
        o("Yağmur sonrası toprak", "Earth after rain", [-1, 0, -2, 0]),
        o("Yeni kesilmiş çimen", "Freshly cut grass", [1, 1, 0, 1]),
      ], "🌸"],
      ["Bir yıl sonra insanlar seninle geçirdikleri zamanı nasıl hatırlar?", "A year from now, how do people remember the time they spent with you?", [
        o("Sıcak ve neşeli", "Warm and cheerful", [2, -1, -1, 1]),
        o("Derin ve düşünceli", "Deep and thoughtful", [-1, 0, 1, -1]),
        o("Sakin ve sağlam", "Calm and steady", [-1, 2, 1, -1]),
        o("Taze bir nefes gibi", "Like a breath of fresh air", [1, -1, 0, 2]),
      ], "🫶"],
      ["Takvimde bir günü bayram ilan edebilsen hangisi olurdu?", "If you could declare one day of the year a holiday, which would it be?", [
        o("Yılbaşı gecesi", "New Year's Eve", [2, 0, 0, 1]),
        o("İlk kar yağdığı gün", "The first snowfall", [-1, -1, -1, -1]),
        o("Yaz tatilinin ilk günü", "The first day of summer break", [1, -2, 0, 2]),
        o("Doğum günüm, planladığım gibi", "My birthday, as I planned it", [0, 2, 1, -1]),
      ], "🎂"],
    ],
    r: [
      { e: "❄️", n: ["Kış", "Winter"], v: [-2, 0, 0, -2], d: ["Sakin, içe dönük ve sıcak bir sığınak. Dışarıdan serin görünürsün ama yanında herkes ısınır.", "Calm, introverted, a warm refuge. You look cool from outside, but everyone warms up near you."] },
      { e: "🌸", n: ["İlkbahar", "Spring"], v: [1, 0, -2, 0], d: ["Umut dolu ve yenileyici. Her zor dönemden sonra ilk çiçeği sen açarsın.", "Hopeful and renewing. After every hard time, you're the first flower to bloom."] },
      { e: "🌞", n: ["Yaz", "Summer"], v: [2, -2, 0, 2], d: ["Enerjik, özgür, güneş gibi parlak. Hayat senin için uzun bir tatil günü.", "Energetic, free, bright as the sun. Life is one long holiday for you."] },
      { e: "🍁", n: ["Sonbahar", "Autumn"], v: [-1, 1, -1, -1], d: ["Nostaljik, derin ve zarif. Değişimi kabullenmeyi ve güzelliğini görmeyi bilirsin.", "Nostalgic, deep and graceful. You know how to accept change and see its beauty."] },
      { e: "🌈", n: ["Mevsim geçişi", "Changing season"], v: [0, -1, 2, 1], d: ["Tek bir mevsime sığmazsın. Meraklısın, değişkensin, her gün başka bir havadasın.", "You don't fit one season. Curious and changeable, a different weather every day."] },
    ],
  },
];

/**
 * Cevaplardan sonucu hesaplar. answers: her soru için seçilen şıkkın sırası (0-3).
 * Her eksen, rastgele cevaplarda beklenen ortalama ve sapmaya göre ölçeklenir (z puanı); böylece hiçbir sonuç
 * yalnızca "ortada kaldığı" için kazanmaz. Sonuç, bu profile en yakın tiptir; eksen yüzdeleri de gösterilir.
 */
export function personaResult(t, answers) {
  const sum = [0, 0, 0, 0], mean = [0, 0, 0, 0], vari = [0, 0, 0, 0], max = [0, 0, 0, 0];
  t.q.forEach((q, i) => {
    const w = q[2][answers[i]][2];
    for (let k = 0; k < 4; k++) {
      const xs = q[2].map((x) => x[2][k]);
      const m = xs.reduce((a, b) => a + b, 0) / xs.length;
      sum[k] += w[k];
      mean[k] += m;
      vari[k] += xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length;
      max[k] += Math.max(...xs.map(Math.abs));
    }
  });
  const z = sum.map((s, k) => (vari[k] ? (s - mean[k]) / Math.sqrt(vari[k]) : 0));
  const axes = z.map((v) => Math.round(Math.min(99, Math.max(1, 50 + v * 20)) * 10) / 10);
  const ranked = t.r
    .map((r, i) => {
      const d = Math.hypot(...r.v.map((v, k) => v - z[k]));
      return { i, r, match: Math.round(Math.max(1, 100 - d * 14) * 10) / 10 };
    })
    .sort((a, b) => b.match - a.match || a.i - b.i);
  return { axes, ranked, sum };
}

// İlk on test elle yazıldı; geri kalanı persona-more.js ve persona-new.js'te.
export const PERSONAS = [...BASE, ...MORE, ...NEW];
