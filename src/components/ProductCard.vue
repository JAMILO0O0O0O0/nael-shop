<template>
  <div
    class="product-card"
    :class="{ 'search-hit': isSearchHit }"
    @click="onCardClick"
  >
    <div class="product-badge">{{ product.properties[0] || 'new' }}</div>
    <div
      class="product-image"
      @click.stop="onImageClick"
    >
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
    <div class="price-row">
      <div class="price">${{ product.price.toFixed(2) }}</div>
      <div class="stock" :class="{ low: product.stock <= 5 }">
        <i class="fas" :class="product.stock > 0 ? 'fa-check-circle' : 'fa-times-circle'"></i>
        {{ stockLabel }}
      </div>
    </div>
    <div class="whatsapp-hint">
      <i class="fab fa-whatsapp"></i> {{ t('clickWhatsapp') }}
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
  t: { type: Function, required: true },
  getCategoryName: { type: Function, required: true },
  formatDate: { type: Function, required: true }
})
const emit = defineEmits(['open-image'])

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

function onImgError(e) {
  e.target.style.display = 'none'
}

function onImageClick(e) {
  const isMobile = window.matchMedia('(max-width: 700px)').matches
  if (isMobile && hasImage.value) {
    e.stopPropagation()
    emit('open-image', { src: props.product.image, caption: props.product.name })
    return
  }
  openWhatsApp()
}

function onCardClick(e) {
  // If click originated from the image (mobile) it's handled there; otherwise open WhatsApp.
  if (e.target.closest('.product-image') && window.matchMedia('(max-width: 700px)').matches) return
  openWhatsApp()
}

function openWhatsApp() {
  const p = props.product
  const phone = '15559876543'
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