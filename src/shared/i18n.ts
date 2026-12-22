import type { CategoryId, Lang, LocalizedText, TrustPageId } from './types.ts';

export const LANGUAGES: { code: Lang; label: string; nativeName: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'en', label: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'fr', label: 'FR', nativeName: 'Français', dir: 'ltr' },
  { code: 'es', label: 'ES', nativeName: 'Español', dir: 'ltr' },
  { code: 'de', label: 'DE', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'ar', label: 'AR', nativeName: 'العربية', dir: 'rtl' },
];

export const SUPPORTED_LANGS: Lang[] = ['en', 'fr', 'es', 'de', 'ar'];

export function isValidLang(val: string | undefined): val is Lang {
  return SUPPORTED_LANGS.includes(val as Lang);
}

export function getLangDir(lang: Lang): 'ltr' | 'rtl' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

export function tText(obj: LocalizedText, lang: Lang): string {
  return obj[lang] || obj.en;
}

export const CATEGORY_LABELS: Record<CategoryId, { label: LocalizedText; shortLabel: LocalizedText; description: LocalizedText }> = {
  financial: {
    label: {
      en: 'Financial',
      fr: 'Finance',
      es: 'Finanzas',
      de: 'Finanzen',
      ar: 'المالية',
    },
    shortLabel: {
      en: 'Financial',
      fr: 'Finance',
      es: 'Finanzas',
      de: 'Finanzen',
      ar: 'المالية',
    },
    description: {
      en: 'Mortgages, loans, investments, retirement, taxes, and business margins.',
      fr: 'Prêts immobiliers, crédits, investissements, retraite, impôts et marges.',
      es: 'Hipotecas, préstamos, inversiones, jubilación, impuestos y márgenes.',
      de: 'Hypotheken, Kredite, Geldanlagen, Rente, Steuern und Margen.',
      ar: 'الرهن العقاري، القروض، الاستثمار، التقاعد، الضرائب والربحية.',
    },
  },
  health: {
    label: {
      en: 'Health & Fitness',
      fr: 'Santé & Forme',
      es: 'Salud y Fitness',
      de: 'Gesundheit & Fitness',
      ar: 'الصحة واللياقة',
    },
    shortLabel: {
      en: 'Health',
      fr: 'Santé',
      es: 'Salud',
      de: 'Gesundheit',
      ar: 'الصحة',
    },
    description: {
      en: 'BMI, calories, macros, metabolism, running pace, and wellness goals.',
      fr: 'IMC, calories, macros, métabolisme, allure et objectifs bien-être.',
      es: 'IMC, calorías, macros, metabolismo, ritmo y metas de bienestar.',
      de: 'BMI, Kalorien, Makros, Stoffwechsel, Lauftempo und Fitnessziele.',
      ar: 'مؤشر الكتلة، السعرات، المغذيات، الأيض، سرعة الجري والصحة.',
    },
  },
  math: {
    label: {
      en: 'Math',
      fr: 'Maths',
      es: 'Matemáticas',
      de: 'Mathematik',
      ar: 'الرياضيات',
    },
    shortLabel: {
      en: 'Math',
      fr: 'Maths',
      es: 'Mates',
      de: 'Mathe',
      ar: 'الرياضيات',
    },
    description: {
      en: 'Scientific arithmetic, algebra, geometry, probability, and statistics.',
      fr: 'Calcul scientifique, algèbre, géométrie, probabilités et statistiques.',
      es: 'Cálculo científico, álgebra, geometría, probabilidad y estadística.',
      de: 'Wissenschaftliches Rechnen, Algebra, Geometrie und Statistik.',
      ar: 'الحساب العلمي، الجبر، الهندسة، الاحتمالات والإحصاء.',
    },
  },
  everyday: {
    label: {
      en: 'Everyday & Other',
      fr: 'Quotidien & Utiles',
      es: 'Diario y Otros',
      de: 'Alltag & Tools',
      ar: 'أدوات يومية',
    },
    shortLabel: {
      en: 'Everyday',
      fr: 'Quotidien',
      es: 'Diario',
      de: 'Alltag',
      ar: 'يومية',
    },
    description: {
      en: 'Dates, time, grades, construction, electronics, network, and unit converters.',
      fr: 'Dates, temps, notes, construction, électricité, réseau et conversions.',
      es: 'Fechas, tiempo, notas, construcción, electricidad, redes y conversiones.',
      de: 'Datum, Zeit, Noten, Bau, Elektronik, Netzwerk und Umrechner.',
      ar: 'التواريخ، الوقت، الدرجات، البناء، الكهرباء، الشبكات والتحويلات.',
    },
  },
};

