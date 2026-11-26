import type { Locale } from "./index";

export const legalPages = ["mentions", "privacy", "cookies"] as const;
export type LegalPage = (typeof legalPages)[number];

/** `{email}`, `{cnil}`, `{privacy}` and `{cookies}` in text are rendered as links. */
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
    updated: "Mise à jour : novembre 2026",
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
          p: "Ce portfolio ne contient ni formulaire, ni compte, ni outil de mesure d’audience, ni publicité. Les seules données traitées sont celles que vous choisissez de m’envoyer par e-mail, et les journaux techniques du serveur.",
        },
        { h: "Responsable du traitement" },
        { p: "Abdelrahman Al-Khatib, Meaux (77). Contact : {email}." },
        { h: "Données traitées et finalités" },
        {
          list: [
            "Votre e-mail : adresse, nom et contenu du message, utilisés uniquement pour vous répondre. Base légale : mesures précontractuelles prises à votre demande (art. 6.1.b du RGPD).",
            "Journaux du serveur : adresse IP, date, page demandée, navigateur. Utilisés pour faire fonctionner et sécuriser le site. Base légale : intérêt légitime (art. 6.1.f du RGPD).",
          ],
        },
        { h: "Durées de conservation" },
        {
          list: [
            "E-mails : 12 mois après notre dernier échange, puis suppression.",
            "Journaux du serveur : [DURÉE — à vérifier dans la configuration de l’hébergement].",
          ],
        },
        { h: "Destinataires et transferts" },
        {
          p: "Je suis le seul destinataire de vos messages. L’hébergeur agit comme sous-traitant pour les journaux techniques. Ma messagerie est fournie par Google (Gmail) : vos e-mails peuvent être stockés hors de l’Union européenne, dans le cadre des garanties prévues par le RGPD.",
        },
        { h: "Polices et ressources" },
        {
          p: "Les polices et les images sont servies depuis ce serveur. Aucune ressource n’est chargée depuis un service tiers pendant votre visite.",
        },
        { h: "Vos droits" },
        {
          p: "Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité. Écrivez à {email} ; je réponds sous un mois. Vous pouvez aussi adresser une réclamation à la {cnil}.",
        },
      ],
      cookies: [
        {
          p: "Ce portfolio ne dépose aucun cookie et n’utilise aucun traceur : ni mesure d’audience, ni publicité, ni contenu tiers intégré. Il n’y a donc aucun bandeau de consentement à afficher.",
        },
        { h: "Langue" },
        {
          p: "La langue est indiquée dans l’adresse de la page (/fr, /en, /ar). Elle n’est pas enregistrée dans un cookie.",
        },
        { h: "Évolution du site" },
        {
          p: "Si un traceur non essentiel était ajouté, il ne serait activé qu’après votre consentement, et cette page serait mise à jour. Voir aussi la page {privacy}.",
        },
      ],
    },
  },
  en: {
    label: "Legal information",
    back: "Back to portfolio",
    updated: "Updated: November 2026",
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
          p: "This portfolio has no forms, accounts, analytics or advertising. The only data processed is what you choose to send me by email, plus the server’s technical logs.",
        },
        { h: "Data controller" },
        { p: "Abdelrahman Al-Khatib, Meaux (77), France. Contact: {email}." },
        { h: "Data processed and purposes" },
        {
          list: [
            "Your email: address, name and message, used only to reply to you. Legal basis: steps taken at your request before a contract (GDPR art. 6.1.b).",
            "Server logs: IP address, date, requested page, browser. Used to run and secure the site. Legal basis: legitimate interest (GDPR art. 6.1.f).",
          ],
        },
        { h: "Retention" },
        {
          list: [
            "Emails: 12 months after our last exchange, then deleted.",
            "Server logs: [DURATION — check the hosting configuration].",
          ],
        },
        { h: "Recipients and transfers" },
        {
          p: "I am the only recipient of your messages. The host acts as a processor for technical logs. My mailbox is provided by Google (Gmail), so your emails may be stored outside the European Union under the safeguards set by the GDPR.",
        },
        { h: "Fonts and resources" },
        {
          p: "Fonts and images are served from this server. Nothing is loaded from a third-party service during your visit.",
        },
        { h: "Your rights" },
        {
          p: "You have the right to access, rectify, erase, restrict, object and port your data. Email {email}; I reply within one month. You can also lodge a complaint with the {cnil}.",
        },
      ],
      cookies: [
        {
          p: "This portfolio sets no cookies and uses no trackers: no analytics, no advertising, no embedded third-party content. That is why there is no consent banner.",
        },
        { h: "Language" },
        {
          p: "Your language is part of the page address (/fr, /en, /ar). It is not stored in a cookie.",
        },
        { h: "Future changes" },
        {
          p: "If a non-essential tracker were ever added, it would only run after your consent, and this page would be updated. See also the {privacy} page.",
        },
      ],
    },
  },
  ar: {
    label: "معلومات قانونية",
    back: "العودة إلى الملف",
    updated: "آخر تحديث: نوفمبر 2026",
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
          p: "لا يحتوي هذا الملف على نماذج أو حسابات أو أدوات لقياس الزيارات أو إعلانات. البيانات الوحيدة التي تُعالَج هي ما تختار إرساله إليّ بالبريد الإلكتروني، إضافةً إلى السجلات التقنية للخادم.",
        },
        { h: "المسؤول عن المعالجة" },
        { p: "عبد الرحمن الخطيب، Meaux (77)، فرنسا. للتواصل: {email}." },
        { h: "البيانات المعالَجة والغرض منها" },
        {
          list: [
            "رسالتك الإلكترونية: العنوان والاسم ومحتوى الرسالة، وتُستخدم فقط للرد عليك. الأساس القانوني: إجراءات سابقة للتعاقد بناءً على طلبك (المادة 6.1.ب من اللائحة العامة لحماية البيانات).",
            "سجلات الخادم: عنوان IP والتاريخ والصفحة المطلوبة والمتصفح. تُستخدم لتشغيل الموقع وتأمينه. الأساس القانوني: المصلحة المشروعة (المادة 6.1.و).",
          ],
        },
        { h: "مدة الاحتفاظ" },
        {
          list: [
            "الرسائل الإلكترونية: 12 شهرًا بعد آخر تواصل بيننا، ثم تُحذف.",
            "سجلات الخادم: [المدة — يجب التحقق منها في إعدادات الاستضافة].",
          ],
        },
        { h: "المستلمون ونقل البيانات" },
        {
          p: "أنا المستلم الوحيد لرسائلك. ويعمل المستضيف كمعالج للسجلات التقنية. بريدي الإلكتروني مقدَّم من Google (Gmail)، لذا قد تُخزَّن رسائلك خارج الاتحاد الأوروبي ضمن الضمانات التي تنص عليها اللائحة.",
        },
        { h: "الخطوط والموارد" },
        { p: "تُقدَّم الخطوط والصور من هذا الخادم. ولا يُحمَّل أي شيء من خدمة خارجية أثناء زيارتك." },
        { h: "حقوقك" },
        {
          p: "يحق لك الاطلاع على بياناتك وتصحيحها ومحوها وتقييد معالجتها والاعتراض عليها ونقلها. راسلني على {email}، وسأرد خلال شهر. ويمكنك أيضًا تقديم شكوى إلى {cnil}.",
        },
      ],
      cookies: [
        {
          p: "لا يضع هذا الملف أي ملفات تعريف ارتباط ولا يستخدم أي أدوات تتبّع: لا قياس للزيارات، ولا إعلانات، ولا محتوى خارجي مدمج. لذلك لا توجد نافذة موافقة.",
        },
        { h: "اللغة" },
        { p: "تظهر لغتك في عنوان الصفحة (/fr، /en، /ar)، ولا تُحفظ في ملف تعريف ارتباط." },
        { h: "التغييرات المستقبلية" },
        {
          p: "إذا أُضيفت يومًا أداة تتبّع غير ضرورية، فلن تعمل إلا بعد موافقتك، وستُحدَّث هذه الصفحة. راجع أيضًا صفحة {privacy}.",
        },
      ],
    },
  },
} as const satisfies Record<Locale, LegalCopy>;
