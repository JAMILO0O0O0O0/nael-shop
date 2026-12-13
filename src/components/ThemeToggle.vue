<template>
  <button class="theme-toggle" @click="$emit('toggle-theme')" :title="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
    <div class="icon-wrapper" :class="{ 'is-dark': isDark }">
      <i class="fas" :class="isDark ? 'fa-sun' : 'fa-moon'"></i>
    </div>
  </button>
</template>

<script setup>
defineProps({
  isDark: { type: Boolean, required: true }
})
defineEmits(['toggle-theme'])
</script>

<style scoped>
.theme-toggle {
  background: var(--toggle-bg, #f1f5f9);
  border: 1px solid var(--border-color, #e2e8f0);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 0;
}

.theme-toggle:hover {
  background: var(--toggle-hover, #e2e8f0);
  transform: scale(1.05);
}

.icon-wrapper {
  color: #64748b;
  font-size: 1.1rem;
  transition: transform 0.5s ease;
}

.icon-wrapper.is-dark {
  color: #f59e0b;
  transform: rotate(360deg);
}
</style>