export interface UiStrings {
  siteTagline: string;
  allTools: string;
  scientific: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  clearSearch: string;
  popular: string;
  recentlyOpened: string;
  browseHeading: string;
  toolsReady: (count: number) => string;
  allTab: string;
  openCalculator: string;
  openBtn: string;
  noMatches: (query: string) => string;
  noMatchesHint: string;
  moreIn: (cat: string) => string;
  viewAllIn: (cat: string) => string;
  formulaHeading: string;
  faqHeading: string;
  footerNote: string;
  trustLinks: Record<TrustPageId, string>;
  homeLink: string;
  showAllTools: string;
  showLess: string;
  inputsHeading: string;
  resultHeading: string;
  breakdownHeading: string;
  contact: {
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    sendButton: string;
    sending: string;
    successTitle: string;
    successBody: string;
    sendAnother: string;
    errorGeneric: string;
    validationError: string;
  };
  seoHomeTitle: string;
  seoHomeDesc: string;
}

export const UI: Record<Lang, UiStrings> = {
  en: {
    siteTagline: 'Free Online Calculators',
    allTools: 'All Tools',
    scientific: 'Scientific',
    heroEyebrow: 'Financial · Health & Fitness · Math · Everyday',
    heroTitle: 'Clear calculators for everyday decisions',
    heroSubtitle:
      'Over 110 fast, accurate calculators for loans, health, math, construction, and conversions—organized cleanly with zero clutter.',
    searchPlaceholder: 'Search mortgage, BMI, ROI, subnet, concrete, age...',
    clearSearch: 'Clear search',
    popular: 'Popular:',
    recentlyOpened: 'Recently opened',
    browseHeading: 'Browse all calculators',
    toolsReady: (c) => `${c} ${c === 1 ? 'calculator' : 'calculators'} ready to use`,
    allTab: 'All',
    openCalculator: 'Open calculator',
    openBtn: 'Open',
    noMatches: (q) => `No calculators match "${q}"`,
    noMatchesHint: 'Try searching for mortgage, calorie, percentage, loan, or unit.',
    moreIn: (cat) => `More in ${cat}`,
    viewAllIn: (cat) => `View all ${cat}`,
    formulaHeading: 'How this calculation works',
    faqHeading: 'Frequently asked questions',
    footerNote: 'All calculations run instantaneously in your browser.',
    trustLinks: {
      about: 'About Us',
      privacy: 'Privacy Policy',
      terms: 'Terms of Use',
      contact: 'Contact Us',
    },
    homeLink: 'Home',
    showAllTools: 'Show all',
    showLess: 'Show less',
    inputsHeading: 'Inputs',
    resultHeading: 'Result',
    breakdownHeading: 'Breakdown',
    contact: {
      nameLabel: 'Full name',
      namePlaceholder: 'Your name',
      emailLabel: 'Email address',
      emailPlaceholder: 'you@example.com',
      subjectLabel: 'Subject',
      subjectPlaceholder: 'Calculator feedback, suggestion, or question',
      messageLabel: 'Message',
      messagePlaceholder: 'Write your message here...',
      sendButton: 'Send message',
      sending: 'Sending...',
      successTitle: 'Message received',
      successBody: 'Thank you for reaching out. Your message has been saved and our team will review it shortly.',
      sendAnother: 'Send another message',
      errorGeneric: 'Unable to send your message right now. Please try again in a moment.',
      validationError: 'Please fill in your name, a valid email address, and a message.',
    },
    seoHomeTitle: 'calculator — 110+ Free Online Calculators (Finance, Health, Math)',
    seoHomeDesc:
      'Use over 110 free, accurate online calculators for mortgage, loans, compound interest, BMI, calories, algebra, geometry, dates, and unit conversions.',
  },
  fr: {
    siteTagline: 'Calculatrices en ligne gratuites',
    allTools: 'Tous les outils',
    scientific: 'Scientifique',
    heroEyebrow: 'Finance · Santé & Forme · Maths · Quotidien',
    heroTitle: 'Des calculatrices claires pour chaque décision',
    heroSubtitle:
      'Plus de 110 calculatrices rapides et précises pour les prêts, la santé, les maths, la construction et les conversions — sans encombrement.',
    searchPlaceholder: 'Rechercher prêt, IMC, pourcentage, ROI, âge...',
    clearSearch: 'Effacer',
    popular: 'Populaires :',
    recentlyOpened: 'Récemment utilisés',
    browseHeading: 'Parcourir toutes les calculatrices',
    toolsReady: (c) => `${c} ${c === 1 ? 'outil prêt' : 'outils prêts'} à utiliser`,
    allTab: 'Tous',
    openCalculator: 'Ouvrir',
    openBtn: 'Ouvrir',
    noMatches: (q) => `Aucun résultat pour « ${q} »`,
    noMatchesHint: 'Essayez : crédit, calorie, fraction, prêt ou conversion.',
    moreIn: (cat) => `Autres outils en ${cat}`,
    viewAllIn: (cat) => `Voir tout en ${cat}`,
    formulaHeading: 'Comment fonctionne ce calcul',
    faqHeading: 'Questions fréquentes',
    footerNote: 'Tous les calculs sont exécutés instantanément dans votre navigateur.',
    trustLinks: {
      about: 'À propos',
      privacy: 'Confidentialité',
      terms: 'Conditions',
      contact: 'Contact',
    },
    homeLink: 'Accueil',
    showAllTools: 'Tout afficher',
    showLess: 'Réduire',
    inputsHeading: 'Paramètres',
    resultHeading: 'Résultat',
    breakdownHeading: 'Détail',
    contact: {
      nameLabel: 'Nom complet',
      namePlaceholder: 'Votre nom',
      emailLabel: 'Adresse e-mail',
      emailPlaceholder: 'vous@exemple.com',
      subjectLabel: 'Objet',
      subjectPlaceholder: 'Suggestion, remarque ou question',
      messageLabel: 'Message',
      messagePlaceholder: 'Écrivez votre message ici...',
      sendButton: 'Envoyer le message',
      sending: 'Envoi...',
      successTitle: 'Message bien reçu',
      successBody: 'Merci de nous avoir contactés. Votre message a été enregistré.',
      sendAnother: 'Envoyer un autre message',
      errorGeneric: 'Impossible d’envoyer le message pour le moment. Réessayez plus tard.',
      validationError: 'Veuillez remplir votre nom, un e-mail valide et votre message.',
    },
    seoHomeTitle: 'calculator — 110+ Calculatrices en ligne gratuites',
    seoHomeDesc:
      'Accédez à plus de 110 calculatrices gratuites : prêt immobilier, intérêts composés, IMC, calories, maths, dates et conversions d’unités.',
  },
  es: {
    siteTagline: 'Calculadoras online gratis',
    allTools: 'Herramientas',
    scientific: 'Científica',
    heroEyebrow: 'Finanzas · Salud y Fitness · Matemáticas · Diario',
    heroTitle: 'Calculadoras claras para decisiones diarias',
    heroSubtitle:
      'Más de 110 calculadoras rápidas y precisas para préstamos, salud, matemáticas, construcción y conversiones, sin distracciones.',
    searchPlaceholder: 'Buscar hipoteca, IMC, porcentaje, edad, interés...',
    clearSearch: 'Limpiar',
    popular: 'Populares:',
    recentlyOpened: 'Abiertos recientemente',
    browseHeading: 'Explorar todas las calculadoras',
    toolsReady: (c) => `${c} ${c === 1 ? 'herramienta lista' : 'herramientas listas'}`,
    allTab: 'Todas',
    openCalculator: 'Abrir calculadora',
    openBtn: 'Abrir',
    noMatches: (q) => `No hay resultados para "${q}"`,
    noMatchesHint: 'Prueba con hipoteca, calorías, fracción, préstamo o unidades.',
    moreIn: (cat) => `Más en ${cat}`,
    viewAllIn: (cat) => `Ver todo en ${cat}`,
    formulaHeading: 'Cómo funciona este cálculo',
    faqHeading: 'Preguntas frecuentes',
    footerNote: 'Todos los cálculos se ejecutan al instante en tu navegador.',
    trustLinks: {
      about: 'Nosotros',
      privacy: 'Privacidad',
      terms: 'Términos',
      contact: 'Contacto',
    },
    homeLink: 'Inicio',
    showAllTools: 'Mostrar todo',
    showLess: 'Ver menos',
    inputsHeading: 'Datos',
    resultHeading: 'Resultado',
    breakdownHeading: 'Desglose',
    contact: {
      nameLabel: 'Nombre completo',
      namePlaceholder: 'Tu nombre',
      emailLabel: 'Correo electrónico',
      emailPlaceholder: 'tu@ejemplo.com',
      subjectLabel: 'Asunto',
      subjectPlaceholder: 'Sugerencia, error o consulta',
      messageLabel: 'Mensaje',
      messagePlaceholder: 'Escribe tu mensaje aquí...',
      sendButton: 'Enviar mensaje',
      sending: 'Enviando...',
      successTitle: 'Mensaje recibido',
      successBody: 'Gracias por escribirnos. Tu mensaje se guardó correctamente.',
      sendAnother: 'Enviar otro mensaje',
      errorGeneric: 'No se pudo enviar el mensaje en este momento. Inténtalo de nuevo.',
      validationError: 'Completa tu nombre, un correo válido y un mensaje.',
    },
    seoHomeTitle: 'calculator — 110+ Calculadoras online gratuitas',
    seoHomeDesc:
      'Más de 110 calculadoras gratuitas de hipotecas, préstamos, IMC, calorías, matemáticas, fechas y conversión de unidades.',
  },
  de: {
    siteTagline: 'Kostenlose Online-Rechner',
    allTools: 'Alle Tools',
    scientific: 'Wissenschaftlich',
    heroEyebrow: 'Finanzen · Gesundheit · Mathematik · Alltag',
    heroTitle: 'Klare Rechner für kluge Alltagsentscheidungen',
    heroSubtitle:
      'Über 110 schnelle, präzise Rechner für Kredite, Gesundheit, Mathematik, Bauprojekte und Umrechnungen — übersichtlich und ohne Ballast.',
    searchPlaceholder: 'Suche Hypothek, BMI, Prozent, Zinsen, Alter...',
    clearSearch: 'Löschen',
    popular: 'Beliebt:',
    recentlyOpened: 'Zuletzt geöffnet',
    browseHeading: 'Alle Rechner durchsuchen',
    toolsReady: (c) => `${c} ${c === 1 ? 'Rechner bereit' : 'Rechner bereit'}`,
    allTab: 'Alle',
    openCalculator: 'Rechner öffnen',
    openBtn: 'Öffnen',
    noMatches: (q) => `Keine Treffer für „${q}“`,
    noMatchesHint: 'Versuche Kredit, Kalorien, Bruch, Prozent oder Einheiten.',
    moreIn: (cat) => `Mehr in ${cat}`,
    viewAllIn: (cat) => `Alle in ${cat}`,
    formulaHeading: 'So funktioniert diese Berechnung',
    faqHeading: 'Häufig gestellte Fragen',
    footerNote: 'Alle Berechnungen laufen sofort direkt in Ihrem Browser.',
    trustLinks: {
      about: 'Über uns',
      privacy: 'Datenschutz',
      terms: 'Bedingungen',
      contact: 'Kontakt',
    },
    homeLink: 'Start',
    showAllTools: 'Alle zeigen',
    showLess: 'Weniger zeigen',
    inputsHeading: 'Eingaben',
    resultHeading: 'Ergebnis',
    breakdownHeading: 'Aufschlüsselung',
    contact: {
      nameLabel: 'Vollständiger Name',
      namePlaceholder: 'Ihr Name',
      emailLabel: 'E-Mail-Adresse',
      emailPlaceholder: 'sie@beispiel.de',
      subjectLabel: 'Betreff',
      subjectPlaceholder: 'Feedback, Vorschlag oder Frage',
      messageLabel: 'Nachricht',
      messagePlaceholder: 'Schreiben Sie Ihre Nachricht hier...',
      sendButton: 'Nachricht senden',
      sending: 'Wird gesendet...',
      successTitle: 'Nachricht erhalten',
      successBody: 'Vielen Dank für Ihre Nachricht. Sie wurde erfolgreich gespeichert.',
      sendAnother: 'Weitere Nachricht senden',
      errorGeneric: 'Nachricht konnte derzeit nicht gesendet werden. Bitte erneut versuchen.',
      validationError: 'Bitte Name, gültige E-Mail-Adresse und Nachricht eingeben.',
    },
    seoHomeTitle: 'calculator — 110+ Kostenlose Online-Rechner',
    seoHomeDesc:
      'Nutzen Sie über 110 kostenlose Rechner für Hypotheken, Zinsen, BMI, Kalorien, Mathematik, Datum und Einheitenumrechnung.',
  },
  ar: {
    siteTagline: 'حاسبات مجانية أونلاين',
    allTools: 'جميع الأدوات',
    scientific: 'علمية',
    heroEyebrow: 'المالية · الصحة واللياقة · الرياضيات · أدوات يومية',
    heroTitle: 'حاسبات واضحة ومريحة لقراراتك اليومية',
    heroSubtitle:
      'أكثر من 110 حاسبة سريعة ودقيقة للقروض، الصحة، الرياضيات، البناء والتحويلات — بتصميم هادئ وسهل الاستخدام.',
    searchPlaceholder: 'ابحث عن الرهن، السعرات، النسبة، الفائدة، العمر...',
    clearSearch: 'مسح البحث',
    popular: 'الأكثر استخداماً:',
    recentlyOpened: 'المستخدمة مؤخراً',
    browseHeading: 'تصفح جميع الحاسبات',
    toolsReady: (c) => `${c} حاسبة جاهزة للاستخدام`,
    allTab: 'الكل',
    openCalculator: 'افتح الحاسبة',
    openBtn: 'فتح',
    noMatches: (q) => `لا توجد نتائج تطابق "${q}"`,
    noMatchesHint: 'جرّب البحث عن قرض، سعرات، نسبة، كسر أو وحدات.',
    moreIn: (cat) => `المزيد في ${cat}`,
    viewAllIn: (cat) => `عرض الكل في ${cat}`,
    formulaHeading: 'طريقة الحساب والصيغة',
    faqHeading: 'الأسئلة الشائعة',
    footerNote: 'تتم جميع الحسابات فوراً داخل متصفحك بخصوصية تامة.',
    trustLinks: {
      about: 'من نحن',
      privacy: 'سياسة الخصوصية',
      terms: 'شروط الاستخدام',
      contact: 'اتصل بنا',
    },
    homeLink: 'الرئيسية',
    showAllTools: 'عرض الكل',
    showLess: 'عرض أقل',
    inputsHeading: 'المدخلات',
    resultHeading: 'النتيجة',
    breakdownHeading: 'التفاصيل',
    contact: {
      nameLabel: 'الاسم الكامل',
      namePlaceholder: 'اكتب اسمك',
      emailLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'you@example.com',
      subjectLabel: 'الموضوع',
      subjectPlaceholder: 'اقتراح، ملاحظة أو سؤال',
      messageLabel: 'الرسالة',
      messagePlaceholder: 'اكتب رسالتك هنا...',
      sendButton: 'إرسال الرسالة',
      sending: 'جاري الإرسال...',
      successTitle: 'تم استلام رسالتك',
      successBody: 'شكراً لتواصلك معنا. تم حفظ رسالتك بنجاح وسنراجعها قريباً.',
      sendAnother: 'إرسال رسالة أخرى',
      errorGeneric: 'تعذر إرسال الرسالة حالياً. يرجى المحاولة بعد قليل.',
      validationError: 'يرجى إدخال الاسم، بريد إلكتروني صحيح، ونص الرسالة.',
    },
    seoHomeTitle: 'calculator — أكثر من 110 حاسبة مجانية أونلاين',
    seoHomeDesc:
      'استخدم أكثر من 110 حاسبة مجانية ودقيقة للرهن العقاري، القروض، الفائدة المركبة، مؤشر كتلة الجسم، السعرات، الرياضيات وتحويل الوحدات.',
  },
};

