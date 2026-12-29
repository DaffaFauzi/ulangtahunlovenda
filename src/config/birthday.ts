export interface PhotoItem {
  src: string;
  caption: string;
}

export interface AlbumPage {
  message: string;
  left: PhotoItem;
  right: PhotoItem;
}

export const BIRTHDAY_CONFIG = {
  name: 'Lovenda Kiendra',
  shortName: 'Lovenda',
  matrixSequence: ['3', '2', '1', 'Happy', 'Birthday', 'Lovenda Kiendra', 'HEART'],

  // Total 6 foto unik (3 halaman x 2 foto per halaman)
  albumPages: [
    {
      message:
        'Selamat bertambah usia ke-24 ya, Lovenda. Tepat hari ini umur kamu nambah satu, dan aku cuma mau bilang semoga semua hal baik di tahun ini datang lebih gampang — tanpa harus banyak drama dulu.',
      left: { src: './assets/photos/photo1.jpeg', caption: 'Momen yang sederhana' },
      right: { src: './assets/photos/photo2.jpeg', caption: 'Apa adanya' },
    },
    {
      message:
        'Di umur 24, semoga kerjaan, rencana, dan hal-hal yang lagi kamu kejar pelan-pelan ketemu jalannya. Oh iya, tetap jadi orang yang asyik dan enak diajak ngobrol kayak biasanya ya.',
      left: { src: './assets/photos/photo3.jpeg', caption: 'Tenang dilihat' },
      right: { src: './assets/photos/photo4.jpeg', caption: 'Hari yang baik' },
    },
    {
      message:
        'Katanya umur 24 itu masa-masa lagi seru-serunya, sekaligus sedikit bikin mikir. Jadi jangan terlalu keras sama diri sendiri. Kalau lagi capek, istirahat dulu aja — dunia nggak bakal langsung kabur kok.',
      left: { src: './assets/photos/photo5.jpeg', caption: 'Tetap jadi kamu' },
      right: { src: './assets/photos/photo6.jpeg', caption: 'Selamat 24 tahun' },
    },
  ] as AlbumPage[],

  letterParagraphs: [
    'Tepat hari ini, kamu resmi 24 tahun. Selamat ya, Lovenda.',
    'Aku sengaja nulis ini santai aja biar nggak terdengar terlalu serius atau berlebihan. Kita juga masih di tahap saling mengenal, jadi nggak perlu pakai kalimat yang aneh-aneh.',
    '**Tapi jujur, kenal dan ngobrol sama kamu belakangan ini termasuk hal menyenangkan yang bikin hari-hari biasa terasa lebih ringan.**',
    'Di usia 24 ini, semoga semua yang kamu usahakan pelan-pelan kejadian, rezekinya lancar, sehat terus, dan semoga kamu selalu dikelilingi orang-orang yang bikin nyaman.',
    'Nggak ada yang perlu diburu-buru juga. Semoga ke depannya kita masih bisa terus ngobrol santai dan saling kenal lebih jauh.',
    'Selamat ulang tahun ke-24, Lovenda. Tetap jadi versi terbaikmu — dan jangan lupa traktir diri sendiri hari ini.',
  ],
};

export function getAllPhotos(): PhotoItem[] {
  const list: PhotoItem[] = [];
  BIRTHDAY_CONFIG.albumPages.forEach((p) => {
    list.push(p.left, p.right);
  });
  return list;
}
