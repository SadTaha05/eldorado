<script setup>
// The form for a new report and for changes of an own report.
// target: { itemId } or { userId } for a new report. report: an existing report to edit.
import { computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { REPORT_REASONS } from './reportTexts'
import { http } from '@/api/http'
import { useForm } from '@/utils/useForm'

const props = defineProps({
  target: { type: Object, default: null },
  report: { type: Object, default: null },
  name: { type: String, required: true },
})
const emit = defineEmits(['saved'])
const isOpen = defineModel({ type: Boolean, required: true })

const isEditing = computed(() => props.report !== null)
const { values, errors, generalError, isSending, submit, reset } = useForm({ reasonType: '', description: '' })

watch(isOpen, (open) => {
  if (open) reset(props.report && { reasonType: props.report.reasonType, description: props.report.description })
})

async function save() {
  const isSaved = await submit((form) =>
    isEditing.value ? http.put(`/reports/${props.report.id}`, form) : http.post('/reports', { ...props.target, ...form }),
  )
  if (!isSaved) return
  isOpen.value = false
  ElMessage.success(isEditing.value ? 'Report changed.' : 'Report sent. An admin will look at it.')
  emit('saved')
}
</script>

<template>
  <el-dialog v-model="isOpen" :title="`${isEditing ? 'Edit report about' : 'Report'} ${name}`" append-to-body>
    <el-form label-position="top" :disabled="isSending" @submit.prevent="save">
      <el-alert v-if="generalError" :title="generalError" type="error" show-icon :closable="false" />
      <el-form-item label="What is wrong?" :error="errors.reasonType">
        <el-radio-group v-model="values.reasonType" class="reasons" aria-label="Reason">
          <el-radio v-for="(label, value) in REPORT_REASONS" :key="value" :value="value">{{ label }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="Tell us what happened" :error="errors.description" for="report-description">
        <el-input
          id="report-description"
          v-model="values.description"
          type="textarea"
          :rows="4"
          maxlength="500"
          show-word-limit
          placeholder="At least 10 characters"
        />
      </el-form-item>
      <p class="muted hint">Only the admins read this. The other person does not see who reported.</p>
      <div class="buttons">
        <el-button @click="isOpen = false">Cancel</el-button>
        <el-button type="primary" native-type="submit" :loading="isSending" :disabled="!values.reasonType">
          {{ isEditing ? 'Save report' : 'Send report' }}
        </el-button>
      </div>
    </el-form>
  </el-dialog>
</template>

<style scoped>
.reasons {
  display: grid;
  justify-items: start;
}

.hint {
  margin-bottom: 1.25rem;
  font-size: var(--text-small);
}

.buttons {
  display: flex;
  justify-content: flex-end;
}
</style>
