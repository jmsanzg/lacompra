export default {
  app: {
    name: 'La Compra',
    tagline: 'Tu lista de la compra'
  },
  nav: {
    purchase: 'Pendientes',
    purchased: 'Comprados',
    settings: 'Ajustes'
  },
  list: {
    purchaseTitle: 'Pendientes',
    purchasedTitle: 'Ya comprados',
    remaining: '{count} artículo pendiente | {count} artículos pendientes',
    purchasedCount: '{count} artículo comprado | {count} artículos comprados',
    summary: '{purchased} de {total} comprados',
    emptyTitle: 'Tu cesta está vacía',
    emptyBody:
      'Añade el primer artículo y empieza tu lista. Pulsa Intro para crear rápidamente la siguiente línea.',
    emptyAction: 'Añadir mi primer artículo',
    sampleAction: 'Cargar una lista de ejemplo',
    emptyPurchasedTitle: 'Todavía no has comprado nada',
    emptyPurchasedBody:
      'Marca un artículo en «Pendientes» y aparecerá aquí.',
    allDoneTitle: '¡Todo listo!',
    allDoneBody:
      'Todo lo de tu lista está en la cesta. ¡Disfruta de la compra!',
    addPlaceholder: 'Añadir un artículo…',
    itemPlaceholder: 'Nombre del artículo',
    quantity: 'Cantidad',
    group: 'Grupo',
    decrease: 'Reducir cantidad',
    increase: 'Aumentar cantidad',
    toggle: 'Marcar «{name}» como comprado',
    remove: 'Eliminar artículo',
    drag: 'Arrastra para ordenar',
    itemRemoved: 'Artículo eliminado',
    movedToPurchased: 'Movido a Comprados',
    movedToPurchase: 'Devuelto a «Pendientes»',
    movedToGroup: 'Movido a {group}',
    clearPurchased: 'Vaciar comprados',
    clearTitle: '¿Vaciar los artículos comprados?',
    clearBody:
      'Se eliminarán todos los artículos de la pestaña Comprados. Podrás deshacerlo justo después.',
    clearConfirm: 'Vaciar lista',
    cleared: 'Lista de comprados vaciada'
  },
  settings: {
    title: 'Configuración',
    subtitle: 'Haz que La Compra sea tuya.',
    appearance: 'Apariencia',
    language: 'Idioma',
    languageHelp: 'La Compra empieza en el idioma de tu navegador.',
    detected: 'Detectado en tu navegador',
    color: 'Color',
    colorHelp: 'Elige el fondo y el color de acento de la aplicación.',
    display: 'Visualización',
    showQuantities: 'Mostrar cantidades',
    showQuantitiesHelp:
      'Muestra los controles de cantidad junto a cada artículo.',
    quantitiesOn: 'Las cantidades son visibles',
    quantitiesOff: 'Las cantidades están ocultas',
    groups: 'Grupos',
    groupsHelp:
      'Organiza los artículos por secciones del supermercado. Arrastra artículos entre grupos en tu lista.',
    newGroupPlaceholder: 'Nuevo grupo, p. ej. Charcutería',
    addGroup: 'Añadir grupo',
    groupExists: 'Ya existe un grupo con ese nombre.',
    groupEmpty: 'Escribe un nombre para el grupo.',
    groupTooLong: 'El nombre debe tener menos de 32 caracteres.',
    groupAdded: '«{name}» añadido',
    removeGroup: 'Eliminar grupo',
    removeGroupTitle: '¿Eliminar «{name}»?',
    removeGroupBody:
      'Los artículos de este grupo se conservarán y aparecerán sin grupo.',
    removeGroupConfirm: 'Eliminar grupo',
    groupRemoved: '«{name}» eliminado',
    groupItemCount: '{count} artículo | {count} artículos',
    restoreDefaults: 'Restaurar grupos predeterminados',
    defaultsRestored: 'Grupos predeterminados restaurados',
    install: 'Instalar aplicación',
    installHelp:
      'Añade La Compra a tu pantalla de inicio para acceder con un toque, incluso sin conexión.',
    installButton: 'Instalar en este dispositivo',
    installed: 'La Compra está instalada',
    installedHelp:
      'Estás usando la aplicación instalada. Tu lista funciona sin conexión.',
    iosTitle: 'Instalar en iPhone o iPad',
    iosBody:
      'Safari no muestra un botón de instalación, pero puedes añadir la aplicación desde el menú Compartir.',
    iosStep1: 'Abre La Compra en Safari.',
    iosStep2: 'Toca el botón Compartir de la barra de herramientas.',
    iosStep3:
      'Elige «Añadir a pantalla de inicio» y toca «Añadir».',
    androidTitle: 'Instalar La Compra',
    androidBody:
      'Usa el menú de tu navegador para instalar la aplicación en este dispositivo.',
    androidStep1: 'Abre el menú del navegador (⋮).',
    androidStep2:
      'Elige «Instalar aplicación» o «Añadir a pantalla de inicio».',
    androidStep3:
      '¡Listo! La Compra aparecerá junto al resto de tus aplicaciones.',
    data: 'Datos',
    dataHelp:
      'Tu lista se guarda solo en este dispositivo. Sin cuentas ni seguimiento.',
    resetData: 'Restablecer todos los datos',
    resetTitle: '¿Restablecer La Compra?',
    resetBody:
      'Se eliminarán todos los artículos, grupos y ajustes guardados en este dispositivo. No se puede deshacer.',
    resetConfirm: 'Restablecer todo',
    resetDone: 'Todos los datos se han restablecido',
    aboutBody:
      'La Compra es una lista de la compra pequeña y privada. Funciona sin conexión y guarda todo en local.',
    madeFor: 'Hecha para comprar con calma.'
  },
  groups: {
    ungrouped: 'Sin grupo',
    defaults: {
      produce: 'Frutas y verduras',
      bakery: 'Panadería',
      meat: 'Carne',
      fish: 'Pescado y marisco',
      dairy: 'Lácteos y huevos',
      frozen: 'Congelados',
      pantry: 'Despensa',
      drinks: 'Bebidas',
      snacks: 'Snacks y dulces',
      cleaning: 'Limpieza',
      personal: 'Cuidado personal',
      household: 'Hogar',
      baby: 'Bebé',
      pets: 'Mascotas',
      other: 'Otros'
    }
  },
  theme: {
    white: 'Blanco',
    creme: 'Crema',
    sage: 'Salvia',
    sky: 'Cielo',
    dark: 'Oscuro',
    midnight: 'Medianoche'
  },
  sample: {
    tomatoes: 'Tomates',
    milk: 'Leche',
    bread: 'Pan de masa madre',
    dishSoap: 'Lavavajillas',
    bananas: 'Plátanos'
  },
  common: {
    add: 'Añadir',
    cancel: 'Cancelar',
    close: 'Cerrar',
    undo: 'Deshacer',
    done: 'Hecho'
  }
}
