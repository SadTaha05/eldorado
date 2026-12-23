<script setup>
// Lets an admin correct the display name of a user, and give or take the admin role.
import { computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { http } from '@/api/http'
import { useSessionStore } from '@/stores/session'
import { useForm } from '@/utils/useForm'

const props = defineProps({ user: { type: Object, default: null } })
const emit = defineEmits(['close', 'saved'])
const session = useSessionStore()

const ROLES = [
  { value: 'user', label: 'Student' },
  { value: 'admin', label: 'Admin' },
]
const { values, errors, generalError, isSending, submit, reset } = useForm({ name: '', role: 'user', reason: '' })

const isOwnAccount = computed(() => props.user?.id === session.user?.id)
const isNewRole = computed(() => props.user && values.role !== props.user.role)
const isChanged = computed(() => isNewRole.value || values.name.trim() !== props.user?.name)
const roleWarning = computed(() =>
  values.role === 'admin'
    ? 'Admins approve accounts, remove items and decide disputes, but they cannot buy or sell.'
    : 'This person loses every admin page and can buy and sell again.',
)

watch(
  () => props.user,
  (user) => user && reset({ name: user.name, role: user.role }),
)

async function save() {
  if (!(await submit((form) => http.put(`/admin/users/${props.user.id}`, form)))) return
  if (isOwnAccount.value) await session.refresh() // the header shows the new name
  ElMessage.success('Account changed.')
  emit('saved')
}
</script>

<template>
  <el-dialog :model-value="user !== null" title="Edit this account" append-to-body @close="$emit('close')">
    <el-form label-position="top" :disabled="isSending" @submit.prevent="save">
      <el-alert v-if="generalError" :title="generalError" type="error" show-icon :closable="false" />
      <el-form-item label="Display name" :error="errors.name" for="edit-name">
        <el-input id="edit-name" v-model="values.name" maxlength="50" />
      </el-form-item>
      <el-form-item label="Role" :error="errors.role" for="edit-role">
        <el-select id="edit-role" v-model="values.role" :disabled="isOwnAccount">
          <el-option v-for="role in ROLES" :key="role.value" :label="role.label" :value="role.value" />
        </el-select>
        <p v-if="isOwnAccount" class="muted">You cannot change your own role.</p>
      </el-form-item>
      <el-alert v-if="isNewRole" :title="roleWarning" type="warning" show-icon :closable="false">
        The next login uses the new role.
      </el-alert>
      <el-form-item label="Why do you change it? Other admins read this." :error="errors.reason" for="edit-reason">
        <el-input id="edit-reason" v-model="values.reason" maxlength="200" />
      </el-form-item>
      <div class="buttons">
        <el-button @click="$emit('close')">Cancel</el-button>
        <el-button type="primary" native-type="submit" :loading="isSending" :disabled="!isChanged || !values.reason.trim()">
          Save changes
        </el-button>
      </div>
    </el-form>
  </el-dialog>
</template>

<style scoped>
.buttons {
  display: flex;
  justify-content: flex-end;
}

.el-alert {
  margin-bottom: 1.25rem;
}
</style>
