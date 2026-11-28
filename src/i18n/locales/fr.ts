export default {
  app: {
    name: 'La Compra',
    tagline: 'Votre liste de courses'
  },
  nav: {
    purchase: 'À acheter',
    purchased: 'Achetés',
    settings: 'Réglages'
  },
  list: {
    purchaseTitle: 'À acheter',
    purchasedTitle: 'Déjà achetés',
    remaining: '{count} article à acheter | {count} articles à acheter',
    purchasedCount: '{count} article acheté | {count} articles achetés',
    summary: '{purchased} sur {total} achetés',
    emptyTitle: 'Votre panier est vide',
    emptyBody:
      'Ajoutez le premier article pour commencer. Appuyez sur Entrée pour créer rapidement la ligne suivante.',
    emptyAction: 'Ajouter mon premier article',
    sampleAction: 'Charger un exemple de liste',
    emptyPurchasedTitle: 'Aucun achat pour le moment',
    emptyPurchasedBody:
      'Cochez un article dans « À acheter » et il apparaîtra ici.',
    allDoneTitle: 'Tout est prêt !',
    allDoneBody:
      'Tous les articles de votre liste sont achetés. Bonnes courses !',
    addPlaceholder: 'Ajouter un article…',
    itemPlaceholder: 'Nom de l’article',
    quantity: 'Quantité',
    group: 'Groupe',
    decrease: 'Diminuer la quantité',
    increase: 'Augmenter la quantité',
    toggle: 'Marquer « {name} » comme acheté',
    remove: 'Supprimer l’article',
    drag: 'Faire glisser pour réordonner',
    itemRemoved: 'Article supprimé',
    movedToPurchased: 'Déplacé vers Achetés',
    movedToPurchase: 'Remis dans À acheter',
    movedToGroup: 'Déplacé vers {group}',
    clearPurchased: 'Vider les achetés',
    clearTitle: 'Vider les articles achetés ?',
    clearBody:
      'Tous les articles de l’onglet Achetés seront supprimés. Vous pourrez annuler juste après.',
    clearConfirm: 'Vider la liste',
    cleared: 'Liste des achetés vidée'
  },
  settings: {
    title: 'Configuration',
    subtitle: 'Personnalisez La Compra.',
    appearance: 'Apparence',
    language: 'Langue',
    languageHelp: 'La Compra démarre dans la langue de votre navigateur.',
    detected: 'Détectée depuis votre navigateur',
    color: 'Couleur',
    colorHelp: 'Choisissez le fond et la couleur d’accent de l’application.',
    display: 'Affichage',
    showQuantities: 'Afficher les quantités',
    showQuantitiesHelp:
      'Afficher les contrôles de quantité à côté de chaque article.',
    quantitiesOn: 'Les quantités sont visibles',
    quantitiesOff: 'Les quantités sont masquées',
    groups: 'Groupes',
    groupsHelp:
      'Organisez les articles par rayon. Faites glisser les articles entre les groupes dans votre liste.',
    newGroupPlaceholder: 'Nouveau groupe, ex. Charcuterie',
    addGroup: 'Ajouter le groupe',
    groupExists: 'Un groupe avec ce nom existe déjà.',
    groupEmpty: 'Saisissez un nom pour le groupe.',
    groupTooLong: 'Le nom doit contenir moins de 32 caractères.',
    groupAdded: '« {name} » ajouté',
    removeGroup: 'Supprimer le groupe',
    removeGroupTitle: 'Supprimer « {name} » ?',
    removeGroupBody:
      'Les articles de ce groupe seront conservés et affichés sans groupe.',
    removeGroupConfirm: 'Supprimer le groupe',
    groupRemoved: '« {name} » supprimé',
    groupItemCount: '{count} article | {count} articles',
    restoreDefaults: 'Restaurer les groupes par défaut',
    defaultsRestored: 'Groupes par défaut restaurés',
    install: 'Installer l’application',
    installHelp:
      'Ajoutez La Compra à votre écran d’accueil pour y accéder en un geste, même hors ligne.',
    installButton: 'Installer sur cet appareil',
    installed: 'La Compra est installée',
    installedHelp:
      'Vous utilisez l’application installée. Votre liste fonctionne hors ligne.',
    iosTitle: 'Installer sur iPhone ou iPad',
    iosBody:
      'Safari n’affiche pas de bouton d’installation, mais vous pouvez ajouter l’application depuis le menu Partager.',
    iosStep1: 'Ouvrez La Compra dans Safari.',
    iosStep2: 'Touchez le bouton Partager dans la barre d’outils.',
    iosStep3: 'Choisissez « Sur l’écran d’accueil », puis touchez « Ajouter ».',
    androidTitle: 'Installer La Compra',
    androidBody:
      'Utilisez le menu de votre navigateur pour installer l’application sur cet appareil.',
    androidStep1: 'Ouvrez le menu du navigateur (⋮).',
    androidStep2:
      'Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».',
    androidStep3: 'C’est prêt ! La Compra apparaîtra avec vos autres applications.',
    data: 'Données',
    dataHelp:
      'Votre liste est enregistrée uniquement sur cet appareil. Aucun compte, aucun suivi.',
    resetData: 'Réinitialiser toutes les données',
    resetTitle: 'Réinitialiser La Compra ?',
    resetBody:
      'Cela supprime tous les articles, groupes et réglages enregistrés sur cet appareil. Cette action est irréversible.',
    resetConfirm: 'Tout réinitialiser',
    resetDone: 'Toutes les données ont été réinitialisées',
    aboutBody:
      'La Compra est une petite liste de courses privée. Elle fonctionne hors ligne et conserve tout en local.',
    madeFor: 'Faite pour des courses sereines.'
  },
  groups: {
    ungrouped: 'Sans groupe',
    defaults: {
      produce: 'Fruits & légumes',
      bakery: 'Boulangerie',
      meat: 'Viande',
      fish: 'Poisson & fruits de mer',
      dairy: 'Produits laitiers & œufs',
      frozen: 'Surgelés',
      pantry: 'Épicerie',
      drinks: 'Boissons',
      snacks: 'Snacks & sucreries',
      cleaning: 'Nettoyage',
      personal: 'Hygiène',
      household: 'Maison',
      baby: 'Bébé',
      pets: 'Animaux',
      other: 'Autre'
    }
  },
  theme: {
    white: 'Blanc',
    creme: 'Crème',
    sage: 'Sauge',
    sky: 'Ciel',
    dark: 'Sombre',
    midnight: 'Minuit'
  },
  sample: {
    tomatoes: 'Tomates',
    milk: 'Lait',
    bread: 'Pain au levain',
    dishSoap: 'Liquide vaisselle',
    bananas: 'Bananes'
  },
  common: {
    add: 'Ajouter',
    cancel: 'Annuler',
    close: 'Fermer',
    undo: 'Annuler',
    done: 'Terminé'
  }
}
