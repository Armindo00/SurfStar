export const landing = {
  launchBanner: {
    percentLabel: '−{{percent}}%',
    title: 'Descuento de lanzamiento',
    body: 'primer año en los planes Coach',
    cta: 'Elegir plan',
  },
  nav: {
    whatsNew: 'Novedades',
    features: 'Funciones',
    pricing: 'Precios',
    faq: 'FAQ',
    coachSignIn: 'Inicio entrenador',
    athleteSignIn: 'Inicio atleta',
    createCoachAccount: 'Crear cuenta entrenador',
    createAthleteAccount: 'Crear cuenta atleta',
    contactUs: 'Contáctanos',
    mobileNavLabel: 'Navegación móvil',
    sectionsLabel: 'Secciones',
  },
  hero: {
    eyebrow: 'Surfea · Mejora · Gana',
    titlePrefix: 'Estadísticas de surf para',
    titleAccent: 'entrenadores exigentes',
    leadDesktop: 'Registra cada ola, ve estadísticas en directo en la playa y sigue la evolución mensual y totales de temporada para todo el equipo.',
    leadMobile: 'Estadísticas en directo en la playa. Gestión de equipamiento, check-ins de bienestar y análisis de temporada para todo el equipo.',
    checks: ['Estadísticas en directo en cada sesión', 'Quiver y check-ins de bienestar', 'Atletas incluidos gratis', 'Cancela cuando quieras'],
    showcase: {
      imageAlt: 'Pantalla SurfStar en el móvil: estadísticas en directo de una sesión técnica',
    },
  },
  whatsNew: {
    sectionEyebrow: 'Novedades',
    sectionTitle: 'Herramientas nuevas para entrenadores y atletas',
    sectionSub: 'Últimas incorporaciones a SurfStar — gestión de equipamiento, insights de bienestar y soporte directo.',
    items: [
      { tag: 'Nuevo', title: 'Quiver de equipamiento del atleta', text: 'Los atletas añaden tablas y aletas — los entrenadores evalúan el quiver desde el perfil del atleta.', audience: 'Atleta' },
      { tag: 'Nuevo', title: 'Bienestar post-sesión', text: 'Los atletas completan un check-in rápido tras el entrenamiento — los entrenadores ven tendencias de estado mental en la temporada.', audience: 'Atleta' },
      { tag: 'Nuevo', title: 'Entrenamiento de combos', text: 'Registra secuencias de maniobras enlazadas por nivel — sigue tasas de éxito en combos completos, no solo maniobras sueltas.', audience: 'Entrenador' },
      { tag: 'Nuevo', title: 'Heats y campeonatos', text: 'Simula heats de competición, ejecuta brackets de campeonato y revisa estadísticas — puntuaciones, clasificación y timing.', audience: 'Entrenador' },
    ] as const,
  },
  pillars: {
    ariaLabel: 'Capacidades principales',
    items: [
      { icon: '▣', title: 'Estadísticas en directo', text: 'Tasas de éxito y desglose de maniobras actualizados ola a ola en la playa.' },
      { icon: '⚙', title: 'Entrenamiento personalizado', text: 'Coach Premium — tus botones de skill, niveles, temporizador y reglas.' },
      { icon: '≋', title: 'Análisis de mar', text: 'Compara dos picos con observaciones cronometradas y elección basada en datos.' },
      { icon: '◆', title: 'Análisis de temporada', text: 'Acceso a estadísticas completas de los últimos 6 meses, 1 mes y 1 semana — por atleta o equipo.' },
    ] as const,
  },
  premiumSpotlights: {
    sectionEyebrow: 'Coach Premium',
    sectionTitle: 'Herramientas avanzadas de entrenamiento',
    sectionSub: 'De sesiones predefinidas a herramienta de trabajo real — entrenamiento personalizado y análisis de mar en Coach Premium.',
    tabsLabel: 'Herramientas premium de entrenamiento',
    recommendedPeak: 'Pico recomendado',
    items: [
      {
        id: 'custom' as const,
        eyebrow: 'Coach Premium',
        title: 'Entrenamiento personalizado',
        lead: 'SurfStar pasa de ejercicios fijos a tu espacio de entrenamiento — crea sesiones con tus objetivos, reglas, skills y niveles, y ejecútalas en directo en la playa.',
        bullets: ['Define objetivos y reglas como realmente entrenas', 'Nombra botones de skill, define niveles y registra éxito / fallo', 'Temporizador integrado con inicio automático para ejercicios cronometrados'],
        preview: {
          pill: 'Estadísticas en directo · Custom',
          spot: 'Foco cutback',
          athlete: 'Atleta João Silva · Carcavelos',
          kpis: [
            { value: '18', label: 'Intentos' },
            { value: '76%', label: 'Éxito' },
            { value: '9', label: 'Olas' },
            { value: '12:40', label: 'Temporizador' },
          ],
          levels: [
            { name: 'Cutback nivel 1', rate: '90% · 9/10' },
            { name: 'Cutback nivel 2', rate: '75% · 6/8' },
            { name: 'Cutback nivel 3', rate: '50% · 2/4' },
            { name: 'Cutback ★', rate: '100% · 1/1' },
          ],
        },
      },
      {
        id: 'sea' as const,
        eyebrow: 'Coach Premium',
        title: 'Análisis de mar',
        lead: 'El mar rara vez es predecible — los entrenadores enfrentan condiciones difíciles en cada sesión. El análisis de mar puntúa cada pico con conteo de olas × tipo × frecuencia.',
        bullets: ['Compara dos picos con puntuación calculada — no solo intuición', 'Conteo, tipo y frecuencia combinados en una recomendación', 'Línea temporal completa de cada intervalo — revisa, edita o elimina en cualquier momento'],
        preview: {
          pill: 'Análisis de mar · 18:42 restantes',
          spot: 'Supertubos · Offshore',
          recommend: { peak: 'Pico 1', note: 'Puntuación más alta en Pico 1 por conteo × tipo × frecuencia' },
          peaks: [{ name: 'Pico 1', score: '42 pts', obs: '18 observaciones' }, { name: 'Pico 2', score: '31 pts', obs: '14 observaciones' }],
          chips: ['Set', 'Int. grande', 'Int. pequeña', 'Pequeña'],
        },
      },
    ] as const,
  },
  valueGroups: {
    sectionEyebrow: 'Por qué SurfStar',
    sectionTitle: 'Hecho para entrenadores, atletas y equipos',
    sectionSub: 'Los entrenadores se suscriben — los atletas se unen gratis. Todos reciben feedback más claro y una temporada más fuerte.',
    items: [
      { id: 'coach' as const, icon: '◎', label: 'Entrenadores', headline: 'Entrena con datos, no suposiciones', lead: 'Una suscripción cubre a tus atletas — registra en la playa y respalda cada decisión con números reales.', benefits: ['Tasas de éxito en directo — ajusta el enfoque antes de terminar la sesión', 'Heats, campeonatos y estadísticas de competición que los atletas entienden', 'Análisis de temporada e informes PDF para descargar o compartir con padres o atletas'] },
      { id: 'athlete' as const, icon: '⇄', label: 'Atletas', headline: 'Tu progreso, gratis para siempre', lead: 'Únete con código de entrenador sin coste — mantén quiver, sesiones y estadísticas compartidas en una app.', benefits: ['Empareja con varios entrenadores y controla qué ve cada uno', 'Añade tu quiver — los entrenadores evalúan tu equipamiento', 'Ve las estadísticas que el entrenador elige compartir tras cada sesión'] },
      { id: 'team' as const, icon: '◆', label: 'Equipos y academias', headline: 'Una plataforma para todo el plantel', lead: 'De pequeños grupos a federaciones — entrenadores, atletas y análisis sincronizados.', benefits: ['Atletas gratis — solo el entrenador se suscribe', 'Tendencias de equipo a seis meses y perfiles por atleta en un hub', 'Team Academy: hasta 5 entrenadores, plantilla compartida, todas las herramientas Premium'] },
    ] as const,
  },
  steps: {
    sectionEyebrow: 'Cómo funciona',
    sectionTitle: 'Empieza en tres pasos',
    items: [
      { step: '01', title: 'Elige tu plan', text: 'Coach, Coach Premium o Team Academy.' },
      { step: '02', title: 'Configura tu equipo', text: 'Crea spots, invita atletas por código y empieza a registrar.' },
      { step: '03', title: 'Revisa con datos', text: 'Estadísticas en directo en la playa, tendencias mensuales y totales de temporada.' },
    ] as const,
  },
  pricing: {
    sectionEyebrow: 'Precios',
    sectionTitle: 'Elige el plan adecuado',
    sectionSub:
      'Facturación mensual o anual. Los planes anuales incluyen 2 meses gratis. Lanzamiento −50% en Coach y Coach Premium el primer año (oferta hasta el 31 dic 2027).',
  },
  faq: {
    sectionEyebrow: 'FAQ',
    sectionTitle: 'Preguntas frecuentes',
    items: [
      {
        q: '¿Qué es la oferta de lanzamiento −50%?',
        a: 'Las nuevas suscripciones Coach y Coach Premium tienen 50% de descuento los primeros 12 meses. Tras el primer año se aplica el precio normal. Team Academy es por aprobación y no está incluida. La oferta de alta corre hasta el 31 de diciembre de 2027.',
      },
      { q: '¿Los atletas pagan?', a: 'No. Solo el entrenador se suscribe. Los atletas se unen gratis con código de emparejamiento.' },
      { q: '¿Puedo ver estadísticas durante el entrenamiento?', a: 'Sí. Abre Estadísticas en directo en sesiones técnicas o de combos — tasa de éxito y desglose actualizados en tiempo real.' },
      { q: '¿Qué hay de nuevo en SurfStar?', a: 'Los atletas gestionan su quiver y completan check-ins de bienestar. Los entrenadores evalúan equipamiento y ven tendencias. Todos pueden contactar SurfStar desde la app.' },
      { q: '¿Funciona en móvil?', a: 'Sí. SurfStar está hecho para la playa — añádelo a la pantalla de inicio como una app (mira la pregunta siguiente).' },
      {
        q: '¿Cómo descargo la app a la pantalla de inicio de mi móvil?',
        a: 'SurfStar es una web app — no necesitas la App Store. Añádela a la pantalla de inicio así:\n\niPhone (Safari):\n1. Abre SurfStar en Safari\n2. Pulsa Compartir (□ con flecha)\n3. Elige Añadir a pantalla de inicio\n4. Pulsa Añadir — el icono SurfStar aparece en tu móvil\n\nAndroid (Chrome):\n1. Abre SurfStar en Chrome\n2. Abre el menú (⋮)\n3. Pulsa Instalar app o Añadir a pantalla de inicio\n4. Confirma — el icono queda en la pantalla de inicio para abrir con un toque',
      },
    ] as const,
  },
  cta: { eyebrow: '¿Listo para surfear con datos?', title: 'Lleva a tu equipo al siguiente nivel', createCoachAccount: 'Crear cuenta entrenador', contactUs: 'Contáctanos' },
  footer: { tagline: 'Estadísticas de surf para entrenadores y atletas.', explore: 'Explorar', account: 'Cuenta', support: 'Soporte', contactSurfStar: 'Contactar SurfStar', copyright: '© {{year}} SurfStar' },
} as const
