export default {
  app: {
    name: 'La Compra',
    tagline: 'Deine Einkaufsliste'
  },
  nav: {
    purchase: 'Zu kaufen',
    purchased: 'Gekauft',
    settings: 'Einstellungen'
  },
  list: {
    purchaseTitle: 'Zu kaufen',
    purchasedTitle: 'Schon gekauft',
    remaining: '{count} Artikel zu kaufen | {count} Artikel zu kaufen',
    purchasedCount: '{count} Artikel gekauft | {count} Artikel gekauft',
    summary: '{purchased} von {total} gekauft',
    emptyTitle: 'Dein Korb ist leer',
    emptyBody:
      'Füge den ersten Artikel hinzu. Mit Enter erstellst du schnell die nächste Zeile.',
    emptyAction: 'Ersten Artikel hinzufügen',
    sampleAction: 'Beispielliste laden',
    emptyPurchasedTitle: 'Noch nichts gekauft',
    emptyPurchasedBody:
      'Hake einen Artikel unter „Zu kaufen“ ab, dann erscheint er hier.',
    allDoneTitle: 'Alles erledigt!',
    allDoneBody:
      'Alles auf deiner Liste ist im Korb. Viel Spaß beim Einkaufen!',
    addPlaceholder: 'Artikel hinzufügen…',
    itemPlaceholder: 'Artikelname',
    quantity: 'Menge',
    group: 'Gruppe',
    decrease: 'Menge verringern',
    increase: 'Menge erhöhen',
    toggle: '„{name}“ als gekauft markieren',
    remove: 'Artikel entfernen',
    drag: 'Zum Sortieren ziehen',
    itemRemoved: 'Artikel entfernt',
    movedToPurchased: 'Zu „Gekauft“ verschoben',
    movedToPurchase: 'Zurück zu „Zu kaufen“',
    movedToGroup: 'Verschoben nach {group}',
    clearPurchased: 'Gekaufte löschen',
    clearTitle: 'Gekaufte Artikel löschen?',
    clearBody:
      'Alle Artikel im Tab „Gekauft“ werden entfernt. Du kannst es direkt danach rückgängig machen.',
    clearConfirm: 'Liste leeren',
    cleared: 'Gekaufte Liste geleert'
  },
  settings: {
    title: 'Einstellungen',
    subtitle: 'Mach La Compra zu deiner App.',
    appearance: 'Darstellung',
    language: 'Sprache',
    languageHelp: 'La Compra startet in der Sprache deines Browsers.',
    detected: 'Aus deinem Browser erkannt',
    color: 'Farbe',
    colorHelp: 'Wähle Hintergrund und Akzentfarbe der App.',
    display: 'Anzeige',
    showQuantities: 'Mengen anzeigen',
    showQuantitiesHelp: 'Zeige die Mengensteuerung neben jedem Artikel.',
    quantitiesOn: 'Mengen sind sichtbar',
    quantitiesOff: 'Mengen sind ausgeblendet',
    groups: 'Gruppen',
    groupsHelp:
      'Sortiere Artikel nach Supermarkt-Bereichen. Ziehe Artikel in deiner Liste zwischen Gruppen.',
    newGroupPlaceholder: 'Neue Gruppe, z. B. Wurst',
    addGroup: 'Gruppe hinzufügen',
    groupExists: 'Eine Gruppe mit diesem Namen gibt es bereits.',
    groupEmpty: 'Gib einen Namen für die Gruppe ein.',
    groupTooLong: 'Der Name darf höchstens 32 Zeichen haben.',
    groupAdded: '„{name}“ hinzugefügt',
    removeGroup: 'Gruppe entfernen',
    removeGroupTitle: '„{name}“ entfernen?',
    removeGroupBody:
      'Die Artikel dieser Gruppe bleiben erhalten und werden ohne Gruppe angezeigt.',
    removeGroupConfirm: 'Gruppe entfernen',
    groupRemoved: '„{name}“ entfernt',
    groupItemCount: '{count} Artikel | {count} Artikel',
    restoreDefaults: 'Standardgruppen wiederherstellen',
    defaultsRestored: 'Standardgruppen wiederhergestellt',
    install: 'App installieren',
    installHelp:
      'Füge La Compra zum Startbildschirm hinzu – für schnellen Zugriff, auch offline.',
    installButton: 'Auf diesem Gerät installieren',
    installed: 'La Compra ist installiert',
    installedHelp:
      'Du verwendest die installierte App. Deine Liste funktioniert offline.',
    iosTitle: 'Auf iPhone oder iPad installieren',
    iosBody:
      'Safari zeigt keinen Installationsbutton, aber du kannst die App über das Teilen-Menü hinzufügen.',
    iosStep1: 'Öffne La Compra in Safari.',
    iosStep2: 'Tippe in der Symbolleiste auf „Teilen“.',
    iosStep3:
      'Wähle „Zum Home-Bildschirm“ und tippe anschließend auf „Hinzufügen“.',
    androidTitle: 'La Compra installieren',
    androidBody:
      'Nutze das Browsermenü, um die App auf diesem Gerät zu installieren.',
    androidStep1: 'Öffne das Browsermenü (⋮).',
    androidStep2:
      'Wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.',
    androidStep3:
      'Fertig! La Compra erscheint bei deinen anderen Apps.',
    data: 'Daten',
    dataHelp:
      'Deine Liste wird nur auf diesem Gerät gespeichert. Kein Konto, kein Tracking.',
    resetData: 'Alle Daten zurücksetzen',
    resetTitle: 'La Compra zurücksetzen?',
    resetBody:
      'Alle Artikel, Gruppen und Einstellungen auf diesem Gerät werden gelöscht. Das kann nicht rückgängig gemacht werden.',
    resetConfirm: 'Alles zurücksetzen',
    resetDone: 'Alle Daten zurückgesetzt',
    aboutBody:
      'La Compra ist eine kleine, private Einkaufsliste. Sie funktioniert offline und speichert alles lokal.',
    madeFor: 'Gemacht für entspanntes Einkaufen.'
  },
  groups: {
    ungrouped: 'Ohne Gruppe',
    defaults: {
      produce: 'Obst & Gemüse',
      bakery: 'Backwaren',
      meat: 'Fleisch',
      fish: 'Fisch & Meeresfrüchte',
      dairy: 'Milchprodukte & Eier',
      frozen: 'Tiefkühl',
      pantry: 'Vorrat',
      drinks: 'Getränke',
      snacks: 'Snacks & Süßes',
      cleaning: 'Reinigung',
      personal: 'Körperpflege',
      household: 'Haushalt',
      baby: 'Baby',
      pets: 'Haustiere',
      other: 'Sonstiges'
    }
  },
  theme: {
    white: 'Weiß',
    creme: 'Crème',
    sage: 'Salbei',
    sky: 'Himmel',
    dark: 'Dunkel',
    midnight: 'Mitternacht'
  },
  sample: {
    tomatoes: 'Tomaten',
    milk: 'Milch',
    bread: 'Sauerteigbrot',
    dishSoap: 'Spülmittel',
    bananas: 'Bananen'
  },
  common: {
    add: 'Hinzufügen',
    cancel: 'Abbrechen',
    close: 'Schließen',
    undo: 'Rückgängig',
    done: 'Fertig'
  }
}
