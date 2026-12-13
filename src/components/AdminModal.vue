<template>
  <div v-if="active" class="modal-overlay active" @click="onBackdrop">
    <div class="modal">
      <div class="modal-header">
        <h2>
          <i class="fas fa-user-shield" style="margin-right: 0.6rem"></i>
          <span>{{ t('adminAccess') }}</span>
        </h2>
        <button class="close-btn" @click="$emit('close')" :disabled="isProcessing">&times;</button>
      </div>

      <!-- login -->
      <div v-if="!isLoggedIn">
        <div class="form-grid">
          <div class="form-group full">
            <label>{{ t('username') }}</label>
            <input v-model="user" type="text" placeholder="admin" :disabled="isProcessing" />
          </div>
          <div class="form-group full">
            <label>{{ t('password') }}</label>
            <input v-model="pass" type="password" placeholder="••••••••" @keyup.enter="emitLogin" :disabled="isProcessing" />
          </div>
        </div>
        <button class="btn-primary" @click="emitLogin" :disabled="isProcessing">
          <i class="fas fa-arrow-right-to-bracket"></i> {{ t('signIn') }}
        </button>
      </div>

      <!-- panel -->
      <div v-else>
        <!-- Top status row + Reset credentials action -->
        <div class="status-row">
          <p class="status-ok">
            <i class="fas fa-check-circle"></i> {{ t('loggedIn') }}
          </p>
          <button type="button" class="reset-link" @click="openResetDialog" :disabled="isProcessing">
            <i class="fas fa-key"></i>
            {{ t('resetCredentials') }}
          </button>
        </div>

        <div class="admin-section-title">
          <i class="fas fa-layer-group"></i> {{ t('manageCategories') }}
        </div>
        <div class="inline-add-cat" style="margin-bottom: 0.8rem">
          <input v-model="newCatName" type="text" :placeholder="t('placeholders.newCategoryName')" :disabled="isProcessing" />
          <button type="button" @click="addCategory" :disabled="isProcessing">
            <i class="fas fa-plus"></i> {{ t('addBtn') }}
          </button>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.5rem">
          <span
            v-for="c in categories"
            :key="c.id"
            class="color-chip"
            style="background: var(--card-bg, white); display: inline-flex; align-items: center; gap: 0.3rem"
          >
            {{ c.name }}
            <button
              type="button"
              @click="requestDeleteCategory(c)"
              :title="t('deleteCategoryTitle')"
              :disabled="isProcessing"
              style="background: none; border: none; color: #ef4444; cursor: pointer; font-size: 1rem; padding: 0; line-height: 1"
            >
              &times;
            </button>
          </span>
        </div>

        <div class="admin-section-title">
          <i class="fas fa-box"></i>
          {{ editingId ? t('editProductTitle') : t('addProduct') }}
        </div>
        
        <!-- FIXED DARK MODE BANNER -->
        <div v-if="editingId" class="editing-banner">
          <i class="fas fa-pen"></i> {{ t('editingProductLabel') }}: <strong>{{ pName || editingId }}</strong>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>{{ t('productName') }}</label>
            <input v-model="pName" type="text" :placeholder="t('placeholders.productName')" :disabled="isProcessing" />
          </div>
          <div class="form-group">
            <label>{{ t('category') }}</label>
            <select v-model="pCategoryId" :disabled="isProcessing">
              <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
              <option v-if="categories.length === 0" value="">—</option>
            </select>
          </div>
          <div class="form-group">
            <label>{{ t('priceLabel') }}</label>
            <input v-model.number="pPrice" type="number" :placeholder="t('placeholders.price')" step="0.01" :disabled="isProcessing" />
          </div>
          <div class="form-group">
            <label>{{ t('sypPriceLabel') }}</label>
            <input v-model.number="pSypPrice" type="number" :placeholder="t('placeholders.sypPrice')" step="0.01" :disabled="isProcessing" />
          </div>
          <div class="form-group">
            <label>{{ t('stockLabel') }}</label>
            <input v-model.number="pStock" type="number" :placeholder="t('placeholders.stock')" :disabled="isProcessing" />
          </div>
          <div class="form-group full">
            <label>{{ t('propertiesLabel') }}</label>
            <input v-model="pProps" type="text" :placeholder="t('placeholders.properties')" :disabled="isProcessing" />
          </div>

          <!-- IMAGE SECTION -->
          <div class="form-group full">
            <label>{{ t('placeholders.uploadImage') }}</label>

            <input
              ref="fileInput"
              type="file"
              accept="image/jpeg,image/png,.jpg,.jpeg,.png"
              @change="onFileSelected"
              style="display: none"
            />

            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center">
              <button type="button" class="btn-secondary" :disabled="isProcessing" @click="triggerFilePicker">
                <i class="fas fa-image"></i>
                {{ pImage ? t('changeImage') : t('chooseImage') }}
              </button>

              <button
                v-if="pImage"
                type="button"
                class="btn-secondary"
                :disabled="isProcessing"
                @click="removeSelectedImage"
                style="color: #ef4444; border-color: #fecaca"
              >
                <i class="fas fa-trash"></i>
                {{ t('removeImage') }}
              </button>
            </div>

            <p v-if="uploadError" style="color: #ef4444; font-size: 0.85rem; margin: 0.3rem 0">
              {{ uploadError }}
            </p>

            <div v-if="pImage" style="margin-top: 0.5rem">
              <img
                :src="pImage"
                alt="Preview"
                style="max-width: 200px; max-height: 150px; border-radius: 8px; border: 1px solid #e5e7eb; display: block"
              />
              <p style="color: #64748b; font-size: 0.78rem; margin-top: 0.3rem">
                <i class="fas fa-info-circle"></i> {{ t('imageWillUploadOnSave') }}
              </p>
            </div>
          </div>

          <div class="form-group full">
            <label>{{ t('colorsLabel') }}</label>
            <div class="color-picker-area">
              <input v-model="colorPickerValue" type="color" title="Pick a color" :disabled="isProcessing" />
              <button type="button" class="btn-secondary" @click="addColor" :disabled="isProcessing">
                <i class="fas fa-plus"></i> {{ t('addColor') }}
              </button>
              <div class="color-chips">
                <span v-for="(c, i) in pickedColors" :key="i" class="color-chip">
                  <span class="swatch" :style="{ background: c }"></span>
                  {{ c }}
                  <button type="button" @click="removeColor(i)" title="Remove" :disabled="isProcessing">&times;</button>
                </span>
              </div>
            </div>
          </div>

          <div class="form-group full">
            <label>{{ t('descriptionLabel') }}</label>
            <textarea v-model="pDescription" :placeholder="t('placeholders.description')" :disabled="isProcessing"></textarea>
          </div>
        </div>

        <button class="btn-primary" :disabled="isProcessing" @click="submitProduct">
          <i class="fas fa-spinner fa-spin" v-if="isProcessing"></i>
          <i class="fas" v-else :class="editingId ? 'fa-save' : 'fa-plus-circle'"></i>
          {{ isProcessing ? t('saving') : (editingId ? t('updateProductBtn') : t('addProductBtn')) }}
        </button>
        <button
          v-if="editingId"
          type="button"
          class="btn-secondary"
          @click="cancelEdit"
          :disabled="isProcessing"
          style="margin-left: 0.5rem"
        >
          <i class="fas fa-times"></i> {{ t('cancelEditBtn') }}
        </button>
        <p class="admin-note">{{ editingId ? t('adminProductUpdateNote') : t('adminProductNote') }}</p>
      </div>
    </div>

    <!-- Delete category dialog -->
    <div v-if="deleteDialogActive" class="modal-overlay active" @click.self="cancelDelete" style="z-index: 1000">
      <div class="modal" style="max-width: 460px">
        <div class="modal-header">
          <h2>
            <i class="fas fa-triangle-exclamation" style="margin-right: 0.6rem; color: #ef4444"></i>
            <span>{{ t('deleteCategoryTitle') }}</span>
          </h2>
          <button class="close-btn" @click="cancelDelete" :disabled="isProcessing">&times;</button>
        </div>
        <p style="margin-bottom: 1rem; line-height: 1.6">{{ t('deleteCategoryQuestion') }}</p>
        <p style="margin-bottom: 0.6rem; font-weight: 500">
          <strong>{{ deleteTarget?.name }}</strong>
        </p>

        <div v-if="otherCategories.length > 0" class="form-group full" style="margin-bottom: 1rem">
          <label>{{ t('moveProductsTo') }}</label>
          <select v-model="moveDestinationId" :disabled="isProcessing">
            <option value="">{{ t('selectDestination') }}</option>
            <option v-for="c in otherCategories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <p v-else style="color: #ef4444; font-size: 0.9rem; margin-bottom: 1rem">
          {{ t('noOtherCategories') }}
        </p>

        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap">
          <button class="btn-primary" :disabled="!moveDestinationId || isProcessing" @click="confirmMove" style="flex: 1">
            <i class="fas fa-arrow-right"></i> {{ t('moveProducts') }}
          </button>
          <button
            class="btn-secondary"
            @click="confirmDeleteProducts"
            :disabled="isProcessing"
            style="flex: 1; background: #ef4444; color: white; border-color: #ef4444"
          >
            <i class="fas fa-trash"></i> {{ t('deleteProducts') }}
          </button>
          <button class="btn-secondary" @click="cancelDelete" :disabled="isProcessing" style="flex: 1">
            {{ t('cancel') }}
          </button>
        </div>
      </div>
    </div>

    <!-- RESET CREDENTIALS DIALOG -->
    <transition name="md-fade">
      <div
        v-if="resetDialogActive"
        class="md-scrim"
        @click.self="closeResetDialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reset-title"
      >
        <div class="md-dialog" role="document">
          <header class="md-header">
            <div class="md-header-icon">
              <i class="fas fa-shield-halved"></i>
            </div>
            <div>
              <h2 id="reset-title" class="md-title">{{ t('resetCredentialsTitle') }}</h2>
              <p class="md-subtitle">{{ t('resetCredentialsSubtitle') }}</p>
            </div>
            <button type="button" class="md-close" @click="closeResetDialog" :aria-label="t('cancel')" :disabled="isProcessing">
              <i class="fas fa-xmark"></i>
            </button>
          </header>

          <div class="md-body">
            <div class="md-note">
              <i class="fas fa-circle-info"></i>
              <span>{{ t('resetCredentialsNote') }}</span>
            </div>

            <!-- Current password -->
            <div class="md-field">
              <label class="md-label">{{ t('currentPassword') }}</label>
              <div class="md-input-wrap">
                <i class="fas fa-lock md-input-icon"></i>
                <input
                  v-model="reset.currentPassword"
                  :type="showCurrent ? 'text' : 'password'"
                  class="md-input"
                  autocomplete="current-password"
                  :placeholder="t('placeholders.currentPassword')"
                  :disabled="isProcessing"
                />
                <button type="button" class="md-input-trailing" @click="showCurrent = !showCurrent" :disabled="isProcessing">
                  <i class="fas" :class="showCurrent ? 'fa-eye-slash' : 'fa-eye'"></i>
                </button>
              </div>
            </div>

            <!-- New username -->
            <div class="md-field">
              <label class="md-label">{{ t('newUsername') }}</label>
              <div class="md-input-wrap">
                <i class="fas fa-user md-input-icon"></i>
                <input
                  v-model="reset.newUsername"
                  type="text"
                  class="md-input"
                  autocomplete="username"
                  :placeholder="t('placeholders.newUsername')"
                  :disabled="isProcessing"
                />
              </div>
              <p v-if="resetErrors.username" class="md-error">{{ resetErrors.username }}</p>
            </div>

            <!-- New password -->
            <div class="md-field">
              <label class="md-label">{{ t('newPassword') }}</label>
              <div class="md-input-wrap">
                <i class="fas fa-key md-input-icon"></i>
                <input
                  v-model="reset.newPassword"
                  :type="showNew ? 'text' : 'password'"
                  class="md-input"
                  autocomplete="new-password"
                  :placeholder="t('placeholders.newPassword')"
                  :disabled="isProcessing"
                />
                <button type="button" class="md-input-trailing" @click="showNew = !showNew" :disabled="isProcessing">
                  <i class="fas" :class="showNew ? 'fa-eye-slash' : 'fa-eye'"></i>
                </button>
              </div>
              <!-- strength meter -->
              <div class="md-strength">
                <div class="md-strength-bars">
                  <span
                    v-for="n in 4"
                    :key="n"
                    class="md-strength-bar"
                    :class="{ filled: passwordStrength >= n, ['s'+passwordStrength]: true }"
                  ></span>
                </div>
                <span class="md-strength-label">{{ passwordStrengthLabel }}</span>
              </div>
              <p v-if="resetErrors.password" class="md-error">{{ resetErrors.password }}</p>
            </div>

            <!-- Confirm password -->
            <div class="md-field">
              <label class="md-label">{{ t('confirmPassword') }}</label>
              <div class="md-input-wrap">
                <i class="fas fa-key md-input-icon"></i>
                <input
                  v-model="reset.confirmPassword"
                  :type="showConfirm ? 'text' : 'password'"
                  class="md-input"
                  autocomplete="new-password"
                  :placeholder="t('placeholders.confirmPassword')"
                  :disabled="isProcessing"
                />
                <button type="button" class="md-input-trailing" @click="showConfirm = !showConfirm" :disabled="isProcessing">
                  <i class="fas" :class="showConfirm ? 'fa-eye-slash' : 'fa-eye'"></i>
                </button>
              </div>
              <p v-if="resetErrors.confirm" class="md-error">{{ resetErrors.confirm }}</p>
            </div>

            <p v-if="resetErrors.general" class="md-error md-error-banner">
              <i class="fas fa-circle-exclamation"></i> {{ resetErrors.general }}
            </p>
            <p v-if="resetSuccess" class="md-success">
              <i class="fas fa-circle-check"></i> {{ t('credentialsResetSuccess') }}
            </p>
          </div>

          <footer class="md-actions">
            <button type="button" class="md-btn md-btn-text" @click="closeResetDialog" :disabled="resetting || isProcessing">
              {{ t('cancel') }}
            </button>
            <button
              type="button"
              class="md-btn md-btn-filled"
              :disabled="resetting || isProcessing || !canSubmitReset"
              @click="submitReset"
            >
              <i class="fas fa-spinner fa-spin" v-if="resetting"></i>
              <i class="fas fa-check" v-else></i>
              {{ resetting ? t('saving') : t('saveChanges') }}
            </button>
          </footer>
        </div>
      </div>
    </transition>

    <!-- GLOBAL PROCESSING OVERLAY -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="isProcessing" class="processing-overlay">
          <div class="processing-dialog">
            <div class="spinner"></div>
            <h3>{{ processingText }}</h3>
            <p>{{ t('pleaseWait') || 'Please wait...' }}</p>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onBeforeUnmount } from 'vue'

