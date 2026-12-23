<script setup>
// The form for a new review, and for changes of an own review.
import { ElMessage } from 'element-plus'
import StarInput from './StarInput.vue'
import { http } from '@/api/http'
import { useForm } from '@/utils/useForm'

const props = defineProps({
  orderId: { type: Number, required: true },
  review: { type: Object, default: null }, // an existing review to change
})
const emit = defineEmits(['saved', 'cancel'])

const { values, errors, generalError, isSending, submit } = useForm({
  rating: props.review?.rating ?? 0,
  comment: props.review?.comment ?? '',
})

async function save() {
  const isSaved = await submit((form) =>
    props.review ? http.put(`/reviews/${props.review.id}`, form) : http.post(`/orders/${props.orderId}/reviews`, form),
  )
  if (!isSaved) return
  ElMessage.success(props.review ? 'Review saved.' : 'Review published. Thank you!')
  emit('saved')
}
</script>

<template>
  <el-form label-position="top" size="large" :disabled="isSending" @submit.prevent="save">
    <el-form-item :error="errors.rating">
      <StarInput v-model="values.rating" />
    </el-form-item>
    <el-form-item label="Comment (optional)" :error="errors.comment" for="comment">
      <el-input
        id="comment"
        v-model="values.comment"
        type="textarea"
        :rows="3"
        maxlength="500"
        show-word-limit
        placeholder="Was the item as described? Was the meeting easy?"
      />
    </el-form-item>
    <el-alert v-if="generalError" class="form__error" :title="generalError" type="error" show-icon :closable="false" />
    <el-button class="button-gold" native-type="submit" :loading="isSending" :disabled="!values.rating">
      {{ review ? 'Save review' : 'Publish review' }}
    </el-button>
    <el-button v-if="review" @click="emit('cancel')">Cancel</el-button>
  </el-form>
</template>

<style scoped>
.form__error {
  margin-bottom: 1rem;
}
</style>
