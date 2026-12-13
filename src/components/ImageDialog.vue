<template>
  <Teleport to="body">
    <div v-if="active" class="image-dialog active" @click="onBackdropClick">
      <!-- Close button -->
      <button class="dialog-close" @click="$emit('close')" :title="'Close'">
        <i class="fas fa-times"></i>
      </button>

      <!-- Toolbar: zoom controls -->
      <div class="dialog-toolbar" @click.stop>
        <button
          class="tool-btn"
          @click="zoomOut"
          :disabled="scale <= MIN_SCALE"
          title="Zoom out"
        >
          <i class="fas fa-search-minus"></i>
        </button>
        <span class="zoom-level">{{ Math.round(scale * 100) }}%</span>
        <button
          class="tool-btn"
          @click="zoomIn"
          :disabled="scale >= MAX_SCALE"
          title="Zoom in"
        >
          <i class="fas fa-search-plus"></i>
        </button>
        <button class="tool-btn" @click="resetView" title="Reset">
          <i class="fas fa-compress"></i>
        </button>
      </div>

      <!-- Zoom / pan stage -->
      <div
        class="image-stage"
        ref="stageEl"
        @wheel.prevent="onWheel"
        @mousedown="onPointerDown"
        @mousemove="onPointerMove"
        @mouseup="onPointerUp"
        @mouseleave="onPointerUp"
        @touchstart="onPointerDown"
        @touchmove="onPointerMove"
        @touchend="onPointerUp"
        @touchcancel="onPointerUp"
      >
        <img
          ref="imgEl"
          :src="src"
          alt="Product image"
          class="zoom-img"
          :style="imgStyle"
          draggable="false"
          @dblclick.prevent="onDoubleClick"
        />
      </div>

      <!-- Caption -->
      <div class="dialog-caption" v-if="caption">{{ caption }}</div>

      <!-- Hint -->
      <div class="dialog-hint">
        <i class="fas fa-info-circle"></i>
        Scroll / pinch to zoom · Drag to pan · Double-click to toggle
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'

const props = defineProps({
  active: Boolean,
  src: { type: String, default: '' },
  caption: { type: String, default: '' }
})
const emit = defineEmits(['close'])

const MIN_SCALE = 1
const MAX_SCALE = 5

const scale = ref(1)
const translateX = ref(0)
const translateY = ref(0)

const stageEl = ref(null)
const imgEl = ref(null)

let dragging = false
let dragStartX = 0
let dragStartY = 0
let startTranslateX = 0
let startTranslateY = 0
let pinchStartDist = 0
let pinchStartScale = 1

const imgStyle = computed(() => ({
  transform: `translate(${translateX.value}px, ${translateY.value}px) scale(${scale.value})`,
  cursor: dragging ? 'grabbing' : scale.value > 1 ? 'grab' : 'zoom-in'
}))

/* ---------- Zoom controls ---------- */
function clampScale(v) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, v))
}

function zoomIn() {
  setScale(scale.value + 0.25)
}
function zoomOut() {
  setScale(scale.value - 0.25)
}
function resetView() {
  scale.value = 1
  translateX.value = 0
  translateY.value = 0
}
function setScale(next) {
  scale.value = clampScale(next)
  if (scale.value === 1) {
    translateX.value = 0
    translateY.value = 0
  }
}

function onDoubleClick() {
  if (scale.value > 1) resetView()
  else setScale(2)
}

/* ---------- Wheel zoom (desktop) ---------- */
function onWheel(e) {
  const delta = e.deltaY < 0 ? 0.15 : -0.15
  setScale(scale.value + delta)
}

