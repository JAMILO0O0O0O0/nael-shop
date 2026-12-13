<template>
  <div class="container" :class="{ 'dark-theme': isDark }">
    <SiteHeader
      :lang="currentLang"
      :search-term="searchTerm"
      :search-suggestions="suggestions"
      :is-admin-logged-in="isAdminLoggedIn"
      :t="tFn"
      @update:search-term="onSearchTermChange"
      @select-suggestion="onSelectSuggestion"
      @open-settings="settingsModalActive = true"
    />

    <!-- ... [SearchMetaBar, CategoryBar, Grid, Pagination, Contact, ImageDialog remain exactly the same] ... -->
    
    <SearchMetaBar
      v-if="searchTerm && searchTerm.trim() !== ''"
      :search-term="searchTerm"
      :t="tFn"
      @clear-filter="clearSearch"
      @clear-all="clearAll"
    />

    <CategoryBar
      :categories="categories"
      :products="products"
      :active-category="activeCategory"
      :t="tFn"
      @select-category="onSelectCategory"
    />

    <div class="section-title">
      <h2>{{ sectionHeading }}</h2>
      <p>{{ productCountText }}</p>
    </div>

    <div v-if="loading" class="empty-state">
      <i class="fas fa-spinner fa-spin"></i>
      <p>Loading products…</p>
    </div>
    <div v-else-if="errorMessage" class="empty-state">
      <i class="fas fa-triangle-exclamation"></i>
      <p>{{ errorMessage }}</p>
    </div>
    <ProductsGrid
      v-else
      :products="pagedProducts"
      :total-items="filteredProducts.length"
      :search-term="searchTerm"
      :search-results-map="searchResultsMap"
      :lang="currentLang"
      :is-admin="isAdminLoggedIn"
      :t="tFn"
      :get-category-name="getCategoryName"
      :format-date="formatDate"
      @open-image="openImageDialog"
      @edit-product="onEditProduct"
    />

    <PaginationBar
      :current-page="currentPage"
      :total-pages="totalPages"
      :lang="currentLang"
      @change-page="onChangePage"
    />

    <ContactSection :t="tFn" />

    <ImageDialog
      :active="imageDialogActive"
      :src="imageDialogSrc"
      :caption="imageDialogCaption"
      @close="closeImageDialog"
    />

    <!-- New Settings Dialog -->
    <SettingsDialog
      :active="settingsModalActive"
      :lang="currentLang"
      :is-dark="isDark"
      :is-admin-logged-in="isAdminLoggedIn"
      :t="tFn"
      @close="settingsModalActive = false"
      @toggle-theme="toggleTheme"
      @change-lang="onChangeLang"
      @open-admin="openModalFromSettings"
      @logout="onLogout"
    />

    <!-- Original Admin Modal -->

    <AdminModal
      :active="adminModalActive"
      :is-logged-in="isAdminLoggedIn"
      :categories="categories"
      :editing-product="editingProduct"
      :t="tFn"
      :admin-token="adminToken"
      api-base="/backend/api"
      @close="adminModalActive = false; editingProduct = null"
      @login="onLogin"
      @add-category="onAddCategory"
      @add-product="onAddProduct"
      @update-product="onUpdateProduct"
      @delete-category="onDeleteCategory"
      @cancel-edit="editingProduct = null"
      @logout="onLogout"
      @credentials-reset="onCredentialsReset"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import SiteHeader from './components/SiteHeader.vue'
import SearchMetaBar from './components/SearchMetaBar.vue'
import CategoryBar from './components/CategoryBar.vue'
import ProductsGrid from './components/ProductsGrid.vue'
import PaginationBar from './components/PaginationBar.vue'
import ContactSection from './components/ContactSection.vue'
import ImageDialog from './components/ImageDialog.vue'
import AdminModal from './components/AdminModal.vue'
import SettingsDialog from './components/SettingsDialog.vue' // <-- Imported

import { t as tRaw } from './i18n.js'
import { api, setAdminToken, getAdminToken } from './api.js'

const PAGE_SIZE = 4

// ---------- state ----------
const currentLang = ref('en')
const categories = ref([])
const products = ref([])
const activeCategory = ref('all')
const searchTerm = ref('')
const currentPage = ref(1)
const isAdminLoggedIn = ref(!!getAdminToken())
const adminModalActive = ref(false)
const settingsModalActive = ref(false) // <-- Added
const editingProduct = ref(null)
const imageDialogActive = ref(false)
const imageDialogSrc = ref('')
const imageDialogCaption = ref('')
const loading = ref(true)
const errorMessage = ref('')
const isDark = ref(false)

const adminToken = ref(getAdminToken() || '')

// ---------- i18n ----------
function tFn(key) {
  return tRaw(currentLang.value, key)
}

// ---------- theme ----------
function toggleTheme() {
  isDark.value = !isDark.value
  localStorage.setItem('maaz_theme', isDark.value ? 'dark' : 'light')
  applyTheme()
}

