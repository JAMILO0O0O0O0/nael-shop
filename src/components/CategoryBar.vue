<template>
  <div class="category-bar">
    <div class="cat-chip" :class="{ active: activeCategory === 'all' }" data-cat="all" @click="$emit('select-category', 'all')">
      {{ t('all') }} <span class="cat-count">{{ products.length }}</span>
    </div>
    <div
      v-for="cat in categories"
      :key="cat.id"
      class="cat-chip"
      :class="{ active: activeCategory === cat.id }"
      @click="$emit('select-category', cat.id)"
    >
      {{ cat.name }}
      <span class="cat-count">{{ countFor(cat.id) }}</span>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  categories: { type: Array, required: true },
  products: { type: Array, required: true },
  activeCategory: { type: String, required: true },
  t: { type: Function, required: true }
})
defineEmits(['select-category'])

function countFor(id) {
  return props.products.filter((p) => p.category === id).length
}
</script>