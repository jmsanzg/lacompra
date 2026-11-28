export default {
  app: {
    name: 'La Compra',
    tagline: 'Your shopping list'
  },
  nav: {
    purchase: 'To purchase',
    purchased: 'Purchased',
    settings: 'Configuration'
  },
  list: {
    purchaseTitle: 'To purchase',
    purchasedTitle: 'Already purchased',
    remaining: '{count} item left to buy | {count} items left to buy',
    purchasedCount: '{count} item bought | {count} items bought',
    summary: '{purchased} of {total} bought',
    emptyTitle: 'Your basket is empty',
    emptyBody:
      'Add the first item and start your list. Press Enter to quickly create the next line.',
    emptyAction: 'Add your first item',
    sampleAction: 'Load an example list',
    emptyPurchasedTitle: 'Nothing purchased yet',
    emptyPurchasedBody: 'Tick an item in “To purchase” and it will move here.',
    allDoneTitle: 'All done!',
    allDoneBody: 'Everything on your list is in the basket. Enjoy your shopping!',
    addPlaceholder: 'Add an item…',
    itemPlaceholder: 'Item name',
    quantity: 'Quantity',
    group: 'Group',
    decrease: 'Decrease quantity',
    increase: 'Increase quantity',
    toggle: 'Mark “{name}” as purchased',
    remove: 'Remove item',
    drag: 'Drag to reorder',
    itemRemoved: 'Item removed',
    movedToPurchased: 'Moved to Purchased',
    movedToPurchase: 'Moved back to To purchase',
    movedToGroup: 'Moved to {group}',
    clearPurchased: 'Clear purchased',
    clearTitle: 'Clear purchased items?',
    clearBody:
      'This removes every item in the purchased tab. You can undo it right after.',
    clearConfirm: 'Clear list',
    cleared: 'Purchased list cleared'
  },
  settings: {
    title: 'Configuration',
    subtitle: 'Make La Compra yours.',
    appearance: 'Appearance',
    language: 'Language',
    languageHelp: 'La Compra starts in your browser language.',
    detected: 'Detected from your browser',
    color: 'Color',
    colorHelp: 'Choose the background and accent of the app.',
    display: 'Display',
    showQuantities: 'Show quantities',
    showQuantitiesHelp: 'Display the quantity controls next to each item.',
    quantitiesOn: 'Quantities are visible',
    quantitiesOff: 'Quantities are hidden',
    groups: 'Grouping',
    groupsHelp:
      'Organise items by supermarket section. Drag items between groups on your list.',
    newGroupPlaceholder: 'New group name, e.g. Deli',
    addGroup: 'Add group',
    groupExists: 'A group with that name already exists.',
    groupEmpty: 'Type a name for the group.',
    groupTooLong: 'Keep the name under 32 characters.',
    groupAdded: '“{name}” added',
    removeGroup: 'Remove group',
    removeGroupTitle: 'Remove “{name}”?',
    removeGroupBody:
      'The items in this group will be kept and shown as ungrouped.',
    removeGroupConfirm: 'Remove group',
    groupRemoved: '“{name}” removed',
    groupItemCount: '{count} item | {count} items',
    restoreDefaults: 'Restore default groups',
    defaultsRestored: 'Default groups restored',
    install: 'Install app',
    installHelp:
      'Add La Compra to your home screen for one-tap access, even offline.',
    installButton: 'Install on this device',
    installed: 'La Compra is installed',
    installedHelp: 'You are using the installed app. Your list works offline.',
    iosTitle: 'Install on iPhone or iPad',
    iosBody:
      'Safari does not show an install button, but you can add the app from the Share menu.',
    iosStep1: 'Open La Compra in Safari.',
    iosStep2: 'Tap the Share button in the toolbar.',
    iosStep3: 'Choose “Add to Home Screen”, then tap “Add”.',
    androidTitle: 'Install La Compra',
    androidBody: 'Use your browser menu to install the app on this device.',
    androidStep1: 'Open the browser menu (⋮).',
    androidStep2: 'Choose “Install app” or “Add to Home screen”.',
    androidStep3: 'Ready! La Compra will appear with your other apps.',
    data: 'Data',
    dataHelp:
      'Your list is saved only on this device. No account, no tracking.',
    resetData: 'Reset all data',
    resetTitle: 'Reset La Compra?',
    resetBody:
      'This deletes every item, group and setting stored on this device. This cannot be undone.',
    resetConfirm: 'Reset everything',
    resetDone: 'All data reset',
    aboutBody:
      'La Compra is a tiny, private shopping list. It works offline and stores everything locally.',
    madeFor: 'Made for calm grocery runs.'
  },
  groups: {
    ungrouped: 'Ungrouped',
    defaults: {
      produce: 'Fruit & vegetables',
      bakery: 'Bakery',
      meat: 'Meat',
      fish: 'Fish & seafood',
      dairy: 'Dairy & eggs',
      frozen: 'Frozen',
      pantry: 'Pantry',
      drinks: 'Drinks',
      snacks: 'Snacks & sweets',
      cleaning: 'Cleaning',
      personal: 'Personal care',
      household: 'Household',
      baby: 'Baby',
      pets: 'Pets',
      other: 'Other'
    }
  },
  theme: {
    white: 'White',
    creme: 'Crème',
    sage: 'Sage',
    sky: 'Sky',
    dark: 'Dark',
    midnight: 'Midnight'
  },
  sample: {
    tomatoes: 'Tomatoes',
    milk: 'Milk',
    bread: 'Sourdough bread',
    dishSoap: 'Dish soap',
    bananas: 'Bananas'
  },
  common: {
    add: 'Add',
    cancel: 'Cancel',
    close: 'Close',
    undo: 'Undo',
    done: 'Done'
  }
}