const props = defineProps({
  active: Boolean,
  isLoggedIn: Boolean,
  categories: { type: Array, required: true },
  editingProduct: { type: Object, default: null },
  t: { type: Function, required: true },
  adminToken: { type: String, default: '' },
  apiBase: { type: String, default: '/backend/api' }
})
const emit = defineEmits([
  'close', 'login', 'add-category', 'add-product', 'update-product',
  'delete-category', 'cancel-edit', 'logout', 'credentials-reset'
])

/* ---------- global processing state ---------- */
const isProcessing = ref(false)
const processingText = ref('')

/* ---------- login state ---------- */
const user = ref('admin')
const pass = ref('admin123')
function emitLogin() {
  emit('login', { user: user.value, pass: pass.value })
}

/* ---------- categories ---------- */
const newCatName = ref('')

/* ---------- product form ---------- */
const pName = ref('')
const pCategoryId = ref(props.categories[0]?.id || '')
const pPrice = ref(null)
const pSypPrice = ref(null)
const pStock = ref(null)
const pProps = ref('')
const pImage = ref('')
const selectedFile = ref(null)
const originalImageUrl = ref('')
const pDescription = ref('')
const colorPickerValue = ref('#000000')
const pickedColors = ref([])

const editingId = ref('')

const fileInput = ref(null)
const uploadError = ref('')