function applyTheme() {
  if (isDark.value) {
    document.documentElement.classList.add('dark-mode')
  } else {
    document.documentElement.classList.remove('dark-mode')
  }
}

// ---------- helpers ----------
function getCategoryName(id) {
  const c = categories.value.find((x) => x.id === id)
  return c ? c.name : id
}

function formatDate(iso) {
  if (!iso) return ''
  try {
    const d = new Date(iso.replace(' ', 'T'))
    const opts = { year: 'numeric', month: 'short', day: 'numeric' }
    const loc = currentLang.value === 'ar' ? 'ar-EG' : 'en-US'
    return d.toLocaleDateString(loc, opts)
  } catch (e) {
    return ''
  }
}

// ... [Search and Filter logic remains exactly the same, no changes needed] ...
function smartSearch(term) {
  const q = term.trim().toLowerCase()
  if (!q) return []
  const tokens = q.split(/\s+/).filter(Boolean)
  const results = []

  products.value.forEach((p) => {
    let score = 0
    const matchedFields = []

    const checkField = (fieldKey, value, weight) => {
      if (!value) return
      const val = String(value).toLowerCase()
      let fieldMatched = false
      tokens.forEach((tok) => {
        if (val.includes(tok)) {
          score += weight
          fieldMatched = true
        }
      })
      if (fieldMatched) matchedFields.push({ field: fieldKey, value: String(value) })
    }

    checkField('name', p.name, 10)
    checkField('category', getCategoryName(p.category), 6)
    checkField('description', p.description, 3)
    ;(p.properties || []).forEach((prop) => checkField('properties', prop, 4))
    ;(p.colors || []).forEach((c) => checkField('color', c, 2))
    checkField('price', p.price.toFixed(2), 1)
    checkField('stock', p.stock.toString(), 1)

    if (score > 0) results.push({ product: p, score, matchedFields })
  })

  results.sort((a, b) => b.score - a.score)
  return results
}

const suggestions = computed(() => {
  const q = searchTerm.value.trim()
  if (!q) return []
  return smartSearch(q).slice(0, 6)
})

const filteredProducts = computed(() => {
  let base = Array.isArray(products.value) ? products.value : []
  if (activeCategory.value !== 'all') {
    base = base.filter((p) => p.category === activeCategory.value)
  }
  if (!searchTerm.value.trim()) return base

  const searchResults = smartSearch(searchTerm.value)
  const allowedIds = new Set(
    searchResults
      .filter((r) => activeCategory.value === 'all' || r.product.category === activeCategory.value)
      .map((r) => r.product.id)
  )
  return base
    .filter((p) => allowedIds.has(p.id))
    .sort((a, b) => {
      const ra = searchResults.find((r) => r.product.id === a.id)
      const rb = searchResults.find((r) => r.product.id === b.id)
      return (rb ? rb.score : 0) - (ra ? ra.score : 0)
    })
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredProducts.value.length / PAGE_SIZE))
)
const pagedProducts = computed(() => {
  const list = filteredProducts.value
  if (!Array.isArray(list)) return []
  const start = (currentPage.value - 1) * PAGE_SIZE
  return list.slice(start, start + PAGE_SIZE)
})

const sectionHeading = computed(() =>
  activeCategory.value === 'all' ? tFn('premiumCollection') : getCategoryName(activeCategory.value)
)

const productCountText = computed(() => {
  const total = filteredProducts.value.length
  if (total === 0) return `0 ${tFn('products')}`
  const start = (currentPage.value - 1) * PAGE_SIZE + 1
  const end = Math.min(currentPage.value * PAGE_SIZE, total)
  return `${tFn('showing')} ${start}–${end} ${tFn('of')} ${total} ${tFn('products')}`
})

const searchResultsMap = computed(() => {
  const map = {}
  if (searchTerm.value.trim()) {
    smartSearch(searchTerm.value).forEach((r) => {
      map[r.product.id] = r
    })
  }
  return map
})

async function loadAll() {
  loading.value = true
  errorMessage.value = ''
  try {
    const [cats, prods] = await Promise.all([api.listCategories(), api.listProducts()])
    categories.value = Array.isArray(cats) ? cats : []
    products.value = Array.isArray(prods) ? prods : []
    if (!Array.isArray(prods)) {
      errorMessage.value = 'Invalid data format from server'
    }
  } catch (e) {
    errorMessage.value = 'Failed to load data: ' + e.message
  } finally {
    loading.value = false
  }
}

function onSearchTermChange(val) {
  searchTerm.value = val
  currentPage.value = 1
}

