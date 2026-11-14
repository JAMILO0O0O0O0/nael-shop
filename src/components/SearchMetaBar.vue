<template>
  <div class="search-meta-bar active">
    <span class="meta-label">{{ t('searchingFor') }}</span>
    <span class="filter-chip">
      <span>{{ searchTerm }}</span>
      <button type="button" title="Remove filter" @click="$emit('clear-filter')">
        <i class="fas fa-times"></i>
      </button>
    </span>
    <button type="button" class="clear-all" @click="$emit('clear-all')">
      <i class="fas fa-trash-alt"></i> {{ t('clearAll') }}
    </button>
  </div>
</template>

<script setup>
defineProps({
  searchTerm: { type: String, required: true },
  t: { type: Function, required: true }
})
defineEmits(['clear-filter', 'clear-all'])
</script>