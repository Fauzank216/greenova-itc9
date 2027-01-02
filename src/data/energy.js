export const ENERGIES = [
  {
    id: "surya",
    nama: "Surya",
    tagline: "Panel surya menangkap cahaya matahari dan mengubahnya langsung menjadi listrik, tanpa mesin yang berputar.",
    kontrol: {
      label: "Intensitas cahaya",
      satuan: "W/m²",
      min: 0,
      max: 1000,
      langkah: 10,
      awal: 800,
      hitung: (nilai) => nilai / 1000,
      catatan: (nilai) => {
        if (nilai < 50) return "Malam hari. Panel berhenti menghasilkan listrik.";
        if (nilai < 400) return "Langit mendung. Panel tetap bekerja, tetapi hasilnya turun.";
        return "Langit cerah. Makin kuat cahayanya, makin besar arus dari panel.";
      }
    },
    alurKerja: [
      { judul: "Cahaya tiba", teks: "Cahaya matahari membawa energi dalam paket kecil bernama foton." },
      { judul: "Elektron bergerak", teks: "Foton mengenai sel silikon dan mendorong elektron sehingga timbul arus searah (DC)." },
      { judul: "Arus diubah", teks: "Inverter mengubah arus DC menjadi arus bolak-balik (AC)." },
      { judul: "Listrik dipakai", teks: "Arus AC menyalakan alat di rumah. Kelebihannya bisa disimpan di baterai." }
    ],
    kelebihan: ["Tidak memakai bahan bakar dan tidak berisik", "Bisa dipasang di atap, lahan, sampai permukaan waduk", "Perawatannya ringan karena tidak ada bagian yang berputar"],
    tantangan: ["Produksi turun saat mendung dan nol pada malam hari", "Perlu baterai atau jaringan listrik sebagai cadangan", "Butuh permukaan yang luas untuk daya besar"],
    faktaMenarik: "Panel surya justru sedikit kurang efisien saat terlalu panas. Yang dibutuhkan panel adalah cahaya, bukan suhu tinggi.",
    contohIndonesia: "PLTS Terapung Cirata di Jawa Barat berkapasitas 192 MWp dan diresmikan pada November 2023. Potensi surya Indonesia sekitar 3.294 GW, yang terbesar di antara sumber energi terbarukan lain.",
    ketersediaan: "Melimpah pada siang hari",
    skala: "Atap rumah sampai pembangkit besar",
    biayaAwal: "Sedang dan terus menurun",
    tantanganUtama: "Cuaca dan malam hari"
  },
  {
    id: "angin",
    nama: "Angin",
    tagline: "Bilah turbin menangkap gerak angin, lalu generator di kepala turbin mengubah putaran menjadi listrik.",
    kontrol: {
      label: "Kecepatan angin",
      satuan: "m/s",
      min: 0,
      max: 30,
      langkah: 0.5,
      awal: 10,
      hitung: (nilai) => {
        if (nilai < 3 || nilai > 25) return 0;
        return Math.min((nilai ** 3 - 27) / (12 ** 3 - 27), 1);
      },
      catatan: (nilai) => {
        if (nilai < 3) return "Angin terlalu pelan. Turbin umumnya mulai berputar di sekitar 3 m/s.";
        if (nilai > 25) return "Angin terlalu kencang. Turbin dihentikan supaya tidak rusak.";
        if (nilai >= 12) return "Daya maksimum tercapai. Sudut bilah diatur agar putaran tetap aman.";
        return "Kenaikan sedikit saja sangat terasa, karena daya angin sebanding dengan pangkat tiga kecepatannya.";
      }
    },
    alurKerja: [
      { judul: "Angin mendorong", teks: "Bentuk bilah membuat gaya angkat, mirip sayap pesawat, sehingga rotor berputar." },
      { judul: "Putaran dipercepat", teks: "Gearbox mengubah putaran pelan rotor menjadi putaran cepat." },
      { judul: "Generator bekerja", teks: "Magnet dan kumparan di generator mengubah putaran menjadi listrik." },
      { judul: "Tegangan dinaikkan", teks: "Trafo menaikkan tegangan agar listrik bisa dikirim jauh." }
    ],
    kelebihan: ["Tidak menghasilkan emisi saat beroperasi", "Lahan di bawah turbin tetap bisa dipakai bertani atau beternak", "Bisa menghasilkan listrik siang dan malam"],
    tantangan: ["Hanya cocok di lokasi dengan angin yang cukup stabil", "Kecepatan angin berubah-ubah sepanjang hari", "Perlu kajian suara, pemandangan, dan jalur terbang burung"],
    faktaMenarik: "Jika kecepatan angin naik dua kali lipat, energi yang dibawanya naik delapan kali lipat.",
    contohIndonesia: "PLTB Sidrap di Sulawesi Selatan berkapasitas 75 MW. Potensi angin Indonesia sekitar 155 GW, terutama di daerah pesisir dan perbukitan yang terbuka.",
    ketersediaan: "Tergantung lokasi dan musim",
    skala: "Menengah sampai besar",
    biayaAwal: "Tinggi",
    tantanganUtama: "Angin berubah-ubah"
  },
  {
    id: "hidro",
    nama: "Hidro",
    tagline: "Air yang jatuh dari tempat tinggi memutar turbin. Makin tinggi dan makin deras airnya, makin besar listriknya.",
    kontrol: {
      label: "Debit air",
      satuan: "m³/detik",
      min: 0,
      max: 100,
      langkah: 1,
      awal: 70,
      hitung: (nilai) => nilai / 100,
      catatan: (nilai) => {
        if (nilai < 5) return "Pintu air hampir tertutup. Turbin berhenti berputar.";
        if (nilai < 45) return "Debit kecil, misalnya saat kemarau. Listrik yang dihasilkan berkurang.";
        return "Air mengalir deras lewat pipa pesat dan mendorong sudu turbin.";
      }
    },
    alurKerja: [
      { judul: "Air ditampung", teks: "Bendungan menahan air sehingga energi potensialnya tersimpan." },
      { judul: "Air meluncur", teks: "Air turun lewat pipa pesat, energi potensial berubah menjadi energi gerak." },
      { judul: "Turbin berputar", teks: "Aliran air mendorong sudu turbin yang terhubung ke generator." },
      { judul: "Air kembali", teks: "Air keluar ke sungai, sedangkan listrik dikirim ke jaringan." }
    ],
    kelebihan: ["Daya stabil dan bisa diatur lewat pintu air", "Umur pembangkit panjang, bisa puluhan tahun", "Waduk juga berguna untuk irigasi dan pengendali banjir"],
    tantangan: ["Bendungan besar mengubah aliran sungai dan habitat ikan", "Pembangunan waduk bisa memindahkan permukiman", "Produksi turun saat kemarau panjang"],
    faktaMenarik: "Pembangkit mikrohidro bisa memakai sungai kecil tanpa bendungan besar, sehingga cocok untuk desa terpencil.",
    contohIndonesia: "PLTA Cirata di Jawa Barat berkapasitas sekitar 1.008 MW. Potensi hidro Indonesia sekitar 95 GW dan tersebar di banyak daerah pegunungan.",
    ketersediaan: "Perlu sungai dan beda ketinggian",
    skala: "Mikrohidro desa sampai bendungan besar",
    biayaAwal: "Tinggi, biaya operasi rendah",
    tantanganUtama: "Dampak pada ekosistem sungai"
  },
  {
    id: "biomassa",
    nama: "Biomassa",
    tagline: "Sisa pertanian, kayu, dan sampah organik diolah menjadi panas, lalu panasnya dipakai untuk membuat listrik.",
    kontrol: {
      label: "Pasokan bahan baku",
      satuan: "ton/jam",
      min: 0,
      max: 20,
      langkah: 0.5,
      awal: 14,
      hitung: (nilai) => nilai / 20,
      catatan: (nilai) => {
        if (nilai < 1) return "Tidak ada bahan baku. Tungku padam dan turbin berhenti.";
        if (nilai < 9) return "Pasokan sedikit, misalnya di luar musim panen. Uapnya tidak banyak.";
        return "Pasokan lancar. Tungku panas dan uap cukup untuk memutar turbin.";
      }
    },
    alurKerja: [
      { judul: "Bahan dikumpulkan", teks: "Sekam padi, serpihan kayu, atau ampas tebu dikeringkan lalu disimpan." },
      { judul: "Bahan dibakar", teks: "Ban berjalan membawa bahan ke tungku untuk memanaskan air di ketel." },
      { judul: "Uap memutar turbin", teks: "Air mendidih menjadi uap bertekanan yang memutar turbin." },
      { judul: "Listrik dan abu", teks: "Generator membuat listrik. Gas buang disaring dan abunya dikelola." }
    ],
    kelebihan: ["Memanfaatkan sisa pertanian yang sering terbuang", "Bisa menyala kapan pun selama bahan bakunya ada", "Menambah penghasilan daerah pertanian"],
    tantangan: ["Pasokan bahan baku harus terus terjaga", "Asap dan abu wajib disaring dan dikelola", "Bisa merusak hutan jika bahan bakunya tidak lestari"],
    faktaMenarik: "Kotoran ternak dan sisa makanan juga bisa menjadi energi lewat biogas, yaitu gas dari proses pembusukan tanpa udara.",
    contohIndonesia: "PLTSa Benowo di Surabaya mengolah sekitar 1.000 ton sampah per hari dengan gasifikasi berkapasitas sekitar 9 MW. Potensi bioenergi Indonesia sekitar 57 GW.",
    ketersediaan: "Ada di daerah pertanian dan perkotaan",
    skala: "Kecil sampai menengah",
    biayaAwal: "Sedang",
    tantanganUtama: "Pasokan bahan dan emisi pembakaran"
  },
  {
    id: "geotermal",
    nama: "Geotermal",
    tagline: "Panas dari dalam bumi menghasilkan uap alami yang dipakai untuk memutar turbin sepanjang hari.",
    kontrol: {
      label: "Laju uap",
      satuan: "ton/jam",
      min: 0,
      max: 400,
      langkah: 5,
      awal: 280,
      hitung: (nilai) => nilai / 400,
      catatan: (nilai) => {
        if (nilai < 20) return "Katup sumur ditutup, misalnya saat perawatan. Turbin berhenti.";
        if (nilai < 180) return "Uap yang keluar sedikit. Putaran turbin melambat.";
        return "Uap mengalir stabil siang dan malam, tidak bergantung pada cuaca.";
      }
    },
    alurKerja: [
      { judul: "Bumi memanaskan air", teks: "Batuan panas di dekat magma memanaskan air yang terperangkap di bawah tanah." },
      { judul: "Uap naik", teks: "Sumur produksi mengalirkan uap dan air panas ke permukaan." },
      { judul: "Turbin berputar", teks: "Uap dipisahkan dari air, lalu dipakai memutar turbin dan generator." },
      { judul: "Air dikembalikan", teks: "Uap didinginkan menjadi air dan disuntikkan lagi ke dalam bumi." }
    ],
    kelebihan: ["Beroperasi siang dan malam tanpa tergantung cuaca", "Lahan di permukaan relatif kecil untuk daya yang besar", "Emisinya jauh lebih rendah dari pembangkit batu bara"],
    tantangan: ["Biaya pengeboran dan eksplorasi sangat besar", "Lokasinya sering berada di kawasan hutan pegunungan", "Perlu pemantauan gas dan kestabilan tanah"],
    faktaMenarik: "Indonesia berada di Cincin Api Pasifik. Letak ini yang membuat banyak daerah kita kaya panas bumi.",
    contohIndonesia: "PLTP Kamojang di Jawa Barat adalah pembangkit panas bumi pertama di Indonesia dan diresmikan pada 1983. Potensi panas bumi Indonesia sekitar 24 GW.",
    ketersediaan: "Daerah vulkanik",
    skala: "Menengah sampai besar",
    biayaAwal: "Sangat tinggi di tahap pengeboran",
    tantanganUtama: "Biaya dan risiko pengeboran"
  },
  {
    id: "pltsa",
    nama: "Sampah",
    tagline: "Sampah residu menjadi panas untuk menghasilkan uap, memutar turbin, lalu membangkitkan listrik dengan emisi yang disaring.",
    kontrol: {
      label: "Pasokan sampah",
      satuan: "ton/jam",
      min: 0,
      max: 100,
      langkah: 1,
      awal: 65,
      hitung: (nilai) => nilai / 100,
      catatan: (nilai) => {
        if (nilai < 1) return "Belum ada pasokan. Konveyor, proses pembakaran, dan turbin berhenti.";
        if (nilai < 35) return "Pasokan rendah. Sampah perlu dipilah dan dikondisikan agar pembakaran stabil.";
        if (nilai < 80) return "Pasokan cukup. Panas menghasilkan uap untuk memutar turbin, sementara gas buang melewati penyaring.";
        return "Pasokan tinggi. Sistem bekerja kuat; pemilahan dan penyaring emisi tetap penting.";
      }
    },
    alurKerja: [
      { anchor: "Langkah_01", focus: [-2.4, 1.08, 0.48], judul: "Sampah diangkut dan dipilah", teks: "Sampah diangkut truk lalu dipilah." },
      { anchor: "Langkah_02", focus: [-1.36, 1.08, 0.56], judul: "Konveyor membawa sampah", teks: "Ban berjalan membawa sampah ke tungku." },
      { anchor: "Langkah_03", focus: [-0.24, 2.28, 0.4], judul: "Panas menghasilkan uap", teks: "Sampah dibakar terkendali, panasnya mendidihkan air di ketel menjadi uap." },
      { anchor: "Langkah_04", focus: [1.2, 1.84, 0.32], judul: "Uap memutar turbin", teks: "Uap memutar turbin (biru) yang menggerakkan generator (kuning)." },
      { anchor: "Langkah_05", focus: [-1.2536, 1.9104, -1.104], judul: "Gas buang disaring", teks: "Gas buang disaring (kotak hijau) sebelum keluar lewat cerobong." },
      { anchor: "Langkah_06", focus: [2.08, 1.72, 0.72], judul: "Listrik disalurkan", teks: "Listrik dialirkan lewat tiang ke rumah." }
    ],
    kelebihan: ["Mengurangi volume sampah yang berakhir di TPA", "Dapat menghasilkan listrik secara terjadwal", "Membantu mengelola sampah residu perkotaan"],
    tantangan: ["Sampah harus dipilah dan pasokannya terjaga", "Pengendalian emisi dan pengelolaan abu wajib dilakukan", "Fasilitas dan operasinya membutuhkan biaya serta pengawasan tinggi"],
    faktaMenarik: "PLTSa bukan pengganti kebiasaan mengurangi dan memilah sampah; bahan yang bisa dipakai ulang atau didaur ulang sebaiknya dipisahkan lebih dulu.",
    contohIndonesia: "PLTSa Benowo di Surabaya memanfaatkan sampah kota untuk menghasilkan listrik melalui pengolahan gas dan sampah.",
    ketersediaan: "Bergantung pada pasokan sampah residu",
    skala: "Fasilitas perkotaan",
    biayaAwal: "Tinggi",
    tantanganUtama: "Pemilahan dan pengendalian emisi"
  },
  {
    id: "laut",
    nama: "Ombak & Pasang Surut",
    tagline: "Gerak ombak menggerakkan pelampung PLTO, sementara arus pasang surut memutar rotor PLTPS untuk menghasilkan listrik.",
    kontrol: {
      label: "Kekuatan ombak dan arus",
      satuan: "skala",
      min: 0,
      max: 10,
      langkah: 1,
      awal: 6,
      hitung: (nilai) => nilai / 10,
      catatan: (nilai) => {
        if (nilai < 1) return "Ombak dan arus sangat lemah. Pelampung serta rotor menghasilkan daya sangat kecil.";
        if (nilai < 4) return "Gerak laut rendah. Pelampung bergerak pelan dan aliran listrik berkurang.";
        if (nilai < 8) return "Ombak menggerakkan pelampung PLTO dan arus pasang surut memutar rotor PLTPS.";
        return "Gerak laut kuat. Generator bekerja lebih cepat; perangkat perlu dirancang untuk kondisi laut ekstrem.";
      }
    },
    alurKerja: [
      { anchor: "Langkah_01", focus: [-2.32, 1.778, 0.48], judul: "Ombak menggerakkan pelampung", teks: "PLTO: ombak mendorong pelampung kuning naik turun." },
      { anchor: "Langkah_02", focus: [-1.28, 0.4, 1.2], judul: "Gerak pelampung memutar generator", teks: "PLTO: gerak batang di bawah pelampung diubah generator menjadi listrik." },
      { anchor: "Langkah_03", focus: [0.4336, 1.1712, 1.4904], judul: "Arus laut memutar rotor", teks: "PLTPS: arus pasang surut memutar baling-baling di bawah air." },
      { anchor: "Langkah_04", focus: [-2, 2.2576, -0.8], judul: "Bulan memengaruhi pasang surut", teks: "Gravitasi Bulan menjadi penggerak utama pasang surut." },
      { anchor: "Langkah_05", focus: [1.2472, 0.3336, 1.2312], judul: "Kabel membawa listrik ke darat", teks: "Kabel bawah laut membawa listrik ke darat." },
      { anchor: "Langkah_06", focus: [2.2728, 2.3928, 1.1624], judul: "Gardu menyalurkan daya", teks: "Gardu mengatur tegangan lalu menyalurkan listrik ke rumah." }
    ],
    kelebihan: ["Memanfaatkan sumber gerak laut yang dapat diperkirakan", "Bisa melengkapi sumber energi terbarukan lain di wilayah pesisir", "Tidak memerlukan bahan bakar saat beroperasi"],
    tantangan: ["Peralatan menghadapi korosi dan cuaca laut", "Lokasi harus memiliki gelombang atau arus yang sesuai", "Teknologi masih berkembang dan perlu memperhatikan ekosistem laut"],
    faktaMenarik: "Ombak dan pasang surut sama-sama berasal dari gerak laut, tetapi perangkat yang menangkap energinya berbeda.",
    contohIndonesia: "Indonesia memiliki garis pantai panjang dan potensi energi laut, tetapi PLTO dan PLTPS masih terbatas serta terus dikembangkan.",
    ketersediaan: "Bergantung pada ombak dan pasang surut lokal",
    skala: "Pesisir sampai proyek percontohan",
    biayaAwal: "Tinggi pada tahap pengembangan",
    tantanganUtama: "Kondisi laut dan ketahanan perangkat"
  }
];