function onSelectSuggestion(product) {
  searchTerm.value = product.name
  currentPage.value = 1
  document.querySelector('.section-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function onChangeLang(lang) {
  currentLang.value = lang
  localStorage.setItem('maaz_lang', lang)
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
}

function onSelectCategory(id) {
  activeCategory.value = id
  currentPage.value = 1
  document.querySelector('.section-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function onChangePage(page) {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  document.querySelector('.section-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function clearSearch() {
  searchTerm.value = ''
  currentPage.value = 1
}
function clearAll() {
  searchTerm.value = ''
  activeCategory.value = 'all'
  currentPage.value = 1
}

function openImageDialog({ src, caption }) {
  imageDialogSrc.value = src
  imageDialogCaption.value = caption
  imageDialogActive.value = true
}
function closeImageDialog() {
  imageDialogActive.value = false
  imageDialogSrc.value = ''
}

function openModal() {
  adminModalActive.value = true
}
function closeModal() {
  adminModalActive.value = false
  editingProduct.value = null
  
  // Force logout when closing the modal
  // setAdminToken('') 
  // isAdminLoggedIn.value = false
}

// When opening admin from the settings dialog, close settings first
function openModalFromSettings() {
  settingsModalActive.value = false
  openModal()
}

function onEditProduct(product) {
  if (!isAdminLoggedIn.value) return
  editingProduct.value = { ...product }
  adminModalActive.value = true
}

function onCancelEdit() {
  editingProduct.value = null
}

function onLogout() {
  setAdminToken('')
  adminToken.value = ''
  isAdminLoggedIn.value = false
  editingProduct.value = null
  adminModalActive.value = false
  settingsModalActive.value = false
  alert(tFn('loggedOutMessage') || 'Logged out successfully.')
}
async function onLogin({ user, pass }) {
  try {
    const res = await api.login(user, pass)
    setAdminToken(res.token)
    adminToken.value = res.token
    isAdminLoggedIn.value = true
  } catch (e) {
    alert('Invalid credentials. ' + e.message)
  }
}
function onCredentialsReset({ token }) {
  adminToken.value = token
  setAdminToken(token)
}

async function onAddCategory(name) {
  try {
    const cat = await api.createCategory(name)
    categories.value.push(cat)
  } catch (e) {
    alert('Could not add category: ' + e.message)
  }
}

async function onAddProduct(payload) {
  try {
    const created = await api.createProduct(payload)
    products.value.unshift(created)
    searchTerm.value = ''
    activeCategory.value = payload.category
    currentPage.value = 1
    // REMOVED ALERT HERE
    if (payload.resolve) payload.resolve(true) // <-- Signal success
  } catch (e) {
    if (payload.resolve) payload.resolve(false) // <-- Signal failure
  }
}

async function onUpdateProduct(payload) {
  try {
    const updated = await api.updateProduct(payload)
    const idx = products.value.findIndex((p) => p.id === updated.id)
    if (idx !== -1) products.value[idx] = updated
    editingProduct.value = null
    // REMOVED ALERT HERE
    if (payload.resolve) payload.resolve(true) // <-- Signal success
  } catch (e) {
    if (payload.resolve) payload.resolve(false) // <-- Signal failure
  }
}

async function onDeleteCategory(payload) {
  const categoryId = typeof payload === 'string' ? payload : payload.id
  const moveTo = typeof payload === 'string' ? '' : (payload.moveTo || '')
  try {
    await api.deleteCategory(categoryId, moveTo)
    categories.value = categories.value.filter((c) => c.id !== categoryId)
    if (moveTo) {
      products.value = products.value.map((p) =>
        p.category === categoryId ? { ...p, category: moveTo } : p
      )
      if (activeCategory.value === categoryId) activeCategory.value = moveTo
    } else {
      products.value = products.value.filter((p) => p.category !== categoryId)
      if (activeCategory.value === categoryId) activeCategory.value = 'all'
    }
    alert(moveTo ? tFn('productsMoved') : tFn('categoryDeleted'))
  } catch (e) {
    alert('Could not delete category: ' + e.message)
  }
}

onMounted(() => {
  const savedLang = localStorage.getItem('maaz_lang')
  onChangeLang(savedLang === 'ar' || savedLang === 'en' ? savedLang : 'en')

  const savedTheme = localStorage.getItem('maaz_theme')
  isDark.value = savedTheme === 'dark'
  applyTheme()

  loadAll()
})
</script>

<style>
/* GLOBAL CSS VARIABLES FOR THEMING */
:root {
  --bg-color: #f8fafc;
  --text-main: #0f172a;
  --text-muted: #64748b;
  --card-bg: #ffffff;
  --border-color: #e2e8f0;
  --toggle-bg: #f1f5f9;
  --toggle-hover: #e2e8f0;
  --primary: #2563eb;
}

html.dark-mode {
  --bg-color: #0f172a;
  --text-main: #f8fafc;
  --text-muted: #94a3b8;
  --card-bg: #1e293b;
  --border-color: #334155;
  --toggle-bg: #1e293b;
  --toggle-hover: #334155;
  --primary: #3b82f6;
}

body {
  background-color: var(--bg-color);
  color: var(--text-main);
  transition: background-color 0.3s ease, color 0.3s ease;
}
</style>