<script setup>
// All reviews about a user on the public profile, with the average and the number of stars.
import { computed } from 'vue'
import ReviewCard from './ReviewCard.vue'
import StarRow from './StarRow.vue'
import ListPages from '@/components/ListPages.vue'
import StateBlock from '@/components/StateBlock.vue'
import { usePagedList } from '@/utils/usePagedList'

const props = defineProps({
  user: { type: Object, required: true },
  reload: { type: Function, required: true },
})

const { page, result, isLoading, error, load } = usePagedList(`/users/${props.user.id}/reviews`)
const summary = computed(() => result.value.summary)
const share = (stars) => (summary.value.count ? (summary.value.stars[stars] / summary.value.count) * 100 : 0)
</script>

<template>
  <section class="reviews">
    <h2>Reviews</h2>
    <StateBlock
      :loading="isLoading && !result.items.length"
      :error="error"
      :empty="result.items.length === 0"
      empty-title="No reviews yet"
      :empty-text="`Nobody has reviewed a trade with ${user.name} so far.`"
      @retry="load"
    >
      <div class="reviews__columns">
        <div v-if="summary?.count" class="summary">
          <p class="summary__average">{{ summary.average.toFixed(1) }}</p>
          <StarRow :rating="Math.round(summary.average)" :size="26" />
          <ul>
            <li v-for="stars in [5, 4, 3, 2, 1]" :key="stars">
              <span>{{ stars }}</span>
              <span class="summary__bar" aria-hidden="true"><span :style="{ width: `${share(stars)}%` }"></span></span>
              <span>{{ summary.stars[stars] }}</span>
            </li>
          </ul>
        </div>

        <div>
          <!-- "reload" also updates the average at the top of the profile -->
          <ReviewCard v-for="review in result.items" :key="review.id" :review="review" @changed="reload" />
          <ListPages v-model:page="page" :total="result.total" :page-size="result.pageSize" />
        </div>
      </div>
    </StateBlock>
  </section>
</template>

<style scoped>
.reviews {
  display: grid;
  gap: 1.5rem;
  margin-top: 4rem;
}

.reviews__columns {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  align-items: start;
  gap: 3.5rem;
}

.summary {
  display: grid;
  gap: 0.5rem;
  padding: 1.75rem;
  background: var(--sun);
}

.summary__average {
  font-family: var(--font-display);
  font-size: 4.5rem;
  font-weight: 800;
  line-height: 0.9;
  letter-spacing: -0.03em;
}

.summary ul {
  display: grid;
  gap: 0.3rem;
  margin: 0.75rem 0 0;
  padding: 0;
  list-style: none;
}

.summary li {
  display: grid;
  grid-template-columns: 1ch 1fr 2ch;
  align-items: center;
  gap: 0.75rem;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

.summary__bar {
  height: 10px;
  background: rgb(255 255 255 / 0.65);
}

.summary__bar span {
  display: block;
  height: 100%;
  background: var(--lake);
  transition: width 700ms var(--settle);
}

@media (max-width: 800px) {
  .reviews__columns {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
  }
}
</style>
