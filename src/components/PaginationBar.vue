<template>
  <div class="pagination">
    <button
      class="page-btn"
      :disabled="currentPage === 1"
      @click="$emit('change-page', currentPage - 1)"
    >
      <i class="fas" :class="lang === 'ar' ? 'fa-chevron-right' : 'fa-chevron-left'"></i>
    </button>

    <template v-for="(p, i) in pageNumbers" :key="i">
      <span v-if="p === '...'" class="page-ellipsis">…</span>
      <button
        v-else
        class="page-btn"
        :class="{ active: p === currentPage }"
        @click="$emit('change-page', p)"
      >
        {{ p }}
      </button>
    </template>

    <button
      class="page-btn"
      :disabled="currentPage === totalPages"
      @click="$emit('change-page', currentPage + 1)"
    >
      <i class="fas" :class="lang === 'ar' ? 'fa-chevron-left' : 'fa-chevron-right'"></i>
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  currentPage: { type: Number, required: true },
  totalPages: { type: Number, required: true },
  lang: { type: String, required: true }
})
defineEmits(['change-page'])

const pageNumbers = computed(() => {
  const tp = props.totalPages
  const cp = props.currentPage
  if (tp <= 7) {
    return Array.from({ length: tp }, (_, i) => i + 1)
  }
  const arr = [1]
  if (cp > 3) arr.push('...')
  const start = Math.max(2, cp - 1)
  const end = Math.min(tp - 1, cp + 1)
  for (let i = start; i <= end; i++) arr.push(i)
  if (cp < tp - 2) arr.push('...')
  arr.push(tp)
  return arr
})
</script>