// ============================================================================
//  STORYBOOK CONTENT & ASSET CONFIGURATION — DEDEE ARAAA (20TH BIRTHDAY)
//  Semua teks, tanggal, caption foto, daftar lagu, surat, dan path aset
//  berada di sini agar sangat mudah dikustomisasi kapan saja.
// ============================================================================
window.StoryData = {
  pinCode: "1720",

  // ---------- Identitas Utama ----------
  recipientName: "Dedee Araaa",
  birthdayDate: "17 Desember",
  age: "20",

  // ---------- Asset Paths (Relatif agar aman di VS Code Live Server & sub-folder) ----------
  assets: {
    photos: [
      "./assets/photos/BeautyPlus_20261130192117047_save.jpg.jpeg",
      "./assets/photos/BeautyPlus_20261203203526765_save.jpg.jpeg",
      "./assets/photos/BeautyPlus_20261215095200793_save.jpg.jpeg",
      "./assets/photos/IMG-20261208-WA0043.jpg.jpeg",
      "./assets/photos/IMG-20261214-WA0092.jpg.jpeg",
      "./assets/photos/IMG-20261214-WA0072(1).jpg.jpeg",
      "./assets/photos/IMG-20261208-WA0038.jpg.jpeg",
      "./assets/photos/BeautyPlus_20261215095039164_save.jpg.jpeg",
      "./assets/photos/IMG-20261214-WA0089.jpg.jpeg",
      "./assets/photos/photo-10.jpg",
    ],
    video: "./assets/videos/memory-video.mp4",
    music: [
      "./assets/audio/song-01.mp3",
      "./assets/audio/song-02.mp3",
      "./assets/audio/song-03.mp3",
    ],
    covers: ["./assets/photos/araa1.jpeg", "./assets/photos/IMG-20261214-WA0075(1).jpg.jpeg", "./assets/photos/IMG-20261208-WA0045.jpg.jpeg"],
    voice: "./assets/audio/voice-message.mp3",
  },

  // ---------- Halaman 1 & 2 ----------
  invitationEyebrow: "A Magical Pastel Storybook",
  invitationTitle: "A Story Written for Dedee Araaa",
  invitationSubtitle: "Twenty chapters of warmth, sweet memories, and birthday magic — crafted just for you on 17 Desember.",
  invitationCta: "OPEN THE STORYBOOK",
  invitationHint: "Best experienced with sound on ♪",

  birthdayTitle: "HAPPY 20TH BIRTHDAY",
  birthdaySubtitle: "Today, every page of this storybook shines for you, Dedee Araaa.",

  // ---------- Judul & Subjudul 12 Halaman ----------
  pages: {
    polaroid: {
      eyebrow: "Chapter 03 • Keepsakes",
      title: "Moments We Kept",
      subtitle: "Little polaroid frames holding smiles I never want to forget.",
    },
    memories: {
      eyebrow: "Chapter 04 • Scrapbook",
      title: "Our Sweet Memories",
      subtitle: "Tap any scrapbook card to open the memory up close.",
    },
    game: {
      eyebrow: "Chapter 05 • Playtime",
      title: "Catch the Hearts",
      subtitle: "Guide the little storybook bird and gather 3 glowing hearts!",
    },
    video: {
      eyebrow: "Chapter 06 • Moving Pictures",
      title: "Video Memories",
      subtitle: "Press play whenever your heart is ready.",
    },
    songs: {
      eyebrow: "Chapter 07 • Melody Box",
      title: "Our Favorite Songs",
      subtitle: "Three melodies that always remind me of you.",
    },
    match: {
      eyebrow: "Chapter 08 • Memory Charm",
      title: "Find Our Memories",
      subtitle: "Flip and match every storybook pair to unlock the next page.",
    },
    moments: {
      eyebrow: "Chapter 09 • Triptych",
      title: "Three Golden Moments",
      subtitle: "A quiet trilogy leading up to your twentieth year.",
    },
    voice: {
      eyebrow: "Chapter 10 • Whisper",
      title: "A Voice for You",
      subtitle: "Put on your headphones and listen closely.",
    },
    letter: {
      eyebrow: "Chapter 11 • Handwritten",
      title: "A Letter for Dedee Araaa",
      subtitle: "Break the rose-gold seal to unfold your birthday letter.",
    },
    final: {
      eyebrow: "Chapter 12 • Make a Wish",
      title: "Happy 20th Birthday, Dedee Araaa",
      subtitle: "Two candles for twenty wonderful years.",
    },
  },

  // ---------- 10 Caption Foto & Metadata Scrapbook ----------
  photoCaptions: [
    "Where every smile began to bloom",
    "Golden afternoon laughter with you",
    "A moment frozen in soft pastel light",
    "Little adventures we always cherish",
    "Your brightest, happiest laugh",
    "Quiet conversations & warm hearts",
    "Every ordinary day made magical by you",
    "Stepping toward twenty with grace",
    "Radiant, kind, and endlessly inspiring",
    "Here is to 20 — shining brighter than ever",
  ],

  scrapbookDates: [
    "PAGE 01 • SWEET START",
    "PAGE 02 • SUNSHINE",
    "PAGE 03 • LAUGHTER",
    "PAGE 04 • KEEPSAKE",
  ],

  momentChapters: [
    "CHAPTER I • THE SPARK",
    "CHAPTER II • THE BLOOM",
    "CHAPTER III • TWENTY & RADIANT",
  ],

  // Titik fokus crop foto 1:1 ("50% 50%" = tengah)
  photoPositions: [...Array(9).fill("50% 30%"), "50% 50%"],

  // ---------- 3 Lagu Playlist ----------
  songs: [
    { title: "Wanna Be Yours", artist: "Song 01", accent: "#D982A5" },
    { title: "You", artist: "LANY", accent: "#B79CE0" },
    { title: "About You", artist: "Song 03", accent: "#E5988B" },
  ],

  // ---------- Pesan Suara (Halaman 10) ----------
  voice: {
    title: "A birthday voice note, just for you",
    note: "Recorded with love for your 20th birthday — 17 Desember.",
  },

  // ---------- Surat Ulang Tahun (Halaman 11) ----------
  letter: `happy birthday sayangggg, kayaknya semuanya udaa abanggg keluarin deh dari kata yang sebelumnya, abangg gak banyak banyak disini, abangg cuman mau bilang dan ngasih ucapan happy birthday buat dedee hihii, lagi dan lagi abangg merasa bangga banget punya dedee, alasannya banyak banget jadi susah abangg tulis disini, intinya dedee itu adalah jawaban dari semuanya yang abanggg pertanyaakan hihii, eumm sayangg jaga diri baik baik yaa disana hihii, jangann lupain abangg yaaa cantikkk, abangg doain dedee disana yaa, i lovee you🤍🤍`,
  letterSignature: "With warmest wishes, always ♡",

  // ---------- Penutup & Kue Ulang Tahun (Halaman 12) ----------
  finalMessage: "Selamat memasuki usia 20 tahun, Dedee Araaa! Semoga semua harapan baikmu di 17 Desember ini terwujud satu per satu.",
  finalCelebrationTitle: "Your Wish Has Been Sent to the Stars! ✨",
  finalCelebrationText: "May your 20s be filled with endless wonder, gentle days, and dreams coming true, Dedee Araaa. Happy 20th Birthday!",
  finalPhotoIndex: 10, // Foto 1..10 untuk bingkai utama halaman terakhir

  // ---------- Label Tombol & UI ----------
  labels: {
    previous: "Previous",
    next: "Next",
    continue: "CONTINUE",
    tryAgain: "TRY AGAIN",
    start: "START GAME",
    playAgain: "PLAY AGAIN",
    replay: "REPLAY THE STORY",
    relight: "RELIGHT CANDLES",
    letterOpen: "Tap the wax seal to open",
    letterShowAll: "SHOW FULL LETTER",
    letterReplay: "REPLAY OPENING",
    gameReady: "READY TO FLY?",
    gameHelp: "Tap, click, or press Space to flap. Collect 3 hearts to continue!",
    candlePromptBoth: "Tap the candles to make a wish ✨",
    candlePromptOne: "One more candle left — make your wish! ✨",
    candlePromptDone: "Both candles blown out! Happy 20th Birthday! 🎉",
  },

  // ---------- Nama 12 Bab ----------
  chapterNames: [
    "The Invitation",
    "Birthday Reveal",
    "Polaroid Gallery",
    "Our Memories",
    "Catch the Hearts",
    "Video Memories",
    "Favorite Songs",
    "Find Our Memories",
    "Three Moments",
    "A Voice for You",
    "A Letter for You",
    "Final Birthday Surprise",
  ],
};
