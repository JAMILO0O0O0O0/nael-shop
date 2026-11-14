export const translations = {
  en: {
    adminBtn: 'Admin',
    needHelp: 'Need help?',
    helpText: 'Our support team is available 24/7 for you.',
    whatsappHint: 'Click any product to chat with us on WhatsApp about it — the image link is included.',
    contactFeedback: 'Contact & feedback',
    contactFeedbackText: 'We’d love to hear from you — reach out anytime.',
    address: '123 design avenue, NYC',
    hours: 'Mon–Sat, 9am – 9pm EST',
    mapNote: 'Map is for location reference only — you can pan and zoom, but no external links are active.',
    adminAccess: 'Admin access',
    username: 'Username',
    password: 'Password',
    signIn: 'Sign in',
    adminNote: 'Use admin / admin123 (demo)',
    loggedIn: 'Logged in as admin',
    manageCategories: 'Manage categories',
    addBtn: 'Add',
    addProduct: 'Add product',
    productName: 'Product name',
    category: 'Category',
    priceLabel: 'Price ($)',
    stockLabel: 'Stock',
    propertiesLabel: 'Properties (comma separated)',
    imageUrlLabel: 'Product image URL',
    colorsLabel: 'Colors (pick and add)',
    addColor: 'Add color',
    descriptionLabel: 'Product details / description',
    addProductBtn: 'Add product',
    adminProductNote: 'New product appears instantly in its category',
    premiumCollection: 'Premium collection',
    all: 'All',
    products: 'products',
    showing: 'Showing',
    of: 'of',
    noProducts: 'No products found',
    inStock: 'in stock',
    left: 'left',
    outOfStock: 'out of stock',
    colors: 'colors',
    clickWhatsapp: 'Click to chat on WhatsApp',
    addedOn: 'Added',
    searchingFor: 'Searching for:',
    clearAll: 'Clear all',
    searchPlaceholder: 'Search products, colors, properties, descriptions...',
    suggestions: 'Suggestions',
    noSuggestions: 'No matches found',
    matchIn: 'match in',
    fields: {
      name: 'name',
      category: 'category',
      description: 'description',
      properties: 'properties',
      color: 'color',
      price: 'price',
      stock: 'stock'
    }
  },
  ar: {
    adminBtn: 'المشرف',
    needHelp: 'تحتاج مساعدة؟',
    helpText: 'فريق الدعم متاح على مدار الساعة لخدمتك.',
    whatsappHint: 'اضغط على أي منتج للتواصل معنا عبر واتساب — رابط الصورة مُرفق.',
    contactFeedback: 'تواصل وأرسل ملاحظاتك',
    contactFeedbackText: 'يسعدنا أن نسمع منك — تواصل في أي وقت.',
    address: '123 شارع التصميم، نيويورك',
    hours: 'الإثنين–السبت، 9ص – 9م EST',
    mapNote: 'الخريطة للاستدلال على الموقع فقط — يمكنك التحرك والتكبير، لكن لا توجد روابط خارجية مفعّلة.',
    adminAccess: 'دخول المشرف',
    username: 'اسم المستخدم',
    password: 'كلمة المرور',
    signIn: 'تسجيل الدخول',
    adminNote: 'استخدم admin / admin123 (تجريبي)',
    loggedIn: 'مسجّل الدخول كمشرف',
    manageCategories: 'إدارة الفئات',
    addBtn: 'إضافة',
    addProduct: 'إضافة منتج',
    productName: 'اسم المنتج',
    category: 'الفئة',
    priceLabel: 'السعر ($)',
    stockLabel: 'المخزون',
    propertiesLabel: 'الخصائص (مفصولة بفواصل)',
    imageUrlLabel: 'رابط صورة المنتج',
    colorsLabel: 'الألوان (اختر وأضف)',
    addColor: 'إضافة لون',
    descriptionLabel: 'تفاصيل / وصف المنتج',
    addProductBtn: 'إضافة منتج',
    adminProductNote: 'يظهر المنتج الجديد فوراً في فئته',
    premiumCollection: 'التشكيلة المميزة',
    all: 'الكل',
    products: 'منتجات',
    showing: 'عرض',
    of: 'من',
    noProducts: 'لا توجد منتجات',
    inStock: 'في المخزون',
    left: 'متبقي',
    outOfStock: 'نفدت الكمية',
    colors: 'ألوان',
    clickWhatsapp: 'اضغط للتواصل عبر واتساب',
    addedOn: 'أضيف في',
    searchingFor: 'تبحث عن:',
    clearAll: 'مسح الكل',
    searchPlaceholder: 'ابحث في الأسماء، الفئات، الأوصاف، الخصائص، الألوان...',
    suggestions: 'اقتراحات',
    noSuggestions: 'لا توجد نتائج مطابقة',
    matchIn: 'تطابق في',
    fields: {
      name: 'الاسم',
      category: 'الفئة',
      description: 'الوصف',
      properties: 'الخصائص',
      color: 'اللون',
      price: 'السعر',
      stock: 'المخزون'
    }
  }
}

export function t(lang, key) {
  const parts = key.split('.')
  let val = translations[lang]
  for (const p of parts) {
    if (val && val[p] !== undefined) val = val[p]
    else return key
  }
  return val
}

export function escapeHtml(str) {
  if (!str) return ''
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]))
}

export function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// returns HTML string with <mark> around matches (mirrors original)
export function highlightMatch(text, term) {
  if (!term || !text) return escapeHtml(text || '')
  const safeTerm = escapeRegex(term)
  const regex = new RegExp(`(${safeTerm})`, 'gi')
  return escapeHtml(text).replace(regex, '<mark>$1</mark>')
}