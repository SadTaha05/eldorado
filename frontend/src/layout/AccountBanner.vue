<script setup>
// Tells users with a new or rejected account why they cannot trade yet.
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const route = useRoute()

const text = computed(() => {
  if (route.name === 'account') return ''
  if (session.user?.status === 'PENDING') {
    return 'Waiting for approval. An admin checks your student ID. Until then you can look around, but not trade.'
  }
  if (session.user?.status === 'REJECTED') return 'Your account was not approved. You can correct your data and ask again.'
  return ''
})
</script>

<template>
  <div v-if="text" class="banner" role="status">
    <p>{{ text }} <RouterLink to="/account">Open my account</RouterLink></p>
  </div>
</template>

<style scoped>
.banner {
  padding: 0.75rem var(--page-side);
  background: var(--gold-pale);
}

.banner p {
  max-width: var(--page-width);
  margin: 0 auto;
}
</style>
