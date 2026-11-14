<template>
  <header>
    <div class="logo-area">
      <div class="logo-icon"><i class="fas fa-crown"></i></div>
      <div class="logo-text">MAAZ<span>.shop</span></div>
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
      <div class="lang-switcher">
        <button class="lang-btn" :class="{ active: lang === 'en' }" data-lang="en" @click="$emit('change-lang', 'en')">
          <i class="fas fa-globe"></i> EN
        </button>
        <button class="lang-btn" :class="{ active: lang === 'ar' }" data-lang="ar" @click="$emit('change-lang', 'ar')">
          <i class="fas fa-globe"></i> AR
        </button>
      </div>

      <button class="admin-btn" @click="$emit('open-admin')">
        <i class="fas fa-lock"></i>
        <span>{{ t('adminBtn') }}</span>
        <span v-if="isAdminLoggedIn" class="admin-badge">active</span>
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
const emit = defineEmits(['update:search-term', 'select-suggestion', 'change-lang', 'open-admin'])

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
  // categories aren't passed into header in original — suggestions only use it for display.
  // We avoid pulling categories here; the suggestion card falls back to category id.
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