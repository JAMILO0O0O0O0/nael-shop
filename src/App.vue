<template>
  <div class="container">
    <SiteHeader
      :lang="currentLang"
      :search-term="searchTerm"
      :search-suggestions="suggestions"
      :is-admin-logged-in="isAdminLoggedIn"
      :t="tFn"
      @update:search-term="onSearchTermChange"
      @select-suggestion="onSelectSuggestion"
      @change-lang="onChangeLang"
      @open-admin="openModal"
    />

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
      :t="tFn"
      :get-category-name="getCategoryName"
      :format-date="formatDate"
      @open-image="openImageDialog"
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

    <AdminModal
      :active="adminModalActive"
      :is-logged-in="isAdminLoggedIn"
      :categories="categories"
      :t="tFn"
      @close="closeModal"
      @login="onLogin"
      @add-category="onAddCategory"
      @add-product="onAddProduct"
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
const imageDialogActive = ref(false)
const imageDialogSrc = ref('')
const imageDialogCaption = ref('')
const loading = ref(true)
const errorMessage = ref('')

// ---------- i18n ----------
function tFn(key) {
  return tRaw(currentLang.value, key)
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

// ---------- smart search (client-side on top of server list) ----------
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

// ---------- suggestions ----------
const suggestions = computed(() => {
  const q = searchTerm.value.trim()
  if (!q) return []
  return smartSearch(q).slice(0, 6)
})

// ---------- filtered products ----------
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

// ---------- pagination ----------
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

// ---------- data loading ----------
async function loadAll() {
  loading.value = true
  errorMessage.value = ''
  try {
    const [cats, prods] = await Promise.all([api.listCategories(), api.listProducts()])

    // Defensive checks: ensure API returns arrays
    categories.value = Array.isArray(cats) ? cats : []
    products.value = Array.isArray(prods) ? prods : []

    if (!Array.isArray(prods)) {
      console.error('API did not return an array for products:', prods)
      errorMessage.value = 'Invalid data format from server'
    }
  } catch (e) {
    errorMessage.value = 'Failed to load data: ' + e.message
  } finally {
    loading.value = false
  }
}

// ---------- event handlers ----------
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

// ---------- image dialog ----------
function openImageDialog({ src, caption }) {
  imageDialogSrc.value = src
  imageDialogCaption.value = caption
  imageDialogActive.value = true
}
function closeImageDialog() {
  imageDialogActive.value = false
  imageDialogSrc.value = ''
}

// ---------- admin ----------
function openModal() {
  adminModalActive.value = true
}
function closeModal() {
  adminModalActive.value = false
}

async function onLogin({ user, pass }) {
  try {
    const res = await api.login(user, pass)
    setAdminToken(res.token)
    isAdminLoggedIn.value = true
  } catch (e) {
    alert('Invalid credentials. ' + e.message)
  }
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
    alert(`Product "${payload.name}" added!`)
  } catch (e) {
    alert('Could not add product: ' + e.message)
  }
}

// ---------- init ----------
onMounted(() => {
  onChangeLang('en')
  loadAll()
})
</script>