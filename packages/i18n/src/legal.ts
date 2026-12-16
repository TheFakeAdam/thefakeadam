import type { Locale } from "./index";

export const legalPages = ["mentions", "privacy", "cookies"] as const;
export type LegalPage = (typeof legalPages)[number];

/** `{email}`, `{cnil}`, `{privacy}`, `{cookies}` render as links; `{settings}` as the button that reopens the consent banner. */
export type LegalBlock = { h: string } | { p: string } | { list: readonly string[] };

type LegalCopy = {
  label: string;
  back: string;
  updated: string;
  prevails?: string;
  titles: Record<LegalPage, string>;
  pages: Record<LegalPage, readonly LegalBlock[]>;
};

export const legal = {
  fr: {
    label: "Informations légales",
    back: "Retour au portfolio",
    updated: "Mise à jour : décembre 2026",
    titles: { mentions: "Mentions légales", privacy: "Confidentialité", cookies: "Cookies" },
    pages: {
      mentions: [
        {
          p: "Éditeur du site : Abdelrahman Al-Khatib, étudiant en BUT Métiers du Multimédia et de l’Internet, Meaux (77).",
        },
        { p: "Contact : {email}." },
        { p: "Directeur de la publication : Abdelrahman Al-Khatib." },
        { h: "Hébergement" },
        {
          p: "[HÉBERGEUR — raison sociale, adresse, téléphone]. Le site est déployé sur un serveur privé virtuel administré avec Dokploy.",
        },
        { h: "Propriété intellectuelle" },
        {
          p: "Les textes, créations et éléments visuels de ce portfolio appartiennent à leur auteur, sauf mention contraire. Toute réutilisation nécessite son accord préalable.",
        },
      ],
      privacy: [
        {
          p: "Ce portfolio ne contient ni formulaire, ni compte, ni outil de mesure d’audience, ni publicité. Les seules données traitées sont celles que vous choisissez de m’envoyer par e-mail, les journaux techniques du serveur et, si vous les acceptez, vos préférences d’affichage.",
        },
        { h: "Responsable du traitement" },
        { p: "Abdelrahman Al-Khatib, Meaux (77). Contact : {email}." },
        { h: "Données traitées et finalités" },
        {
          list: [
            "Votre e-mail : adresse, nom et contenu du message, utilisés uniquement pour vous répondre. Base légale : mesures précontractuelles prises à votre demande (art. 6.1.b du RGPD).",
            "Journaux du serveur : adresse IP, date, page demandée, navigateur. Utilisés pour faire fonctionner et sécuriser le site. Base légale : intérêt légitime (art. 6.1.f du RGPD).",
            "Préférences, si vous les acceptez : langue choisie et intro déjà vue, enregistrées dans votre navigateur (voir {cookies}). Base légale : votre consentement (art. 6.1.a du RGPD et art. 82 de la loi Informatique et Libertés).",
          ],
        },
        {
          p: "M’écrire est facultatif : aucune donnée n’est exigée pour consulter le site. Aucune décision automatisée ni aucun profilage n’est réalisé.",
        },
        { h: "Durées de conservation" },
        {
          list: [
            "E-mails : 12 mois après notre dernier échange, puis suppression.",
            "Journaux du serveur : [DURÉE — à vérifier dans la configuration de l’hébergement].",
            "Choix de cookies et préférences : 6 mois, puis votre choix vous est redemandé.",
          ],
        },
        { h: "Destinataires et transferts" },
        {
          p: "Je suis le seul destinataire de vos messages. L’hébergeur agit comme sous-traitant pour les journaux techniques. Ma messagerie est fournie par Google (Gmail) : vos e-mails peuvent être stockés aux États-Unis. Google adhère au Data Privacy Framework UE–États-Unis, reconnu par la décision d’adéquation de la Commission européenne du 10 juillet 2023.",
        },
        { h: "Polices et ressources" },
        {
          p: "Les polices et les images sont servies depuis ce serveur. Aucune ressource n’est chargée depuis un service tiers pendant votre visite.",
        },
        { h: "Liens externes" },
        {
          p: "Le lien GitHub ouvre un site tiers, soumis à sa propre politique de confidentialité. Le lien e-mail ouvre votre propre messagerie. L’adresse complète des pages de ce site n’est pas transmise aux sites tiers.",
        },
        { h: "Sécurité" },
        {
          p: "Le site est servi en HTTPS avec des en-têtes de sécurité stricts, et ne collecte que le strict nécessaire (protection des données dès la conception, art. 25 et 32 du RGPD).",
        },
        { h: "Vos droits" },
        {
          p: "Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité, ainsi que du droit de définir des directives sur le sort de vos données après votre décès (art. 85 de la loi Informatique et Libertés). Vous pouvez retirer votre consentement à tout moment : {settings}. Pour le reste, écrivez à {email} ; je réponds sous un mois. Vous pouvez aussi adresser une réclamation à la {cnil}.",
        },
      ],
      cookies: [
        {
          p: "Ce portfolio n’utilise aucun traceur de mesure d’audience, de publicité ou de réseau social, et n’intègre aucun contenu tiers. Il n’enregistre dans votre navigateur que ce qui est listé ci-dessous.",
        },
        { h: "Strictement nécessaires (sans consentement)" },
        {
          list: [
            "consent — cookie qui mémorise votre choix (accepté ou refusé), pour ne pas vous le redemander à chaque page. Durée : 6 mois.",
            "intro — stockage de session qui évite de rejouer l’intro pendant votre visite. Effacé à la fermeture de l’onglet.",
          ],
        },
        { h: "Préférences (seulement si vous acceptez)" },
        {
          list: [
            "lang — cookie qui mémorise votre langue, pour vous ramener sur /fr, /en ou /ar à votre retour. Durée : 6 mois.",
            "intro — cookie qui évite de rejouer l’intro lors de vos prochaines visites. Durée : 6 mois.",
          ],
        },
        { h: "Votre choix" },
        {
          p: "Accepter et refuser se font en un clic, avec des boutons identiques, et refuser n’a aucune conséquence sur votre visite. Tant que vous n’avez pas choisi, rien d’optionnel n’est enregistré. Votre choix est conservé 6 mois, puis vous est redemandé.",
        },
        {
          p: "Vous pouvez changer d’avis ou retirer votre consentement à tout moment : {settings}. Les cookies de préférence sont alors supprimés. Vous pouvez aussi effacer ces données depuis les réglages de votre navigateur. Voir aussi la page {privacy}.",
        },
      ],
    },
  },
  en: {
    label: "Legal information",
    back: "Back to portfolio",
    updated: "Updated: December 2026",
    prevails: "This translation is provided for convenience. The French version prevails.",
    titles: { mentions: "Legal notice", privacy: "Privacy", cookies: "Cookies" },
    pages: {
      mentions: [
        {
          p: "Site publisher: Abdelrahman Al-Khatib, student in the BUT Multimedia and Internet programme, Meaux (77), France.",
        },
        { p: "Contact: {email}." },
        { p: "Publication director: Abdelrahman Al-Khatib." },
        { h: "Hosting" },
        {
          p: "[HOST — company name, address, phone]. The site runs on a virtual private server managed with Dokploy.",
        },
        { h: "Intellectual property" },
        {
          p: "The text, creative work and visuals of this portfolio belong to their author unless stated otherwise. Any reuse requires prior permission.",
        },
      ],
      privacy: [
        {
          p: "This portfolio has no forms, accounts, analytics or advertising. The only data processed is what you choose to send me by email, the server’s technical logs and, if you accept them, your display preferences.",
        },
        { h: "Data controller" },
        { p: "Abdelrahman Al-Khatib, Meaux (77), France. Contact: {email}." },
        { h: "Data processed and purposes" },
        {
          list: [
            "Your email: address, name and message, used only to reply to you. Legal basis: steps taken at your request before a contract (GDPR art. 6.1.b).",
            "Server logs: IP address, date, requested page, browser. Used to run and secure the site. Legal basis: legitimate interest (GDPR art. 6.1.f).",
            "Preferences, if you accept them: chosen language and whether you have seen the intro, stored in your browser (see {cookies}). Legal basis: your consent (GDPR art. 6.1.a and art. 82 of the French Data Protection Act).",
          ],
        },
        {
          p: "Writing to me is optional: no data is required to browse the site. No automated decision-making or profiling takes place.",
        },
        { h: "Retention" },
        {
          list: [
            "Emails: 12 months after our last exchange, then deleted.",
            "Server logs: [DURATION — check the hosting configuration].",
            "Cookie choice and preferences: 6 months, then you are asked again.",
          ],
        },
        { h: "Recipients and transfers" },
        {
          p: "I am the only recipient of your messages. The host acts as a processor for technical logs. My mailbox is provided by Google (Gmail), so your emails may be stored in the United States. Google is certified under the EU–US Data Privacy Framework, recognised by the European Commission’s adequacy decision of 10 July 2023.",
        },
        { h: "Fonts and resources" },
        {
          p: "Fonts and images are served from this server. Nothing is loaded from a third-party service during your visit.",
        },
        { h: "External links" },
        {
          p: "The GitHub link opens a third-party site with its own privacy policy. The email link opens your own mail app. The full address of this site’s pages is not passed on to third-party sites.",
        },
        { h: "Security" },
        {
          p: "The site is served over HTTPS with strict security headers and collects only what it strictly needs (data protection by design, GDPR art. 25 and 32).",
        },
        { h: "Your rights" },
        {
          p: "You have the right to access, rectify, erase, restrict, object and port your data, and to set instructions for what happens to your data after your death (art. 85 of the French Data Protection Act). You can withdraw your consent at any time: {settings}. For anything else, email {email}; I reply within one month. You can also lodge a complaint with the {cnil}.",
        },
      ],
      cookies: [
        {
          p: "This portfolio uses no analytics, advertising or social media trackers, and embeds no third-party content. It only stores what is listed below in your browser.",
        },
        { h: "Strictly necessary (no consent needed)" },
        {
          list: [
            "consent — cookie that remembers your choice (accepted or refused), so you are not asked on every page. Lifetime: 6 months.",
            "intro — session storage that stops the intro from replaying during your visit. Cleared when you close the tab.",
          ],
        },
        { h: "Preferences (only if you accept)" },
        {
          list: [
            "lang — cookie that remembers your language, to bring you back to /fr, /en or /ar on your next visit. Lifetime: 6 months.",
            "intro — cookie that stops the intro from replaying on your next visits. Lifetime: 6 months.",
          ],
        },
        { h: "Your choice" },
        {
          p: "Accepting and refusing each take one click, with identical buttons, and refusing has no effect on your visit. Until you choose, nothing optional is stored. Your choice is kept for 6 months, then you are asked again.",
        },
        {
          p: "You can change your mind or withdraw your consent at any time: {settings}. The preference cookies are then deleted. You can also clear this data in your browser settings. See also the {privacy} page.",
        },
      ],
    },
  },
  ar: {
    label: "معلومات قانونية",
    back: "العودة إلى الملف",
    updated: "آخر تحديث: ديسمبر 2026",
    prevails: "هذه الترجمة للتيسير فقط، والنسخة الفرنسية هي المعتمدة.",
    titles: { mentions: "الإشعار القانوني", privacy: "الخصوصية", cookies: "ملفات تعريف الارتباط" },
    pages: {
      mentions: [
        {
          p: "ناشر الموقع: عبد الرحمن الخطيب، طالب في شهادة BUT للوسائط المتعددة والإنترنت، Meaux (77)، فرنسا.",
        },
        { p: "للتواصل: {email}." },
        { p: "مدير النشر: عبد الرحمن الخطيب." },
        { h: "الاستضافة" },
        {
          p: "[المستضيف — الاسم التجاري، العنوان، الهاتف]. يعمل الموقع على خادم افتراضي خاص يُدار باستخدام Dokploy.",
        },
        { h: "الملكية الفكرية" },
        {
          p: "النصوص والأعمال الإبداعية والعناصر البصرية في هذا الملف ملك لصاحبها ما لم يُذكر خلاف ذلك. وأي إعادة استخدام تتطلب إذنًا مسبقًا.",
        },
      ],
      privacy: [
        {
          p: "لا يحتوي هذا الملف على نماذج أو حسابات أو أدوات لقياس الزيارات أو إعلانات. البيانات الوحيدة التي تُعالَج هي ما تختار إرساله إليّ بالبريد الإلكتروني، والسجلات التقنية للخادم، وتفضيلات العرض إذا وافقت عليها.",
        },
        { h: "المسؤول عن المعالجة" },
        { p: "عبد الرحمن الخطيب، Meaux (77)، فرنسا. للتواصل: {email}." },
        { h: "البيانات المعالَجة والغرض منها" },
        {
          list: [
            "رسالتك الإلكترونية: العنوان والاسم ومحتوى الرسالة، وتُستخدم فقط للرد عليك. الأساس القانوني: إجراءات سابقة للتعاقد بناءً على طلبك (المادة 6.1.ب من اللائحة العامة لحماية البيانات).",
            "سجلات الخادم: عنوان IP والتاريخ والصفحة المطلوبة والمتصفح. تُستخدم لتشغيل الموقع وتأمينه. الأساس القانوني: المصلحة المشروعة (المادة 6.1.و).",
            "التفضيلات، إذا وافقت عليها: اللغة المختارة وما إذا كنت قد شاهدت المقدّمة، وتُحفظ في متصفحك (راجع {cookies}). الأساس القانوني: موافقتك (المادة 6.1.أ من اللائحة والمادة 82 من قانون المعلوماتية والحريات الفرنسي).",
          ],
        },
        {
          p: "مراسلتي اختيارية: لا يلزم تقديم أي بيانات لتصفّح الموقع. ولا يُتخذ أي قرار آلي ولا يُجرى أي تنميط.",
        },
        { h: "مدة الاحتفاظ" },
        {
          list: [
            "الرسائل الإلكترونية: 12 شهرًا بعد آخر تواصل بيننا، ثم تُحذف.",
            "سجلات الخادم: [المدة — يجب التحقق منها في إعدادات الاستضافة].",
            "اختيار ملفات الارتباط والتفضيلات: 6 أشهر، ثم يُطلب منك الاختيار من جديد.",
          ],
        },
        { h: "المستلمون ونقل البيانات" },
        {
          p: "أنا المستلم الوحيد لرسائلك. ويعمل المستضيف كمعالج للسجلات التقنية. بريدي الإلكتروني مقدَّم من Google (Gmail)، لذا قد تُخزَّن رسائلك في الولايات المتحدة. وGoogle منضمّة إلى إطار خصوصية البيانات بين الاتحاد الأوروبي والولايات المتحدة، المعترف به بقرار الملاءمة الصادر عن المفوضية الأوروبية في 10 يوليو 2023.",
        },
        { h: "الخطوط والموارد" },
        { p: "تُقدَّم الخطوط والصور من هذا الخادم. ولا يُحمَّل أي شيء من خدمة خارجية أثناء زيارتك." },
        { h: "الروابط الخارجية" },
        {
          p: "يفتح رابط GitHub موقعًا خارجيًا له سياسة خصوصية خاصة به. ويفتح رابط البريد تطبيق البريد لديك. ولا يُرسَل العنوان الكامل لصفحات هذا الموقع إلى المواقع الخارجية.",
        },
        { h: "الأمان" },
        {
          p: "يُقدَّم الموقع عبر HTTPS مع ترويسات أمان صارمة، ولا يجمع إلا الحد الأدنى الضروري (حماية البيانات منذ التصميم، المادتان 25 و32 من اللائحة).",
        },
        { h: "حقوقك" },
        {
          p: "يحق لك الاطلاع على بياناتك وتصحيحها ومحوها وتقييد معالجتها والاعتراض عليها ونقلها، وتحديد توجيهات بشأن مصير بياناتك بعد وفاتك (المادة 85 من قانون المعلوماتية والحريات). ويمكنك سحب موافقتك في أي وقت: {settings}. ولغير ذلك راسلني على {email}، وسأرد خلال شهر. ويمكنك أيضًا تقديم شكوى إلى {cnil}.",
        },
      ],
      cookies: [
        {
          p: "لا يستخدم هذا الملف أي أدوات تتبّع لقياس الزيارات أو للإعلانات أو لشبكات التواصل، ولا يدمج أي محتوى خارجي. ولا يحفظ في متصفحك إلا ما هو مذكور أدناه.",
        },
        { h: "ضرورية تمامًا (من دون موافقة)" },
        {
          list: [
            "consent — ملف ارتباط يحفظ اختيارك (قبول أو رفض) حتى لا يُطلب منك في كل صفحة. المدة: 6 أشهر.",
            "intro — تخزين للجلسة يمنع إعادة تشغيل المقدّمة أثناء زيارتك. يُحذف عند إغلاق التبويب.",
          ],
        },
        { h: "التفضيلات (فقط إذا وافقت)" },
        {
          list: [
            "lang — ملف ارتباط يحفظ لغتك ليعيدك إلى /fr أو /en أو /ar عند عودتك. المدة: 6 أشهر.",
            "intro — ملف ارتباط يمنع إعادة تشغيل المقدّمة في زياراتك القادمة. المدة: 6 أشهر.",
          ],
        },
        { h: "اختيارك" },
        {
          p: "القبول والرفض بنقرة واحدة وبزرّين متطابقين، ولا يؤثّر الرفض على زيارتك. وما دمت لم تختر، لا يُحفظ أي شيء اختياري. ويُحتفظ باختيارك 6 أشهر، ثم يُطلب منك من جديد.",
        },
        {
          p: "يمكنك تغيير رأيك أو سحب موافقتك في أي وقت: {settings}. وعندها تُحذف ملفات التفضيلات. ويمكنك أيضًا حذف هذه البيانات من إعدادات متصفحك. راجع أيضًا صفحة {privacy}.",
        },
      ],
    },
  },
} as const satisfies Record<Locale, LegalCopy>;
