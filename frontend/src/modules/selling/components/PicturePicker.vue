<script setup>
// Shows the pictures of an item and lets the seller add, sort and remove them.
// It only reports what the user wants. The page decides what happens with it.
import { computed, ref } from 'vue'
import { ArrowLeft, ArrowRight, Delete, Plus } from '@element-plus/icons-vue'
import { MAX_PICTURES, checkPictures } from '../pictureRules'

const props = defineProps({
  pictures: { type: Array, required: true }, // [{ key, url }]
  isBusy: { type: Boolean, default: false },
  error: { type: String, default: '' },
})
const emit = defineEmits(['add', 'remove', 'move'])

const input = ref(null)
const isDragging = ref(false)
const ownError = ref('')
const hasSpace = computed(() => props.pictures.length < MAX_PICTURES)

function add(fileList) {
  isDragging.value = false
  const { good, error } = checkPictures([...fileList], props.pictures.length)
  ownError.value = error
  if (good.length) emit('add', good)
}

function chooseFiles(event) {
  add(event.target.files)
  event.target.value = '' // so the same file can be chosen again
}
</script>

<template>
  <div>
    <ul class="pictures">
      <li v-for="(picture, index) in pictures" :key="picture.key" class="picture">
        <img :src="picture.url" :alt="`Picture ${index + 1}`" />
        <span v-if="index === 0" class="picture__cover">Cover</span>
        <div class="picture__tools">
          <button type="button" :disabled="isBusy || index === 0" :aria-label="`Move picture ${index + 1} to the left`" @click="$emit('move', index, index - 1)">
            <el-icon><ArrowLeft /></el-icon>
          </button>
          <button type="button" :disabled="isBusy" :aria-label="`Remove picture ${index + 1}`" @click="$emit('remove', index)">
            <el-icon><Delete /></el-icon>
          </button>
          <button type="button" :disabled="isBusy || index === pictures.length - 1" :aria-label="`Move picture ${index + 1} to the right`" @click="$emit('move', index, index + 1)">
            <el-icon><ArrowRight /></el-icon>
          </button>
        </div>
      </li>

      <li v-if="hasSpace">
        <button
          type="button"
          class="add"
          :class="{ 'add--active': isDragging }"
          :disabled="isBusy"
          @click="input.click()"
          @dragover.prevent="isDragging = true"
          @dragleave="isDragging = false"
          @drop.prevent="add($event.dataTransfer.files)"
        >
          <el-icon :size="28"><Plus /></el-icon>
          {{ isBusy ? 'Please wait' : 'Add photos' }}
        </button>
      </li>
    </ul>

    <input ref="input" type="file" accept="image/jpeg,image/png" multiple hidden data-test="pictures" @change="chooseFiles" />
    <p v-if="ownError || error" class="message message--error" role="alert">{{ ownError || error }}</p>
    <p v-else class="message muted">1 to {{ MAX_PICTURES }} photos, JPEG or PNG, at most 5 MB each. The first one is the cover.</p>
  </div>
</template>

<style scoped>
.pictures {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(128px, 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.picture {
  position: relative;
}

.picture img {
  width: 100%;
  aspect-ratio: 1;
  background: var(--mist);
  object-fit: cover;
}

.picture__cover {
  position: absolute;
  top: 0;
  left: 0;
  padding: 0.15rem 0.6rem;
  background: var(--gold);
  color: var(--ink);
  font-size: var(--text-small);
  font-weight: 700;
}

.picture__tools {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border: 1px solid var(--line);
  border-top: 0;
}

.picture__tools button {
  display: grid;
  height: 38px;
  place-items: center;
  border: 0;
  background: var(--paper);
  color: var(--ink);
  cursor: pointer;
}

.picture__tools button:hover:not(:disabled) {
  background: var(--mist);
}

.picture__tools button:disabled {
  color: #b9c8c8;
  cursor: default;
}

.add {
  display: grid;
  width: 100%;
  aspect-ratio: 1;
  align-content: center;
  justify-items: center;
  gap: 0.4rem;
  border: 2px dashed #8fa6a8;
  background: var(--mist);
  color: var(--ink);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}

.add:hover,
.add--active {
  border-color: var(--gold);
  background: var(--gold-pale);
}

.message {
  margin-top: 0.6rem;
  font-size: var(--text-small);
}

.message--error {
  color: var(--clay);
}
</style>
