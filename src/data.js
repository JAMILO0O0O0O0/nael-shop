export const imagePool = [
  'https://images.unsplash.com/photo-1700832082152-0416a3ee5e60?q=80&w=1173&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  'https://images.unsplash.com/photo-1605176173609-a0067079b419?q=80&w=1172&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  'https://images.unsplash.com/photo-1615486511484-92e172cc4fe0?q=80&w=1171&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  'https://plus.unsplash.com/premium_photo-1723921308333-013c017c4878?q=80&w=752&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  'https://plus.unsplash.com/premium_photo-1723489231878-3e3170c26999?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  'https://images.unsplash.com/photo-1630531210974-dab9b07c4eff?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  'https://images.unsplash.com/photo-1565647946321-a146ac24a220?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D'
]

export const initialCategories = [
  { id: 'audio', name: 'Audio' },
  { id: 'wearables', name: 'Wearables' },
  { id: 'accessories', name: 'Accessories' },
  { id: 'home', name: 'Home & Office' },
  { id: 'footwear', name: 'Footwear' },
  { id: 'computing', name: 'Computing' }
]

export const initialProducts = [
  { id: 'p1', name: 'Aurora Headphones', category: 'audio', price: 249.99, stock: 15, colors: ['#1e1e1e', '#d4d4d4', '#3b82f6'], properties: ['Bluetooth 5.3', '40h battery', 'ANC'], description: 'Immersive over-ear headphones with adaptive noise cancellation, plush memory foam earcups, and 40 hours of battery life. The Aurora series is engineered for audiophiles who demand clarity and comfort during long listening sessions. Featuring a lightweight aluminum frame, breathable protein leather cushions, and a foldable design for easy travel.', image: imagePool[0], icon: 'fa-headphones', date: '2024-03-12T10:22:00Z' },
  { id: 'p2', name: 'Nova Smartwatch', category: 'wearables', price: 199.00, stock: 8, colors: ['#0f172a', '#e11d48', '#a3a3a3'], properties: ['AMOLED', 'GPS', 'Waterproof'], description: 'Sleek smartwatch with a vivid AMOLED display, built-in GPS, heart-rate monitoring, and 5ATM water resistance. Track over 40 workout modes, receive smart notifications, and enjoy up to 14 days of battery life. The Nova pairs seamlessly with both iOS and Android.', image: imagePool[1], icon: 'fa-clock', date: '2024-05-20T14:00:00Z' },
  { id: 'p3', name: 'Eclipse Backpack', category: 'accessories', price: 89.50, stock: 3, colors: ['#1e293b', '#b45309', '#166534'], properties: ['Water resistant', '20L', 'Laptop 16"'], description: 'Minimalist everyday backpack with a padded 16-inch laptop sleeve, water-resistant fabric, and a sleek profile. The Eclipse features a hidden anti-theft pocket, breathable mesh back panel, and YKK zippers. 20L capacity perfect for daily commutes or weekend trips.', image: imagePool[2], icon: 'fa-bag-shopping', date: '2024-01-08T09:15:00Z' },
  { id: 'p4', name: 'Lumen Desk Lamp', category: 'home', price: 59.99, stock: 22, colors: ['#ffffff', '#fde68a', '#94a3b8'], properties: ['Dimmable', 'Wireless charging', 'USB-C'], description: 'Modern LED desk lamp with stepless dimming, a built-in wireless charging pad, and a USB-C port. The Lumen offers 5 color temperatures, a memory function, and a touch-sensitive control strip. Perfect for study, work, or bedside reading.', image: imagePool[3], icon: 'fa-lightbulb', date: '2024-07-01T11:45:00Z' },
  { id: 'p5', name: 'Terra Sneakers', category: 'footwear', price: 129.90, stock: 6, colors: ['#f5f5f5', '#1e1e1e', '#b91c1c'], properties: ['Recycled', 'CloudFoam', 'Unisex'], description: 'Sustainable sneakers made with recycled materials, featuring CloudFoam cushioning for all-day comfort. The Terra is built with a breathable knit upper, a durable rubber outsole, and a removable insole. Unisex design that fits any wardrobe.', image: imagePool[4], icon: 'fa-shoe-prints', date: '2023-11-11T08:30:00Z' },
  { id: 'p6', name: 'Pulse Speaker', category: 'audio', price: 79.00, stock: 0, colors: ['#2563eb', '#111827', '#dc2626'], properties: ['IPX7', '360° sound', '12h playback'], description: 'Portable Bluetooth speaker with 360° sound, IPX7 waterproof rating, and 12 hours of playback. The Pulse is drop-resistant, pairs two speakers for stereo mode, and includes a built-in mic for calls.', image: imagePool[5], icon: 'fa-volume-high', date: '2024-02-18T16:20:00Z' },
  { id: 'p7', name: 'Vista 4K Monitor', category: 'computing', price: 349.00, stock: 4, colors: ['#1f2937', '#e5e7eb'], properties: ['27"', 'HDR10', 'USB-C 90W'], description: '27-inch 4K UHD monitor with HDR10, 99% sRGB coverage, and USB-C power delivery up to 90W. The Vista features an IPS panel with a 60Hz refresh rate, built-in speakers, and a height-adjustable stand. Ideal for creators and professionals.', image: imagePool[6], icon: 'fa-tv', date: '2024-06-25T13:10:00Z' },
  { id: 'p8', name: 'Aero Keyboard', category: 'computing', price: 119.99, stock: 11, colors: ['#ffffff', '#1e1e1e', '#cbd5e1'], properties: ['Mechanical', 'RGB', 'Wireless'], description: 'Low-profile mechanical keyboard with hot-swappable switches, per-key RGB lighting, and tri-mode wireless connectivity. The Aero includes a 4000mAh battery, PBT keycaps, and a sturdy aluminum top plate. Typing perfection for work and play.', image: imagePool[7], icon: 'fa-keyboard', date: '2024-04-05T07:50:00Z' },
  { id: 'p9', name: 'Zen Mouse', category: 'computing', price: 49.90, stock: 14, colors: ['#1e1e1e', '#f1f5f9', '#7c3aed'], properties: ['8000 DPI', 'Silent', 'Ergonomic'], description: 'Ergonomic wireless mouse with silent clicks, 8000 DPI optical sensor, and a comfortable sculpted shape. The Zen connects via 2.4GHz or Bluetooth and offers up to 70 days of battery life on a single charge.', image: imagePool[0], icon: 'fa-computer-mouse', date: '2024-08-14T15:35:00Z' },
  { id: 'p10', name: 'Flux Power Bank', category: 'accessories', price: 39.99, stock: 25, colors: ['#111827', '#3b82f6', '#10b981'], properties: ['20000mAh', 'PD 30W', 'Dual port'], description: '20000mAh power bank with 30W USB-C Power Delivery and dual output. The Flux can charge a laptop, phone, and earbuds simultaneously. Includes a digital display showing remaining battery percentage.', image: imagePool[1], icon: 'fa-battery-full', date: '2024-09-01T12:00:00Z' },
  { id: 'p11', name: 'Orbit Ring Light', category: 'home', price: 69.00, stock: 9, colors: ['#ffffff', '#cbd5e1', '#fbbf24'], properties: ['10"', '3 color modes', 'Tripod'], description: '10-inch LED ring light with three color temperatures, adjustable brightness, and a sturdy tripod stand. The Orbit includes a phone holder, a remote shutter, and a USB power adapter. Perfect for streaming and selfies.', image: imagePool[2], icon: 'fa-ring', date: '2024-10-10T18:25:00Z' },
  { id: 'p12', name: 'Strata Notebook', category: 'home', price: 24.50, stock: 30, colors: ['#1e293b', '#b45309', '#166534'], properties: ['A5', 'Dotted', '100gsm'], description: 'Premium A5 dotted notebook with 100gsm fountain-pen-friendly paper and a lay-flat binding. The Strata has 160 pages, an elastic closure, and a soft-touch cover. Ideal for bullet journaling and note-taking.', image: imagePool[3], icon: 'fa-book', date: '2024-11-22T09:00:00Z' }
]

