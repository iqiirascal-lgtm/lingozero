window.SPEAKING_DATA = {
  shadowingCategories: [
    {
      id: "greet",
      label: "Sapaan Dasar",
      level: "Pemula 0",
      items: [
        { en: "Hello, nice to meet you!", read: "he-lo, nais tu mit yu", id: "Halo, senang bertemu denganmu!" },
        { en: "My name is Budi. What is your name?", read: "mai neim iz bu-di. wot iz yor neim", id: "Nama saya Budi. Siapa namamu?" },
        { en: "I am from Indonesia.", read: "ai em from in-do-ni-zya", id: "Saya berasal dari Indonesia." },
        { en: "How are you doing today?", read: "hau ar yu du-ing tu-dei", id: "Bagaimana kabarmu hari ini?" },
        { en: "I am doing great, thank you.", read: "ai em du-ing greit, teng-kyu", id: "Kabar saya sangat baik, terima kasih." },
        { en: "Sorry, I am still learning English.", read: "so-ri, ai em stil ler-ning ing-glisy", id: "Maaf, saya masih belajar bahasa Inggris." },
        { en: "Could you please speak a little slower?", read: "kud yu pliz spik e li-tel slo-wer", id: "Bisakah Anda bicara sedikit lebih pelan?" }
      ]
    },
    {
      id: "daily",
      label: "Aktivitas Harian",
      level: "Dasar",
      items: [
        { en: "I wake up at six every morning.", read: "ai weik ap et siks ev-ri mor-ning", id: "Saya bangun jam enam setiap pagi." },
        { en: "I usually drink a cup of coffee.", read: "ai yu-zyu-e-li dringk e kap ov ko-fi", id: "Saya biasanya minum secangkir kopi." },
        { en: "What do you do for a living?", read: "wot du yu du for e li-ving", id: "Apa pekerjaanmu?" },
        { en: "I work from Monday to Friday.", read: "ai werk from man-dei tu frai-dei", id: "Saya bekerja dari Senin sampai Jumat." },
        { en: "I study twenty new words every day.", read: "ai sta-di twen-ti nyu werdz ev-ri dei", id: "Saya belajar dua puluh kata baru setiap hari." },
        { en: "Let me think about it first.", read: "let mi tingk e-baut it ferst", id: "Biar saya pikirkan dulu." },
        { en: "Have a wonderful day ahead!", read: "hev e wan-der-ful dei e-hed", id: "Semoga harimu menyenangkan!" }
      ]
    },
    {
      id: "cafe",
      label: "Kafe & Belanja",
      level: "Praktis",
      items: [
        { en: "Can I get an iced coffee, please?", read: "ken ai get en aist ko-fi, pliz", id: "Boleh saya pesan es kopi?" },
        { en: "How much does this cost?", read: "hau mac daz dis kost", id: "Berapa harga barang ini?" },
        { en: "Can I pay by credit card?", read: "ken ai pei bai kre-dit kard", id: "Bisakah saya membayar pakai kartu kredit?" },
        { en: "Excuse me, where is the nearest station?", read: "iks-kyuz mi, wer iz dhe ni-rest stei-syen", id: "Permisi, di mana stasiun terdekat?" },
        { en: "I would like to order fried rice.", read: "ai wud laik tu or-der fraid rais", id: "Saya ingin memesan nasi goreng." },
        { en: "Do you have a smaller size?", read: "du yu hev e smo-ler saiz", id: "Apakah ada ukuran yang lebih kecil?" },
        { en: "Keep the change, thank you!", read: "kip dhe ceinj, teng-kyu", id: "Ambil saja kembaliannya, terima kasih!" }
      ]
    },
    {
      id: "fluent",
      label: "Ekspresi Natural",
      level: "Menengah",
      items: [
        { en: "That sounds like a great idea!", read: "dhet saundz laik e greit ai-di-a", id: "Kedengarannya ide yang sangat bagus!" },
        { en: "To be honest, I prefer tea to coffee.", read: "tu bi o-nest, ai pri-fer ti tu ko-fi", id: "Jujur saja, saya lebih suka teh daripada kopi." },
        { en: "Thank you so much for your patience.", read: "teng-kyu sou mac for yor pei-syens", id: "Terima kasih banyak atas kesabaran Anda." },
        { en: "I totally agree with your opinion.", read: "ai to-te-li e-gri widh yor o-pi-nyen", id: "Saya sangat setuju dengan pendapatmu." },
        { en: "Let us stay in touch!", read: "let as stei in tac", id: "Mari kita tetap saling berkabar!" },
        { en: "Practice makes progress every single day.", read: "prek-tis meiks pro-gres ev-ri sing-gel dei", id: "Latihan menciptakan kemajuan setiap harinya." }
      ]
    }
  ],

  roleplays: [
    {
      id: "rp_intro",
      emoji: "👋",
      title: "Perkenalan Pertama Kali",
      desc: "Latihan berkenalan dengan teman baru dalam bahasa Inggris.",
      turns: [
        { botEn: "Hi there! I am Alex. Nice to meet you!", botId: "Hai! Saya Alex. Senang bertemu denganmu!", userPromptEn: "Hello Alex! Nice to meet you too.", userHint: "he-lo a-leks! nais tu mit yu tu", userPromptId: "Halo Alex! Senang bertemu denganmu juga." },
        { botEn: "Where are you from?", botId: "Kamu berasal dari mana?", userPromptEn: "I am from Indonesia. Where are you from?", userHint: "ai em from in-do-ni-zya. wer ar yu from?", userPromptId: "Saya dari Indonesia. Kamu dari mana?" },
        { botEn: "I am from Australia! Are you learning English right now?", botId: "Saya dari Australia! Apakah kamu sedang belajar bahasa Inggris sekarang?", userPromptEn: "Yes, I practice speaking every day.", userHint: "yes, ai prek-tis spi-king ev-ri dei", userPromptId: "Ya, saya berlatih bicara setiap hari." },
        { botEn: "That is awesome! Your pronunciation is very clear!", botId: "Keren sekali! Pelafalanmu sangat jelas!", userPromptEn: "Thank you very much! See you later.", userHint: "teng-kyu ve-ri mac! si yu lei-ter", userPromptId: "Terima kasih banyak! Sampai jumpa nanti." }
      ]
    },
    {
      id: "rp_cafe",
      emoji: "☕",
      title: "Memesan Kopi di Kafe",
      desc: "Situasi kasir kafe: memilih minuman, gula, dan membayar.",
      turns: [
        { botEn: "Good morning! Welcome to our cafe. What would you like to order?", botId: "Selamat pagi! Selamat datang di kafe kami. Mau pesan apa?", userPromptEn: "Good morning! Can I have an iced coffee, please?", userHint: "gud mor-ning! ken ai hev en aist ko-fi, pliz?", userPromptId: "Selamat pagi! Boleh saya pesan es kopi?" },
        { botEn: "Sure! Would you like normal sugar or less sugar?", botId: "Tentu! Mau gula normal atau sedikit gula?", userPromptEn: "Less sugar, please.", userHint: "les syu-ger, pliz", userPromptId: "Tolong kurangi gulanya." },
        { botEn: "Got it. Anything else? Maybe some bread or cake?", botId: "Baik. Ada lagi? Mungkin roti atau kue?", userPromptEn: "No, thank you. How much is it?", userHint: "no, teng-kyu. hau mac iz it?", userPromptId: "Tidak, terima kasih. Berapa harganya?" },
        { botEn: "It is four dollars. You can pay right here.", botId: "Empat dolar. Anda bisa bayar di sini.", userPromptEn: "Here you go. Thank you!", userHint: "hir yu gou. teng-kyu!", userPromptId: "Ini uangnya. Terima kasih!" }
      ]
    },
    {
      id: "rp_direction",
      emoji: "🗺️",
      title: "Bertanya Arah Jalan",
      desc: "Menanyakan lokasi stasiun terdekat saat bepergian.",
      turns: [
        { botEn: "Hello! You look lost. Can I help you?", botId: "Halo! Kamu tampak bingung arah. Bisa saya bantu?", userPromptEn: "Excuse me, where is the train station?", userHint: "iks-kyuz mi, wer iz dhe trein stei-syen?", userPromptId: "Permisi, di mana stasiun kereta?" },
        { botEn: "Oh, just go straight and turn left at the traffic light.", botId: "Oh, jalan lurus saja lalu belok kiri di lampu merah.", userPromptEn: "Is it far from here?", userHint: "iz it far from hir?", userPromptId: "Apakah jauh dari sini?" },
        { botEn: "Not at all! About five minutes on foot.", botId: "Tidak sama sekali! Sekitar lima menit jalan kaki.", userPromptEn: "Thank you so much for your help!", userHint: "teng-kyu sou mac for yor help!", userPromptId: "Terima kasih banyak atas bantuanmu!" }
      ]
    },
    {
      id: "rp_work",
      emoji: "💼",
      title: "Obrolan Ringan di Kantor",
      desc: "Menanyakan kabar rekan kerja dan rencana makan siang.",
      turns: [
        { botEn: "Hey, good morning! How was your weekend?", botId: "Hei, selamat pagi! Bagaimana akhir pekanmu?", userPromptEn: "It was great! I stayed home and rested.", userHint: "it waz greit! ai steid houm end res-tid", userPromptId: "Menyenangkan! Saya di rumah dan beristirahat." },
        { botEn: "Nice! Are you busy this morning?", botId: "Bagus! Apakah kamu sibuk pagi ini?", userPromptEn: "A little busy, I have a meeting at ten.", userHint: "e li-tel bi-zi, ai hev e mi-ting et ten", userPromptId: "Agak sibuk, saya ada rapat jam sepuluh." },
        { botEn: "Okay, let us have lunch together after your meeting!", botId: "Oke, ayo makan siang bersama setelah rapatmu!", userPromptEn: "Sounds good! See you at noon.", userHint: "saundz gud! si yu et nun", userPromptId: "Kedengarannya bagus! Sampai ketemu siang nanti." }
      ]
    }
  ],

  freestylePrompts: [
    {
      title: "Perkenalkan Dirimu (Self Introduction)",
      desc: "Ceritakan nama, asal kota, pekerjaan/status, dan hobimu dalam 3–4 kalimat.",
      starters: [
        "Hello, my name is ...",
        "I live in ...",
        "I work as a ... / I am a student.",
        "In my free time, I like ..."
      ]
    },
    {
      title: "Rutinitas Pagimu (Morning Routine)",
      desc: "Ceritakan apa yang biasa kamu lakukan sejak bangun tidur hingga mulai beraktivitas.",
      starters: [
        "Every day, I wake up at ...",
        "After that, I wash my face and ...",
        "For breakfast, I usually eat ...",
        "Then I go to work / start studying."
      ]
    },
    {
      title: "Makanan Favoritmu (Favorite Food)",
      desc: "Jelaskan makanan atau minuman kesukaanmu dan kenapa kamu menyukainya.",
      starters: [
        "My favorite food is ...",
        "I like it because it is ...",
        "I usually eat it with ...",
        "I also love drinking ..."
      ]
    },
    {
      title: "Rencana Akhir Pekan (Weekend Plans)",
      desc: "Latih Future Tense dengan menceritakan apa yang akan kamu lakukan akhir pekan ini.",
      starters: [
        "This weekend, I am going to ...",
        "I will go with my ...",
        "We want to eat / watch / visit ...",
        "I think it will be very fun!"
      ]
    },
    {
      title: "Alasan Belajar Bahasa Inggris",
      desc: "Ucapkan motivasimu agar otak makin terbiasa berpikir dalam bahasa Inggris.",
      starters: [
        "I am learning English because ...",
        "Every day, I memorize twenty words.",
        "Sometimes it is difficult, but ...",
        "I hope I can speak fluently soon!"
      ]
    }
  ],

  pronunciationGuides: [
    {
      sound: "TH (/θ/ & /ð/)",
      tip: "Letakkan ujung lidah sedikit di antara gigi atas dan bawah, lalu tiupkan udara (untuk 'thank') atau getarkan suara (untuk 'this'). Jangan dibaca 't' atau 'd' biasa.",
      words: [
        { w: "Think", read: "tingk (lidah di gigi)" },
        { w: "Thank you", read: "teng-kyu" },
        { w: "This", read: "dhis" },
        { w: "Mother", read: "ma-dher" }
      ]
    },
    {
      sound: "V vs F (/v/ vs /f/)",
      tip: "Bibir bawah menyentuh ringan gigi atas. Untuk V, tenggorokan bergetar ('very', 'love'); untuk F, hanya hembusan udara ('fast', 'coffee').",
      words: [
        { w: "Very", read: "ve-ri (bergetar)" },
        { w: "Love", read: "lav" },
        { w: "Five", read: "faiv" },
        { w: "Coffee", read: "ko-fi" }
      ]
    },
    {
      sound: "SH (/ʃ/) vs S (/s/)",
      tip: "SH dibaca seperti menyuruh orang diam ('syhh...'), bibir sedikit membulat. Bedakan 'she' (dia) dengan 'see' (melihat)!",
      words: [
        { w: "She", read: "syi" },
        { w: "Shoes", read: "syuz" },
        { w: "Finish", read: "fi-nisy" },
        { w: "See", read: "si (datar)" }
      ]
    },
    {
      sound: "Huruf R Bahasa Inggris",
      tip: "Lidah melengkung sedikit ke belakang dan TIDAK menyentuh langit-langit mulut (tidak bergetar seperti 'rrr' di Indonesia).",
      words: [
        { w: "Read", read: "rid (lidah mengambang)" },
        { w: "Right", read: "rait" },
        { w: "Water", read: "wo-ter" },
        { w: "Tomorrow", read: "tu-mo-rou" }
      ]
    },
    {
      sound: "Huruf Diam (Silent Letters)",
      tip: "Beberapa huruf ditulis tetapi TIDAK dibaca sama sekali! Contohnya 'k' sebelum 'n', atau 'h' di awal 'hour'.",
      words: [
        { w: "Know", read: "nou (k diam)" },
        { w: "Hour", read: "a-wer (h diam)" },
        { w: "Write", read: "rait (w diam)" },
        { w: "Listen", read: "li-sen (t diam)" }
      ]
    }
  ]
};
