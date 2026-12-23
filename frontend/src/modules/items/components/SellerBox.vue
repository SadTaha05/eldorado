<script setup>
import UserAvatar from '@/components/UserAvatar.vue'
import UserRating from '@/components/UserRating.vue'
import { formatDate } from '@/utils/format'

defineProps({ seller: { type: Object, required: true } })
</script>

<template>
  <section class="seller">
    <UserAvatar :name="seller.name" :url="seller.avatarUrl" :size="56" />
    <div>
      <h2>
        <RouterLink :to="{ name: 'profile', params: { id: seller.id } }">{{ seller.name }}</RouterLink>
      </h2>
      <UserRating :user="seller" />
      <p class="muted">
        {{ seller.completedTrades }} completed {{ seller.completedTrades === 1 ? 'trade' : 'trades' }}, member since
        {{ formatDate(seller.memberSince) }}
      </p>
      <p v-if="seller.bio" class="seller__bio">{{ seller.bio }}</p>
    </div>
  </section>
</template>

<style scoped>
.seller {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  background: var(--mist);
}

.seller h2 {
  font-size: var(--text-large);
}

.seller__bio {
  margin-top: 0.5rem;
  overflow-wrap: anywhere;
}
</style>
