<script setup>
// A quiet link on the item page and on the profile page
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import ReportDialog from './ReportDialog.vue'
import { useSessionStore } from '@/stores/session'

const props = defineProps({
  item: { type: Object, default: null },
  user: { type: Object, default: null },
})

const session = useSessionStore()
const router = useRouter()
const route = useRoute()
const isOpen = ref(false)

const isOwn = computed(() => (props.item ? props.item.isOwner : props.user.isOwn))
const target = computed(() => (props.item ? { itemId: props.item.id } : { userId: props.user.id }))
const name = computed(() => (props.item ? `"${props.item.title}"` : props.user.name))

function open() {
  if (!session.isLoggedIn) return router.push({ name: 'login', query: { redirect: route.fullPath } })
  if (!session.canTrade) return ElMessage.warning('You can report after an admin approves your account.')
  isOpen.value = true
}
</script>

<template>
  <template v-if="!isOwn && !session.isAdmin">
    <button type="button" class="report" @click="open">Report this {{ item ? 'item' : 'user' }}</button>
    <ReportDialog v-model="isOpen" :target="target" :name="name" />
  </template>
</template>

<style scoped>
.report {
  padding: 0;
  border: 0;
  background: none;
  color: var(--ink-soft);
  font-size: 1rem;
  text-decoration: underline;
  text-underline-offset: 0.2em;
  cursor: pointer;
}

.report:hover {
  color: var(--clay);
}
</style>
