<template>
  <div v-if="active" class="image-dialog active" @click="onBackdropClick">
    <button class="dialog-close" @click="$emit('close')"><i class="fas fa-times"></i></button>
    <img :src="src" alt="Product image" />
    <div class="dialog-caption">{{ caption }}</div>
  </div>
</template>

<script setup>
defineProps({
  active: Boolean,
  src: { type: String, default: '' },
  caption: { type: String, default: '' }
})
const emit = defineEmits(['close'])

function onBackdropClick(e) {
  if (e.target.classList.contains('image-dialog')) emit('close')
}
</script>