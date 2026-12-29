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
        'Selamat ulang tahun ya, Lovenda. Aku nggak mau bikin ini terdengar berlebihan, tapi mengenal kamu belakangan ini termasuk hal baik yang nggak aku duga. Semoga di usia yang baru, banyak hal baik datang dengan cara yang paling nyaman buat kamu.',
      left: { src: './assets/photos/photo1.jpeg', caption: 'Momen yang sederhana' },
      right: { src: './assets/photos/photo2.jpeg', caption: 'Apa adanya' },
    },
    {
      message:
        'Entah kenapa, ngobrol santai sama kamu selalu terasa ringan. Terima kasih sudah mau berbagi cerita dan tawa di sela hari yang sibuk — hal kecil seperti itu ternyata cukup bikin hari ikut membaik.',
      left: { src: './assets/photos/photo3.jpeg', caption: 'Tenang dilihat' },
      right: { src: './assets/photos/photo4.jpeg', caption: 'Hari yang baik' },
    },
    {
      message:
        'Jangan terlalu keras sama diri sendiri ya, Lovenda. Kamu sudah berjalan cukup jauh sampai di titik ini. Semoga kamu selalu dikelilingi hal-hal yang bikin tenang dan orang-orang yang benar-benar tulus.',
      left: { src: './assets/photos/photo5.jpeg', caption: 'Tetap jadi kamu' },
      right: { src: './assets/photos/photo6.jpeg', caption: 'Untuk tahun yang baru' },
    },
  ] as AlbumPage[],

  letterParagraphs: [
    'Selamat ulang tahun ya, Lovenda.',
    'Jujur, aku sempat bingung mau nulis apa supaya nggak terdengar berlebihan. Kita juga masih di tahap saling mengenal, jadi aku cuma ingin menulis apa adanya.',
    '**Terima kasih sudah hadir dan jadi alasan sederhana kenapa beberapa hari biasa terasa lebih ringan.**',
    'Di usia yang baru ini, aku doakan semoga urusanmu dimudahkan, apa yang sedang kamu usahakan perlahan tercapai, dan semoga kamu selalu punya ruang untuk istirahat saat hari terasa ramai.',
    'Nggak ada yang perlu diburu-buru. Aku cuma berharap, kalau masih diizinkan, kita bisa terus saling kenal dengan santai ke depannya.',
    'Selamat bertambah usia, Lovenda. Jaga diri baik-baik ya.',
  ],
};

export function getAllPhotos(): PhotoItem[] {
  const list: PhotoItem[] = [];
  BIRTHDAY_CONFIG.albumPages.forEach((p) => {
    list.push(p.left, p.right);
  });
  return list;
}
