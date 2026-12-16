import type { Locale } from "./index";

type Pair = { k: string; v: string };
type PortfolioCopy = {
  meta: { title: string; description: string };
  ui: {
    skip: string;
    navLabel: string;
    langLabel: string;
    menuOpen: string;
    menuClose: string;
    top: string;
    legalNav: string;
    noTrackers: string;
  };
  nav: { work: string; about: string; journey: string; contact: string };
  loader: {
    lines: readonly [string, string, string];
    loading: string;
    ready: string;
    skip: string;
    counter: string;
  };
  hero: {
    status: string;
    title: readonly [string, string];
    lede: string;
    work: string;
    cv: string;
  };
  work: {
    label: string;
    title: string;
    school: string;
    projects: readonly { title: string; text: string; stack: string; tag: string }[];
  };
  about: {
    label: string;
    title: string;
    aside: string;
    body: string;
    facts: readonly Pair[];
    portraitAlt: string;
  };
  journey: {
    label: string;
    title: string;
    items: readonly { when: string; title: string; text: string }[];
  };
  skills: { label: string; title: string; items: readonly Pair[] };
  contact: {
    label: string;
    title: string;
    body: string;
    email: string;
    cv: string;
    github: string;
  };
  statue: { alt: string };
  consent: {
    title: string;
    body: string;
    accept: string;
    refuse: string;
    customize: string;
    save: string;
    more: string;
    settings: string;
    always: string;
    necessary: { title: string; text: string };
    preferences: { title: string; text: string };
    analytics: { title: string; text: string };
  };
  theme: { label: string; light: string; dark: string; system: string };
  pages: {
    projectCount: (n: number) => string;
    back: string;
    empty: string;
    open: string;
    all: string;
  };
};

