<script setup>
// Edit an own item. Changes of the pictures are saved at once, the texts with the button.
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import ItemFields from './components/ItemFields.vue'
import PicturePicker from './components/PicturePicker.vue'
import ItemCard from '@/modules/items/components/ItemCard.vue'
import StateBlock from '@/components/StateBlock.vue'
import { http } from '@/api/http'
import { confirmAction } from '@/utils/dialogs'
import { useForm } from '@/utils/useForm'

const FIELDS = ['title', 'description', 'usageInfo', 'condition', 'price', 'isNegotiable', 'availableUntil']

const route = useRoute()
const router = useRouter()
const address = `/items/${route.params.id}`

const item = ref(null)
const isLoading = ref(true)
const loadError = ref('')
const isSavingPictures = ref(false)
const pictureError = ref('')
const { values, errors, generalError, isSending, submit, reset } = useForm({
  title: '',
  description: '',
  usageInfo: '',
  categoryId: '',
  meetupPointId: '',
  condition: '',
  price: '',
  isNegotiable: true,
  availableUntil: '',
})

async function load() {
  isLoading.value = true
  loadError.value = ''
  try {
    const answer = await http.get(address)
    if (!answer.isOwner) throw new Error('Only the seller can edit this item.')
    if (!['ON_SALE', 'OFF_SHELF'].includes(answer.status)) throw new Error('This item is reserved or sold, so it cannot change.')
    item.value = answer
    const texts = Object.fromEntries(FIELDS.map((name) => [name, answer[name] ?? '']))
    reset({ ...texts, price: String(answer.price), categoryId: answer.category.id, meetupPointId: answer.meetupPoint.id })
  } catch (failure) {
    loadError.value = failure.message
  } finally {
    isLoading.value = false
  }
}
onMounted(load)

// Runs one change of the pictures and shows the new pictures from the server.
async function changePictures(request) {
  isSavingPictures.value = true
  pictureError.value = ''
  try {
    await request()
    const { images, coverUrl } = await http.get(address)
    Object.assign(item.value, { images, coverUrl })
  } catch (failure) {
    pictureError.value = failure.message
  } finally {
    isSavingPictures.value = false
  }
}

function addPictures(files) {
  const data = new FormData()
  for (const file of files) data.append('images', file)
  return changePictures(() => http.post(`${address}/images`, data, { timeout: 120000 }))
}

function movePicture(from, to) {
  const imageIds = item.value.images.map((image) => image.id)
  imageIds.splice(to, 0, ...imageIds.splice(from, 1))
  return changePictures(() => http.put(`${address}/images/order`, { imageIds }))
}

async function removePicture(index) {
  const isSure = await confirmAction({
    title: 'Remove this photo?',
    text: 'The photo is deleted at once.',
    button: 'Remove photo',
    keep: 'Keep it',
  })
  if (isSure) await changePictures(() => http.delete(`${address}/images/${item.value.images[index].id}`))
}

async function save() {
  if (!(await submit((form) => http.put(address, form)))) return
  ElMessage.success('Item saved.')
  router.push({ name: 'item', params: { id: item.value.id } })
}
</script>

<template>
  <div class="page">
    <StateBlock :loading="isLoading" :error="loadError" @retry="load">
      <div class="sell">
        <el-form class="sell__form" label-position="top" :disabled="isSending" @submit.prevent="save">
          <h1>Edit item</h1>

          <section>
            <h2>Photos</h2>
            <PicturePicker
              :pictures="item.images.map(({ id, url }) => ({ key: id, url }))"
              :is-busy="isSavingPictures"
              :error="pictureError"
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
          <div>
            <el-button type="primary" size="large" native-type="submit" :loading="isSending">Save changes</el-button>
            <el-button size="large" @click="router.push({ name: 'item', params: { id: item.id } })">Cancel</el-button>
          </div>
        </el-form>

        <aside class="sell__preview">
          <h2>Preview</h2>
          <div inert>
            <ItemCard
              :item="{
                ...item,
                title: values.title,
                price: Number(values.price) || 0,
                condition: values.condition,
                availableUntil: values.availableUntil,
              }"
            />
          </div>
        </aside>
      </div>
    </StateBlock>
  </div>
</template>

<style scoped src="./selling.css"></style>
