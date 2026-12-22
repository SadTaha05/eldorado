<script setup>
import UserAvatar from '@/components/UserAvatar.vue'
import { formatDate } from '@/utils/format'

defineProps({ seller: { type: Object, required: true } })
</script>

<template>
  <section class="seller">
    <UserAvatar :name="seller.name" :url="seller.avatarUrl" :size="56" />
    <div>
      <h2>{{ seller.name }}</h2>
      <p v-if="seller.averageRating" class="seller__rating">
        <el-rate :model-value="seller.averageRating" disabled allow-half disabled-void-color="#b9c8c8" :colors="['#d99e00', '#d99e00', '#d99e00']" />
        {{ seller.averageRating }} from {{ seller.reviewCount }} {{ seller.reviewCount === 1 ? 'review' : 'reviews' }}
      </p>
      <p v-else class="muted">No reviews yet</p>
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

.seller__rating {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 0.5rem;
}

.seller__bio {
  margin-top: 0.5rem;
}
</style>