/* ---------- delete category dialog ---------- */
const deleteDialogActive = ref(false)
const deleteTarget = ref(null)
const moveDestinationId = ref('')

const otherCategories = computed(() => {
  if (!deleteTarget.value) return []
  return props.categories.filter((c) => c.id !== deleteTarget.value.id)
})

/* ---------- reset credentials dialog ---------- */
const resetDialogActive = ref(false)
const resetting = ref(false)
const resetSuccess = ref(false)
const showCurrent = ref(false)
const showNew = ref(false)
const showConfirm = ref(false)

const reset = reactive({
  currentPassword: '',
  newUsername: '',
  newPassword: '',
  confirmPassword: ''
})

const resetErrors = reactive({
  username: '',
  password: '',
  confirm: '',
  general: ''
})

function openResetDialog() {
  resetDialogActive.value = true
  reset.currentPassword = ''
  reset.newUsername = ''
  reset.newPassword = ''
  reset.confirmPassword = ''
  resetErrors.username = ''
  resetErrors.password = ''
  resetErrors.confirm = ''
  resetErrors.general = ''
  resetSuccess.value = false
  showCurrent.value = false
  showNew.value = false
  showConfirm.value = false
}

function closeResetDialog() {
  if (resetting.value || isProcessing.value) return
  resetDialogActive.value = false
}

