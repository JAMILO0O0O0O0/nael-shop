<template>
  <header>
    <div class="logo-area">
      <div class="logo-icon">
        <img src="/favicon.svg" alt="NAEL Medical Logo" />
      </div>
      <div class="logo-text">NAEL<span>.shop</span></div>
    </div>

    <div class="search-wrapper">
      <div class="search-input-box">
        <span class="search-icon"><i class="fas fa-search"></i></span>
        <input
          type="text"
          :placeholder="t('searchPlaceholder')"
          autocomplete="off"
          :value="localTerm"
          @input="onInput"
          @focus="onFocus"
          @keydown="onKeydown"
          ref="inputEl"
        />
        <button
          type="button"
          class="search-clear"
          :class="{ visible: !!localTerm }"
          @click="clearInput"
          title="Clear search"
        >
          <i class="fas fa-times"></i>
        </button>
      </div>

      <SearchSuggestions
        :active="showSuggestions"
        :items="searchSuggestions"
        :term="localTerm"
        :highlighted-index="highlightedIndex"
        :t="t"
        :get-category-name="getCategoryName"
        @select="onSelectSuggestion"
      />
    </div>

    <div class="header-actions">
      <!-- One single beautiful settings button -->
      <button class="settings-btn" @click="$emit('open-settings')">
        <i class="fas fa-cog"></i>
        <span class="settings-label">{{ t('settings') }}</span>
      </button>
    </div>
  </header>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import SearchSuggestions from './SearchSuggestions.vue'

const props = defineProps({
  lang: { type: String, required: true },
  searchTerm: { type: String, required: true },
  searchSuggestions: { type: Array, default: () => [] },
  isAdminLoggedIn: { type: Boolean, default: false },
  t: { type: Function, required: true }
})
const emit = defineEmits(['update:search-term', 'select-suggestion', 'open-settings'])

const localTerm = ref(props.searchTerm)
const showSuggestions = ref(false)
const highlightedIndex = ref(-1)
const inputEl = ref(null)

watch(
  () => props.searchTerm,
  (v) => {
    if (v !== localTerm.value) localTerm.value = v
  }
)

function getCategoryName(id) {
  return id
}

function onInput(e) {
  localTerm.value = e.target.value
  emit('update:search-term', localTerm.value)
  highlightedIndex.value = -1
  showSuggestions.value = !!localTerm.value.trim()
}

function onFocus() {
  if (localTerm.value.trim()) showSuggestions.value = true
}

function onKeydown(e) {
  if (!showSuggestions.value || props.searchSuggestions.length === 0) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    highlightedIndex.value = Math.min(highlightedIndex.value + 1, props.searchSuggestions.length - 1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    highlightedIndex.value = Math.max(highlightedIndex.value - 1, -1)
  } else if (e.key === 'Enter') {
    if (highlightedIndex.value >= 0) {
      e.preventDefault()
      const res = props.searchSuggestions[highlightedIndex.value]
      emit('select-suggestion', res.product)
      showSuggestions.value = false
      highlightedIndex.value = -1
    } else {
      showSuggestions.value = false
    }
  } else if (e.key === 'Escape') {
    showSuggestions.value = false
  }
}

function onSelectSuggestion(product) {
  localTerm.value = product.name
  emit('update:search-term', product.name)
  emit('select-suggestion', product)
  showSuggestions.value = false
  highlightedIndex.value = -1
}

function clearInput() {
  localTerm.value = ''
  emit('update:search-term', '')
  showSuggestions.value = false
  highlightedIndex.value = -1
  inputEl.value && inputEl.value.focus()
}

function outsideClick(e) {
  if (!e.target.closest('.search-wrapper')) showSuggestions.value = false
}

onMounted(() => document.addEventListener('click', outsideClick))
onBeforeUnmount(() => document.removeEventListener('click', outsideClick))
</script>

<style scoped>

.logo-icon {
  width: 45px;
  height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}


.header-actions {
  display: flex;
  align-items: center;
}

.settings-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--toggle-bg, #f1f5f9);
  border: 1px solid var(--border-color, #e2e8f0);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  color: var(--text-main, #0f172a);
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.settings-btn:hover {
  background: var(--toggle-hover, #e2e8f0);
  transform: translateY(-2px);
}

.settings-btn i {
  font-size: 1.1rem;
  transition: transform 0.5s ease;
}

.settings-btn:hover i {
  transform: rotate(90deg);
}

/* Hide label on mobile if needed */
@media (max-width: 600px) {
  .settings-label {
    display: none;
  }
  .settings-btn {
    padding: 0.5rem;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    justify-content: center;
  }
}
</style>