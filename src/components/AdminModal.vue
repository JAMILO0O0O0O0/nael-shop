<template>
  <div v-if="active" class="modal-overlay active" @click="onBackdrop">
    <div class="modal">
      <div class="modal-header">
        <h2>
          <i class="fas fa-user-shield" style="margin-right: 0.6rem"></i>
          <span>{{ t('adminAccess') }}</span>
        </h2>
        <button class="close-btn" @click="$emit('close')">&times;</button>
      </div>

      <!-- login -->
      <div v-if="!isLoggedIn">
        <div class="form-grid">
          <div class="form-group full">
            <label>{{ t('username') }}</label>
            <input v-model="user" type="text" placeholder="admin" />
          </div>
          <div class="form-group full">
            <label>{{ t('password') }}</label>
            <input v-model="pass" type="password" placeholder="••••••••" />
          </div>
        </div>
        <button class="btn-primary" @click="$emit('login', { user, pass })">
          <i class="fas fa-arrow-right-to-bracket"></i> {{ t('signIn') }}
        </button>
        <p class="admin-note">{{ t('adminNote') }}</p>
      </div>

      <!-- panel -->
      <div v-else>
        <p style="margin-bottom: 1.2rem; color: #10b981; font-weight: 500">
          <i class="fas fa-check-circle"></i> {{ t('loggedIn') }}
        </p>

        <div class="admin-section-title">
          <i class="fas fa-layer-group"></i> {{ t('manageCategories') }}
        </div>
        <div class="inline-add-cat" style="margin-bottom: 0.8rem">
          <input v-model="newCatName" type="text" placeholder="New category name" />
          <button type="button" @click="addCategory">
            <i class="fas fa-plus"></i> {{ t('addBtn') }}
          </button>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.5rem">
          <span v-for="c in categories" :key="c.id" class="color-chip" style="background: white">
            {{ c.name }}
          </span>
        </div>

        <div class="admin-section-title"><i class="fas fa-box"></i> {{ t('addProduct') }}</div>
        <div class="form-grid">
          <div class="form-group">
            <label>{{ t('productName') }}</label>
            <input v-model="pName" type="text" placeholder="e.g. Aurora Headphones" />
          </div>
          <div class="form-group">
            <label>{{ t('category') }}</label>
            <select v-model="pCategoryId">
              <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
              <option v-if="categories.length === 0" value="">—</option>
            </select>
          </div>
          <div class="form-group">
            <label>{{ t('priceLabel') }}</label>
            <input v-model.number="pPrice" type="number" placeholder="199" step="0.01" />
          </div>
          <div class="form-group">
            <label>{{ t('stockLabel') }}</label>
            <input v-model.number="pStock" type="number" placeholder="12" />
          </div>
          <div class="form-group full">
            <label>{{ t('propertiesLabel') }}</label>
            <input v-model="pProps" type="text" placeholder="Bluetooth 5.3, 40h battery, ANC" />
          </div>

          <div class="form-group full">
            <label>{{ t('imageUrlLabel') }}</label>
            <input v-model="pImage" type="url" placeholder="https://images.unsplash.com/photo-..." />
          </div>

          <div class="form-group full">
            <label>{{ t('colorsLabel') }}</label>
            <div class="color-picker-area">
              <input v-model="colorPickerValue" type="color" title="Pick a color" />
              <button type="button" class="btn-secondary" @click="addColor">
                <i class="fas fa-plus"></i> {{ t('addColor') }}
              </button>
              <div class="color-chips">
                <span v-for="(c, i) in pickedColors" :key="i" class="color-chip">
                  <span class="swatch" :style="{ background: c }"></span>
                  {{ c }}
                  <button type="button" @click="removeColor(i)" title="Remove">&times;</button>
                </span>
              </div>
            </div>
          </div>

          <div class="form-group full">
            <label>{{ t('descriptionLabel') }}</label>
            <textarea
              v-model="pDescription"
              placeholder="Write a detailed description about the product: materials, dimensions, features, warranty, etc."
            ></textarea>
          </div>
        </div>
        <button class="btn-primary" @click="addProduct">
          <i class="fas fa-plus-circle"></i> {{ t('addProductBtn') }}
        </button>
        <p class="admin-note">{{ t('adminProductNote') }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  active: Boolean,
  isLoggedIn: Boolean,
  categories: { type: Array, required: true },
  t: { type: Function, required: true }
})
const emit = defineEmits(['close', 'login', 'add-category', 'add-product'])

const user = ref('admin')
const pass = ref('admin123')

const newCatName = ref('')

const pName = ref('')
const pCategoryId = ref(props.categories[0]?.id || '')
const pPrice = ref(null)
const pStock = ref(null)
const pProps = ref('')
const pImage = ref('')
const pDescription = ref('')
const colorPickerValue = ref('#0f172a')
const pickedColors = ref(['#0f172a'])

function addCategory() {
  const name = newCatName.value.trim()
  if (!name) {
    alert('Please enter a category name.')
    return
  }
  emit('add-category', name)
  newCatName.value = ''
}

function addColor() {
  const c = colorPickerValue.value
  if (!pickedColors.value.includes(c)) pickedColors.value.push(c)
}
function removeColor(i) {
  pickedColors.value.splice(i, 1)
}

function addProduct() {
  if (!pName.value.trim() || pPrice.value == null || pStock.value == null) {
    alert('Please fill name, price and stock correctly.')
    return
  }
  if (!pCategoryId.value) {
    alert('Please select or create a category first.')
    return
  }
  const props = pProps.value
    .split(',')
    .map((x) => x.trim())
    .filter((x) => x.length > 0)

  emit('add-product', {
    name: pName.value.trim(),
    category: pCategoryId.value,
    price: Number(pPrice.value),
    stock: parseInt(pStock.value, 10),
    properties: props,
    imageUrl: pImage.value.trim(),
    description: pDescription.value.trim(),
    colors: [...pickedColors.value]
  })

  pName.value = ''
  pPrice.value = null
  pStock.value = null
  pProps.value = ''
  pImage.value = ''
  pDescription.value = ''
  pickedColors.value = ['#0f172a']
  colorPickerValue.value = '#0f172a'
}

function onBackdrop(e) {
  if (e.target.classList.contains('modal-overlay')) emit('close')
}
</script>