const passwordStrength = computed(() => {
  const v = reset.newPassword || ''
  let score = 0
  if (v.length >= 8) score++
  if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++
  if (/\d/.test(v)) score++
  if (/[^A-Za-z0-9]/.test(v)) score++
  return score
})

const passwordStrengthLabel = computed(() => {
  const labels = [
    props.t('strengthVeryWeak'),
    props.t('strengthWeak'),
    props.t('strengthFair'),
    props.t('strengthGood'),
    props.t('strengthStrong')
  ]
  return labels[passwordStrength.value] || ''
})

const canSubmitReset = computed(() =>
  reset.currentPassword.length > 0 &&
  reset.newUsername.trim().length >= 3 &&
  reset.newPassword.length >= 8 &&
  reset.newPassword === reset.confirmPassword
)

function validateReset() {
  resetErrors.username = ''
  resetErrors.password = ''
  resetErrors.confirm = ''
  resetErrors.general = ''
  let ok = true

  const u = reset.newUsername.trim()
  if (u.length < 3 || u.length > 50) {
    resetErrors.username = props.t('usernameLengthError')
    ok = false
  } else if (!/^[A-Za-z0-9_.-]+$/.test(u)) {
    resetErrors.username = props.t('usernameCharsError')
    ok = false
  }

  if (reset.newPassword.length < 8) {
    resetErrors.password = props.t('passwordLengthError')
    ok = false
  }

  if (reset.newPassword !== reset.confirmPassword) {
    resetErrors.confirm = props.t('passwordsDontMatch')
    ok = false
  }

  return ok
}

