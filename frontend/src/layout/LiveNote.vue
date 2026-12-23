<script setup>
// A note that slides in from the side when something happens at this moment. See stores/liveNote.js
import { useRouter } from 'vue-router'
import { Close } from '@element-plus/icons-vue'
import { useLiveNoteStore } from '@/stores/liveNote'

const router = useRouter()
const store = useLiveNoteStore()

async function open() {
  const { linkPath } = store.note
  store.hide()
  if (linkPath) await router.push(linkPath)
}
</script>

<template>
  <div aria-live="polite">
    <Transition name="slide">
      <div v-if="store.note" class="note">
        <button type="button" class="note__text" @click="open">
          <svg viewBox="0 0 48 48" width="36" height="36" aria-hidden="true">
            <circle cx="24" cy="24" r="22" fill="var(--gold)" />
            <path d="M8 27h7v-6h5v-6h8v6h5v6h7M12 34h24" fill="none" stroke="var(--lake)" stroke-width="4" />
          </svg>
          <span>{{ store.note.content }}</span>
        </button>
        <button type="button" class="note__close" aria-label="Close" @click="store.hide">
          <el-icon :size="18"><Close /></el-icon>
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.note {
  position: fixed;
  z-index: 60;
  right: 1.25rem;
  bottom: 1.25rem;
  display: flex;
  align-items: flex-start;
  width: min(390px, calc(100vw - 2.5rem));
  background: var(--lake);
  box-shadow:
    inset 6px 0 0 var(--gold),
    0 22px 44px -14px rgb(3 20 24 / 0.6);
  color: var(--paper);
}

.note button {
  border: 0;
  background: none;
  color: inherit;
  font-size: 1rem;
  cursor: pointer;
}

.note__text {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.9rem;
  padding: 1.1rem 0 1.1rem 1.4rem;
  font-weight: 600;
  line-height: 1.4;
  text-align: left;
  overflow-wrap: anywhere;
}

.note__text:hover span {
  text-decoration: underline;
  text-decoration-color: var(--gold);
  text-decoration-thickness: 2px;
}

.note svg {
  flex: none;
}

.note__close {
  display: grid;
  padding: 0.9rem;
}

.slide-enter-active,
.slide-leave-active {
  transition:
    transform var(--calm) var(--settle),
    opacity var(--quick);
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateX(110%);
}
</style>
