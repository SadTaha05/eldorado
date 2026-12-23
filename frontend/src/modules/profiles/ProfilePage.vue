<script setup>
// The public page of a user: who sells here, how good are the trades, what is on sale.
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ItemGrid from '@/modules/items/components/ItemGrid.vue'
import ModuleSlot from '@/components/ModuleSlot.vue'
import StateBlock from '@/components/StateBlock.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import UserRating from '@/components/UserRating.vue'
import { http } from '@/api/http'
import { formatDate } from '@/utils/format'

const PAGE_SIZE = 12

const route = useRoute()
const user = ref(null)
const items = ref([])
const isLoading = ref(true)
const isLoadingMore = ref(false)
const error = ref('')

const hasMore = computed(() => items.value.length < (user.value?.itemsOnSale ?? 0))

const loadItems = (page) =>
  http.get('/items', { params: { sellerId: route.params.id, pageSize: PAGE_SIZE, page } }).then((answer) => answer.items)

async function load() {
  const { id } = route.params
  if (!id) return
  isLoading.value = true
  error.value = ''
  try {
    ;[user.value, items.value] = await Promise.all([http.get(`/users/${id}`), loadItems(1)])
    document.title = `${user.value.name} | El Dorado`
  } catch (failure) {
    error.value = failure.message
  } finally {
    isLoading.value = false
  }
}

async function loadMore() {
  isLoadingMore.value = true
  try {
    items.value.push(...(await loadItems(items.value.length / PAGE_SIZE + 1)))
  } finally {
    isLoadingMore.value = false
  }
}

// The page stays open when the address changes from one user to another
watch(() => route.params.id, load, { immediate: true })
</script>

<template>
  <div class="page">
    <StateBlock :loading="isLoading" :error="error" @retry="load">
      <header class="profile">
        <UserAvatar :name="user.name" :url="user.avatarUrl" :size="112" />
        <div class="profile__text">
          <h1>{{ user.name }}</h1>
          <UserRating :user="user" />
          <p class="muted">
            {{ user.completedTrades }} completed {{ user.completedTrades === 1 ? 'trade' : 'trades' }}, member since
            {{ formatDate(user.memberSince) }}
          </p>
          <p v-if="user.bio" class="profile__bio">{{ user.bio }}</p>
          <el-alert
            v-if="!user.isVisible"
            title="Other people cannot see this profile, because the account is not approved or is blocked."
            type="warning"
            show-icon
            :closable="false"
          />
          <div class="profile__actions">
            <RouterLink v-if="user.isOwn" to="/account">Edit my profile</RouterLink>
            <ModuleSlot name="profile-actions" :user="user" :reload="load" />
          </div>
        </div>
      </header>

      <section class="profile__section">
        <h2>On sale</h2>
        <template v-if="items.length">
          <ItemGrid :items="items" />
          <el-button v-if="hasMore" class="profile__more" :loading="isLoadingMore" @click="loadMore">Show more items</el-button>
        </template>
        <p v-else class="muted">{{ user.isOwn ? 'You sell' : `${user.name} sells` }} nothing at the moment.</p>
      </section>

      <ModuleSlot name="profile" :user="user" :reload="load" />
    </StateBlock>
  </div>
</template>

<style scoped>
.profile {
  display: flex;
  gap: 2rem;
  padding-bottom: 2.5rem;
  border-bottom: 1px solid var(--line);
}

.profile__text {
  display: grid;
  flex: 1;
  justify-items: start;
  gap: 0.4rem;
  min-width: 0;
}

.profile__bio {
  max-width: 60ch;
  margin-top: 0.4rem;
  font-size: 1.1rem;
  overflow-wrap: anywhere;
}

.profile__actions {
  display: flex;
  gap: 1.25rem;
  margin-top: 0.4rem;
}

.profile__section {
  display: grid;
  gap: 1.5rem;
  margin-top: 2.5rem;
}

.profile__more {
  justify-self: center;
}

@media (max-width: 520px) {
  .profile {
    flex-direction: column;
    gap: 1rem;
  }
}
</style>
