<script setup>
// One review with everything that the visitor may do with it
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import ReviewForm from './ReviewForm.vue'
import StarRow from './StarRow.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { http } from '@/api/http'
import { useSessionStore } from '@/stores/session'
import { askReason, confirmAction } from '@/utils/dialogs'
import { formatDate } from '@/utils/format'

const props = defineProps({ review: { type: Object, required: true } })
const emit = defineEmits(['changed'])

const session = useSessionStore()
const isEditing = ref(false)

function finishEditing() {
  isEditing.value = false
  emit('changed')
}

async function run(request, message) {
  try {
    await request()
    ElMessage.success(message)
    emit('changed')
  } catch (failure) {
    ElMessage.error(failure.message)
  }
}

async function remove() {
  const isSure = await confirmAction({
    title: 'Delete your review?',
    text: 'The stars and the comment disappear. After 14 days you cannot write a new one.',
    button: 'Delete review',
  })
  if (isSure) await run(() => http.delete(`/reviews/${props.review.id}`), 'Review deleted.')
}

async function moderate(isHidden) {
  const reason = await askReason({
    title: isHidden ? 'Hide this review?' : 'Show this review again?',
    text: isHidden ? 'It disappears and does not count any more. The author reads your reason.' : 'It counts again. The author reads your reason.',
    button: isHidden ? 'Hide review' : 'Show review',
    isDanger: isHidden,
  })
  if (!reason) return
  await run(() => http.put(`/admin/reviews/${props.review.id}`, { isHidden, reason }), isHidden ? 'Review hidden.' : 'Review visible again.')
}
</script>

<template>
  <article class="review" :class="{ 'review--hidden': review.isHidden }">
    <UserAvatar :name="review.reviewer.name" :url="review.reviewer.avatarUrl" :size="44" />
    <ReviewForm v-if="isEditing" class="review__text" :order-id="0" :review="review" @saved="finishEditing" @cancel="isEditing = false" />
    <div v-else class="review__text">
      <header>
        <RouterLink :to="{ name: 'profile', params: { id: review.reviewer.id } }">{{ review.reviewer.name }}</RouterLink>
        <StarRow :rating="review.rating" />
        <span class="muted">{{ formatDate(review.createdAt) }}</span>
        <el-tag v-if="review.isHidden" type="danger" disable-transitions>Hidden by an admin</el-tag>
      </header>
      <p v-if="review.comment">{{ review.comment }}</p>
      <p v-if="review.itemTitle" class="muted review__item">{{ review.role === 'seller' ? 'Bought' : 'Sold' }}: {{ review.itemTitle }}</p>

      <div class="review__actions">
        <el-button v-if="review.canEdit" link type="primary" @click="isEditing = true">Change</el-button>
        <el-button v-if="review.canDelete" link type="primary" @click="remove">Delete</el-button>
        <el-button v-if="session.isAdmin" link type="danger" @click="moderate(!review.isHidden)">
          {{ review.isHidden ? 'Show again' : 'Hide' }}
        </el-button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.review {
  display: flex;
  gap: 1rem;
  padding: 1.25rem 0;
  border-top: 1px solid var(--line);
}

.review--hidden {
  opacity: 0.75;
}

.review__text {
  display: grid;
  flex: 1;
  gap: 0.35rem;
  min-width: 0;
  overflow-wrap: anywhere;
}

.review header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.75rem;
}

.review header a {
  color: var(--ink);
  font-weight: 700;
}

.review header .muted,
.review__item {
  font-size: var(--text-small);
}

.review__actions:empty {
  display: none;
}

.review__actions .el-button {
  margin: 0 1rem 0 0;
}
</style>
