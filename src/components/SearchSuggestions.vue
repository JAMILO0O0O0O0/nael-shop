<template>
  <div class="search-suggestions" :class="{ active }">
    <div v-if="items.length === 0" class="suggestion-empty">
      <i class="fas fa-search-minus"></i>
      {{ t('noSuggestions') }}
    </div>
    <template v-else>
      <div class="suggestion-header">{{ t('suggestions') }}</div>
      <div
        v-for="(res, idx) in items"
        :key="res.product.id"
        class="suggestion-item"
        :class="{ highlighted: highlightedIndex === idx }"
        @click="$emit('select', res.product)"
      >
        <div class="suggestion-thumb">
          <img
            v-if="res.product.image && res.product.image.trim() !== ''"
            :src="res.product.image"
            :alt="res.product.name"
            @error="(e) => (e.target.style.display = 'none')"
          />
          <i v-else class="fas" :class="res.product.icon || 'fa-box'"></i>
        </div>
        <div class="suggestion-info">
          <div class="suggestion-name" v-html="highlight(res.product.name, term)"></div>
          <div class="suggestion-meta">
            <span>{{ getCategoryName(res.product.category) }}</span>
            <span v-if="res.matchedFields[0]" class="match-tag">
              {{ t('matchIn') }} {{ t('fields.' + res.matchedFields[0].field) }}
            </span>
          </div>
        </div>
        <div class="suggestion-price">${{ res.product.price.toFixed(2) }}</div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { highlightMatch } from '../i18n.js'

defineProps({
  active: Boolean,
  items: { type: Array, default: () => [] },
  term: { type: String, default: '' },
  highlightedIndex: { type: Number, default: -1 },
  t: { type: Function, required: true },
  getCategoryName: { type: Function, required: true }
})
defineEmits(['select'])

function highlight(text, term) {
  return highlightMatch(text, term)
}
</script>