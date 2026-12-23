<script setup>
// Name, text about oneself, and the own picture
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import UserAvatar from '@/components/UserAvatar.vue'
import { useForm } from '@/utils/useForm'
import { useSessionStore } from '@/stores/session'

const MAX_MEGABYTES = 2

const session = useSessionStore()
const { values, errors, generalError, isSending, submit, reset } = useForm({ name: '', bio: '' })
const fileInput = ref(null)
const isUploading = ref(false)
const pictureError = ref('')

onMounted(() => reset({ name: session.user.name, bio: session.user.bio ?? '' }))

async function save() {
  if (await submit(session.saveProfile)) ElMessage.success('Profile saved.')
}

async function changePicture(event) {
  const [file] = event.target.files
  event.target.value = '' // so the same file can be chosen again
  if (!file) return

  pictureError.value = ''
  // The server checks this again. Here it only saves waiting time.
  if (!['image/jpeg', 'image/png'].includes(file.type)) {
    pictureError.value = 'Please choose a JPEG or PNG picture.'
    return
  }
  if (file.size > MAX_MEGABYTES * 1024 * 1024) {
    pictureError.value = `This picture is too large. It can have at most ${MAX_MEGABYTES} MB.`
    return
  }

  isUploading.value = true
  try {
    await session.saveAvatar(file)
    ElMessage.success('Picture saved.')
  } catch (failure) {
    pictureError.value = failure.message
  } finally {
    isUploading.value = false
  }
}

async function removePicture() {
  try {
    await session.removeAvatar()
  } catch (failure) {
    pictureError.value = failure.message
  }
}
</script>

<template>
  <section class="profile">
    <h2>Public profile</h2>
    <p class="muted">
      Every visitor can see this.
      <RouterLink :to="{ name: 'profile', params: { id: session.user.id } }">Look at my profile</RouterLink>
    </p>

    <div class="picture">
      <UserAvatar :name="session.user.name" :url="session.user.avatarUrl" :size="88" />
      <div>
        <input ref="fileInput" type="file" accept="image/jpeg,image/png" hidden data-test="avatar" @change="changePicture" />
        <el-button :loading="isUploading" @click="fileInput.click()">
          {{ session.user.avatarUrl ? 'Change picture' : 'Upload picture' }}
        </el-button>
        <el-button v-if="session.user.avatarUrl" text @click="removePicture">Remove</el-button>
        <p v-if="pictureError" class="picture__error" role="alert">{{ pictureError }}</p>
        <p v-else class="muted picture__hint">JPEG or PNG, at most {{ MAX_MEGABYTES }} MB</p>
      </div>
    </div>

    <el-form label-position="top" :disabled="isSending" @submit.prevent="save">
      <el-alert v-if="generalError" :title="generalError" type="error" show-icon :closable="false" />
      <el-form-item label="Display name" :error="errors.name" for="profile-name">
        <el-input id="profile-name" v-model="values.name" maxlength="50" />
      </el-form-item>
      <el-form-item label="About you" :error="errors.bio" for="profile-bio">
        <el-input
          id="profile-bio"
          v-model="values.bio"
          type="textarea"
          :rows="3"
          maxlength="300"
          show-word-limit
          placeholder="What do you study? When do you leave?"
        />
      </el-form-item>
      <el-button type="primary" native-type="submit" :loading="isSending" :disabled="!values.name.trim()">Save profile</el-button>
    </el-form>
  </section>
</template>

<style scoped>
.profile h2 {
  margin-bottom: 0.5rem;
  font-size: var(--text-large);
}

.picture {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  margin: 1.25rem 0;
}

.picture__hint,
.picture__error {
  margin-top: 0.35rem;
  font-size: var(--text-small);
}

.picture__error {
  color: var(--clay);
}
</style>
