<template>
  <div
    class="product-card"
    :class="{ 'search-hit': isSearchHit }"
    style="position: relative"
  >
    <!-- Modern Floating Edit Button (Admin Only) -->
    <button
      v-if="isAdmin"
      type="button"
      class="edit-product-btn"
      @click.stop="onEditClick"
      :title="t('editProductBtn')"
    >
      <i class="fas fa-pen" style="font-size: 0.9rem;"></i>
    </button>

    <div class="product-badge">{{ product.properties[0] || 'new' }}</div>

    <div class="product-image" @click.stop="onImageClick">
      <img
        v-if="hasImage"
        :src="product.image"
        :alt="product.name"
        loading="lazy"
        @error="onImgError"
      />
      <i v-else class="fas placeholder-icon" :class="product.icon || 'fa-box'"></i>
      <span class="zoom-hint"><i class="fas fa-expand"></i></span>
    </div>

    <div class="product-cat-tag">{{ getCategoryName(product.category) }}</div>
    <div class="product-name" v-html="productNameHtml"></div>

    <div class="product-date">
      <i class="fas fa-calendar-day"></i> {{ t('addedOn') }} {{ formatDate(product.date) }}
    </div>

    <div class="product-desc" v-html="descHtml"></div>

    <div class="product-meta">
      <span><i class="fas fa-box"></i> {{ product.stock }} {{ t('inStock') }}</span>
      <span><i class="fas fa-palette"></i> {{ product.colors.length }} {{ t('colors') }}</span>
    </div>

    <div class="colors-row">
      <div
        v-for="(c, i) in product.colors"
        :key="i"
        class="color-dot"
        :style="{ background: c }"
        :title="c"
      ></div>
    </div>

    <!-- Fixed price & stock row -->
    <div class="price-row" style="display: flex; justify-content: space-between; align-items: center; margin-top: 1rem; padding-top: 0.8rem; border-top: 1px solid var(--border-color); flex-wrap: wrap; gap: 0.5rem;">
      <div class="price" style="display: flex; flex-direction: column; gap: 0.2rem;">
        <div style="display: flex; align-items: baseline; gap: 0.4rem; flex-wrap: wrap;">
          <span style="font-size: 1.25rem; font-weight: 700; color: var(--text-main);">${{ product.price.toFixed(2) }}</span>
          <span style="font-size: 0.85rem; color: var(--text-muted); font-weight: 500;">
            / {{ Number(product.sypPrice || 0).toLocaleString('en-US') }} SYP
          </span>
        </div>
      </div>

      <!-- Stock badge: color driven by stock level -->
      <div class="stock" :class="stockClass">
        <i class="fas" :class="product.stock > 0 ? 'fa-check-circle' : 'fa-times-circle'"></i>
        {{ stockLabel }}
      </div>
    </div>

    <!-- WhatsApp click area -->
    <div
      class="whatsapp-hint"
      @click.stop="openWhatsApp"
      style="cursor: pointer; text-align: center; padding: 0.8rem 0; margin-top: 0.5rem; border-top: 1px dashed var(--border-color); color: #10b981; font-weight: 600; font-size: 0.9rem; transition: opacity 0.2s;"
    >
      <i class="fab fa-whatsapp" style="font-size: 1.1rem; margin-right: 0.3rem;"></i> {{ t('clickWhatsapp') }}
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { escapeHtml, highlightMatch } from '../i18n.js'

const props = defineProps({
  product: { type: Object, required: true },
  searchTerm: { type: String, default: '' },
  isSearchHit: { type: Boolean, default: false },
  isAdmin: { type: Boolean, default: false },
  t: { type: Function, required: true },
  getCategoryName: { type: Function, required: true },
  formatDate: { type: Function, required: true }
})
const emit = defineEmits(['open-image', 'edit-product'])

const hasImage = computed(() => props.product.image && props.product.image.trim() !== '')

const productNameHtml = computed(() => {
  if (props.searchTerm && props.searchTerm.trim()) {
    return highlightMatch(props.product.name, props.searchTerm)
  }
  return escapeHtml(props.product.name)
})

const descHtml = computed(() => {
  if (props.searchTerm && props.searchTerm.trim()) {
    return highlightMatch(props.product.description || '', props.searchTerm)
  }
  return escapeHtml(props.product.description || '')
})

const stockLabel = computed(() =>
  props.product.stock > 0 ? `${props.product.stock} ${props.t('left')}` : props.t('outOfStock')
)

/**
 * Stock status classes — one per tier:
 *   out-of-stock  (stock === 0)          → red
 *   very-low      (1 – 3)                → pink / rose
 *   low           (4 – 5)                → orange
 *   medium        (6 – 15)               → yellow
 *   good          (16 – 30)              → blue
 *   high          (> 30)                 → green
 */
