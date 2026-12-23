<script setup>
// The heart that saves an item. Small on the cards, with text on the item page.
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useFavoritesStore } from '@/stores/favorites'
import { useSessionStore } from '@/stores/session'

const props = defineProps({
  item: { type: Object, required: true },
  small: { type: Boolean, default: false },
})

const session = useSessionStore()
const favorites = useFavoritesStore()
const router = useRouter()
const route = useRoute()

const isVisible = computed(() => !session.isAdmin && props.item.seller?.id !== session.user?.id)
const isSaved = computed(() => favorites.isSaved(props.item.id))
const wasJustSaved = ref(false)
const label = computed(() => (isSaved.value ? 'Saved' : 'Save'))

async function toggle() {
  if (!session.isLoggedIn) return router.push({ name: 'login', query: { redirect: route.fullPath } })
  if (!session.canTrade) return ElMessage.warning('You can save items after an admin approves your account.')
  try {
    await favorites.toggle(props.item)
    wasJustSaved.value = isSaved.value
  } catch (failure) {
    ElMessage.error(failure.message)
  }
}
</script>

<template>
  <button
    v-if="isVisible"
    type="button"
    class="heart"
    :class="{ 'heart--small': small, 'heart--saved': isSaved, 'heart--beats': wasJustSaved }"
    @animationend="wasJustSaved = false"
    :aria-pressed="isSaved"
    :aria-label="small ? `${label}: ${item.title}` : undefined"
    @click="toggle"
  >
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.1-8.5 11.1Z" />
    </svg>
    <span v-if="!small">{{ label }}</span>
  </button>
</template>

<style scoped>
.heart {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  height: 48px;
  padding: 0 1.1rem;
  border: 1px solid #b9c8c8;
  border-radius: 6px;
  background: var(--paper);
  color: var(--ink);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}

.heart:hover {
  border-color: var(--clay);
}

.heart path {
  fill: none;
  stroke: currentColor;
  stroke-linejoin: round;
  stroke-width: 2;
}

.heart--saved path {
  fill: var(--clay);
  stroke: var(--clay);
}

.heart--small {
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
}

/* A heartbeat and a gold ring when the item is saved */
@media (prefers-reduced-motion: no-preference) {
  .heart--beats svg {
    animation: beat 0.5s var(--spring);
  }

  .heart--small.heart--beats {
    animation: ring 0.6s ease-out;
  }

  @keyframes beat {
    from {
      transform: scale(0.4);
    }
  }

  @keyframes ring {
    from {
      box-shadow: 0 0 0 0 var(--gold);
    }
    to {
      box-shadow: 0 0 0 16px rgb(242 183 5 / 0);
    }
  }
}
</style>
