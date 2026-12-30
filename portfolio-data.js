/* ═══════════════════════════════════════════════════════════════════════════
   portfolio-data.js — Bilingual (EN / ES) content & Vending Machine catalog
   Hugo Valladolid (TBOXFINN) · Gameplay, Tools & QA Automation Engineer
   ═══════════════════════════════════════════════════════════════════════════ */

window.PORTFOLIO_DATA = {
  profile: {
    name: 'Hugo Valladolid',
    handle: 'TBOXFINN',
    email: 'hugo.valladolidd@hotmail.com',
    cvUrl: 'HugoValladolid_Programmer_CV.pdf',
    location: 'San Luis Potosí, MX',
    socials: [
      {
        id: 'github',
        label: 'GitHub',
        handle: '@tboxfinn',
        url: 'https://github.com/tboxfinn',
        color: '#24292F',
        accent: '#E2E8F0',
        icon: 'github'
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        handle: 'in/hugodanielvd',
        url: 'https://www.linkedin.com/in/hugodanielvd',
        color: '#0A66C2',
        accent: '#FFFFFF',
        icon: 'linkedin'
      },
      {
        id: 'youtube',
        label: 'YouTube',
        handle: '@tboxfinn',
        url: 'https://www.youtube.com/@tboxfinn',
        color: '#FF0033',
        accent: '#FFFFFF',
        icon: 'youtube'
      },
      {
        id: 'itch',
        label: 'Itch.io',
        handle: 'tboxfinn.itch.io',
        url: 'https://tboxfinn.itch.io',
        color: '#FA5C5C',
        accent: '#FFFFFF',
        icon: 'itch'
      },
      {
        id: 'email',
        label: { en: 'Copy email', es: 'Copiar correo' },
        handle: 'hugo.valladolidd@hotmail.com',
        url: 'mailto:hugo.valladolidd@hotmail.com',
        color: '#FFA300',
        accent: '#181410',
        icon: 'mail',
        copyValue: 'hugo.valladolidd@hotmail.com'
      }
    ]
  },

  ui: {
    en: {
      pageTitle: 'Hugo Valladolid — Gameplay & Tools Engineer',
      machineSerial: 'TBOX-01 · 自販機',
      madeIn: 'MADE IN SLP, MX',
      roleHeadline: 'Gameplay & Tools Engineer.',
      roleSubline: 'Building Unity systems, editor tools & rock-solid games since 2020.',
      availability: 'Open to projects & roles',
      sectionNow: 'Now',
      sectionBefore: 'Before',
      sectionImpact: 'Highlights',
      sectionQuickPick: 'Quick Pick',
      quickHint: 'Click any item directly, or punch a code on the machine →',
      downloadCv: 'Download CV',
      viewGrid: 'Open Showcase',
      btnOpen: 'OPEN',
      btnBack: 'BACK',
      btnSocials: 'SOCIALS',
      btnPush: 'PUSH',
      ledIdle: ['TBOXFINN', 'PRESS A KEY', 'SELECT A1-C3', 'UNITY · C#'],
      ledOpen: 'ALL ITEMS',
      ledSocials: 'LET\'S CONNECT!',
      ledCopied: 'EMAIL COPIED!',
      ledAfk: 'HEY! PRESS A KEY',
      ledSurprise: 'MYSTERY DROP!',
      dockPrev: 'Previous slot',
      dockNext: 'Next slot',
      dockGrid: 'Toggle showcase wall',
      dockSpecs: 'About & Specs',
      dockSfxOn: 'Sound effects on',
      dockSfxOff: 'Sound effects muted',
      dockThemeDark: 'Switch to Light (Koi)',
      dockThemeLight: 'Switch to Dark (Midnight)',
      dockLang: 'Cambiar a Español',
      modalClose: 'Close',
      modalCode: 'SLOT',
      modalPrev: 'Prev',
      modalNext: 'Next',
      showcaseTitle: 'All Machine Slots',
      showcaseSub: 'Click any cartridge to inspect it in full detail, or press BACK to return to the machine.',
      clickToExplore: 'Click to explore',
      copiedTimes: (n) => n === 1 ? 'Copied!' : `Copied! ×${n}`,
      copiedToast: 'Email copied to clipboard!',
      assetsSearchPlaceholder: 'Filter 19 Unity tools…',
      assetsCountLabel: (n) => `${n} published tools`,
      assetsViewStore: 'Asset Store ↗',
      itchFeatured: 'Featured (6)',
      itchAll: 'All Games',
      itchPlay: 'Play on itch.io ↗',
      itchLoading: 'Loading games from itch.io…',
      mascotSleep: 'Zzz…',
      mascotWake: 'Whoa! Ready!',
      mascotClicks: [
        'Hey! Punch a code like A1!',
        'Psst… try C3 for a mystery drop!',
        '19 Unity tools stocked inside A3!',
        'Click SOCIALS at the bottom to copy my email!',
        'Built with Unity, C# & way too much coffee ☕',
        'Try Light Mode for the Koi paper look!'
      ],
      mascotAfk: [
        'Psst… press A1!',
        '*tap tap* Anyone there?',
        'Check out A3 — 19 Unity tools!',
        'Hit ? for a random pick!'
      ],
      mascotDispense: (code, title) => `Dispensing ${code} — ${title}!`,
      mascotDrag: ['Whoa!! Put me down!', 'Hey, grab carefully!', 'Weee! Where we going?', 'Not the box head!'],
      mascotDrop: ['Phew! Safe landing.', 'Solid ground!', 'Hey, nice floor!'],
      mascotTop: ['King of the machine!', 'Nice view up here!', 'Best seat in the house!', 'Hey, I can see my pixels from here!'],
      mascotBounce: ['BOING!', 'Oof! Watch the wall!', 'Whoa, spinning!'],
      mascotDodge: ['Nope!', 'Later!', 'Gotta run!', 'Too close!'],
      mascotTired: 'Whew… need a breather…',
      mascotStroll: ['Just taking a walk…', 'Nice floor!', 'Stretch time…', 'Patrolling the site!'],
      mascotReturnHome: 'Back on duty!',
      mascotHomeTitle: 'Return beside machine',
      mascotDodgeOn: 'Shy NPC mode: ON',
      mascotDodgeOff: 'Shy NPC mode: OFF',
      mascotDragHint: 'Tip: Drag Tboxfinn anywhere across the screen! Double-click to send him home.',
      contactTitle: 'Send a Message',
      contactSub: 'Typically responds within 24–48h. For urgent inquiries, copy my email directly.',
      formFirst: 'First Name',
      formLast: 'Last Name',
      formEmail: 'Email Address',
      formCompany: 'Company / Studio (Optional)',
      formSubject: 'Subject',
      formSubjectPlaceholder: 'Select a subject',
      formSubjects: [
        { v: 'collaboration', l: 'Collaboration Opportunity' },
        { v: 'job', l: 'Job Opportunity' },
        { v: 'consultation', l: 'Tools / Systems Consultation' },
        { v: 'project', l: 'Project Inquiry' },
        { v: 'other', l: 'Other' }
      ],
      formMessage: 'Message',
      formMessagePlaceholder: 'Tell me about your game, team, or tool idea…',
      formSend: 'Send Message',
      formSending: 'Sending…',
      formSent: 'Message sent! I will get back to you soon.',
      formError: 'Could not send right now. Please email me directly.',
      faqTitle: 'Quick FAQ',
      mysteryTitle: 'Tboxfinn Mystery Dispenser',
      mysterySub: 'Insert a virtual coin to roll a dev fact, secret discovery, or random project!',
      mysteryRoll: 'Roll Mystery Capsule',
      mysteryRandomSlot: 'Jump to Random Slot',
      mysteryMascotLab: 'Command Tboxfinn',
      mysteryDiscoveries: 'Discoveries Unlocked',
      mascotActions: {
        wave: 'Wave',
        poke: 'Poke Machine',
        jump: 'Happy Jump',
        fist: 'Power Fist',
        sleep: 'Nap Mode',
        home: 'Go Home'
      }
    },
    es: {
      pageTitle: 'Hugo Valladolid — Ingeniero de Gameplay y Herramientas',
      machineSerial: 'TBOX-01 · 自販機',
      madeIn: 'HECHO EN SLP, MX',
      roleHeadline: 'Ingeniero de Gameplay y Herramientas.',
      roleSubline: 'Creando sistemas en Unity, herramientas de editor y videojuegos sólidos desde 2020.',
      availability: 'Disponible para proyectos',
      sectionNow: 'Ahora',
      sectionBefore: 'Antes',
      sectionImpact: 'Destacado',
      sectionQuickPick: 'Acceso rápido',
      quickHint: 'Haz clic directo en cualquier sección o marca un código en la máquina →',
      downloadCv: 'Descargar CV',
      viewGrid: 'Abrir vitrina',
      btnOpen: 'ABRIR',
      btnBack: 'VOLVER',
      btnSocials: 'REDES',
      btnPush: 'EMPUJA',
      ledIdle: ['TBOXFINN', 'ELIGE CODIGO', 'PULSA A1-C3', 'UNITY · C#'],
      ledOpen: 'CATALOGO',
      ledSocials: 'CONECTEMOS!',
      ledCopied: 'CORREO COPIADO',
      ledAfk: 'EY! PULSA UNA TECLA',
      ledSurprise: 'CAJA SORPRESA!',
      dockPrev: 'Ranura anterior',
      dockNext: 'Siguiente ranura',
      dockGrid: 'Ver todo el catálogo',
      dockSpecs: 'Sobre mí y Specs',
      dockSfxOn: 'Sonidos activados',
      dockSfxOff: 'Sonidos silenciados',
      dockThemeDark: 'Cambiar a modo Claro (Koi)',
      dockThemeLight: 'Cambiar a modo Oscuro (Midnight)',
      dockLang: 'Switch to English',
      modalClose: 'Cerrar',
      modalCode: 'CÓDIGO',
      modalPrev: 'Ant.',
      modalNext: 'Sig.',
      showcaseTitle: 'Todos los productos de la máquina',
      showcaseSub: 'Haz clic en cualquier cartucho para abrirlo en detalle, o pulsa VOLVER para regresar a la máquina.',
      clickToExplore: 'Clic para explorar',
      copiedTimes: (n) => n === 1 ? '¡Copiado!' : `¡Copiado! ×${n}`,
      copiedToast: '¡Correo copiado al portapapeles!',
      assetsSearchPlaceholder: 'Filtrar 19 herramientas Unity…',
      assetsCountLabel: (n) => `${n} herramientas publicadas`,
      assetsViewStore: 'Ver en Asset Store ↗',
      itchFeatured: 'Destacados (6)',
      itchAll: 'Todos los juegos',
      itchPlay: 'Jugar en itch.io ↗',
      itchLoading: 'Cargando juegos de itch.io…',
      mascotSleep: 'Zzz…',
      mascotWake: '¡Órale! ¡Listo!',
      mascotClicks: [
        '¡Ey! Prueba marcar A1 en el teclado.',
        'Psst… abre C3 para una cápsula sorpresa.',
        '¡Hay 19 herramientas de Unity dentro de A3!',
        'Pícale a REDES abajo para copiar mi correo.',
        'Hecho con Unity, C# y demasiado café ☕',
        '¡Prueba el modo Claro estilo papel japonés Koi!'
      ],
      mascotAfk: [
        'Psst… ¡prueba A1!',
        '*toc toc* ¿Sigues ahí?',
        'Checa A3 — ¡19 tools de Unity!',
        '¡Dale al botón ? para algo al azar!'
      ],
      mascotDispense: (code, title) => `¡Saliendo ${code} — ${title}!`,
      mascotDrag: ['¡Whoa! ¡Bájame!', '¡Ey, con cuidado!', '¡Wiii! ¿A dónde vamos?', '¡Cuidado con la caja!'],
      mascotDrop: ['¡Uff! Aterrizaje suave.', '¡Tierra firme!', '¡Buen lugar!'],
      mascotTop: ['¡Rey de la máquina!', '¡Qué buena vista aquí arriba!', '¡El mejor asiento!', '¡Desde aquí veo todo el código!'],
      mascotBounce: ['¡BOING!', '¡Ay! ¡La pared!', '¡Whoa, me mareo!'],
      mascotDodge: ['¡Nope!', '¡Me voy!', '¡Patitas pa\' qué las quiero!', '¡Muy cerca!'],
      mascotTired: 'Uff… me cansé, dame un respiro…',
      mascotStroll: ['Dando una vueltita…', '¡Buen paseo!', 'Estirando las piernas…', 'Patrullando el portafolio…'],
      mascotReturnHome: '¡De vuelta en guardia!',
      mascotHomeTitle: 'Regresar junto a la máquina',
      mascotDodgeOn: 'NPC tímido: ON',
      mascotDodgeOff: 'NPC tímido: OFF',
      mascotDragHint: 'Tip: ¡Arrastra a Tboxfinn por toda la pantalla! Doble clic para regresarlo.',
      contactTitle: 'Envíame un mensaje',
      contactSub: 'Normalmente respondo en 24–48 h. Si es urgente, copia mi correo directamente.',
      formFirst: 'Nombre',
      formLast: 'Apellido',
      formEmail: 'Correo electrónico',
      formCompany: 'Empresa / Estudio (Opcional)',
      formSubject: 'Asunto',
      formSubjectPlaceholder: 'Elige un asunto',
      formSubjects: [
        { v: 'collaboration', l: 'Colaboración' },
        { v: 'job', l: 'Oportunidad laboral' },
        { v: 'consultation', l: 'Consultoría de sistemas / tools' },
        { v: 'project', l: 'Consulta de proyecto' },
        { v: 'other', l: 'Otro' }
      ],
      formMessage: 'Mensaje',
      formMessagePlaceholder: 'Cuéntame sobre tu juego, equipo o herramienta…',
      formSend: 'Enviar mensaje',
      formSending: 'Enviando…',
      formSent: '¡Mensaje enviado! Te responderé muy pronto.',
      formError: 'No se pudo enviar ahora. Escríbeme directo al correo.',
      faqTitle: 'Preguntas frecuentes',
      mysteryTitle: 'Dispensador Misterioso Tboxfinn',
      mysterySub: 'Inserta una moneda virtual para sacar un dato curioso, logro secreto o proyecto al azar.',
      mysteryRoll: 'Sacar cápsula sorpresa',
      mysteryRandomSlot: 'Ir a ranura aleatoria',
      mysteryMascotLab: 'Interactuar con Tboxfinn',
      mysteryDiscoveries: 'Descubrimientos',
      mascotActions: {
        wave: 'Saludar',
        poke: 'Picar máquina',
        jump: 'Salto feliz',
        fist: 'Puño power',
        sleep: 'Modo siesta',
        home: 'Regresar'
      }
    }
  },

  experience: {
    now: [
      {
        badge: 'GG',
        badgeBg: '#FFA300',
        badgeFg: '#181410',
        org: 'Grimoire Games',
        role: { en: 'Unity Developer & Technical Lead', es: 'Unity Developer & Technical Lead' },
        meta: { en: '2022–Now · Team of 6+', es: '2022–Hoy · Equipo de 6+' },
        slot: 'B2'
      },
      {
        badge: 'UA',
        badgeBg: '#38BDF8',
        badgeFg: '#0B1220',
        org: 'Unity Asset Store',
        role: { en: 'Technical Tool Developer', es: 'Desarrollador de Tools Unity' },
        meta: { en: '19 published tools', es: '19 tools publicadas' },
        slot: 'A3'
      }
    ],
    before: [
      {
        badge: 'FY',
        badgeBg: '#A855F7',
        badgeFg: '#FFFFFF',
        org: 'Fyware',
        role: { en: 'VR Performance & Support Engineer', es: 'Ing. de Rendimiento VR y Soporte' },
        meta: { en: '2025 · +30% speed, -40% crashes', es: '2025 · +30% velocidad, -40% crashes' },
        slot: 'B3'
      },
      {
        badge: 'FU',
        badgeBg: '#10B981',
        badgeFg: '#071B14',
        org: 'FUSE / P&T',
        role: { en: 'QA Automation & Support Engineer', es: 'Ing. de QA Automation y Soporte' },
        meta: { en: '2024 · +27% defect detection', es: '2024 · +27% detección de bugs' },
        slot: 'B3'
      }
    ],
    highlights: [
      {
        icon: '⚡',
        metric: '-80%',
        text: { en: 'manual level design time in Mutant Wastelands', es: 'tiempo de diseño de niveles en Mutant Wastelands' },
        slot: 'A1'
      },
      {
        icon: '⛏',
        metric: '60 FPS',
        text: { en: 'voxel terrain destruction across 4P multiplayer in DIG', es: 'destrucción voxel sincronizada 4J en DIG' },
        slot: 'A2'
      },
      {
        icon: '🧰',
        metric: '19+',
        text: { en: 'Unity Asset Store tools & 19+ shipped itch.io games', es: 'tools en Unity Asset Store y 19+ juegos en itch.io' },
        slot: 'A3'
      }
    ]
  },

  slots: [
    {
      code: 'A1',
      id: 'mutant-wastelands',
      type: 'project',
      jpTag: '新作',
      temp: 'hot',
      priceTag: 'PLAY',
      color: '#FF5E1A',
      glow: 'rgba(255, 94, 26, 0.34)',
      ledText: 'MUTANT WASTELANDS',
      thumb: 'images/MutantWastelands2.png',
      video: 'videos/VideoPoryecto2.mp4',
      title: { en: 'Mutant Wastelands', es: 'Mutant Wastelands' },
      short: { en: 'Action Roguelite', es: 'Action Roguelite' },
      tagline: {
        en: 'Post-apocalyptic action roguelite with procedural maps, data-driven mutant abilities, and punchy combat.',
        es: 'Roguelite de acción postapocalíptico con mapas procedurales, habilidades mutantes data-driven y combate frenético.'
      },
      role: { en: 'Gameplay Programmer & Systems Engineer', es: 'Programador de Gameplay e Ingeniero de Sistemas' },
      metric: { en: '-80% manual level design time', es: '-80% tiempo de diseño manual de niveles' },
      problemSolved: {
        en: 'Engineered a scalable modular procedural generation pipeline capable of assembling distinct combat arenas and layouts dynamically — cutting manual level design time by 80% while skyrocketing replayability.',
        es: 'Diseñé un pipeline escalable de generación procedural modular que ensambla arenas y rutas dinámicamente — reduciendo 80% el tiempo de diseño manual de niveles y multiplicando la rejugabilidad.'
      },
      features: {
        en: [
          'Modular rule-based procedural map generator',
          'ScriptableObject-driven mutant ability & synergy system',
          'Responsive combat feel, hitstop & camera feedback'
        ],
        es: [
          'Generador procedural modular basado en reglas',
          'Sistema de habilidades mutantes y sinergias con ScriptableObjects',
          'Combate responsivo con hitstop y retroalimentación de cámara'
        ]
      },
      tags: ['Unity', 'C#', 'Procedural Generation', 'Systems Architecture'],
      cta: {
        label: { en: 'Watch Trailer on YouTube ↗', es: 'Ver Tráiler en YouTube ↗' },
        url: 'https://youtu.be/x1GXpLPoXmI?si=Aqc1HlMLQlGgCX6_'
      }
    },
    {
      code: 'A2',
      id: 'dig',
      type: 'project',
      jpTag: 'マルチ',
      temp: 'cold',
      priceTag: '4P CO-OP',
      color: '#29ADFF',
      glow: 'rgba(41, 173, 255, 0.32)',
      ledText: 'DIG MULTIPLAYER',
      thumb: 'images/DIG.png',
      title: { en: 'DIG', es: 'DIG' },
      short: { en: '4P Voxel Mining', es: 'Minería Voxel 4J' },
      tagline: {
        en: 'Co-op multiplayer mining prototype for up to 4 players with real-time Marching Cubes terrain destruction.',
        es: 'Prototipo cooperativo de minería hasta para 4 jugadores con destrucción de terreno en tiempo real usando Marching Cubes.'
      },
      role: { en: 'Gameplay & Networking Programmer', es: 'Programador de Gameplay y Redes' },
      metric: { en: '60 FPS synchronized voxel destruction', es: '60 FPS con destrucción voxel sincronizada' },
      problemSolved: {
        en: 'Implemented an optimized chunked Marching Cubes terrain generator and synchronized real-time voxel deltas over the network — sustaining a locked 60 FPS across 4 concurrent players.',
        es: 'Implementé un generador de terreno Marching Cubes por chunks con sincronización de deltas de voxels en red — manteniendo 60 FPS constantes con hasta 4 jugadores simultáneos.'
      },
      features: {
        en: [
          'Chunked Marching Cubes procedural caves & ore veins',
          'Low-bandwidth networked terrain carving synchronization',
          'Tool physics and cooperative digging loop'
        ],
        es: [
          'Cuevas y vetas procedurales con Marching Cubes por chunks',
          'Sincronización eficiente en red del excavado en tiempo real',
          'Físicas de herramientas y ciclo de juego cooperativo'
        ]
      },
      tags: ['Unity', 'C#', 'Multiplayer', 'Marching Cubes', 'Voxels'],
      statusNote: { en: 'Prototype phase · Technical showcase', es: 'En fase de prototipo · Showcase técnico' }
    },
    {
      code: 'A3',
      id: 'assets',
      type: 'assets',
      jpTag: 'ツール',
      temp: 'hot',
      priceTag: '19 TOOLS',
      color: '#FFA300',
      glow: 'rgba(255, 163, 0, 0.36)',
      ledText: '19 UNITY ASSETS',
      thumb: 'images/ProceduralMap.jpg',
      title: { en: 'Unity Assets', es: 'Assets de Unity' },
      short: { en: '19 Editor & Runtime Tools', es: '19 Tools de Editor y Runtime' },
      tagline: {
        en: 'Production-ready Unity Asset Store tools that automate pipelines, procedural maps, UI, pooling, gacha & more.',
        es: 'Herramientas listas para producción en Unity Asset Store que automatizan pipelines, mapas procedurales, UI, pooling, gacha y más.'
      }
    },
    {
      code: 'B1',
      id: 'itch',
      type: 'itch',
      jpTag: 'ゲーム',
      temp: 'cold',
      priceTag: '19 GAMES',
      color: '#FF77A8',
      glow: 'rgba(255, 119, 168, 0.32)',
      ledText: 'ITCH.IO ARCADE',
      thumb: 'https://img.itch.zone/aW1nLzE5NTU0NzkwLnBuZw==/315x250%23c/tV2dED.png',
      title: { en: 'Itch.io Games', es: 'Juegos Itch.io' },
      short: { en: '19+ Shipped Jams & Indies', es: '19+ Juegos y Game Jams' },
      tagline: {
        en: 'Playable prototypes, game jam winners, and weird experiments shipped with friends on itch.io.',
        es: 'Prototipos jugables, juegos de jam y experimentos publicados en itch.io.'
      }
    },
    {
      code: 'B2',
      id: 'pacomixtle',
      type: 'project',
      jpTag: 'モバイル',
      temp: 'cold',
      priceTag: 'ANDROID',
      color: '#10B981',
      glow: 'rgba(16, 185, 129, 0.32)',
      ledText: 'PACOMIXTLE',
      thumb: 'images/Pacomixtle.png',
      title: { en: 'Pacomixtle', es: 'Pacomixtle' },
      short: { en: 'Google Play Release', es: 'Publicado en Google Play' },
      tagline: {
        en: 'A charming mobile adventure shipped on Google Play with Grimoire Studios starring a mystical feline.',
        es: 'Una encantadora aventura móvil publicada en Google Play con Grimoire Studios protagonizada por un felino místico.'
      },
      role: { en: 'Unity Developer & Technical Lead (Grimoire Studios)', es: 'Unity Developer & Technical Lead (Grimoire Studios)' },
      metric: { en: 'Shipped publicly on Google Play Store', es: 'Lanzado públicamente en Google Play Store' },
      problemSolved: {
        en: 'Led the Unity engineering pipeline, custom balancing/text editor tooling, and automated CI/CD builds to ship a polished, accessible mobile game for all ages.',
        es: 'Lideré la arquitectura en Unity, herramientas internas de balance y texto, y pipelines automatizados CI/CD para lanzar un juego móvil pulido y accesible para todas las edades.'
      },
      features: {
        en: [
          'Intuitive touch-first controls and colorful 2D art direction',
          'Custom editor tools for level pacing and dialogue balancing',
          'Automated mobile build pipeline (-30% deployment time)'
        ],
        es: [
          'Controles táctiles intuitivos y dirección de arte 2D vibrante',
          'Herramientas de editor para balance y diálogos',
          'Pipeline automatizado de builds móviles (-30% tiempo de despliegue)'
        ]
      },
      tags: ['Unity', 'Android', '2D', 'Grimoire Studios', 'CI/CD'],
      cta: {
        label: { en: 'View on Google Play ↗', es: 'Ver en Google Play ↗' },
        url: 'https://play.google.com/store/apps/details?id=com.GrimoireStudios.Pacomixtle&hl=es_MX'
      }
    },
    {
      code: 'B3',
      id: 'about',
      type: 'about',
      jpTag: '仕様書',
      temp: 'hot',
      priceTag: 'SPECS',
      color: '#F59E0B',
      glow: 'rgba(245, 158, 11, 0.32)',
      ledText: 'HUGO.SYS SPECS',
      thumb: 'images/AboutPicture.png',
      title: { en: 'About & Specs', es: 'Sobre mí y Specs' },
      short: { en: 'Bio, Timeline & Beliefs', es: 'Trayectoria y Filosofía' },
      tagline: {
        en: 'The engineer behind Tboxfinn — 5+ years of Unity, Unreal, QA automation, VR profiling, and custom pipelines.',
        es: 'El ingeniero detrás de Tboxfinn — 5+ años en Unity, Unreal, QA automation, perfilado VR y pipelines a medida.'
      }
    },
    {
      code: 'C1',
      id: 'skills',
      type: 'skills',
      jpTag: '技術',
      temp: 'cold',
      priceTag: 'STACK',
      color: '#818CF8',
      glow: 'rgba(129, 140, 248, 0.32)',
      ledText: 'SKILLS & STACK',
      thumb: 'images/NestedPrefabs.png',
      title: { en: 'Skills & Stack', es: 'Skills y Stack' },
      short: { en: 'Unity, C#, QA, Unreal', es: 'Unity, C#, QA, Unreal' },
      tagline: {
        en: 'Core engines, gameplay architecture, QA automation frameworks, and profiling tools.',
        es: 'Motores principales, arquitectura de gameplay, automatización de QA y herramientas de perfilado.'
      }
    },
    {
      code: 'C2',
      id: 'contact',
      type: 'contact',
      jpTag: '連絡',
      temp: 'hot',
      priceTag: 'SAY HI',
      color: '#FB7185',
      glow: 'rgba(251, 113, 133, 0.34)',
      ledText: 'LET\'S TALK!',
      thumb: 'images/MyPicture.jpg',
      title: { en: 'Contact', es: 'Contacto' },
      short: { en: 'Message, Links & FAQ', es: 'Mensaje, Redes y FAQ' },
      tagline: {
        en: 'Open for gameplay engineering, Unity tools, QA automation, or exciting indie collaborations.',
        es: 'Abierto a ingeniería de gameplay, herramientas Unity, QA automation o colaboraciones indie.'
      }
    },
    {
      code: 'C3',
      id: 'mystery',
      type: 'mystery',
      jpTag: '秘密',
      temp: 'hot',
      priceTag: '??? ¥0',
      color: '#C084FC',
      glow: 'rgba(192, 132, 252, 0.36)',
      ledText: 'MYSTERY BOX ???',
      thumb: 'images/LogoPNG.png',
      title: { en: 'Mystery Box', es: 'Caja Misteriosa' },
      short: { en: 'Gacha & Mascot Lab', es: 'Gacha y Mascota 3D' },
      tagline: {
        en: 'Insert a virtual coin! Roll random dev trivia, unlock hidden discoveries, or play with the 3D Tboxfinn mascot.',
        es: '¡Inserta una moneda virtual! Saca datos curiosos, desbloquea secretos o juega con la mascota 3D de Tboxfinn.'
      }
    }
  ],

  about: {
    photo: 'images/AboutPicture.png',
    bio: {
      en: [
        'Hi! I\'m Hugo Valladolid (Tboxfinn), a Gameplay, Tools & QA Automation Engineer from San Luis Potosí, Mexico with 5+ years of experience shipping games, VR industrial simulations, and Unity editor tools.',
        'I thrive where clean software architecture meets game feel: building ScriptableObject-driven systems, custom editor pipelines, automated CI/CD test suites, and profiling bottlenecks so teams ship faster with fewer crashes.',
        'Whether leading a 6-person indie team at Grimoire Games, tuning VR performance at Fyware, or publishing 19 tools on the Unity Asset Store, my goal is the same: make games great to play and effortless to build.'
      ],
      es: [
        '¡Hola! Soy Hugo Valladolid (Tboxfinn), Ingeniero de Gameplay, Herramientas y QA Automation en San Luis Potosí, México, con más de 5 años creando videojuegos, simulaciones VR industriales y herramientas para el editor de Unity.',
        'Me apasiona el punto exacto donde la buena arquitectura se une al game feel: sistemas modulares con ScriptableObjects, pipelines de editor a medida, pruebas automatizadas con CI/CD y optimización de rendimiento para que los equipos entreguen más rápido y sin crashes.',
        'Ya sea liderando un equipo de 6 personas en Grimoire Games, optimizando VR en Fyware o publicando 19 herramientas en la Unity Asset Store, mi meta es la misma: juegos increíbles de jugar y fáciles de construir.'
      ]
    },
    beliefs: {
      en: [
        'Games are systems — if the systems are solid, the fun follows.',
        'Tools are the force multiplier: a great team is only as fast as its pipeline.',
        'Care is not optional. It\'s the difference between shipped and loved.'
      ],
      es: [
        'Los juegos son sistemas: si la base es sólida, la diversión llega sola.',
        'Las herramientas son multiplicadores de fuerza: un equipo avanza tan rápido como su pipeline.',
        'El detalle no es opcional: es la diferencia entre algo terminado y algo inolvidable.'
      ]
    },
    specs: {
      en: [
        ['Location', 'San Luis Potosí, México'],
        ['Experience', '5+ Years (since 2020)'],
        ['Primary Engine', 'Unity (C# · Advanced)'],
        ['Secondary Engine', 'Unreal Engine 4/5 (Blueprints / C++)'],
        ['Degree', 'B.A. Game Design & Development (2025)'],
        ['Languages', 'Spanish (Native) · English (Advanced)']
      ],
      es: [
        ['Ubicación', 'San Luis Potosí, México'],
        ['Experiencia', '5+ años (desde 2020)'],
        ['Motor principal', 'Unity (C# · Avanzado)'],
        ['Motor secundario', 'Unreal Engine 4/5 (Blueprints / C++)'],
        ['Carrera', 'Lic. en Diseño y Desarrollo de Videojuegos (2025)'],
        ['Idiomas', 'Español (Nativo) · Inglés (Avanzado)']
      ]
    },
    timeline: [
      {
        when: { en: 'Apr 2025 — Present', es: 'Abr 2025 — Presente' },
        title: { en: 'Technical Tool Developer', es: 'Desarrollador de Herramientas Técnicas' },
        where: 'Unity Asset Store · Independent',
        desc: {
          en: 'Published 19 store-ready Unity tools (procedural generators, pooling, UI, settings, screenshot pipelines) cutting iteration cycles by 40% via custom import & validation utilities.',
          es: '19 herramientas publicadas en Unity Asset Store (generadores procedurales, pooling, UI, configuraciones, capturas) acelerando ciclos de iteración en 40%.'
        }
      },
      {
        when: { en: 'Jan 2025 — Jul 2025', es: 'Ene 2025 — Jul 2025' },
        title: { en: 'Technical Support & Performance Engineer', es: 'Ingeniero de Soporte Técnico y Rendimiento' },
        where: 'Fyware · VR / AR Industrial Simulations',
        desc: {
          en: 'Profiled VR/AR physics and raycast tool simulations with Unity Profiler — achieving +30% application speed and a 40% reduction in crash rates over 6 months.',
          es: 'Perfilado de simulaciones VR/AR y sistemas de físicas con Unity Profiler — logrando +30% de rendimiento y -40% en tasa de crashes en 6 meses.'
        }
      },
      {
        when: { en: 'Jan 2024 — Jul 2024', es: 'Ene 2024 — Jul 2024' },
        title: { en: 'QA Automation & Support Engineer', es: 'Ingeniero de QA Automation y Soporte' },
        where: 'FUSE / People & Technology',
        desc: {
          en: 'Built automated test suites across 8+ Unity projects with Unity Test Runner & GitHub Actions — lifting defect detection by 27% and trimming manual QA time by 35% per sprint.',
          es: 'Implementación de pruebas automatizadas en 8+ proyectos con Unity Test Runner y GitHub Actions — +27% detección de defectos y -35% tiempo manual de QA por sprint.'
        }
      },
      {
        when: { en: 'Jan 2022 — Present', es: 'Ene 2022 — Presente' },
        title: { en: 'Unity Developer & Technical Lead', es: 'Unity Developer & Technical Lead' },
        where: 'Grimoire Games',
        desc: {
          en: 'Directing teams of 6+ via Scrum, crafting custom editor tools for dialogue & game balance, and integrating CI/CD automated builds (-30% deployment time).',
          es: 'Dirección técnica de equipos de 6+ personas bajo Scrum, creación de tools internas de balance/texto e integración de pipelines CI/CD (-30% tiempo de despliegue).'
        }
      },
      {
        when: { en: '2020 — 2025', es: '2020 — 2025' },
        title: { en: 'B.A. in Game Design & Development + Unreal Cert', es: 'Lic. en Diseño y Desarrollo de Videojuegos + Cert. Unreal' },
        where: 'Universidad Cuauhtémoc · U-Echo Training Center',
        desc: {
          en: 'Minor in Game Programming & Systems Design, plus 2025 Unreal Engine Fundamentals certification.',
          es: 'Enfoque en Programación de Videojuegos y Diseño de Sistemas, complementado con certificación Unreal Engine Fundamentals (2025).'
        }
      }
    ]
  },

  skills: {
    en: [
      {
        group: 'Engines & Code',
        code: '01',
        items: ['Unity 3D / 2D (Advanced)', 'C# & ScriptableObject Architecture', 'Unreal Engine 4/5 (Blueprints → C++)', 'Android APIs & Mobile Builds', 'Procedural Generation & Voxels', 'Multiplayer Networking Basics']
      },
      {
        group: 'Tools & QA Automation',
        code: '02',
        items: ['Custom Unity Editor Tooling', 'Unity Test Runner (Unit & Integration)', 'GitHub Actions CI/CD Pipelines', 'Unity Performance Profiler', 'Git / Plastic SCM / Perforce', 'Jira & Root Cause Analysis']
      },
      {
        group: 'Game & UX Design',
        code: '03',
        items: ['Core Mechanics & Combat Feel', 'Economy, Gacha & Progression', 'Rapid Prototyping & Game Jams', 'UI / UX Implementation', 'Figma & Adobe Creative Suite', 'Scrum & Technical Documentation']
      }
    ],
    es: [
      {
        group: 'Motores y Código',
        code: '01',
        items: ['Unity 3D / 2D (Avanzado)', 'C# y Arquitectura ScriptableObject', 'Unreal Engine 4/5 (Blueprints → C++)', 'APIs de Android y Builds Móviles', 'Generación Procedural y Voxels', 'Fundamentos de Networking Multiplayer']
      },
      {
        group: 'Herramientas y QA Automation',
        code: '02',
        items: ['Herramientas Custom del Editor Unity', 'Unity Test Runner (Unitarias / Integración)', 'Pipelines CI/CD con GitHub Actions', 'Unity Performance Profiler', 'Git / Plastic SCM / Perforce', 'Jira y Análisis de Causa Raíz']
      },
      {
        group: 'Diseño de Juegos y UX',
        code: '03',
        items: ['Mecánicas Core y Game Feel', 'Economía, Gacha y Progresión', 'Prototipado Rápido y Game Jams', 'Implementación de UI / UX', 'Figma y Adobe Creative Suite', 'Scrum y Documentación Técnica']
      }
    ]
  },

  faq: {
    en: [
      {
        q: 'What types of projects do you work on?',
        a: 'PC, console, mobile, VR/AR simulations, and custom Unity editor tools. I love projects with juicy mechanics, procedural systems, or tricky pipeline challenges.'
      },
      {
        q: 'Do you work with both indie teams and established studios?',
        a: 'Yes! I have led 6-person indie teams and integrated into industrial VR and QA automation pipelines — comfortable adapting to startups and studios alike.'
      },
      {
        q: 'Can you build custom Unity tools for our pipeline?',
        a: 'Definitely. With 19 published Asset Store tools, building bespoke editor windows, exporters, and validators is my favorite kind of problem.'
      }
    ],
    es: [
      {
        q: '¿En qué tipo de proyectos trabajas?',
        a: 'PC, consola, móvil, simulaciones VR/AR y herramientas personalizadas para el editor de Unity. Disfruto especialmente mecánicas con buen game feel, sistemas procedurales y retos de pipeline.'
      },
      {
        q: '¿Trabajas tanto con equipos indie como con estudios?',
        a: '¡Sí! He liderado equipos indie de 6 personas y trabajado en pipelines industriales de VR y QA automation; me adapto sin problema al tamaño del equipo.'
      },
      {
        q: '¿Desarrollas herramientas de Unity a medida?',
        a: 'Claro. Con 19 herramientas publicadas en Unity Asset Store, diseñar ventanas de editor, automatizaciones y validadores es justo mi especialidad.'
      }
    ]
  },

  mysteryCapsules: [
    {
      id: 'cap-1',
      rarity: 'RARE ★',
      color: '#FFA300',
      title: { en: 'Box Origin Lore', es: 'Origen de la Cajita' },
      body: {
        en: 'Tboxfinn\'s iconic orange box mascot uses the classic PICO-8 palette (#FFA300 amber + #FF77A8 pink) and was modeled and rigged in 3D from scratch!',
        es: 'La icónica mascota naranja de Tboxfinn usa la paleta clásica de PICO-8 (#FFA300 ámbar + #FF77A8 rosa) y fue modelada y riggeada en 3D desde cero.'
      }
    },
    {
      id: 'cap-2',
      rarity: 'EPIC ★★',
      color: '#29ADFF',
      title: { en: 'Keyboard Secret', es: 'Secreto de Teclado' },
      body: {
        en: 'Pro tip: you can type codes directly on your physical keyboard (like A then 1, or numbers 1–9) to operate the vending machine hands-free!',
        es: 'Tip secreto: puedes teclear códigos directo en tu teclado físico (como A y luego 1, o los números 1–9) para operar la máquina sin el mouse.'
      }
    },
    {
      id: 'cap-3',
      rarity: 'LEGENDARY ★★★',
      color: '#FF77A8',
      title: { en: 'AFK Easter Egg', es: 'Easter Egg AFK' },
      body: {
        en: 'Leave the page idle for ~10 seconds and watch the 3D Tboxfinn character beside the machine — he gets impatient, pokes the glass, and eventually falls asleep!',
        es: 'Deja la página quieta ~10 segundos y observa al personaje 3D de Tboxfinn junto a la máquina: se impacienta, le pica al vidrio y al rato se queda dormido.'
      }
    },
    {
      id: 'cap-4',
      rarity: 'RARE ★',
      color: '#10B981',
      title: { en: 'Live Auto-Synced Store', es: 'Catálogo Auto-Sincronizado' },
      body: {
        en: 'The 19 Unity Assets (A3) and 19 Itch.io games (B1) are automatically refreshed every month via a GitHub Actions Puppeteer & API workflow.',
        es: 'Las 19 herramientas de Unity (A3) y los 19 juegos de Itch.io (B1) se actualizan automáticamente cada mes con un workflow de GitHub Actions.'
      }
    },
    {
      id: 'cap-5',
      rarity: 'EPIC ★★',
      color: '#C084FC',
      title: { en: 'Triple Reference Fusion', es: 'Fusión de 3 Mundos' },
      body: {
        en: 'This portfolio blends a Japanese street Jihanki vending machine, tactile translucent hardware docks, and warm Koi editorial craft — in both Midnight Dark and Washi Light modes.',
        es: 'Este portafolio mezcla una máquina expendedora japonesa Jihanki, hardware táctil translúcido y estética editorial cálida Koi — tanto en modo Oscuro como Claro.'
      }
    }
  ]
};
