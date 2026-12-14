// ============================================================
//  ТОВАРЫ NORDVEIL
//  Фото — бесплатные снимки с Unsplash (список в CREDITS.md).
//  Замените images на свои файлы в public/products/ (4:5, webp/jpg),
//  цены — в рублях, целым числом.
// ============================================================

export const CATEGORIES = [
  { id: 'all', label: 'Все' },
  { id: 'outer', label: 'Верхняя одежда' },
  { id: 'knit', label: 'Трикотаж' },
  { id: 'pants', label: 'Брюки' },
];

export const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

// Таблица размеров (см), общая для всех вещей
export const SIZE_TABLE = {
  head: ['Размер', 'Рост', 'Грудь', 'Талия', 'Бёдра'],
  rows: [
    ['XS', '160–168', '82–86', '66–70', '88–92'],
    ['S', '165–172', '86–92', '70–76', '92–96'],
    ['M', '170–178', '92–98', '76–82', '96–102'],
    ['L', '175–184', '98–106', '82–90', '102–108'],
    ['XL', '180–190', '106–114', '90–98', '108–114'],
  ],
};

export const PRODUCTS = [
  {
    id: 'shtorm',
    name: 'Пальто «Шторм»',
    category: 'outer',
    price: 18900,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    color: 'Серый туман',
    images: ['/products/shtorm-1.webp', '/products/shtorm-2.webp'],
    description:
      'Оверсайз-пальто с опущенным плечом и глубоким запахом. Плотная шерсть держит форму на ветру, длина — ниже колена.',
    composition: '70% шерсть, 30% полиамид. Подкладка: 100% вискоза.',
    care: 'Только сухая чистка. Хранить на широких плечиках.',
  },
  {
    id: 'kosa',
    name: 'Пуховик «Куршская коса»',
    category: 'outer',
    price: 24900,
    sizes: ['S', 'M', 'L', 'XL'],
    color: 'Графит',
    images: ['/products/kosa-1.webp', '/products/kosa-2.webp'],
    description:
      'Пуховик с высоким воротом-стойкой и узкой стёжкой. Матовая ветрозащитная ткань, тёплый до −25 °C.',
    composition: 'Верх: 100% полиэстер с мембраной. Утеплитель: 90% пух, 10% перо.',
    care: 'Деликатная стирка 30 °C, сушить с теннисными мячами.',
  },
  {
    id: 'tuman',
    name: 'Худи «Туман»',
    category: 'knit',
    price: 6900,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    color: 'Туманно-серый',
    images: ['/products/tuman-1.webp', '/products/tuman-2.webp'],
    description:
      'Плотное худи из футера 480 г/м² со свободной посадкой и двойным капюшоном. Не теряет форму после стирок.',
    composition: '100% хлопок, футер с начёсом.',
    care: 'Стирка 30 °C наизнанку, не использовать сушильную машину.',
  },
  {
    id: 'duna',
    name: 'Свитер «Дюна»',
    category: 'knit',
    price: 8400,
    sizes: ['S', 'M', 'L', 'XL'],
    color: 'Табачный',
    images: ['/products/duna-1.webp', '/products/duna-2.webp'],
    description:
      'Свитер свободной вязки с опущенным плечом. Мягкая шерсть мериноса тёплого табачного оттенка — как дюны в пасмурный день.',
    composition: '60% шерсть мериноса, 40% акрил.',
    care: 'Ручная стирка 30 °C, сушить горизонтально.',
  },
  {
    id: 'prichal',
    name: 'Брюки «Причал»',
    category: 'pants',
    price: 7200,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    color: 'Молочный',
    images: ['/products/prichal-1.webp', '/products/prichal-2.webp'],
    description:
      'Широкие брюки со складками и эластичным поясом сзади. Плотный твил, который не мнётся в дороге.',
    composition: '98% хлопок, 2% эластан.',
    care: 'Стирка 40 °C, гладить с изнанки.',
  },
  {
    id: 'veter',
    name: 'Шарф «Ветер»',
    category: 'knit',
    price: 3900,
    sizes: ['ONE'],
    color: 'Туманно-серый',
    images: ['/products/veter-1.webp', '/products/veter-2.webp'],
    description: 'Длинный шарф 220 см из мягкой шерсти. Можно носить как палантин.',
    composition: '80% шерсть, 20% кашемир.',
    care: 'Ручная стирка 30 °C.',
  },
  {
    id: 'mayak',
    name: 'Лонгслив «Маяк»',
    category: 'knit',
    price: 4900,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    color: 'Молочный',
    images: ['/products/mayak-1.webp', '/products/mayak-2.webp'],
    description: 'Базовый лонгслив из плотного джерси с удлинёнными манжетами. Под пальто и сам по себе.',
    composition: '100% хлопок пенье.',
    care: 'Стирка 30 °C.',
  },
  {
    id: 'otliv',
    name: 'Жилет «Отлив»',
    category: 'outer',
    price: 11500,
    sizes: ['S', 'M', 'L', 'XL'],
    color: 'Чёрный',
    images: ['/products/otliv-1.webp', '/products/otliv-2.webp'],
    description: 'Стёганый жилет-оверсайз с воротником-стойкой. Слой между худи и пальто.',
    composition: 'Верх: 100% нейлон. Утеплитель: эко-пух.',
    care: 'Деликатная стирка 30 °C.',
  },
];

export const LOOKBOOK = [
  { src: '/lookbook/look-1.webp', caption: 'Зеленоградск, 07:40 · туман с моря' },
  { src: '/lookbook/look-2.webp', caption: 'Светлогорск · ветер 12 м/с' },
  { src: '/lookbook/look-3.webp', caption: 'Куршская коса · утренний туман' },
  { src: '/lookbook/look-4.webp', caption: 'Павильон на берегу · Балтийск' },
  { src: '/lookbook/look-5.webp', caption: 'Янтарный · −4 °C' },
  { src: '/lookbook/look-6.webp', caption: 'Морское · отлив' },
];

export const formatPrice = (n) => n.toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₽';
export const findProduct = (id) => PRODUCTS.find((p) => p.id === id);
