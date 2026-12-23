<script setup>
// Lets an admin correct the text or the category of an item.
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { http } from '@/api/http'
import { useForm } from '@/utils/useForm'

const props = defineProps({ item: { type: Object, default: null } })
const emit = defineEmits(['close', 'saved'])

const categories = ref([])
const EMPTY = { title: '', description: '', usageInfo: '', categoryId: null, reason: '' }
const { values, errors, generalError, isSending, submit, reset } = useForm(EMPTY)

watch(
  () => props.item,
  async (item) => {
    if (!item) return
    const { title, description, usageInfo, category } = item
    reset({ title, description, usageInfo, categoryId: category.id })
    if (categories.value.length === 0) categories.value = await http.get('/categories').catch(() => [])
  },
)

async function save() {
  if (!(await submit((form) => http.put(`/admin/items/${props.item.id}`, form)))) return
  ElMessage.success('Item corrected. The seller gets a message.')
  emit('saved')
}
</script>

<template>
  <el-dialog :model-value="item !== null" title="Correct this item" @close="$emit('close')">
    <el-form label-position="top" :disabled="isSending" @submit.prevent="save">
      <el-alert v-if="generalError" :title="generalError" type="error" show-icon :closable="false" />
      <el-form-item label="Title" :error="errors.title" for="fix-title">
        <el-input id="fix-title" v-model="values.title" maxlength="80" />
      </el-form-item>
      <el-form-item label="Category" :error="errors.categoryId" for="fix-category">
        <el-select id="fix-category" v-model="values.categoryId">
          <el-option v-for="category in categories" :key="category.id" :label="category.name" :value="category.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="Description" :error="errors.description" for="fix-description">
        <el-input id="fix-description" v-model="values.description" type="textarea" :rows="5" maxlength="2000" show-word-limit />
      </el-form-item>
      <el-form-item label="How it was used" :error="errors.usageInfo" for="fix-usage">
        <el-input id="fix-usage" v-model="values.usageInfo" type="textarea" :rows="2" maxlength="300" show-word-limit />
      </el-form-item>
      <el-form-item label="Why do you change it? The seller reads this." :error="errors.reason" for="fix-reason">
        <el-input id="fix-reason" v-model="values.reason" maxlength="150" />
      </el-form-item>
      <div class="buttons">
        <el-button @click="$emit('close')">Cancel</el-button>
        <el-button type="primary" native-type="submit" :loading="isSending" :disabled="!values.reason.trim()">Save changes</el-button>
      </div>
    </el-form>
  </el-dialog>
</template>

<style scoped>
.buttons {
  display: flex;
  justify-content: flex-end;
}
</style>