/* ---------- Pointer / touch (drag + pinch) ---------- */
function getPoint(e) {
  if (e.touches && e.touches.length) {
    return { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  return { x: e.clientX, y: e.clientY }
}

function distance(t1, t2) {
  const dx = t1.clientX - t2.clientX
  const dy = t1.clientY - t2.clientY
  return Math.hypot(dx, dy)
}

function onPointerDown(e) {
  // Pinch start
  if (e.touches && e.touches.length === 2) {
    pinchStartDist = distance(e.touches[0], e.touches[1])
    pinchStartScale = scale.value
    dragging = false
    return
  }

  // Only start drag if zoomed in
  if (scale.value <= 1) return

  dragging = true
  const p = getPoint(e)
  dragStartX = p.x
  dragStartY = p.y
  startTranslateX = translateX.value
  startTranslateY = translateY.value

  if (e.type === 'mousedown') e.preventDefault()
}

function onPointerMove(e) {
  // Pinch zoom
  if (e.touches && e.touches.length === 2) {
    const d = distance(e.touches[0], e.touches[1])
    const ratio = d / (pinchStartDist || 1)
    setScale(pinchStartScale * ratio)
    if (e.cancelable) e.preventDefault()
    return
  }

  if (!dragging) return
  const p = getPoint(e)
  translateX.value = startTranslateX + (p.x - dragStartX)
  translateY.value = startTranslateY + (p.y - dragStartY)

  if (e.cancelable) e.preventDefault()
}

function onPointerUp() {
  dragging = false
  pinchStartDist = 0
}

/* ---------- Lifecycle ---------- */
function onBackdropClick(e) {
  if (e.target.classList.contains('image-dialog')) emit('close')
}

function onKeydown(e) {
  if (!props.active) return
  if (e.key === 'Escape') emit('close')
  else if (e.key === '+' || e.key === '=') zoomIn()
  else if (e.key === '-') zoomOut()
  else if (e.key === '0') resetView()
}

// Reset view when dialog opens/closes or src changes
watch(
  () => props.active,
  (open) => {
    if (open) {
      resetView()
      document.addEventListener('keydown', onKeydown)
      document.body.style.overflow = 'hidden'
    } else {
      document.removeEventListener('keydown', onKeydown)
      document.body.style.overflow = ''
    }
  }
)

watch(() => props.src, resetView)

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<style scoped>
.image-dialog {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.94);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 1rem;
  animation: fadeIn 0.2s;
  overflow: hidden;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

/* Close button */
.dialog-close {
  position: absolute;
  top: 1.2rem;
  right: 1.2rem;
  background: rgba(255, 255, 255, 0.95);
  border: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  font-size: 1.2rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: 0.15s;
  color: #0f172a;
  z-index: 3;
}
html[dir="rtl"] .dialog-close {
  right: auto;
  left: 1.2rem;
}
.dialog-close:hover {
  background: white;
  transform: scale(1.08);
}

/* Zoom toolbar */
.dialog-toolbar {
  position: absolute;
  top: 1.2rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: rgba(255, 255, 255, 0.95);
  padding: 0.35rem 0.6rem;
  border-radius: 999px;
  box-shadow: 0 8px 20px -6px rgba(0, 0, 0, 0.4);
  z-index: 3;
  backdrop-filter: blur(6px);
}

.tool-btn {
  background: transparent;
  border: none;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  color: #0f172a;
  font-size: 0.95rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}
.tool-btn:hover:not(:disabled) {
  background: rgba(15, 23, 42, 0.08);
}
.tool-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.zoom-level {
  font-size: 0.8rem;
  font-weight: 700;
  color: #0f172a;
  min-width: 44px;
  text-align: center;
  user-select: none;
}

/* Stage (pan + zoom area) */
.image-stage {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  touch-action: none; /* let us handle pinch/drag */
  user-select: none;
}

.zoom-img {
  max-width: 92vw;
  max-height: 88vh;
  border-radius: 1rem;
  box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.6);
  object-fit: contain;
  transition: transform 0.08s linear;
  will-change: transform;
  pointer-events: auto;
}

/* Caption */
.dialog-caption {
  position: absolute;
  bottom: 3.2rem;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 255, 255, 0.95);
  padding: 0.55rem 1.4rem;
  border-radius: 2rem;
  font-weight: 600;
  font-size: 0.9rem;
  color: #0f172a;
  max-width: 90%;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  z-index: 3;
  backdrop-filter: blur(6px);
}

/* Hint */
.dialog-hint {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.75);
  display: flex;
  align-items: center;
  gap: 0.35rem;
  z-index: 3;
  white-space: nowrap;
}

@media (max-width: 700px) {
  .dialog-toolbar {
    top: auto;
    bottom: 1rem;
    padding: 0.3rem 0.5rem;
  }
  .tool-btn {
    width: 38px;
    height: 38px;
    font-size: 1rem;
  }
  .zoom-level {
    font-size: 0.75rem;
    min-width: 40px;
  }
  .dialog-caption {
    bottom: 5.4rem;
    font-size: 0.82rem;
    padding: 0.45rem 1rem;
  }
  .dialog-hint {
    display: none; /* keep mobile UI clean */
  }
  .zoom-img {
    max-width: 96vw;
    max-height: 82vh;
  }
}
</style>