<script setup>
// "Message seller" on the item page
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useStartChat } from './useStartChat'
import { useSessionStore } from '@/stores/session'


const props = defineProps({ item: { type: Object, required: true } })


const session = useSessionStore()
const route = useRoute()
const router = useRouter()
const { isStarting, startChat } = useStartChat()


const isVisible = computed(() => ['ON_SALE', 'RESERVED'].includes(props.item.status) && !props.item.isOwner && !session.isAdmin)


function open() {
  if (!session.isLoggedIn) return router.push({ name: 'login', query: { redirect: route.fullPath } })
  if (!session.canTrade) return ElMessage.warning('You can write messages after an admin approves your account.')
  return startChat({ itemId: props.item.id })
}
</script>


<template>
  <el-button v-if="isVisible" size="large" :loading="isStarting" @click="open">Message seller</el-button>
</template>