export interface TrustPageSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface TrustPageContent {
  title: string;
  description: string;
  updated?: string;
  sections: TrustPageSection[];
}

export const TRUST_CONTENT: Record<TrustPageId, Record<Lang, TrustPageContent>> = {
  about: {
    en: {
      title: 'About calculator',
      description:
        'Learn how calculator builds fast, accurate, distraction-free online tools for finance, health, math, and everyday life.',
      updated: 'Updated December 2026',
      sections: [
        {
          heading: 'Our mission',
          paragraphs: [
            'calculator was built to make everyday math effortless. Instead of crowded pages packed with distracting pop-ups, we offer a calm, light workspace where you can get an accurate answer in seconds.',
            'Our library covers over 110 specialized calculators across four core areas: Financial planning, Health & Fitness metrics, Mathematics & Statistics, and Everyday utilities including dates, construction, electronics, networking, and unit conversion.',
          ],
        },
        {
          heading: 'Accuracy and transparency',
          paragraphs: [
            'Every calculator relies on widely recognized textbook equations and industry-standard formulas—such as standard loan amortization, Mifflin-St Jeor metabolic rate, U.S. Navy body fat estimation, and exact Gregorian calendar arithmetic.',
            'All calculations happen instantaneously in your browser so your numbers stay responsive and private. Each tool page explains its core formula and answers common questions so you understand the result, not just a single number.',
          ],
        },
        {
          heading: 'Available worldwide',
          paragraphs: [
            'To serve a global audience, calculator is available in English, French, Spanish, German, and Arabic (with full right-to-left layout support).',
          ],
        },
      ],
    },
    fr: {
      title: 'À propos de calculator',
      description:
        'Découvrez notre mission : proposer plus de 110 calculatrices rapides, fiables et agréables à utiliser au quotidien.',
      updated: 'Mis à jour en décembre 2026',
      sections: [
        {
          heading: 'Notre mission',
          paragraphs: [
            'calculator simplifie les calculs du quotidien grâce à une interface claire, rapide et reposante pour les yeux.',
            'Notre bibliothèque réunit plus de 110 outils spécialisés en Finance, Santé & Forme, Mathématiques et Utilitaires du quotidien.',
          ],
        },
        {
          heading: 'Précision et confidentialité',
          paragraphs: [
            'Chaque outil applique des formules mathématiques et financières reconnues. Les calculs s’exécutent directement dans votre navigateur pour une rapidité immédiate.',
          ],
        },
      ],
    },
    es: {
      title: 'Sobre calculator',
      description:
        'Conoce cómo creamos más de 110 calculadoras online rápidas, precisas y fáciles de usar en cinco idiomas.',
      updated: 'Actualizado en diciembre de 2026',
      sections: [
        {
          heading: 'Nuestra misión',
          paragraphs: [
            'calculator nació para ofrecer herramientas claras y sin distracciones para finanzas, salud, matemáticas y tareas cotidianas.',
            'Todos los cálculos se ejecutan directamente en tu navegador con fórmulas estándar transparentes y explicaciones sencillas.',
          ],
        },
      ],
    },
    de: {
      title: 'Über calculator',
      description:
        'Erfahren Sie mehr über unsere über 110 schnellen, übersichtlichen und kostenlosen Online-Rechner.',
      updated: 'Aktualisiert im Dezember 2026',
      sections: [
        {
          heading: 'Unsere Mission',
          paragraphs: [
            'calculator bietet über 110 klare, ablenkungsfreie Rechner für Finanzen, Gesundheit, Mathematik und Alltag.',
            'Alle Berechnungen basieren auf anerkannten Standardformeln und laufen sofort lokal in Ihrem Browser.',
          ],
        },
      ],
    },
    ar: {
      title: 'من نحن — calculator',
      description:
        'تعرف على منصة calculator التي توفر أكثر من 110 حاسبة سريعة ودقيقة بتصميم هادئ ومريح باللغة العربية و4 لغات أخرى.',
      updated: 'آخر تحديث: ديسمبر 2026',
      sections: [
        {
          heading: 'رسالتنا',
          paragraphs: [
            'صُممت منصة calculator لتجعل الحسابات اليومية سهلة وسريعة ومريحة للعين بعيداً عن الفوضى والنوافذ المزعجة.',
            'تضم المنصة أكثر من 110 حاسبة متخصصة في المالية، الصحة واللياقة، الرياضيات، والأدوات اليومية مثل التواريخ والبناء والشبكات وتحويل الوحدات.',
          ],
        },
        {
          heading: 'الدقة والخصوصية',
          paragraphs: [
            'تعتمد جميع أدواتنا على معادلات علمية ومالية معتمدة عالمياً، وتتم جميع الحسابات فوراً داخل متصفحك دون الحاجة لإنشاء حساب أو إرسال أرقامك لأي جهة خارجية.',
          ],
        },
      ],
    },
  },
  privacy: {
    en: {
      title: 'Privacy Policy',
      description:
        'Read how calculator handles local browser storage, contact inquiries, cookies, and third-party advertising such as Google AdSense.',
      updated: 'Last updated: December 22, 2026',
      sections: [
        {
          heading: '1. Information we collect',
          paragraphs: [
            'calculator does not require user accounts or registration. Numbers you enter into our calculators are processed locally in your browser and are not transmitted to or stored on our servers.',
            'When you voluntarily submit the Contact Us form, we store the name, email address, subject, message, and language you provide solely to respond to your inquiry.',
          ],
        },
        {
          heading: '2. Cookies and local storage',
          paragraphs: [
            'We use browser local storage solely to remember your recently opened calculators and scientific calculator expression history on your own device. You may clear this data anytime through your browser settings.',
          ],
        },
        {
          heading: '3. Third-party advertising & Google AdSense',
          paragraphs: [
            'To keep our calculators free, we may partner with third-party advertising networks including Google AdSense. Google and its partners use cookies (such as the DoubleClick/DART cookie) to serve ads based on a user’s prior visits to this website or other websites on the Internet.',
            'Users may opt out of personalized advertising by visiting Google Ads Settings (adssettings.google.com) or by visiting www.aboutads.info to opt out of third-party vendor cookies.',
          ],
        },
        {
          heading: '4. Analytics & log files',
          paragraphs: [
            'Like most websites, our server may keep brief operational logs such as browser type, referring page, and timestamps for security, abuse prevention, and site performance.',
          ],
        },
        {
          heading: '5. Your privacy rights (GDPR & CCPA)',
          paragraphs: [
            'Depending on your location, you may request access to, correction of, or deletion of personal information submitted via our Contact Us form. Please reach out using our Contact page to submit a request.',
          ],
        },
      ],
    },
    fr: {
      title: 'Politique de confidentialité',
      description:
        'Informations sur le stockage local, les cookies, le formulaire de contact et la publicité Google AdSense.',
      updated: 'Dernière mise à jour : 22 décembre 2026',
      sections: [
        {
          heading: '1. Données collectées',
          paragraphs: [
            'Aucun compte n’est requis. Les valeurs saisies dans les calculatrices sont traitées localement dans votre navigateur. Seuls les messages envoyés via le formulaire de contact sont enregistrés afin de vous répondre.',
          ],
        },
        {
          heading: '2. Cookies et Google AdSense',
          paragraphs: [
            'Des partenaires publicitaires tiers comme Google AdSense peuvent utiliser des cookies pour diffuser des annonces pertinentes selon vos visites précédentes. Vous pouvez désactiver la publicité personnalisée via les paramètres des annonces Google (adssettings.google.com).',
          ],
        },
        {
          heading: '3. Vos droits (RGPD)',
          paragraphs: [
            'Vous pouvez demander l’accès ou la suppression de tout message envoyé via notre page Contact.',
          ],
        },
      ],
    },
    es: {
      title: 'Política de Privacidad',
      description:
        'Cómo gestionamos el almacenamiento local, el formulario de contacto, las cookies y anuncios de Google AdSense.',
      updated: 'Última actualización: 22 de diciembre de 2026',
      sections: [
        {
          heading: '1. Información que recopilamos',
          paragraphs: [
            'No exigimos registro. Los datos introducidos en las calculadoras se procesan en tu navegador. Solo almacenamos los datos enviados voluntariamente mediante el formulario de contacto.',
          ],
        },
        {
          heading: '2. Cookies y Google AdSense',
          paragraphs: [
            'Proveedores externos como Google AdSense pueden utilizar cookies para mostrar anuncios relevantes basados en visitas previas. Puedes desactivar los anuncios personalizados en la configuración de anuncios de Google (adssettings.google.com).',
          ],
        },
      ],
    },
    de: {
      title: 'Datenschutzerklärung',
      description:
        'Informationen zu lokalem Speicher, Kontaktformular, Cookies und Drittanbieter-Werbung wie Google AdSense.',
      updated: 'Stand: 22. Dezember 2026',
      sections: [
        {
          heading: '1. Datenerfassung',
          paragraphs: [
            'Für die Nutzung der Rechner ist kein Konto erforderlich. Alle Eingaben werden lokal in Ihrem Browser verarbeitet. Nur Nachrichten über das Kontaktformular werden serverseitig gespeichert.',
          ],
        },
        {
          heading: '2. Cookies & Google AdSense',
          paragraphs: [
            'Drittanbieter wie Google AdSense können Cookies einsetzen, um relevante Anzeigen basierend auf vorherigen Besuchen auszuliefern. Personalisierte Werbung lässt sich über die Google-Anzeigeneinstellungen deaktivieren.',
          ],
        },
      ],
    },
    ar: {
      title: 'سياسة الخصوصية',
      description:
        'تعرف على كيفية تعامل موقع calculator مع التخزين المحلي، نموذج الاتصال، ملفات تعريف الارتباط وإعلانات Google AdSense.',
      updated: 'آخر تحديث: 22 ديسمبر 2026',
      sections: [
        {
          heading: '1. البيانات التي نجمعها',
          paragraphs: [
            'لا يتطلب الموقع إنشاء حساب. تتم معالجة جميع الأرقام التي تدخلها في الحاسبات محلياً داخل متصفحك ولا يتم إرسالها إلى خوادمنا.',
            'عند إرسال رسالة عبر صفحة اتصل بنا، نحفظ الاسم والبريد الإلكتروني والموضوع ونص الرسالة فقط للرد على استفسارك.',
          ],
        },
        {
          heading: '2. ملفات تعريف الارتباط وإعلانات Google AdSense',
          paragraphs: [
            'لإبقاء الأدوات مجانية، قد نعرض إعلانات عبر شبكات خارجية مثل Google AdSense التي تستخدم ملفات تعريف الارتباط (بما في ذلك ملف DART) لعرض إعلانات ملائمة بناءً على زيارات المستخدم السابقة لهذا الموقع أو لمواقع أخرى.',
            'يمكنك تعطيل الإعلانات المخصصة في أي وقت عبر إعدادات إعلانات Google (adssettings.google.com).',
          ],
        },
        {
          heading: '3. حقوقك',
          paragraphs: [
            'يمكنك طلب الاطلاع على أي رسالة أرسلتها عبر صفحة اتصل بنا أو طلب حذفها في أي وقت.',
          ],
        },
      ],
    },
  },
  terms: {
    en: {
      title: 'Terms of Use',
      description:
        'Review the terms governing your use of calculator’s online financial, health, math, and utility calculators.',
      updated: 'Last updated: December 22, 2026',
      sections: [
        {
          heading: '1. Acceptance of terms',
          paragraphs: [
            'By accessing or using calculator, you agree to be bound by these Terms of Use and our Privacy Policy.',
          ],
        },
        {
          heading: '2. Informational purposes only',
          paragraphs: [
            'All calculators, guides, and results on this site are provided for general educational and informational purposes only. Financial calculations do not constitute financial, tax, or legal advice, and health calculators do not replace professional medical advice, diagnosis, or treatment.',
          ],
        },
        {
          heading: '3. Accuracy and liability',
          paragraphs: [
            'We strive to keep all formulas accurate and up to date, but we cannot guarantee that every result is free from error or suitable for every jurisdiction. Always verify critical financial, structural, or medical decisions with a qualified professional.',
          ],
        },
        {
          heading: '4. Acceptable use',
          paragraphs: [
            'You agree not to abuse our server endpoints, scrape excessively, or attempt to disrupt site availability. Content and branding remain the property of calculator.',
          ],
        },
      ],
    },
    fr: {
      title: 'Conditions d’utilisation',
      description:
        'Consultez les conditions générales d’utilisation de nos calculatrices financières, santé, mathématiques et pratiques.',
      updated: 'Dernière mise à jour : 22 décembre 2026',
      sections: [
        {
          heading: '1. Usage informatif',
          paragraphs: [
            'Les résultats fournis sur calculator sont destinés à un usage informatif et éducatif uniquement. Ils ne remplacent pas l’avis d’un conseiller financier, d’un ingénieur ou d’un professionnel de santé.',
          ],
        },
        {
          heading: '2. Responsabilité',
          paragraphs: [
            'Bien que nos formules soient vérifiées avec soin, vérifiez toujours vos décisions critiques auprès d’un spécialiste qualifié.',
          ],
        },
      ],
    },
    es: {
      title: 'Términos de Uso',
      description:
        'Consulta las condiciones de uso de las calculadoras financieras, de salud, matemáticas y utilidades.',
      updated: 'Última actualización: 22 de diciembre de 2026',
      sections: [
        {
          heading: '1. Fines informativos',
          paragraphs: [
            'Todas las calculadoras se ofrecen únicamente con fines informativos y educativos, y no constituyen asesoramiento financiero, fiscal ni médico profesional.',
          ],
        },
        {
          heading: '2. Exactitud',
          paragraphs: [
            'Nos esforzamos por mantener fórmulas precisas, aunque recomendamos confirmar decisiones críticas con un profesional cualificado.',
          ],
        },
      ],
    },
    de: {
      title: 'Nutzungsbedingungen',
      description:
        'Lesen Sie die Nutzungsbedingungen für die Online-Rechner von calculator.',
      updated: 'Stand: 22. Dezember 2026',
      sections: [
        {
          heading: '1. Nur zu Informationszwecken',
          paragraphs: [
            'Alle Rechner dienen ausschließlich der allgemeinen Information und Bildung und ersetzen keine professionelle Finanz-, Steuer- oder Medizinberatung.',
          ],
        },
      ],
    },
    ar: {
      title: 'شروط الاستخدام',
      description:
        'اطّلع على الشروط المنظمة لاستخدام الحاسبات المالية والصحية والرياضية والأدوات اليومية على موقع calculator.',
      updated: 'آخر تحديث: 22 ديسمبر 2026',
      sections: [
        {
          heading: '1. القبول بالشروط',
          paragraphs: [
            'باستخدامك لموقع calculator فإنك توافق على الالتزام بشروط الاستخدام هذه وبسياسة الخصوصية.',
          ],
        },
        {
          heading: '2. لأغراض معلوماتية فقط',
          paragraphs: [
            'جميع النتائج والصيغ مقدمة لأغراض تعليمية ومعلوماتية عامة، ولا تُعد استشارة مالية أو ضريبية أو قانونية أو طبية. يرجى مراجعة المختصين قبل اتخاذ القرارات الحاسمة.',
          ],
        },
        {
          heading: '3. الدقة والمسؤولية',
          paragraphs: [
            'نسعى لضمان دقة جميع المعادلات، ومع ذلك نوصي بالتحقق من النتائج المهمة، خصوصاً في الشؤون المالية والطبية والهندسية.',
          ],
        },
      ],
    },
  },
  contact: {
    en: {
      title: 'Contact Us',
      description:
        'Send us feedback, report a formula issue, or request a new calculator. Messages are saved directly on our server.',
      sections: [
        {
          heading: 'We read every message',
          paragraphs: [
            'Spotted a bug, have a suggestion for a new calculator, or want to inquire about partnerships? Send us a note using the form below.',
          ],
        },
      ],
    },
    fr: {
      title: 'Contactez-nous',
      description: 'Envoyez vos remarques, suggestions de calculatrices ou questions.',
      sections: [
        {
          heading: 'Nous lisons chaque message',
          paragraphs: ['Une idée de calculatrice ou une question ? Utilisez le formulaire ci-dessous.'],
        },
      ],
    },
    es: {
      title: 'Contacto',
      description: 'Envíanos tus sugerencias, preguntas o comentarios sobre cualquier calculadora.',
      sections: [
        {
          heading: 'Leemos cada mensaje',
          paragraphs: ['¿Quieres proponer una nueva calculadora o hacernos una consulta? Escríbenos abajo.'],
        },
      ],
    },
    de: {
      title: 'Kontakt',
      description: 'Senden Sie uns Feedback, neue Rechner-Ideen oder Fragen über das Formular.',
      sections: [
        {
          heading: 'Wir lesen jede Nachricht',
          paragraphs: ['Nutzen Sie das Formular unten für Fragen, Korrekturen oder Vorschläge.'],
        },
      ],
    },
    ar: {
      title: 'اتصل بنا',
      description: 'أرسل ملاحظاتك أو اقتراحاتك لإضافة حاسبات جديدة أو للإبلاغ عن أي مشكلة.',
      sections: [
        {
          heading: 'نسعد بتواصلك',
          paragraphs: ['هل لديك سؤال أو اقتراح لحاسبة جديدة؟ استخدم النموذج أدناه وسنرد عليك في أقرب وقت.'],
        },
      ],
    },
  },
};
