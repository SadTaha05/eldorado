<script setup>
// Buttons on the item page, only for the seller
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { deleteItem, hideItem, showItem } from '../useOwnItem'

const props = defineProps({
  item: { type: Object, required: true },
  reload: { type: Function, required: true },
})
const router = useRouter()
const canChange = computed(() => props.item.isOwner && ['ON_SALE', 'OFF_SHELF'].includes(props.item.status))

async function changeShelf() {
  const isDone = props.item.status === 'ON_SALE' ? await hideItem(props.item) : await showItem(props.item)
  if (isDone) props.reload()
}

async function remove() {
  if (await deleteItem(props.item)) router.push({ name: 'my-items' })
}
</script>

<template>
  <template v-if="canChange">
    <el-button type="primary" size="large" @click="router.push({ name: 'edit-item', params: { id: item.id } })">Edit item</el-button>
    <el-button size="large" @click="changeShelf">{{ item.status === 'ON_SALE' ? 'Take off the shelf' : 'Put back on sale' }}</el-button>
    <el-button size="large" @click="remove">Delete</el-button>
  </template>
</template>
