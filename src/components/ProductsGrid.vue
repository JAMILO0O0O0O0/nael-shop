<template>
  <div class="products-grid">
    <div v-if="totalItems === 0" class="empty-state">
      <i class="fas fa-search"></i>
      <p>{{ t('noProducts') }}<span v-if="searchTerm"> — "{{ searchTerm }}"</span></p>
    </div>
    <template v-else>
      <ProductCard
        v-for="p in products"
        :key="p.id"
        :product="p"
        :search-term="searchTerm"
        :is-search-hit="!!searchResultsMap[p.id]"
        :is-admin="isAdmin"
        :t="t"
        :get-category-name="getCategoryName"
        :format-date="formatDate"
        @open-image="$emit('open-image', $event)"
        @edit-product="$emit('edit-product', $event)"
      />
    </template>
  </div>
</template>

<script setup>
import ProductCard from './ProductCard.vue'

defineProps({
  products: { type: Array, default: () => [] },
  totalItems: { type: Number, required: true },
  searchTerm: { type: String, default: '' },
  searchResultsMap: { type: Object, default: () => ({}) },
  lang: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
  t: { type: Function, required: true },
  getCategoryName: { type: Function, required: true },
  formatDate: { type: Function, required: true }
})
defineEmits(['open-image', 'edit-product'])
</script>