const stockClass = computed(() => {
  const s = Number(props.product.stock) || 0
  if (s === 0) return 'out-of-stock'
  if (s <= 3) return 'very-low'
  if (s <= 5) return 'low'
  if (s <= 15) return 'medium'
  if (s <= 30) return 'good'
  return 'high'
})

function onImgError(e) {
  e.target.style.display = 'none'
}

function onEditClick() {
  emit('edit-product', props.product)
}

/**
 * Clicking the image ALWAYS opens the zoomable dialog
 * (desktop + mobile). WhatsApp is only triggered from
 * the dedicated "click Whatsapp" strip at the bottom.
 */
function onImageClick(e) {
  e.stopPropagation()
  if (!hasImage.value) return
  emit('open-image', { src: props.product.image, caption: props.product.name })
}

function openWhatsApp() {
  const p = props.product
  const phone = '963931476453'
  const imagePart = p.image && p.image.trim() !== '' ? `Image: ${p.image} ` : ''
  const descPart = p.description ? `Details: ${p.description} ` : ''
  const message = encodeURIComponent(
    `Hi! I'm interested in *${p.name}* (category: ${props.getCategoryName(p.category)}, price: $${p.price}). ` +
    `Colors: ${p.colors.join(', ')}. Properties: ${p.properties.join(', ')}. ` +
    `${descPart}${imagePart}`
  )
  window.open(`https://wa.me/${phone}?text=${message}`, '_blank')
}
</script>

<style scoped>
/* Dynamic positioning for RTL/LTR */
.edit-product-btn {
  position: absolute;
  top: 1rem;
  inset-inline-end: 1rem;
  z-index: 10;
  background: rgba(255, 255, 255, 0.95);
  color: #3b82f6;
  border: 1px solid #e5e7eb;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  backdrop-filter: blur(4px);
}

html.dark-mode .edit-product-btn {
  background: rgba(30, 41, 59, 0.95);
  border-color: #334155;
  color: #60a5fa;
}

.edit-product-btn:hover {
  background: #eff6ff !important;
  color: #2563eb !important;
  transform: scale(1.1) rotate(5deg);
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.2) !important;
}

html.dark-mode .edit-product-btn:hover {
  background: #1e3a8a !important;
  color: #93c5fd !important;
}

.whatsapp-hint:hover {
  opacity: 0.8;
}

/* =========================================================
   STOCK BADGE — colors per level, light + dark friendly
   ========================================================= */
.stock {
  padding: 0.25rem 0.6rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border: 1px solid transparent;
  transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease;
}

/* --- out of stock (0) : RED --- */
.stock.out-of-stock {
  background: #fee2e2;
  color: #b91c1c;
  border-color: #fecaca;
}
html.dark-mode .stock.out-of-stock {
  background: rgba(239, 68, 68, 0.15);
  color: #fca5a5;
  border-color: rgba(239, 68, 68, 0.35);
}

/* --- very low (1–3) : PINK / ROSE --- */
.stock.very-low {
  background: #fce7f3;
  color: #be185d;
  border-color: #fbcfe8;
}
html.dark-mode .stock.very-low {
  background: rgba(236, 72, 153, 0.15);
  color: #f9a8d4;
  border-color: rgba(236, 72, 153, 0.35);
}

/* --- low (4–5) : ORANGE --- */
.stock.low {
  background: #ffedd5;
  color: #c2410c;
  border-color: #fed7aa;
}
html.dark-mode .stock.low {
  background: rgba(249, 115, 22, 0.15);
  color: #fdba74;
  border-color: rgba(249, 115, 22, 0.35);
}

/* --- medium (6–15) : YELLOW / AMBER --- */
.stock.medium {
  background: #fef9c3;
  color: #a16207;
  border-color: #fde68a;
}
html.dark-mode .stock.medium {
  background: rgba(234, 179, 8, 0.15);
  color: #fde047;
  border-color: rgba(234, 179, 8, 0.35);
}

/* --- good (16–30) : BLUE --- */
.stock.good {
  background: #dbeafe;
  color: #1d4ed8;
  border-color: #bfdbfe;
}
html.dark-mode .stock.good {
  background: rgba(59, 130, 246, 0.15);
  color: #93c5fd;
  border-color: rgba(59, 130, 246, 0.35);
}

/* --- high (> 30) : GREEN --- */
.stock.high {
  background: #d1fae5;
  color: #047857;
  border-color: #a7f3d0;
}
html.dark-mode .stock.high {
  background: rgba(16, 185, 129, 0.15);
  color: #6ee7b7;
  border-color: rgba(16, 185, 129, 0.35);
}
</style>