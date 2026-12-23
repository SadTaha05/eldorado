<script setup>
// Shows what happens while data is loading, when it failed, and when there is nothing.
// Usage: <StateBlock :loading :error :empty empty-title="..." @retry="load"> content </StateBlock>
import ChestDrawing from './ChestDrawing.vue'

defineProps({
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  empty: { type: Boolean, default: false },
  emptyTitle: { type: String, default: 'Nothing here yet' },
  emptyText: { type: String, default: '' },
})
defineEmits(['retry'])
</script>

<template>
  <div v-if="loading" role="status" aria-label="Loading">
    <slot name="loading">
      <el-skeleton :rows="5" animated />
    </slot>
  </div>

  <div v-else-if="error" class="state" role="alert">
    <h2 class="state__title">This did not load</h2>
    <p class="muted">{{ error }}</p>
    <el-button type="primary" @click="$emit('retry')">Try again</el-button>
  </div>

  <div v-else-if="empty" class="state state--empty">
    <ChestDrawing />
    <div>
      <h2 class="state__title">{{ emptyTitle }}</h2>
      <p v-if="emptyText" class="muted">{{ emptyText }}</p>
      <slot name="empty-action" />
    </div>
  </div>

  <slot v-else />
</template>

<style scoped>
.state {
  display: grid;
  justify-items: start;
  gap: 0.75rem;
  padding: 2.5rem;
  background: var(--mist);
}

.state--empty {
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 1.5rem 2rem;
}

.state--empty > div {
  display: grid;
  justify-items: start;
  gap: 0.6rem;
}

.state__title {
  font-size: 1.5rem;
}

@media (max-width: 520px) {
  .state--empty {
    grid-template-columns: minmax(0, 1fr);
    padding: 1.75rem;
  }
}
</style>
