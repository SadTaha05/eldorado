<script setup>
// The text field below the messages. Enter sends, Shift + Enter makes a new line.
import { ref } from 'vue'
import { ElMessage } from 'element-plus'


const props = defineProps({
  // Sends the text and returns true when it worked
  send: { type: Function, required: true },
  isFirst: { type: Boolean, default: false },
})
const emit = defineEmits(['typing'])


const QUICK_TEXTS = ['Hello! Is it still available?', 'Can I look at it today?', 'Does everything work?']
const SECONDS_BETWEEN_SIGNALS = 2


const text = ref('')
const isSending = ref(false)
const field = ref(null)
let lastSignal = 0


function onInput() {
  const now = Date.now()
  if (now - lastSignal < SECONDS_BETWEEN_SIGNALS * 1000) return
  lastSignal = now
  emit('typing')
}


async function submit(content) {
  if (!content.trim() || isSending.value) return
  isSending.value = true
  try {
    await props.send(content)
    text.value = '' // after an error, the text stays
    lastSignal = 0 // the next key shows "is typing" again
  } catch (failure) {
    ElMessage.error(failure.fields?.content ?? failure.message)
  } finally {
    isSending.value = false
    field.value?.focus()
  }
}


// Some keyboards use Enter to choose a letter. Then we must not send.
function onEnter(event) {
  if (event.shiftKey || event.isComposing) return
  event.preventDefault()
  submit(text.value)
}
</script>


<template>
  <div class="composer">
    <div v-if="isFirst" class="composer__quick">
      <button v-for="quick in QUICK_TEXTS" :key="quick" type="button" :disabled="isSending" @click="submit(quick)">{{ quick }}</button>
    </div>
    <form @submit.prevent="submit(text)">
      <el-input
        ref="field"
        v-model="text"
        type="textarea"
        resize="none"
        :autosize="{ minRows: 1, maxRows: 5 }"
        maxlength="1000"
        placeholder="Write a message in English"
        aria-label="Your message"
        @input="onInput"
        @keydown.enter="onEnter"
      />
      <el-button class="button-gold" size="large" native-type="submit" :disabled="!text.trim() || isSending">Send</el-button>
    </form>
  </div>
</template>


<style scoped>
.composer {
  display: grid;
  gap: 0.75rem;
  padding: 0.9rem 1.25rem;
  border-top: 1px solid var(--line);
  background: var(--paper);
}


.composer__quick {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}


.composer__quick button {
  padding: 0.45rem 0.9rem;
  border: 0;
  background: var(--sun);
  color: var(--ink);
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: background var(--quick);
}


.composer__quick button:hover {
  background: var(--gold);
}


form {
  display: flex;
  align-items: flex-end;
  gap: 0.6rem;
}


form :deep(.el-textarea__inner) {
  min-height: 48px !important;
  padding: 0.7rem 0.9rem;
}
</style>
