<script setup>
// The form "Sell an item". On the right the seller sees the item like the buyers will see it.
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import ItemFields from './components/ItemFields.vue'
import PicturePicker from './components/PicturePicker.vue'
import ItemCard from '@/modules/items/components/ItemCard.vue'
import { clearDraft, loadDraft, saveDraft } from './draft'
import { http } from '@/api/http'
import { useForm } from '@/utils/useForm'

const EMPTY = {
  title: '',
  description: '',
  usageInfo: '',
  categoryId: '',
  meetupPointId: '',
  condition: '',
  price: '',
  isNegotiable: true,
  availableUntil: '',
}
const UPLOAD_TIMEOUT = 120000 // six large photos need time on a slow connection

const router = useRouter()
const { values, errors, generalError, isSending, submit } = useForm({ ...EMPTY, ...loadDraft() })
watch(values, saveDraft)

// Each picture has the file for the upload and an address for the preview.
const pictures = ref([])
let lastKey = 0

function addPictures(files) {
  pictures.value.push(...files.map((file) => ({ key: ++lastKey, file, url: URL.createObjectURL(file) })))
  delete errors.value.images
}

function removePicture(index) {
  const [picture] = pictures.value.splice(index, 1)
  URL.revokeObjectURL(picture.url)
}

function movePicture(from, to) {
  const [picture] = pictures.value.splice(from, 1)
  pictures.value.splice(to, 0, picture)
}

onBeforeUnmount(() => pictures.value.forEach((picture) => URL.revokeObjectURL(picture.url)))

const preview = computed(() => ({
  id: 0,
  title: values.title || 'Your title',
  price: Number(values.price) || 0,
  condition: values.condition || 'GOOD',
  status: 'ON_SALE',
  availableUntil: values.availableUntil || null,
  createdAt: new Date(),
  coverUrl: pictures.value[0]?.url ?? null,
  meetupPoint: { name: 'Your meet-up point' },
}))

async function publish() {
  let item = null
  const isSaved = await submit(async (form) => {
    // Files cannot travel in JSON, so the browser sends a form with several parts.
    const data = new FormData()
    for (const [name, value] of Object.entries(form)) data.append(name, value ?? '')
    for (const picture of pictures.value) data.append('images', picture.file)
    item = await http.post('/items', data, { timeout: UPLOAD_TIMEOUT })
  })

  if (isSaved) {
    clearDraft()
    ElMessage.success('Your item is on sale.')
    router.push({ name: 'item', params: { id: item.id } })
    return
  }
  // The server checks the texts first, so the page adds the note about missing photos itself
  if (pictures.value.length === 0) errors.value.images = 'Please add at least one picture.'
  if (Object.keys(errors.value).length) {
    ElMessage.error('Please check the marked fields.')
    await nextTick() // wait until the page shows the errors
    document.querySelector('.message--error, .is-error')?.scrollIntoView({ block: 'center' })
  }
}
</script>

<template>
  <div class="page sell">
    <el-form class="sell__form" label-position="top" :disabled="isSending" @submit.prevent="publish">
      <h1>Sell an item</h1>

      <section>
        <h2>Photos</h2>
        <PicturePicker
          :pictures="pictures"
          :is-busy="isSending"
          :error="errors.images"
          @add="addPictures"
          @remove="removePicture"
          @move="movePicture"
        />
      </section>

      <section>
        <h2>About the item</h2>
        <ItemFields :values="values" :errors="errors" />
      </section>

      <el-alert v-if="generalError" :title="generalError" type="error" show-icon :closable="false" />
      <el-button class="button-gold sell__button" size="large" native-type="submit" :loading="isSending">
        {{ isSending ? 'Uploading' : 'Publish item' }}
      </el-button>
    </el-form>

    <aside class="sell__preview">
      <h2>Preview</h2>
      <!-- "inert" means: only for looking at, not for clicking -->
      <div inert><ItemCard :item="preview" /></div>
    </aside>
  </div>
</template>

<style scoped src="./selling.css"></style>