// Seed extra demo products using the new imagePool
export function seedExtraProducts(products) {
  const categoryPool = ['audio', 'wearables', 'accessories', 'home', 'footwear', 'computing']
  const namePool = ['Pro', 'Max', 'Lite', 'Air', 'Neo', 'Ultra', 'Mini', 'Plus', 'Edge', 'Core']
  const baseNames = ['Wireless Earbuds', 'Fitness Band', 'Travel Pouch', 'Smart Bulb', 'Running Shoes', 'USB Hub', 'Monitor Stand', 'Desk Pad', 'Webcam', 'Microphone', 'Phone Case', 'Charger', 'Cable Kit', 'Mouse Pad', 'Laptop Sleeve']
  for (let i = 0; i < 40; i++) {
    const cat = categoryPool[i % categoryPool.length]
    const base = baseNames[i % baseNames.length]
    const variant = namePool[i % namePool.length]
    const daysAgo = Math.floor(Math.random() * 300)
    const dateObj = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000)
    products.push({
      id: 'auto-' + i,
      name: `${base} ${variant}`,
      category: cat,
      price: +(Math.random() * 300 + 19).toFixed(2),
      stock: Math.floor(Math.random() * 40),
      colors: ['#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'), '#0f172a', '#f1f5f9'],
      properties: ['Premium', 'Warranty', 'Fast ship'],
      description: `A premium ${base.toLowerCase()} designed for everyday use. Includes ${variant.toLowerCase()} features and high-quality materials. Engineered with care and backed by a 2-year warranty. Perfect blend of form and function for modern living.`,
      image: imagePool[i % imagePool.length],
      icon: 'fa-box',
      date: dateObj.toISOString()
    })
  }
}