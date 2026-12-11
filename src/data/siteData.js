/**
 * Centralized bilingual configuration object (`SITE_DATA.en` & `SITE_DATA.id`).
 * Structured so Stage 2+ can replace `fetchSiteData(lang)` with a direct
 * `fetch('/api/v1/site?lang=' + lang)` call to a Rust REST API (Axum / Actix-web).
 */
export const SITE_DATA = {
  en: {
    brand: {
      symbol: '✦',
      name: 'Me.marsx',
      tag: '.STUDIO',
    },
    navigation: [
      { id: 'portfolio', label: 'Portfolio', href: '#portfolio' },
      { id: 'projects', label: 'Projects', href: '#projects' },
      { id: 'journey', label: 'Journey', href: '#journey' },
      { id: 'certificates', label: 'Certificates', href: '#certificates' },
      { id: 'gallery', label: 'Gallery', href: '#gallery' },
      { id: 'contact', label: 'Contact', href: '#contact' },
    ],
    hero: {
      badge: 'ADI PRIMA RAHARJA • WEB DEV & UI/UX',
      headline: 'Interfaces for the in-between.',
      bio: 'Adi Prima Raharja builds calm, high-signal digital experiences across modern web engineering, functional systems, and tactile product interfaces.',
      cta: {
        label: 'Explore Projects',
        href: '#projects',
      },
      portraitUrl: '/assets/aistudio/ElevenLabs_Background_removal_aac3fad7.png',
      portrait: {
        src: '/assets/aistudio/ElevenLabs_Background_removal_aac3fad7.png',
        alt: 'Adi Prima Raharja — Web Developer and UI/UX Designer',
      },
      metrics: [
        { value: '4+', label: 'CORE DOMAINS' },
        { value: '15+', label: 'PROJECT SYSTEMS' },
        { value: '2026', label: 'LIVING ARCHIVE' },
      ],
    },
    sections: {
      projectsTitle: 'Projects',
      journeyTitle: 'Journey',
      journeySubtitle:
        'Academic foundation, institutional IT operations, media leadership, and customer-facing systems discipline.',
      capabilitiesHeading: 'Core Capabilities & Stack',
      certificatesTitle: 'Certificates',
      certificatesSubtitle:
        'Verified technical credentials, institutional honors, and operational excellence milestones.',
      certificatesHint: 'Click any credential to inspect',
      galleryTitle: 'Gallery',
      gallerySubtitle:
        'Interface optical studies, morning street running frames, and tactile hardware setups.',
      galleryHint: 'Click any frame to inspect',
      contactTitle: 'Contact',
    },
    projectUi: {
      allLabel: 'All',
      viewDetail: 'View Detail →',
      viewDetailAriaPrefix: 'View detail for ',
      filterAriaDefault: 'Filter projects by category',
      filterAriaActivePrefix: 'Filter projects by category (Active: ',
      liveDemo: 'Live Demo ↗',
      sourceCode: 'Source Code',
      demoUnavailable:
        'Interactive live sandbox URL will link here once the Rust API deployment is connected.',
    },
    journeyUi: {
      stepPrefix: 'STEP 0',
    },
    certificateUi: {
      viewCertificate: 'View Certificate →',
      viewAriaPrefix: 'View certificate: ',
      credentialLabel: 'Credential ID',
      issuerLabel: 'Issuer',
      dateLabel: 'Issued',
      verifyLabel: 'Verify Credential ↗',
      fallbackTag: 'VERIFIED CREDENTIAL',
    },
    galleryUi: {
      frameAriaPrefix: 'View gallery frame: ',
    },
    projects: [
      {
        id: 'warung-tongseng-pos',
        title: 'Warung Tongseng Digital POS & Ordering System',
        category: 'Web Systems',
        categoryKey: 'web-systems',
        role: 'Full-Stack Web Engineer',
        year: '2026',
        summary:
          'Full-stack web ordering, kitchen ticket queue, and daily analytics platform built with CodeIgniter 3 and MySQL.',
        overview:
          'Full-stack web ordering, kitchen ticket queue, and transaction analytics platform built with CodeIgniter 3, MySQL, and Tailwind CSS. Engineered with clean server-rendered MVC views and lightweight status polling for fast tablet operation.',
        thumbnail: '/src/assets/images/project_warung_pos_1796902432355.jpg',
        stack: ['CodeIgniter 3', 'MySQL', 'Tailwind CSS'],
        demoUrl: '',
        sourceUrl: 'https://github.com/memarsx',
      },
      {
        id: 'memarsx-studio-cms',
        title: 'Me.marsx Studio & Supabase CMS',
        category: 'Web Systems',
        categoryKey: 'web-systems',
        role: 'Frontend Architect & Systems Designer',
        year: '2026',
        summary:
          'Minimalist portfolio architecture with a data-driven frontend and Supabase-powered content manager.',
        overview:
          'Minimalist portfolio architecture featuring a decoupled presentation layer and custom Supabase-powered CV and gallery manager. Structured around a single typed schema for seamless Rust REST API hydration.',
        thumbnail: '/src/assets/images/project_studio_cms_1796902434075.jpg',
        stack: ['Vanilla ES6+', 'Supabase', 'Tailwind CSS'],
        demoUrl: '#top',
        sourceUrl: 'https://github.com/memarsx',
      },
      {
        id: 'preloved-live-catalog',
        title: 'Mobile-First Preloved Live Catalog',
        category: 'UI/UX Design',
        categoryKey: 'ui-ux-design',
        role: 'Product Designer & Frontend Developer',
        year: '2026',
        summary:
          'High-conversion mobile storefront with instant WhatsApp order checkout for live fashion drops.',
        overview:
          'High-conversion mobile storefront with instant WhatsApp order checkout tailored for TikTok Live fashion drops. Thumb-zone card layouts and live stock states keep rapid flash claims fast and error-free.',
        thumbnail: '/src/assets/images/project_preloved_catalog_1796902433218.jpg',
        stack: ['Mobile UI/UX', 'WhatsApp API', 'Tailwind CSS'],
        demoUrl: '',
        sourceUrl: 'https://github.com/memarsx',
      },
      {
        id: 'senior-banking-ux',
        title: 'High-Contrast Senior Banking UX Study',
        category: 'UI/UX Design',
        categoryKey: 'ui-ux-design',
        role: 'UX Researcher & Interface Designer',
        year: '2026',
        summary:
          'Accessibility-first mobile banking interface study focused on cognitive clarity for older adults.',
        overview:
          'Accessibility-first mobile banking interface comparison focusing on cognitive clarity and zero-friction navigation for older adults. Replaces nested menus with WCAG AAA contrast, tabular balances, and 48px+ primary targets.',
        thumbnail: '/src/assets/images/project_senior_banking_1796902433261.jpg',
        stack: ['Accessibility UX', 'WCAG AAA', 'Design Systems'],
        demoUrl: '',
        sourceUrl: 'https://github.com/memarsx',
      },
    ],
    journey: {
      timeline: [
        {
          organization: 'Bank Mandiri (via mPro)',
          role: 'Call Center Intern',
          period: 'Oct 2026 – Present',
          summary:
            'Resolving high-volume retail banking inquiries under strict SLA accuracy, practicing calm user communication and structured escalation workflows.',
        },
        {
          organization: 'Politeknik LP3I Jakarta',
          role: 'A.Md.Kom in Informatics Management (Cum Laude)',
          period: 'Graduated Sep 2026',
          summary:
            'Completed applied computing studies focused on full-stack web architecture, relational database modeling, and human-centered UI engineering.',
        },
        {
          organization: 'BEM Politeknik LP3I Jakarta',
          role: 'Minister of Publication & Media',
          period: '2025 – 2026',
          summary:
            'Directed institutional visual identity, editorial design systems, and cross-campus digital communications for student programs.',
        },
        {
          organization: 'Ministry of Defense (Kemhan RI)',
          role: 'IT Support Intern',
          period: '2025',
          summary:
            'Supported workstation provisioning, internal LAN diagnostics, hardware maintenance, and daily operational troubleshooting.',
        },
      ],
      capabilities: [
        {
          group: 'Frontend & UI/UX',
          items: [
            'Semantic HTML5 & Modern CSS3',
            'Tailwind CSS & Design Tokens',
            'Vanilla ES6+ & 60fps DOM Architecture',
            'Accessible High-Contrast Interfaces',
          ],
        },
        {
          group: 'Backend & Systems',
          items: [
            'PHP / CodeIgniter 3 MVC',
            'MySQL & Relational Schema Design',
            'Supabase Auth & Storage Workflows',
            'Rust (Axum REST APIs & JWT)',
          ],
        },
        {
          group: 'Hardware & Networking',
          items: [
            'Workstation Assembly & Diagnostics',
            'LAN Switching & Structured Cabling',
            'Linux CLI & Local Server Nodes',
            'Technical Support & SLA Operations',
          ],
        },
      ],
    },
    certificates: [
      {
        id: 'cert-kemhan-it',
        title: 'IT Support Internship Certificate – Kementerian Pertahanan',
        issuer: 'Ministry of Defense (Kemhan RI)',
        date: 'Aug 2025',
        credentialId: 'KEMHAN-IT-2025-0419',
        category: 'IT Infrastructure & Support',
        summary:
          'Awarded for workstation provisioning, internal LAN diagnostics, hardware maintenance, and responsive daily technical support.',
        imageUrl: './cert-1.jpg',
        verifyUrl: '',
      },
      {
        id: 'cert-lp3i-cumlaude',
        title: 'Cumlaude Graduation Honors – Politeknik LP3I Jakarta',
        issuer: 'Politeknik LP3I Jakarta',
        date: 'Sep 2026',
        credentialId: 'LP3I-MI-CL-2026-088',
        category: 'Academic Honors · Informatics',
        summary:
          'Distinction in A.Md.Kom Informatics Management recognizing excellence across full-stack engineering, relational databases, and UI systems.',
        imageUrl: './cert-2.jpg',
        verifyUrl: 'https://www.linkedin.com/in/adiprimaraharja',
      },
      {
        id: 'cert-mandiri-ops',
        title: 'Customer Operations & Service Excellence – Bank Mandiri',
        issuer: 'Bank Mandiri (via mPro)',
        date: 'Nov 2026',
        credentialId: 'BMRI-MPRO-SLA-2026-312',
        category: 'Banking Operations & SLA',
        summary:
          'Certified for high-accuracy retail banking inquiry resolution, calm escalation handling, and strict SLA operational compliance.',
        imageUrl: './cert-3.jpg',
        verifyUrl: '',
      },
      {
        id: 'cert-web-uiux',
        title: 'Web Engineering & UI/UX Foundations',
        issuer: 'Me.marsx Studio Track',
        date: '2026',
        credentialId: 'MMSX-UIUX-2026-104',
        category: 'Web Engineering & UI/UX',
        summary:
          'Focused specialization in high-contrast accessible UI systems, 60fps DOM motion architecture, and clean full-stack web delivery.',
        imageUrl: './cert-4.jpg',
        verifyUrl: 'https://github.com/memarsx',
      },
    ],
    gallery: [
      {
        id: 'gal-ui-optics',
        title: 'Refraction Prism Study',
        category: 'UI Explorations',
        year: '2026',
        src: '/src/assets/images/gallery_ui_optics_1796903005105.jpg',
        caption: 'Studying specular light dispersion over architectural grid coordinates for glass tokens.',
      },
      {
        id: 'gal-street-run',
        title: 'Dawn Asphalt — Morning Run',
        category: 'Street & Running',
        year: '2026',
        src: '/src/assets/images/gallery_street_run_1796903004369.jpg',
        caption: 'Early 6 AM tempo run along wet city asphalt after rain.',
      },
      {
        id: 'gal-desk-hardware',
        title: 'Daily Engineering Desk',
        category: 'Hardware Setups',
        year: '2026',
        src: '/src/assets/images/gallery_desk_hardware_1796903006439.jpg',
        caption: 'Tactile 65% mechanical board and warm task lighting for late-evening builds.',
      },
      {
        id: 'gal-urban-transit',
        title: 'Platform Symmetry at Dusk',
        category: 'Street & Running',
        year: '2026',
        src: '/src/assets/images/gallery_urban_transit_1796903005986.jpg',
        caption: 'Brushed steel rhythm and twilight geometry during the evening commute.',
      },
      {
        id: 'gal-server-rack',
        title: 'Compact Edge Node & Switch',
        category: 'Hardware Setups',
        year: '2026',
        src: '/src/assets/images/gallery_server_rack_1796903007167.jpg',
        caption: 'Local testbed bench running Rust REST API prototypes and VLAN experiments.',
      },
      {
        id: 'gal-type-specimen',
        title: '6-Column Grid Sketchbook',
        category: 'UI Explorations',
        year: '2026',
        src: '/src/assets/images/gallery_type_specimen_1796903006392.jpg',
        caption: 'Paper wireframing proportions before writing a single line of CSS.',
      },
    ],
    contact: {
      callout: 'Let’s build calm, high-signal digital systems together.',
      email: 'adi.prima@memarsx.studio',
      sendEmailLabel: 'Send Email',
      copyEmailLabel: 'Copy Email',
      copiedToast: 'Copied!',
      cvLabel: 'Download CV',
      cvUrl: 'https://drive.google.com/uc?export=download&id=1lPayHwNO4fNDy-rudMmsGNK_XIL1x6z0',
      whatsapp: {
        label: 'Chat on WhatsApp',
        display: '+62 898-8811-215',
        href: 'https://wa.me/628988811215?text=Hi%20Adi%2C%20I%20visited%20your%20Me.marsx%20Studio%20portfolio%20and%20would%20love%20to%20connect!',
      },
      links: [
        { label: 'GitHub', href: 'https://github.com/memarsx' },
        { label: 'LinkedIn', href: 'https://linkedin.com/in/adiprimaraharja' },
      ],
    },
    footer: {
      copyright: '© 2026 Me.marsx .STUDIO — Engineered by Adi Prima Raharja.',
    },
  },
  id: {
    brand: {
      symbol: '✦',
      name: 'Me.marsx',
      tag: '.STUDIO',
    },
    navigation: [
      { id: 'portfolio', label: 'Portofolio', href: '#portfolio' },
      { id: 'projects', label: 'Proyek', href: '#projects' },
      { id: 'journey', label: 'Perjalanan', href: '#journey' },
      { id: 'certificates', label: 'Sertifikat', href: '#certificates' },
      { id: 'gallery', label: 'Galeri', href: '#gallery' },
      { id: 'contact', label: 'Kontak', href: '#contact' },
    ],
    hero: {
      badge: 'ADI PRIMA RAHARJA • PENGEMBANG WEB & UI/UX',
      headline: 'Antarmuka untuk ruang transisi.',
      bio: 'Adi Prima Raharja membangun pengalaman digital yang tenang dan bernilai tinggi melalui rekayasa web modern, sistem fungsional, dan antarmuka produk yang taktil.',
      cta: {
        label: 'Jelajahi Proyek',
        href: '#projects',
      },
      portraitUrl: '/assets/aistudio/ElevenLabs_Background_removal_aac3fad7.png',
      portrait: {
        src: '/assets/aistudio/ElevenLabs_Background_removal_aac3fad7.png',
        alt: 'Adi Prima Raharja — Pengembang Web dan Desainer UI/UX',
      },
      metrics: [
        { value: '4+', label: 'DOMAIN INTI' },
        { value: '15+', label: 'SISTEM PROYEK' },
        { value: '2026', label: 'ARSIP AKTIF' },
      ],
    },
    sections: {
      projectsTitle: 'Proyek',
      journeyTitle: 'Perjalanan',
      journeySubtitle:
        'Fondasi akademik, operasional TI institusional, kepemimpinan media, dan disiplin sistem layanan pelanggan.',
      capabilitiesHeading: 'Kapabilitas Inti & Teknologi',
      certificatesTitle: 'Sertifikat',
      certificatesSubtitle:
        'Kredensial teknis terverifikasi, penghargaan akademik institusional, dan pencapaian operasional.',
      certificatesHint: 'Klik sertifikat mana saja untuk melihat',
      galleryTitle: 'Galeri',
      gallerySubtitle:
        'Studi optik antarmuka, bingkai lari pagi jalanan, dan rakitan perangkat keras taktil.',
      galleryHint: 'Klik bingkai mana saja untuk melihat',
      contactTitle: 'Kontak',
    },
    projectUi: {
      allLabel: 'Semua',
      viewDetail: 'Lihat Detail →',
      viewDetailAriaPrefix: 'Lihat detail untuk ',
      filterAriaDefault: 'Filter proyek berdasarkan kategori',
      filterAriaActivePrefix: 'Filter proyek berdasarkan kategori (Aktif: ',
      liveDemo: 'Demo Langsung ↗',
      sourceCode: 'Kode Sumber',
      demoUnavailable:
        'Tautan sandbox interaktif akan tersedia di sini setelah deployment Rust API terhubung.',
    },
    journeyUi: {
      stepPrefix: 'TAHAP 0',
    },
    certificateUi: {
      viewCertificate: 'Lihat Sertifikat →',
      viewAriaPrefix: 'Lihat sertifikat: ',
      credentialLabel: 'ID Kredensial',
      issuerLabel: 'Penerbit',
      dateLabel: 'Diterbitkan',
      verifyLabel: 'Verifikasi Kredensial ↗',
      fallbackTag: 'KREDENSIAL TERVERIFIKASI',
    },
    galleryUi: {
      frameAriaPrefix: 'Lihat bingkai galeri: ',
    },
    projects: [
      {
        id: 'warung-tongseng-pos',
        title: 'Sistem POS & Pemesanan Digital Warung Tongseng',
        category: 'Sistem Web',
        categoryKey: 'web-systems',
        role: 'Full-Stack Web Engineer',
        year: '2026',
        summary:
          'Platform pemesanan web full-stack, antrean tiket dapur, dan analitik harian berbasis CodeIgniter 3 dan MySQL.',
        overview:
          'Platform pemesanan web full-stack, antrean tiket dapur, dan analitik transaksi harian yang dibangun dengan CodeIgniter 3, MySQL, dan Tailwind CSS. Dirancang dengan arsitektur MVC yang rapi dan pembaruan status ringan untuk operasional tablet yang cepat.',
        thumbnail: '/src/assets/images/project_warung_pos_1796902432355.jpg',
        stack: ['CodeIgniter 3', 'MySQL', 'Tailwind CSS'],
        demoUrl: '',
        sourceUrl: 'https://github.com/memarsx',
      },
      {
        id: 'memarsx-studio-cms',
        title: 'Me.marsx Studio & CMS Supabase',
        category: 'Sistem Web',
        categoryKey: 'web-systems',
        role: 'Arsitek Frontend & Desainer Sistem',
        year: '2026',
        summary:
          'Arsitektur portofolio minimalis dengan frontend berbasis data dan pengelola konten bertenaga Supabase.',
        overview:
          'Arsitektur portofolio minimalis dengan lapisan presentasi terpisah serta pengelola CV dan galeri berbasis Supabase. Terstruktur dengan satu skema data terpadu agar siap terhubung langsung ke Rust REST API.',
        thumbnail: '/src/assets/images/project_studio_cms_1796902434075.jpg',
        stack: ['Vanilla ES6+', 'Supabase', 'Tailwind CSS'],
        demoUrl: '#top',
        sourceUrl: 'https://github.com/memarsx',
      },
      {
        id: 'preloved-live-catalog',
        title: 'Katalog Live Preloved Mobile-First',
        category: 'Desain UI/UX',
        categoryKey: 'ui-ux-design',
        role: 'Desainer Produk & Pengembang Frontend',
        year: '2026',
        summary:
          'Etalase mobile berkonversi tinggi dengan checkout pesanan WhatsApp instan untuk sesi siaran langsung fesyen.',
        overview:
          'Etalase mobile berkonversi tinggi dengan checkout pesanan WhatsApp instan yang dirancang khusus untuk sesi TikTok Live. Tata letak kartu ramah jempol dan status stok langsung menjaga klaim cepat tetap akurat tanpa kesalahan.',
        thumbnail: '/src/assets/images/project_preloved_catalog_1796902433218.jpg',
        stack: ['Mobile UI/UX', 'WhatsApp API', 'Tailwind CSS'],
        demoUrl: '',
        sourceUrl: 'https://github.com/memarsx',
      },
      {
        id: 'senior-banking-ux',
        title: 'Studi UX Perbankan Lansia Kontras Tinggi',
        category: 'Desain UI/UX',
        categoryKey: 'ui-ux-design',
        role: 'Peneliti UX & Desainer Antarmuka',
        year: '2026',
        summary:
          'Studi antarmuka mobile banking berbasis aksesibilitas yang berfokus pada kejelasan kognitif bagi pengguna lanjut usia.',
        overview:
          'Studi komparatif antarmuka mobile banking berbasis aksesibilitas yang memprioritaskan kejelasan kognitif dan navigasi bebas hambatan bagi pengguna lanjut usia. Mengganti menu bertingkat dengan kontras WCAG AAA, angka tabular, dan target sentuh 48px+.',
        thumbnail: '/src/assets/images/project_senior_banking_1796902433261.jpg',
        stack: ['Accessibility UX', 'WCAG AAA', 'Design Systems'],
        demoUrl: '',
        sourceUrl: 'https://github.com/memarsx',
      },
    ],
    journey: {
      timeline: [
        {
          organization: 'Bank Mandiri (via mPro)',
          role: 'Magang Call Center',
          period: 'Okt 2026 – Sekarang',
          summary:
            'Menangani pertanyaan perbankan ritel bervolume tinggi dengan ketepatan SLA ketat, melatih komunikasi pengguna yang tenang dan alur eskalasi terstruktur.',
        },
        {
          organization: 'Politeknik LP3I Jakarta',
          role: 'A.Md.Kom Manajemen Informatika (Cum Laude)',
          period: 'Lulus Sep 2026',
          summary:
            'Menyelesaikan studi komputasi terapan yang berfokus pada arsitektur web full-stack, pemodelan basis data relasional, dan rekayasa UI berpusat pada manusia.',
        },
        {
          organization: 'BEM Politeknik LP3I Jakarta',
          role: 'Menteri Publikasi & Media',
          period: '2025 – 2026',
          summary:
            'Memimpin identitas visual institusi, sistem desain editorial, dan komunikasi digital lintas kampus untuk program kemahasiswaan.',
        },
        {
          organization: 'Kementerian Pertahanan (Kemhan RI)',
          role: 'Magang Dukungan TI',
          period: '2025',
          summary:
            'Mendukung penyiapan workstation, diagnostik jaringan LAN internal, pemeliharaan perangkat keras, dan penanganan gangguan operasional harian.',
        },
      ],
      capabilities: [
        {
          group: 'Frontend & UI/UX',
          items: [
            'HTML5 Semantik & CSS3 Modern',
            'Tailwind CSS & Token Desain',
            'Vanilla ES6+ & Arsitektur DOM 60fps',
            'Antarmuka Aksesibel Kontras Tinggi',
          ],
        },
        {
          group: 'Backend & Sistem',
          items: [
            'PHP / CodeIgniter 3 MVC',
            'MySQL & Perancangan Skema Relasional',
            'Alur Autentikasi & Penyimpanan Supabase',
            'Rust (Axum REST API & JWT)',
          ],
        },
        {
          group: 'Perangkat Keras & Jaringan',
          items: [
            'Perakitan & Diagnostik Workstation',
            'Switching LAN & Pengkabelan Terstruktur',
            'Linux CLI & Node Server Lokal',
            'Dukungan Teknis & Operasional SLA',
          ],
        },
      ],
    },
    certificates: [
      {
        id: 'cert-kemhan-it',
        title: 'Sertifikat Magang Dukungan TI – Kementerian Pertahanan',
        issuer: 'Kementerian Pertahanan RI',
        date: 'Agu 2025',
        credentialId: 'KEMHAN-IT-2025-0419',
        category: 'Infrastruktur & Dukungan TI',
        summary:
          'Penghargaan atas kontribusi penyiapan workstation, diagnostik jaringan LAN internal, pemeliharaan perangkat keras, dan penanganan gangguan teknis harian.',
        imageUrl: './cert-1.jpg',
        verifyUrl: '',
      },
      {
        id: 'cert-lp3i-cumlaude',
        title: 'Predikat Kelulusan Cum Laude – Politeknik LP3I Jakarta',
        issuer: 'Politeknik LP3I Jakarta',
        date: 'Sep 2026',
        credentialId: 'LP3I-MI-CL-2026-088',
        category: 'Penghargaan Akademik · Informatika',
        summary:
          'Predikat kelulusan A.Md.Kom Manajemen Informatika atas pencapaian unggul di bidang rekayasa web full-stack, basis data relasional, dan sistem UI.',
        imageUrl: './cert-2.jpg',
        verifyUrl: 'https://www.linkedin.com/in/adiprimaraharja',
      },
      {
        id: 'cert-mandiri-ops',
        title: 'Operasional Layanan & Keunggulan Pelayanan – Bank Mandiri',
        issuer: 'Bank Mandiri (via mPro)',
        date: 'Nov 2026',
        credentialId: 'BMRI-MPRO-SLA-2026-312',
        category: 'Operasional Perbankan & SLA',
        summary:
          'Sertifikasi ketepatan penanganan layanan nasabah perbankan ritel, alur eskalasi yang tenang, dan kepatuhan SLA operasional.',
        imageUrl: './cert-3.jpg',
        verifyUrl: '',
      },
      {
        id: 'cert-web-uiux',
        title: 'Fondasi Rekayasa Web & Desain UI/UX',
        issuer: 'Jalur Studi Me.marsx Studio',
        date: '2026',
        credentialId: 'MMSX-UIUX-2026-104',
        category: 'Rekayasa Web & UI/UX',
        summary:
          'Spesialisasi terapan dalam sistem antarmuka aksesibel kontras tinggi, arsitektur animasi DOM 60fps, dan pengembangan web full-stack yang rapi.',
        imageUrl: './cert-4.jpg',
        verifyUrl: 'https://github.com/memarsx',
      },
    ],
    gallery: [
      {
        id: 'gal-ui-optics',
        title: 'Studi Prisma Refraksi',
        category: 'Eksplorasi UI',
        year: '2026',
        src: '/src/assets/images/gallery_ui_optics_1796903005105.jpg',
        caption: 'Mengamati dispersi cahaya spekular di atas koordinat grid arsitektural untuk token kaca.',
      },
      {
        id: 'gal-street-run',
        title: 'Aspal Fajar — Lari Pagi',
        category: 'Jalanan & Lari',
        year: '2026',
        src: '/src/assets/images/gallery_street_run_1796903004369.jpg',
        caption: 'Sesi lari tempo pukul 6 pagi menyusuri aspal kota yang basah selepas hujan.',
      },
      {
        id: 'gal-desk-hardware',
        title: 'Meja Rekayasa Harian',
        category: 'Rakitan Perangkat Keras',
        year: '2026',
        src: '/src/assets/images/gallery_desk_hardware_1796903006439.jpg',
        caption: 'Keyboard mekanikal 65% taktil dan pencahayaan meja hangat untuk sesi pengembangan malam.',
      },
      {
        id: 'gal-urban-transit',
        title: 'Simetri Peron Saat Senja',
        category: 'Jalanan & Lari',
        year: '2026',
        src: '/src/assets/images/gallery_urban_transit_1796903005986.jpg',
        caption: 'Ritme baja sikat dan geometri senja selama perjalanan pulang sore hari.',
      },
      {
        id: 'gal-server-rack',
        title: 'Edge Node & Switch Ringkas',
        category: 'Rakitan Perangkat Keras',
        year: '2026',
        src: '/src/assets/images/gallery_server_rack_1796903007167.jpg',
        caption: 'Meja uji coba lokal untuk prototipe Rust REST API dan eksperimen VLAN.',
      },
      {
        id: 'gal-type-specimen',
        title: 'Buku Sketsa Grid 6-Kolom',
        category: 'Eksplorasi UI',
        year: '2026',
        src: '/src/assets/images/gallery_type_specimen_1796903006392.jpg',
        caption: 'Membuat sketsa proporsi wireframe di kertas sebelum menulis satu baris pun kode CSS.',
      },
    ],
    contact: {
      callout: 'Mari membangun sistem digital yang tenang dan berdampak bersama.',
      email: 'adi.prima@memarsx.studio',
      sendEmailLabel: 'Kirim Email',
      copyEmailLabel: 'Salin Email',
      copiedToast: 'Tersalin!',
      cvLabel: 'Unduh CV',
      cvUrl: 'https://drive.google.com/uc?export=download&id=1lPayHwNO4fNDy-rudMmsGNK_XIL1x6z0',
      whatsapp: {
        label: 'Hubungi via WhatsApp',
        display: '+62 898-8811-215',
        href: 'https://wa.me/628988811215?text=Halo%20Adi%2C%20saya%20melihat%20portofolio%20Me.marsx%20Studio%20Anda%20dan%20ingin%20berdiskusi!',
      },
      links: [
        { label: 'GitHub', href: 'https://github.com/memarsx' },
        { label: 'LinkedIn', href: 'https://linkedin.com/in/adiprimaraharja' },
      ],
    },
    footer: {
      copyright: '© 2026 Me.marsx .STUDIO — Dirancang oleh Adi Prima Raharja.',
    },
  },
};

export function getSavedLanguage() {
  try {
    const saved = localStorage.getItem('memarsx_lang');
    if (saved === 'id' || saved === 'en') return saved;
  } catch (e) {
    /* Ignore storage errors */
  }
  return 'en';
}

export let currentLanguage = getSavedLanguage();

export function setCurrentLanguage(lang) {
  currentLanguage = lang;
}

/**
 * Future Rust REST API integration hooks.
 * Swap return values with fetch('/api/v1/site?lang=' + lang) and fetch('/api/projects?lang=' + lang).
 */
export async function fetchSiteData(lang) {
  return SITE_DATA[lang] || SITE_DATA.en;
}

export async function fetchProjects(lang) {
  return (SITE_DATA[lang] || SITE_DATA.en).projects;
}

export async function fetchJourney(lang) {
  return (SITE_DATA[lang] || SITE_DATA.en).journey;
}

export async function fetchCertificates(lang) {
  return (SITE_DATA[lang] || SITE_DATA.en).certificates;
}

export async function fetchGallery(lang) {
  return (SITE_DATA[lang] || SITE_DATA.en).gallery;
}

export async function fetchContact(lang) {
  return (SITE_DATA[lang] || SITE_DATA.en).contact;
}