async function submitReset() {
  if (resetting.value || isProcessing.value) return
  if (!validateReset()) return

  resetting.value = true
  resetSuccess.value = false
  try {
    const res = await fetch(`${props.apiBase}/auth.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Token': props.adminToken
      },
      body: JSON.stringify({
        action: 'reset-credentials',
        currentPassword: reset.currentPassword,
        newUsername: reset.newUsername.trim(),
        newPassword: reset.newPassword
      })
    })

    let data = null
    try { data = await res.json() } catch (_) {}

    if (!res.ok) {
      const msg = (data && data.error) || `HTTP ${res.status}`
      resetErrors.general = msg
      return
    }

    resetSuccess.value = true

    emit('credentials-reset', {
      token: data?.token || '',
      username: data?.username || reset.newUsername.trim()
    })

    setTimeout(() => {
      resetDialogActive.value = false
      resetting.value = false
      emit('logout')
    }, 1200)
  } catch (err) {
    resetErrors.general = err.message || props.t('networkError')
  } finally {
    resetting.value = false
  }
}

/* ---------- image helpers ---------- */
function revokePreview(url) {
  if (url && url.startsWith('blob:')) {
    try { URL.revokeObjectURL(url) } catch (_) {}
  }
}

/* ---------- editingProduct watcher ---------- */
watch(() => props.editingProduct, (p) => {
  if (p) {
    editingId.value = p.id
    pName.value = p.name || ''
    pCategoryId.value = p.category || ''
    pPrice.value = p.price != null ? Number(p.price) : null
    pSypPrice.value = p.sypPrice != null ? Number(p.sypPrice) : null
    pStock.value = p.stock != null ? Number(p.stock) : null
    pProps.value = Array.isArray(p.properties) ? p.properties.join(', ') : (p.properties || '')
    revokePreview(pImage.value)
    pImage.value = p.image || ''
    originalImageUrl.value = p.image || ''
    selectedFile.value = null
    pDescription.value = p.description || ''
    pickedColors.value = Array.isArray(p.colors) ? [...p.colors] : []
    colorPickerValue.value = '#000000'
    uploadError.value = ''
    if (fileInput.value) fileInput.value.value = ''
  } else {
    resetForm()
  }
}, { immediate: true })

function resetForm() {
  editingId.value = ''
  pName.value = ''
  pPrice.value = null
  pSypPrice.value = null
  pStock.value = null
  pProps.value = ''
  revokePreview(pImage.value)
  pImage.value = ''
  originalImageUrl.value = ''
  selectedFile.value = null
  pDescription.value = ''
  pickedColors.value = []
  colorPickerValue.value = '#000000'
  uploadError.value = ''
  if (props.categories[0]) pCategoryId.value = props.categories[0].id
  if (fileInput.value) fileInput.value.value = ''
}

onBeforeUnmount(() => revokePreview(pImage.value))

function cancelEdit() {
  if (isProcessing.value) return
  resetForm()
  emit('cancel-edit')
}

/* ---------- category handlers ---------- */
function addCategory() {
  if (isProcessing.value) return
  const name = newCatName.value.trim()
  if (!name) {
    alert(props.t('enterCategoryName'))
    return
  }
  emit('add-category', name)
  newCatName.value = ''
}

function requestDeleteCategory(category) {
  if (isProcessing.value) return
  if (props.categories.length <= 1) {
    alert(props.t('cannotDeleteLastCategory'))
    return
  }
  deleteTarget.value = category
  moveDestinationId.value = ''
  deleteDialogActive.value = true
}

function cancelDelete() {
  if (isProcessing.value) return
  deleteDialogActive.value = false
  deleteTarget.value = null
  moveDestinationId.value = ''
}

function confirmMove() {
  if (isProcessing.value) return
  if (!moveDestinationId.value) return
  emit('delete-category', { id: deleteTarget.value.id, moveTo: moveDestinationId.value })
  cancelDelete()
}

function confirmDeleteProducts() {
  if (isProcessing.value) return
  const ok = confirm(props.t('confirmDeleteCategory'))
  if (!ok) return
  emit('delete-category', { id: deleteTarget.value.id, moveTo: '' })
  cancelDelete()
}

/* ---------- colors ---------- */
function addColor() {
  if (isProcessing.value) return
  const c = colorPickerValue.value
  if (!pickedColors.value.includes(c)) pickedColors.value.push(c)
}
function removeColor(i) {
  if (isProcessing.value) return
  pickedColors.value.splice(i, 1)
}

/* ---------- image ---------- */
function triggerFilePicker() {
  if (isProcessing.value) return
  uploadError.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
    fileInput.value.click()
  }
}

function onFileSelected(e) {
  uploadError.value = ''
  const file = e.target.files && e.target.files[0]
  if (!file) return

  const allowedTypes = ['image/jpeg', 'image/png']
  const allowedExt = /\.(jpe?g|png)$/i
  if (!allowedTypes.includes(file.type) || !allowedExt.test(file.name)) {
    uploadError.value = props.t('onlyJpgPng')
    if (fileInput.value) fileInput.value.value = ''
    return
  }

  if (file.size > 512 * 1024) {
    uploadError.value = props.t('imageTooLarge')
    if (fileInput.value) fileInput.value.value = ''
    return
  }

  revokePreview(pImage.value)
  selectedFile.value = file
  pImage.value = URL.createObjectURL(file)
}

function removeSelectedImage() {
  if (isProcessing.value) return
  revokePreview(pImage.value)
  selectedFile.value = null
  pImage.value = ''
  uploadError.value = ''
  if (fileInput.value) fileInput.value.value = ''
}

async function uploadFileToBackend(file) {
  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch(`${props.apiBase}/upload_image.php`, {
    method: 'POST',
    headers: { 'X-Admin-Token': props.adminToken },
    body: formData
  })

  if (!res.ok) {
    let msg = `HTTP ${res.status}`
    try {
      const errJson = await res.json()
      msg = errJson.error || msg
    } catch (_) {
      try { msg = await res.text() } catch (_) {}
    }
    throw new Error(msg)
  }
  const data = await res.json()
  if (!data || !data.url) throw new Error('No URL returned from server')
  return { url: data.url, fileId: data.fileId || '' }
}

/* ---------- submit product ---------- */
async function submitProduct() {
  if (isProcessing.value) return

  if (!pName.value.trim() || pPrice.value == null || pSypPrice.value == null || pStock.value == null) {
    alert(props.t('fillNamePriceStock'))
    return
  }
  if (!pCategoryId.value) {
    alert(props.t('selectCategoryFirst'))
    return
  }

  const propsArr = pProps.value
    .split(',')
    .map((x) => x.trim())
    .filter((x) => x.length > 0)

  let finalImageUrl = pImage.value
  let finalImageFileId = ''
  let newUploadHappened = false

  isProcessing.value = true

  try {
    if (selectedFile.value) {
      processingText.value = props.t('uploadingImage') || 'Uploading image...'
      const result = await uploadFileToBackend(selectedFile.value)
      finalImageUrl = result.url
      finalImageFileId = result.fileId
      newUploadHappened = true
    }

    processingText.value = editingId.value 
      ? (props.t('updatingProduct') || 'Updating product...') 
      : (props.t('creatingProduct') || 'Creating product...')

    const payload = {
      name: pName.value.trim(),
      category: pCategoryId.value,
      price: Number(pPrice.value),
      sypPrice: Number(pSypPrice.value),
      stock: parseInt(pStock.value, 10),
      properties: propsArr,
      imageUrl: finalImageUrl,
      description: pDescription.value.trim(),
      colors: [...pickedColors.value]
    }

    if (editingId.value) {
      const oldImageRemoved = !finalImageUrl && !!originalImageUrl.value
      const imageChanged = newUploadHappened && originalImageUrl.value !== finalImageUrl
      
      const success = await new Promise((resolve) => {
        emit('update-product', {
          id: editingId.value,
          ...payload,
          deleteOldImage: imageChanged || oldImageRemoved,
          newImageFileId: finalImageFileId || '',
          resolve
        })
      })
      
      if (success) {
        editingId.value = ''
        resetForm()
        alert(props.t('productUpdated') + ` "${payload.name}"`)
      }
    } else {
      const success = await new Promise((resolve) => {
        emit('add-product', { ...payload, resolve })
      })
      
      if (success) {
        resetForm()
        alert(`Product "${payload.name}" added!`)
      }
    }
  } catch (err) {
    uploadError.value = props.t('uploadFailed') + ': ' + (err.message || 'unknown error')
    alert(props.t('uploadFailed') + ': ' + (err.message || 'unknown error'))
  } finally {
    isProcessing.value = false
  }
}

function onBackdrop(e) {
  if (isProcessing.value) return
  if (e.target.classList.contains('modal-overlay') && e.target.querySelector('.modal') && !deleteDialogActive.value && !resetDialogActive.value) {
    emit('close')
  }
}
</script>

<style scoped>
/* ---------- status row ---------- */
.status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1.2rem;
  flex-wrap: wrap;
}
.status-ok {
  color: #10b981;
  font-weight: 500;
  margin: 0;
}
.reset-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  background: transparent;
  border: 1px solid var(--border-color, #e2e8f0);
  color: var(--text-main, #334155);
  border-radius: 999px;
  padding: 0.35rem 0.85rem;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}
.reset-link:hover:not(:disabled) {
  background: var(--toggle-bg, #eff6ff);
  border-color: var(--primary, #bfdbfe);
  color: var(--primary, #1d4ed8);
  transform: translateY(-1px);
}
.reset-link:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.reset-link i { font-size: 0.8rem; }

/* ---------- Editing Banner (FIXED for Dark Mode) ---------- */
.editing-banner {
  margin-bottom: 0.8rem; 
  padding: 0.6rem; 
  background: rgba(254, 243, 199, 0.5);
  border: 1px solid rgba(245, 158, 11, 0.3);
  color: #92400e;
  border-radius: 8px; 
  font-size: 0.9rem;
}
html.dark-mode .editing-banner {
  background: rgba(245, 158, 11, 0.15);
  border-color: rgba(245, 158, 11, 0.3);
  color: #fcd34d;
}

/* ---------- Material scrim + dialog ---------- */
.md-scrim {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 2000;
}
.md-dialog {
  width: 100%;
  max-width: 500px;
  background: var(--card-bg, #ffffff);
  border-radius: 24px;
  border: 1px solid var(--border-color, #f1f5f9);
  box-shadow:
    0 32px 64px -16px rgba(15, 23, 42, 0.4),
    0 12px 24px -8px rgba(15, 23, 42, 0.2);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: 92vh;
  animation: md-pop 0.25s cubic-bezier(0.2, 0, 0.2, 1);
}
@keyframes md-pop {
  from { transform: scale(0.95) translateY(10px); opacity: 0; }
  to   { transform: scale(1) translateY(0); opacity: 1; }
}

/* ---------- HEADER ---------- */
.md-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem 1.5rem 1.25rem;
  background: linear-gradient(to bottom, rgba(37, 99, 235, 0.04), transparent);
  border-bottom: 1px solid var(--border-color, #f1f5f9);
  position: relative;
}
html.dark-mode .md-header {
  background: linear-gradient(to bottom, rgba(59, 130, 246, 0.08), transparent);
}

.md-header-icon {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  flex-shrink: 0;
  box-shadow: 0 8px 20px -6px rgba(37, 99, 235, 0.5);
}
html.dark-mode .md-header-icon {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  box-shadow: 0 8px 20px -6px rgba(59, 130, 246, 0.4);
}

.md-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--text-main, #0f172a);
  margin: 0;
  letter-spacing: -0.01em;
}
.md-subtitle {
  font-size: 0.85rem;
  color: var(--text-muted, #64748b);
  margin: 0.25rem 0 0;
}

.md-close {
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: var(--text-muted, #64748b);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}
.md-close:hover:not(:disabled) { 
  background: var(--toggle-bg, #f1f5f9); 
  color: var(--text-main, #0f172a); 
  transform: scale(1.05);
}
.md-close:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* ---------- BODY ---------- */
.md-body {
  padding: 1.25rem 1.5rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.md-note {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  background: rgba(37, 99, 235, 0.08);
  color: #1e40af;
  border-radius: 12px;
  padding: 0.75rem 1rem;
  font-size: 0.85rem;
  line-height: 1.5;
  border: 1px solid rgba(37, 99, 235, 0.15);
}
html.dark-mode .md-note {
  background: rgba(59, 130, 246, 0.12);
  color: #93c5fd;
  border-color: rgba(59, 130, 246, 0.2);
}
.md-note i { margin-top: 2px; font-size: 1rem; }

.md-field { display: flex; flex-direction: column; gap: 0.45rem; }
.md-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-main, #334155);
  letter-spacing: 0.01em;
}

.md-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.md-input-icon {
  position: absolute;
  left: 1rem;
  color: var(--text-muted, #94a3b8);
  font-size: 0.9rem;
  pointer-events: none;
}
.md-input {
  width: 100%;
  border: 1.5px solid var(--border-color, #e2e8f0);
  background: var(--toggle-bg, #f8fafc);
  border-radius: 14px;
  padding: 0.75rem 2.8rem 0.75rem 2.6rem;
  font-size: 0.95rem;
  color: var(--text-main, #0f172a);
  outline: none;
  transition: all 0.2s ease;
  font-family: inherit;
}
html.dark-mode .md-input {
  background: rgba(15, 23, 42, 0.5);
}
.md-input:focus {
  border-color: var(--primary, #2563eb);
  background: var(--card-bg, #ffffff);
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.15);
}
html.dark-mode .md-input:focus {
  background: var(--card-bg, #1e293b);
}

.md-input-trailing {
  position: absolute;
  right: 0.6rem;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  border: none;
  background: transparent;
  color: var(--text-muted, #64748b);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}
.md-input-trailing:hover:not(:disabled) { 
  background: var(--border-color, #e2e8f0); 
  color: var(--text-main, #0f172a); 
}
.md-input-trailing:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.md-error {
  color: #ef4444;
  font-size: 0.8rem;
  margin: 0.1rem 0 0;
}
.md-error-banner {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #b91c1c;
  border-radius: 12px;
  padding: 0.65rem 0.8rem;
  margin-top: 0.4rem;
  font-size: 0.85rem;
}
html.dark-mode .md-error-banner {
  color: #fca5a5;
}
.md-success {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(16, 185, 129, 0.1);
  border: 1px solid rgba(16, 185, 129, 0.2);
  color: #047857;
  border-radius: 12px;
  padding: 0.65rem 0.8rem;
  font-size: 0.85rem;
  margin-top: 0.4rem;
}
html.dark-mode .md-success {
  color: #6ee7b7;
}

/* strength meter */
.md-strength {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.2rem;
}
.md-strength-bars {
  display: flex;
  gap: 6px;
  flex: 1;
}
.md-strength-bar {
  height: 6px;
  flex: 1;
  border-radius: 999px;
  background: var(--border-color, #e2e8f0);
  transition: background 0.3s ease;
}
.md-strength-bar.filled.s1 { background: #ef4444; }
.md-strength-bar.filled.s2 { background: #f59e0b; }
.md-strength-bar.filled.s3 { background: #3b82f6; }
.md-strength-bar.filled.s4 { background: #10b981; }
.md-strength-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted, #64748b);
  min-width: 60px;
  text-align: right;
}

/* ---------- FOOTER ---------- */
.md-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1.25rem 1.5rem 1.5rem;
  border-top: 1px solid var(--border-color, #f1f5f9);
  background: var(--card-bg, #ffffff);
}
.md-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
  border-radius: 14px;
  padding: 0.75rem 1.25rem;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}
.md-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.md-btn-text {
  background: transparent;
  color: var(--text-muted, #475569);
}
.md-btn-text:hover:not(:disabled) { 
  background: var(--toggle-bg, #f1f5f9); 
  color: var(--text-main, #0f172a);
}
.md-btn-filled {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #fff;
  box-shadow: 0 8px 20px -6px rgba(37, 99, 235, 0.5);
}
.md-btn-filled:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px -6px rgba(37, 99, 235, 0.6);
}

/* transitions */
.md-fade-enter-active,
.md-fade-leave-active { transition: opacity 0.25s ease; }
.md-fade-enter-from,
.md-fade-leave-to { opacity: 0; }

/* ---------- GLOBAL PROCESSING OVERLAY ---------- */
.processing-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.8);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.processing-dialog {
  background: var(--card-bg, #ffffff);
  padding: 2rem 3rem;
  border-radius: 24px;
  text-align: center;
  box-shadow: 0 20px 40px -10px rgba(0,0,0,0.3);
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: scaleIn 0.3s ease-out;
}
@keyframes scaleIn {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid var(--border-color, #e2e8f0);
  border-top-color: var(--primary, #2563eb);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1.5rem;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.processing-dialog h3 {
  margin: 0 0 0.5rem 0;
  color: var(--text-main, #0f172a);
  font-size: 1.25rem;
}
.processing-dialog p {
  margin: 0;
  color: var(--text-muted, #64748b);
  font-size: 0.95rem;
}

/* fade animation for overlay */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

@media (max-width: 480px) {
  .md-header { 
    padding: 1.25rem 1.25rem 1rem; 
    gap: 0.75rem;
  }
  .md-close { top: 1rem; right: 1rem; }
  .md-body { padding: 1rem 1.25rem; }
  .md-actions { 
    flex-direction: column-reverse; 
    padding: 1rem 1.25rem 1.25rem;
  }
  .md-btn { justify-content: center; width: 100%; }
  .processing-dialog { padding: 1.5rem 2rem; }
}
</style>