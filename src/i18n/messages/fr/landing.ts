export const landing = {
  launchBanner: {
    percentLabel: '−{{percent}}%',
    title: 'Réduction de lancement',
    body: 'première année sur les plans Coach',
    cta: 'Choisir un plan',
  },
  nav: {
    whatsNew: 'Nouveautés',
    features: 'Fonctionnalités',
    pricing: 'Tarifs',
    faq: 'FAQ',
    coachSignIn: 'Connexion entraîneur',
    athleteSignIn: 'Connexion athlète',
    createCoachAccount: 'Créer un compte entraîneur',
    createAthleteAccount: 'Créer un compte athlète',
    contactUs: 'Nous contacter',
    mobileNavLabel: 'Navigation mobile',
    sectionsLabel: 'Sections',
  },
  hero: {
    eyebrow: 'Surfe · Progresse · Gagne',
    titlePrefix: 'Statistiques de surf pour',
    titleAccent: 'entraîneurs exigeants',
    leadDesktop: 'Enregistrez chaque vague, voyez les stats en direct sur la plage et suivez l\'évolution mensuelle et les totaux de saison pour toute l\'équipe.',
    leadMobile: 'Stats en direct sur la plage. Suivi du matériel, check-ins bien-être et analytique de saison pour toute l\'équipe.',
    checks: ['Stats en direct à chaque session', 'Quiver et check-ins bien-être', 'Athlètes inclus gratuitement', 'Annulez à tout moment'],
    showcase: {
      imageAlt: 'Écran SurfStar sur téléphone : statistiques en direct d’une session technique',
    },
  },
  whatsNew: {
    sectionEyebrow: 'Nouveautés',
    sectionTitle: 'Nouveaux outils pour entraîneurs et athlètes',
    sectionSub: 'Dernières additions à SurfStar — gestion du matériel, insights bien-être et support direct.',
    items: [
      { tag: 'Nouveau', title: 'Quiver matériel athlète', text: 'Les athlètes ajoutent planches et palmes — les entraîneurs évaluent le quiver depuis le profil athlète.', audience: 'Athlète' },
      { tag: 'Nouveau', title: 'Bien-être post-session', text: 'Les athlètes complètent un check-in rapide après l\'entraînement — les entraîneurs voient les tendances d\'état mental sur la saison.', audience: 'Athlète' },
      { tag: 'Nouveau', title: 'Entraînement combos', text: 'Enregistrez des séquences de manœuvres liées par niveau — suivez les taux de réussite sur des combos complets.', audience: 'Entraîneur' },
      { tag: 'Nouveau', title: 'Heats et championnats', text: 'Simulez des heats de compétition, lancez des brackets et consultez les stats — scores, classement et timing.', audience: 'Entraîneur' },
    ] as const,
  },
  pillars: {
    ariaLabel: 'Capacités principales',
    items: [
      { icon: '▣', title: 'Stats de session en direct', text: 'Taux de réussite et détails de manœuvres mis à jour vague par vague sur la plage.' },
      { icon: '⚙', title: 'Entraînement personnalisé', text: 'Coach Premium — vos boutons de skill, niveaux, minuteur et règles.' },
      { icon: '≋', title: 'Analyse mer', text: 'Comparez deux pics avec observations chronométrées et choix fondé sur les données.' },
      { icon: '◆', title: 'Analytique de saison', text: 'Accès aux stats complètes sur 6 mois, 1 mois et 1 semaine — par athlète ou équipe.' },
    ] as const,
  },
  premiumSpotlights: {
    sectionEyebrow: 'Coach Premium',
    sectionTitle: 'Outils d\'entraînement avancés',
    sectionSub: 'Des sessions prédéfinies à un vrai outil de travail — entraînement personnalisé et analyse mer sur Coach Premium.',
    tabsLabel: 'Outils premium d\'entraînement',
    recommendedPeak: 'Pic recommandé',
    items: [
      {
        id: 'custom' as const,
        eyebrow: 'Coach Premium',
        title: 'Entraînement personnalisé',
        lead: 'SurfStar passe des exercices fixes à votre espace d\'entraînement — créez des sessions avec vos objectifs, règles, skills et niveaux, puis lancez-les en direct sur la plage.',
        bullets: ['Définissez objectifs et règles comme vous entraînez vraiment', 'Nommez vos boutons de skill, définissez niveaux et suivez réussite / échec', 'Minuteur intégré avec démarrage auto pour exercices chronométrés'],
        preview: {
          pill: 'Stats en direct · Custom',
          spot: 'Focus cutback',
          athlete: 'Athlète João Silva · Carcavelos',
          kpis: [
            { value: '18', label: 'Tentatives' },
            { value: '76%', label: 'Réussite' },
            { value: '9', label: 'Vagues' },
            { value: '12:40', label: 'Minuteur' },
          ],
          levels: [
            { name: 'Cutback niveau 1', rate: '90% · 9/10' },
            { name: 'Cutback niveau 2', rate: '75% · 6/8' },
            { name: 'Cutback niveau 3', rate: '50% · 2/4' },
            { name: 'Cutback ★', rate: '100% · 1/1' },
          ],
        },
      },
      {
        id: 'sea' as const,
        eyebrow: 'Coach Premium',
        title: 'Analyse mer',
        lead: 'La mer est rarement prévisible — les entraîneurs font face à des conditions difficiles à chaque session. L\'analyse mer score chaque pic avec nombre de vagues × type × fréquence.',
        bullets: ['Comparez deux pics avec un score calculé — pas seulement l\'intuition', 'Nombre, type et fréquence combinés en une recommandation', 'Chronologie complète de chaque intervalle — révisez, modifiez ou supprimez à tout moment'],
        preview: {
          pill: 'Analyse mer · 18:42 restantes',
          spot: 'Supertubos · Offshore',
          recommend: { peak: 'Pic 1', note: 'Score plus élevé sur Pic 1 par nombre × type × fréquence' },
          peaks: [{ name: 'Pic 1', score: '42 pts', obs: '18 observations' }, { name: 'Pic 2', score: '31 pts', obs: '14 observations' }],
          chips: ['Set', 'Int. grande', 'Int. petite', 'Petite'],
        },
      },
    ] as const,
  },
  valueGroups: {
    sectionEyebrow: 'Pourquoi SurfStar',
    sectionTitle: 'Conçu pour entraîneurs, athlètes et équipes',
    sectionSub: 'Les entraîneurs s\'abonnent — les athlètes rejoignent gratuitement. Feedback plus clair et saison plus forte pour tous.',
    items: [
      { id: 'coach' as const, icon: '◎', label: 'Entraîneurs', headline: 'Entraînez avec des données, pas des suppositions', lead: 'Un abonnement couvre vos athlètes — enregistrez sur la plage et appuyez chaque décision sur des chiffres réels.', benefits: ['Taux de réussite en direct — ajustez le focus avant la fin de session', 'Heats, championnats et stats de compétition compréhensibles', 'Analytique de saison et rapports PDF à télécharger ou partager avec parents ou athlètes'] },
      { id: 'athlete' as const, icon: '⇄', label: 'Athlètes', headline: 'Votre progression, gratuite pour toujours', lead: 'Rejoignez avec un code entraîneur sans frais — gardez quiver, sessions et stats partagées dans une app.', benefits: ['Appairez plusieurs entraîneurs et contrôlez ce que chacun voit', 'Ajoutez votre quiver — les entraîneurs évaluent votre matériel', 'Voyez les stats partagées après chaque session'] },
      { id: 'team' as const, icon: '◆', label: 'Équipes et académies', headline: 'Une plateforme pour tout le groupe', lead: 'Des petits groupes aux fédérations — entraîneurs, athlètes et analytique synchronisés.', benefits: ['Athlètes gratuits — seul l\'entraîneur s\'abonne', 'Tendances équipe sur six mois et profils athlètes en un hub', 'Team Academy : jusqu\'à 5 entraîneurs, effectif partagé, tous les outils Premium'] },
    ] as const,
  },
  steps: {
    sectionEyebrow: 'Comment ça marche',
    sectionTitle: 'Démarrez en trois étapes',
    items: [
      { step: '01', title: 'Choisissez votre forfait', text: 'Coach, Coach Premium ou Team Academy.' },
      { step: '02', title: 'Configurez votre équipe', text: 'Créez des spots, invitez par code et commencez à enregistrer.' },
      { step: '03', title: 'Analysez avec des données', text: 'Stats en direct sur la plage, tendances mensuelles et totaux de saison.' },
    ] as const,
  },
  pricing: {
    sectionEyebrow: 'Tarifs',
    sectionTitle: 'Choisissez le bon forfait',
    sectionSub:
      'Facturation mensuelle ou annuelle. Les forfaits annuels incluent 2 mois offerts. Lancement −50% sur Coach et Coach Premium la première année (offre jusqu\'au 31 déc 2027).',
  },
  faq: {
    sectionEyebrow: 'FAQ',
    sectionTitle: 'Questions fréquentes',
    items: [
      {
        q: 'Qu\'est-ce que l\'offre de lancement −50% ?',
        a: 'Les nouveaux abonnements Coach et Coach Premium bénéficient de 50% de réduction pendant les 12 premiers mois. Après la première année, le tarif normal s\'applique. Team Academy est sur validation et n\'est pas incluse. L\'offre d\'inscription court jusqu\'au 31 décembre 2027.',
      },
      { q: 'Les athlètes paient-ils ?', a: 'Non. Seul l\'entraîneur s\'abonne. Les athlètes rejoignent gratuitement avec un code d\'appairage.' },
      { q: 'Puis-je voir les stats pendant l\'entraînement ?', a: 'Oui. Ouvrez Stats en direct en session technique ou combos — taux de réussite et détails mis à jour en temps réel.' },
      { q: 'Quoi de neuf dans SurfStar ?', a: 'Les athlètes gèrent leur quiver et complètent des check-ins bien-être. Les entraîneurs évaluent le matériel et voient les tendances. Tous peuvent contacter SurfStar depuis l\'app.' },
      { q: 'Ça fonctionne sur mobile ?', a: 'Oui. SurfStar est conçu pour la plage — ajoutez-le à l\'écran d\'accueil comme une app (voir la question suivante).' },
      {
        q: 'Comment ajouter l\'app à l\'écran d\'accueil de mon téléphone ?',
        a: 'SurfStar est une web app — pas besoin de l\'App Store. Ajoutez-la à l\'écran d\'accueil comme ceci :\n\niPhone (Safari) :\n1. Ouvrez SurfStar dans Safari\n2. Appuyez sur Partager (□ avec flèche)\n3. Choisissez Ajouter à l\'écran d\'accueil\n4. Appuyez sur Ajouter — l\'icône SurfStar apparaît sur votre téléphone\n\nAndroid (Chrome) :\n1. Ouvrez SurfStar dans Chrome\n2. Ouvrez le menu (⋮)\n3. Appuyez sur Installer l\'app ou Ajouter à l\'écran d\'accueil\n4. Confirmez — l\'icône reste sur l\'écran d\'accueil pour un accès en un tap',
      },
    ] as const,
  },
  cta: { eyebrow: 'Prêt à surfer avec des données ?', title: 'Amenez votre équipe au niveau supérieur', createCoachAccount: 'Créer un compte entraîneur', contactUs: 'Nous contacter' },
  footer: { tagline: 'Statistiques de surf pour entraîneurs et athlètes.', explore: 'Explorer', account: 'Compte', support: 'Support', contactSurfStar: 'Contacter SurfStar', copyright: '© {{year}} SurfStar' },
} as const