export const portfolio = {
  fr: {
    meta: {
      title: "Abdelrahman Al-Khatib — Développeur fullstack",
      description:
        "Portfolio d’Abdelrahman Al-Khatib, étudiant en BUT MMI à Meaux. Développement web fullstack et design d’interfaces. Recherche un stage de 10 à 12 semaines.",
    },
    ui: {
      skip: "Aller au contenu",
      navLabel: "Navigation principale",
      langLabel: "Langue",
      menuOpen: "Ouvrir le menu",
      menuClose: "Fermer le menu",
      top: "Haut de page",
      legalNav: "Informations légales",
      noTrackers: "0 traceur tiers · 0 pub",
    },
    nav: { work: "Projets", about: "À propos", journey: "Parcours", contact: "Contact" },
    loader: {
      lines: [
        "Bonjour.",
        "Je m’appelle Abdelrahman Al-Khatib.",
        "Étudiant en BUT MMI, développeur fullstack — du pixel au serveur.",
      ],
      loading: "Chargement du portfolio…",
      ready: "Prêt.",
      skip: "Passer l’intro",
      counter: "chargement",
    },
    hero: {
      status: "Disponible · stage de 10 à 12 semaines",
      title: ["Développeur fullstack.", "Du pixel au serveur."],
      lede: "Je m’appelle Abdelrahman, étudiant en 2ᵉ année de BUT MMI à Meaux. Je conçois des interfaces dans Figma, je les code en TypeScript et je les mets en ligne moi-même.",
      work: "Voir les projets",
      cv: "Télécharger le CV",
    },
    work: {
      label: "01 / Projets",
      title: "Ce que j’ai construit.",
      school: "BUT MMI · IUT de Marne-la-Vallée",
      projects: [
        {
          title: "Ce portfolio — thefakeadam.fr",
          text: "Monorepo Bun : front TanStack Start, API Fastify typée en OpenAPI, PostgreSQL. Trilingue FR / EN / AR, conforme RGPD, déployé avec Docker sur un VPS via Dokploy.",
          stack: "TypeScript · Fastify · PostgreSQL · Docker",
          tag: "En cours",
        },
        {
          title: "Maquettes d’interfaces web & mobile",
          text: "Parcours, grilles et composants conçus dans Figma avant l’intégration.",
          stack: "Figma",
          tag: "BUT MMI",
        },
        {
          title: "Sites responsive",
          text: "Intégration de sites qui s’adaptent du téléphone au grand écran.",
          stack: "HTML5 · CSS3 · Bootstrap · JavaScript",
          tag: "BUT MMI",
        },
        {
          title: "Charte graphique",
          text: "Une identité visuelle cohérente pour un projet de groupe : couleurs, typographies, règles d’usage.",
          stack: "Design graphique",
          tag: "BUT MMI",
        },
        {
          title: "Vidéo & motion design",
          text: "Contenus vidéo et animations graphiques pour les projets de cours.",
          stack: "After Effects · Premiere",
          tag: "BUT MMI",
        },
        {
          title: "Pilotage de projet",
          text: "Planning d’un projet de groupe, animation des réunions des projets tutorés, suivi des tâches et des versions du code.",
          stack: "Git · GitHub",
          tag: "BUT MMI",
        },
      ],
    },
    about: {
      label: "02 / À propos",
      title: "Abdelrahman Al-Khatib.",
      aside: "Abdel, pour faire court.",
      body: "Étudiant en 2ᵉ année de BUT Métiers du Multimédia et de l’Internet, je suis passionné par le développement web et les dispositifs interactifs. J’aime suivre un projet de la première maquette jusqu’à sa mise en ligne. En équipe, je prends en charge le planning, les réunions et le suivi du code sur GitHub.",
      facts: [
        {
          k: "Langues",
          v: "Arabe (maternelle) · Français (courant) · Anglais (diplôme Cambridge)",
        },
        { k: "Mobilité", v: "Meaux (77) · Permis B" },
        { k: "Qualités", v: "Autonome · Esprit d’équipe" },
        { k: "Loisirs", v: "Lecture · Musique · Écriture · Cinéma" },
      ],
      portraitAlt:
        "Abdelrahman Al-Khatib en chemise noire, mains dans les poches, devant un mur noir texturé",
    },
    journey: {
      label: "03 / Parcours",
      title: "Formation & expériences.",
      items: [
        {
          when: "2025 — aujourd’hui · Meaux",
          title: "BUT Métiers du Multimédia et de l’Internet",
          text: "IUT de Marne-la-Vallée, site de Meaux. Développement web, design d’interfaces, projets tutorés en équipe.",
        },
        {
          when: "2024 — 2025 · Chartres",
          title: "Caissier — Fournée de Bahar",
          text: "Caisse et encaissement, commandes et réassort en période d’affluence, service rapide avec l’équipe.",
        },
        {
          when: "Missions ponctuelles",
          title: "Intérimaire — Adecco",
          text: "Missions menées dans le respect des consignes et des délais, adaptation rapide à chaque environnement.",
        },
        {
          when: "2021 — 2024 · Chartres",
          title: "Baccalauréat général — Lycée Fulbert",
          text: "Spécialités NSI, Anglais littérature et SES. Semaine de langues (arabe). Obtenu en 2024.",
        },
      ],
    },
    skills: {
      label: "03.1 / Compétences",
      title: "La boîte à outils.",
      items: [
        {
          k: "Frontend",
          v: "HTML5 / CSS3, Bootstrap, responsive design, JavaScript et TypeScript (bases), Python (bases)",
        },
        {
          k: "Backend & BDD",
          v: "Node.js, Fastify, PostgreSQL, Prisma, ORM et migrations de schémas",
        },
        {
          k: "Architecture",
          v: "API REST, monorepo, séparation front / back, choix Node.js / Fastify",
        },
        {
          k: "Déploiement",
          v: "Docker, Docker Compose, VPS, Dokploy, Git / GitHub, variables d’environnement",
        },
        {
          k: "Design",
          v: "Figma, Canva, Photoshop, InDesign, After Effects, Premiere, Blender (bases)",
        },
        {
          k: "IA & automatisation",
          v: "Claude, Codex, Cursor, Grok, intégration via MCP, automatisation de workflows",
        },
      ],
    },
    contact: {
      label: "04 / Contact",
      title: "Un stage dans votre équipe ?",
      body: "Je cherche un stage de 10 à 12 semaines en développement web et dispositifs interactifs. Écrivez-moi, je réponds vite.",
      email: "Me contacter",
      cv: "Télécharger le CV",
      github: "GitHub",
    },
    statue: {
      alt: "Dessin d’Abdel vu de dos, assis devant son écran de code",
    },
    consent: {
      title: "Cookies & préférences",
      body: "Avec votre accord, je mémorise vos préférences et je mesure l’audience du site, sans service tiers ni publicité. Refuser n’a aucune conséquence sur votre visite.",
      accept: "Tout accepter",
      refuse: "Tout refuser",
      more: "En savoir plus",
      settings: "Gérer les cookies",
      customize: "Personnaliser",
      save: "Enregistrer mes choix",
      always: "Toujours actif",
      necessary: {
        title: "Strictement nécessaires",
        text: "Votre choix de cookies, le thème choisi et l’intro déjà vue pendant la session.",
      },
      preferences: {
        title: "Préférences",
        text: "Mémoriser votre langue et ne plus rejouer l’intro, pendant 6 mois.",
      },
      analytics: {
        title: "Mesure d’audience",
        text: "Pages vues, temps passé, type d’appareil, navigateur et site d’origine, avec un identifiant aléatoire. Sans adresse IP, sur ce serveur uniquement, conservé 13 mois au plus.",
      },
    },
    theme: { label: "Thème", light: "Clair", dark: "Sombre", system: "Système" },
    pages: {
      projectCount: (n: number) => (n > 1 ? `${n} projets` : `${n} projet`),
      back: "Toutes les catégories",
      empty: "Aucun projet publié dans cette catégorie pour l’instant.",
      open: "Voir le projet",
      all: "Voir toutes les catégories",
    },
  },
  en: {
    meta: {
      title: "Abdelrahman Al-Khatib — Fullstack developer",
      description:
        "Portfolio of Abdelrahman Al-Khatib, a Multimedia & Internet (BUT MMI) student in Meaux, France. Fullstack web development and interface design. Looking for a 10–12 week internship.",
    },
    ui: {
      skip: "Skip to content",
      navLabel: "Main navigation",
      langLabel: "Language",
      menuOpen: "Open menu",
      menuClose: "Close menu",
      top: "Back to top",
      legalNav: "Legal information",
      noTrackers: "0 third-party trackers · 0 ads",
    },
    nav: { work: "Work", about: "About", journey: "Journey", contact: "Contact" },
    loader: {
      lines: [
        "Hello.",
        "My name is Abdelrahman Al-Khatib.",
        "BUT MMI student, fullstack developer — from pixel to server.",
      ],
      loading: "Loading the portfolio…",
      ready: "Ready.",
      skip: "Skip intro",
      counter: "loading",
    },
    hero: {
      status: "Available · 10–12 week internship",
      title: ["Fullstack developer.", "From pixel to server."],
      lede: "I’m Abdelrahman, a second-year BUT MMI student in Meaux, France. I design interfaces in Figma, build them in TypeScript and ship them myself.",
      work: "See my work",
      cv: "Download CV",
    },
    work: {
      label: "01 / Work",
      title: "What I’ve built.",
      school: "BUT MMI · IUT de Marne-la-Vallée",
      projects: [
        {
          title: "This portfolio — thefakeadam.fr",
          text: "Bun monorepo: TanStack Start front end, Fastify API typed with OpenAPI, PostgreSQL. Trilingual (FR / EN / AR), GDPR-compliant, deployed with Docker on a VPS through Dokploy.",
          stack: "TypeScript · Fastify · PostgreSQL · Docker",
          tag: "In progress",
        },
        {
          title: "Web & mobile interface mockups",
          text: "User flows, grids and components designed in Figma before development.",
          stack: "Figma",
          tag: "BUT MMI",
        },
        {
          title: "Responsive websites",
          text: "Sites built to adapt from phone to large screens.",
          stack: "HTML5 · CSS3 · Bootstrap · JavaScript",
          tag: "BUT MMI",
        },
        {
          title: "Visual identity guidelines",
          text: "A consistent visual identity for a group project: colours, typography and usage rules.",
          stack: "Graphic design",
          tag: "BUT MMI",
        },
        {
          title: "Video & motion design",
          text: "Video content and motion graphics for coursework.",
          stack: "After Effects · Premiere",
          tag: "BUT MMI",
        },
        {
          title: "Project coordination",
          text: "Planned a group project, led tutored-project team meetings, tracked tasks and code versions.",
          stack: "Git · GitHub",
          tag: "BUT MMI",
        },
      ],
    },
    about: {
      label: "02 / About",
      title: "Abdelrahman Al-Khatib.",
      aside: "Abdel for short.",
      body: "I’m a second-year student in the BUT Multimedia and Internet programme, passionate about web development and interactive media. I like following a project from the first mockup to the day it goes live. In teams, I handle planning, meetings and tracking our code on GitHub.",
      facts: [
        {
          k: "Languages",
          v: "Arabic (native) · French (fluent) · English (Cambridge certificate)",
        },
        { k: "Mobility", v: "Meaux, France · Driving licence" },
        { k: "Qualities", v: "Independent · Team player" },
        { k: "Interests", v: "Reading · Music · Writing · Cinema" },
      ],
      portraitAlt:
        "Abdelrahman Al-Khatib in a black shirt, hands in pockets, in front of a textured black wall",
    },
    journey: {
      label: "03 / Journey",
      title: "Education & experience.",
      items: [
        {
          when: "2025 — present · Meaux",
          title: "BUT Multimedia and Internet (MMI)",
          text: "IUT de Marne-la-Vallée, Meaux campus. Web development, interface design, tutored team projects.",
        },
        {
          when: "2024 — 2025 · Chartres",
          title: "Cashier — Fournée de Bahar",
          text: "Till and payments, orders and restocking during rush hours, fast service with the team.",
        },
        {
          when: "Occasional assignments",
          title: "Temp worker — Adecco",
          text: "Assignments carried out to instructions and deadlines, adapting quickly to each workplace.",
        },
        {
          when: "2021 — 2024 · Chartres",
          title: "French general baccalaureate — Lycée Fulbert",
          text: "Majors in computer science (NSI), English literature and economics & social sciences. Arabic language week. Graduated in 2024.",
        },
      ],
    },
    skills: {
      label: "03.1 / Skills",
      title: "The toolbox.",
      items: [
        {
          k: "Frontend",
          v: "HTML5 / CSS3, Bootstrap, responsive design, JavaScript and TypeScript (basics), Python (basics)",
        },
        {
          k: "Backend & databases",
          v: "Node.js, Fastify, PostgreSQL, Prisma, ORMs and schema migrations",
        },
        {
          k: "Architecture",
          v: "REST APIs, monorepos, front / back separation, Node.js / Fastify choices",
        },
        {
          k: "Deployment",
          v: "Docker, Docker Compose, VPS, Dokploy, Git / GitHub, environment variables",
        },
        {
          k: "Design",
          v: "Figma, Canva, Photoshop, InDesign, After Effects, Premiere, Blender (basics)",
        },
        {
          k: "AI & automation",
          v: "Claude, Codex, Cursor, Grok, MCP integrations, workflow automation",
        },
      ],
    },
    contact: {
      label: "04 / Contact",
      title: "An internship on your team?",
      body: "I’m looking for a 10–12 week internship in web development and interactive media. Drop me a line — I reply quickly.",
      email: "Get in touch",
      cv: "Download CV",
      github: "GitHub",
    },
    statue: {
      alt: "Drawing of Abdel seen from behind, sitting at his code screen",
    },
    consent: {
      title: "Cookies & preferences",
      body: "With your consent, I remember your preferences and measure the site’s audience, with no third-party service and no advertising. Refusing has no effect on your visit.",
      accept: "Accept all",
      refuse: "Refuse all",
      more: "Learn more",
      settings: "Cookie settings",
      customize: "Customize",
      save: "Save my choices",
      always: "Always on",
      necessary: {
        title: "Strictly necessary",
        text: "Your cookie choice, your theme and whether you have seen the intro this session.",
      },
      preferences: {
        title: "Preferences",
        text: "Remember your language and skip the intro, for 6 months.",
      },
      analytics: {
        title: "Audience measurement",
        text: "Pages viewed, time spent, device type, browser and referring site, with a random identifier. No IP address, on this server only, kept 13 months at most.",
      },
    },
    theme: { label: "Theme", light: "Light", dark: "Dark", system: "System" },
    pages: {
      projectCount: (n: number) => (n === 1 ? "1 project" : `${n} projects`),
      back: "All categories",
      empty: "No published projects in this category yet.",
      open: "Open project",
      all: "See all categories",
    },
  },
  ar: {
    meta: {
      title: "عبد الرحمن الخطيب — مطوّر ويب متكامل",
      description:
        "الملف المهني لعبد الرحمن الخطيب، طالب في شهادة BUT MMI (الوسائط المتعددة والإنترنت) في Meaux، فرنسا. تطوير ويب متكامل وتصميم واجهات. يبحث عن تدريب لمدة 10 إلى 12 أسبوعًا.",
    },
    ui: {
      skip: "انتقل إلى المحتوى",
      navLabel: "التنقّل الرئيسي",
      langLabel: "اللغة",
      menuOpen: "فتح القائمة",
      menuClose: "إغلاق القائمة",
      top: "العودة إلى الأعلى",
      legalNav: "معلومات قانونية",
      noTrackers: "0 أدوات تتبّع خارجية · 0 إعلانات",
    },
    nav: { work: "المشاريع", about: "نبذة عني", journey: "المسار", contact: "تواصل" },
    loader: {
      lines: [
        "مرحبًا.",
        "اسمي عبد الرحمن الخطيب.",
        "طالب في BUT MMI ومطوّر ويب متكامل — من البكسل إلى الخادم.",
      ],
      loading: "جارٍ تحميل الملف…",
      ready: "جاهز.",
      skip: "تخطَّ المقدّمة",
      counter: "تحميل",
    },
    hero: {
      status: "متاح · تدريب لمدة 10 إلى 12 أسبوعًا",
      title: ["مطوّر ويب متكامل.", "من البكسل إلى الخادم."],
      lede: "اسمي عبد الرحمن، طالب في السنة الثانية من شهادة BUT MMI في Meaux. أصمّم الواجهات على Figma، وأبرمجها بـ TypeScript، وأنشرها على الإنترنت بنفسي.",
      work: "تصفّح المشاريع",
      cv: "تحميل السيرة الذاتية",
    },
    work: {
      label: "01 / المشاريع",
      title: "ما قمت ببنائه.",
      school: "BUT MMI · IUT de Marne-la-Vallée",
      projects: [
        {
          title: "هذا الموقع — thefakeadam.fr",
          text: "مستودع أحادي (monorepo) بـ Bun: واجهة TanStack Start، وواجهة برمجية Fastify موثّقة بـ OpenAPI، وقاعدة بيانات PostgreSQL. بثلاث لغات، ومتوافق مع اللائحة العامة لحماية البيانات، ومنشور عبر Docker على خادم VPS باستخدام Dokploy.",
          stack: "TypeScript · Fastify · PostgreSQL · Docker",
          tag: "قيد الإنجاز",
        },
        {
          title: "نماذج واجهات للويب والجوال",
          text: "مسارات المستخدم والشبكات والمكوّنات، مصمَّمة على Figma قبل التطوير.",
          stack: "Figma",
          tag: "BUT MMI",
        },
        {
          title: "مواقع متجاوبة",
          text: "مواقع تتكيّف من شاشة الهاتف إلى الشاشات الكبيرة.",
          stack: "HTML5 · CSS3 · Bootstrap · JavaScript",
          tag: "BUT MMI",
        },
        {
          title: "دليل الهوية البصرية",
          text: "هوية بصرية متّسقة لمشروع جماعي: الألوان والخطوط وقواعد الاستخدام.",
          stack: "تصميم جرافيكي",
          tag: "BUT MMI",
        },
        {
          title: "الفيديو والموشن ديزاين",
          text: "محتوى فيديو ورسوم متحركة لمشاريع الدراسة.",
          stack: "After Effects · Premiere",
          tag: "BUT MMI",
        },
        {
          title: "إدارة المشاريع",
          text: "تخطيط مشروع جماعي، وإدارة اجتماعات الفريق في المشاريع المؤطَّرة، ومتابعة المهام وإصدارات الكود.",
          stack: "Git · GitHub",
          tag: "BUT MMI",
        },
      ],
    },
    about: {
      label: "02 / نبذة عني",
      title: "عبد الرحمن الخطيب.",
      aside: "عبد، اختصارًا.",
      body: "طالب في السنة الثانية من شهادة BUT في مهن الوسائط المتعددة والإنترنت، شغوف بتطوير الويب والتجارب التفاعلية. أحب أن أرافق المشروع من أول نموذج حتى إطلاقه على الإنترنت. وفي العمل الجماعي، أتولّى التخطيط وإدارة الاجتماعات ومتابعة الكود على GitHub.",
      facts: [
        { k: "اللغات", v: "العربية (اللغة الأم) · الفرنسية (بطلاقة) · الإنجليزية (شهادة كامبريدج)" },
        { k: "التنقّل", v: "Meaux (77) · رخصة قيادة" },
        { k: "الصفات", v: "مستقل · روح الفريق" },
        { k: "الهوايات", v: "القراءة · الموسيقى · الكتابة · السينما" },
      ],
      portraitAlt: "عبد الرحمن الخطيب بقميص أسود ويداه في جيبيه أمام جدار أسود محبَّب",
    },
    journey: {
      label: "03 / المسار",
      title: "التعليم والخبرات.",
      items: [
        {
          when: "2025 — حتى الآن · Meaux",
          title: "شهادة BUT في الوسائط المتعددة والإنترنت (MMI)",
          text: "IUT de Marne-la-Vallée، فرع Meaux. تطوير الويب، تصميم الواجهات، مشاريع جماعية مؤطَّرة.",
        },
        {
          when: "2024 — 2025 · Chartres",
          title: "أمين صندوق — Fournée de Bahar",
          text: "إدارة الصندوق والدفع، وتجهيز الطلبات وإعادة ملء الرفوف في أوقات الذروة، وخدمة سريعة مع الفريق.",
        },
        {
          when: "مهام متفرّقة",
          title: "عامل مؤقت — Adecco",
          text: "تنفيذ المهام وفق التعليمات والمواعيد، والتأقلم السريع مع كل بيئة عمل.",
        },
        {
          when: "2021 — 2024 · Chartres",
          title: "البكالوريا العامة — Lycée Fulbert",
          text: "تخصصات: علوم الحاسوب (NSI)، الأدب الإنجليزي، والعلوم الاقتصادية والاجتماعية. أسبوع اللغة العربية. حصلت عليها عام 2024.",
        },
      ],
    },
    skills: {
      label: "03.1 / المهارات",
      title: "صندوق الأدوات.",
      items: [
        {
          k: "الواجهة الأمامية",
          v: "HTML5 / CSS3، Bootstrap، التصميم المتجاوب، JavaScript وTypeScript (أساسيات)، Python (أساسيات)",
        },
        {
          k: "الواجهة الخلفية وقواعد البيانات",
          v: "Node.js، Fastify، PostgreSQL، Prisma، أدوات ORM وترحيل المخططات",
        },
        {
          k: "البنية",
          v: "واجهات REST، مستودع أحادي، فصل الواجهة الأمامية عن الخلفية، اختيار Node.js / Fastify",
        },
        {
          k: "النشر",
          v: "Docker، Docker Compose، خوادم VPS، Dokploy، Git / GitHub، متغيّرات البيئة",
        },
        {
          k: "التصميم",
          v: "Figma، Canva، Photoshop، InDesign، After Effects، Premiere، Blender (أساسيات)",
        },
        {
          k: "الذكاء الاصطناعي والأتمتة",
          v: "Claude، Codex، Cursor، Grok، التكامل عبر MCP، أتمتة سير العمل",
        },
      ],
    },
    contact: {
      label: "04 / تواصل",
      title: "تدريب في فريقكم؟",
      body: "أبحث عن تدريب لمدة 10 إلى 12 أسبوعًا في تطوير الويب والتجارب التفاعلية. راسلوني، وسأردّ بسرعة.",
      email: "تواصل معي",
      cv: "تحميل السيرة الذاتية",
      github: "GitHub",
    },
    statue: {
      alt: "رسم لعبد من الخلف، جالسًا أمام شاشة البرمجة",
    },
    consent: {
      title: "ملفات تعريف الارتباط والتفضيلات",
      body: "بموافقتك، أحفظ تفضيلاتك وأقيس زيارات الموقع، من دون أي خدمة خارجية ولا إعلانات. ولا يؤثّر الرفض على زيارتك.",
      accept: "قبول الكل",
      refuse: "رفض الكل",
      more: "اعرف المزيد",
      settings: "إدارة ملفات الارتباط",
      customize: "تخصيص",
      save: "حفظ اختياراتي",
      always: "مفعّل دائمًا",
      necessary: {
        title: "ضرورية تمامًا",
        text: "اختيارك لملفات الارتباط، والسمة التي اخترتها، ومشاهدتك للمقدّمة خلال الجلسة.",
      },
      preferences: {
        title: "التفضيلات",
        text: "حفظ لغتك وعدم إعادة تشغيل المقدّمة، لمدة 6 أشهر.",
      },
      analytics: {
        title: "قياس الزيارات",
        text: "الصفحات المعروضة، والوقت المستغرق، ونوع الجهاز، والمتصفح، والموقع المُحيل، مع معرّف عشوائي. بلا عنوان IP، على هذا الخادم فقط، ويُحتفظ بها 13 شهرًا كحد أقصى.",
      },
    },
    theme: { label: "السمة", light: "فاتح", dark: "داكن", system: "النظام" },
    pages: {
      projectCount: (n: number) => (n === 1 ? "مشروع واحد" : n === 2 ? "مشروعان" : `${n} مشاريع`),
      back: "كل الفئات",
      empty: "لا توجد مشاريع منشورة في هذه الفئة بعد.",
      open: "عرض المشروع",
      all: "عرض كل الفئات",
    },
  },
} as const satisfies Record<Locale, PortfolioCopy>;
