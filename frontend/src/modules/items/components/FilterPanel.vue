<script setup>
// All filters of the browse page. It does not search itself:
// it tells the page what the visitor wants with the event "change".
import { reactive, watch } from 'vue'
import { CONDITION_LABELS } from '@/utils/format'

const props = defineProps({
  filters: { type: Object, required: true },
  categories: { type: Array, required: true },
  meetupPoints: { type: Array, required: true },
  priceError: { type: String, default: '' },
})
const emit = defineEmits(['change', 'clear'])

const price = reactive({ min: '', max: '' })
watch(
  () => [props.filters.minPrice, props.filters.maxPrice],
  ([min, max]) => Object.assign(price, { min: min ?? '', max: max ?? '' }),
  { immediate: true },
)

const change = (name, value) => emit('change', { [name]: value || undefined })
const changePrice = () => emit('change', { minPrice: price.min || undefined, maxPrice: price.max || undefined })
</script>

<template>
  <form class="filters" aria-label="Filters" @submit.prevent="changePrice">
    <fieldset>
      <legend>Category</legend>
      <el-radio-group :model-value="Number(filters.categoryId) || 0" class="choices" @change="change('categoryId', $event)">
        <el-radio :value="0">All categories</el-radio>
        <el-radio v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</el-radio>
      </el-radio-group>
    </fieldset>

    <fieldset>
      <legend>Price in yuan</legend>
      <div class="price">
        <el-input v-model="price.min" inputmode="decimal" placeholder="From" aria-label="Lowest price" @change="changePrice" />
        <el-input v-model="price.max" inputmode="decimal" placeholder="To" aria-label="Highest price" @change="changePrice" />
      </div>
      <p v-if="priceError" class="price__error" role="alert">{{ priceError }}</p>
    </fieldset>

    <fieldset>
      <legend>Condition</legend>
      <el-select
        :model-value="filters.condition ?? ''"
        placeholder="Any condition"
        aria-label="Condition"
        clearable
        @change="change('condition', $event)"
      >
        <el-option v-for="(label, value) in CONDITION_LABELS" :key="value" :label="label" :value="value" />
      </el-select>
    </fieldset>

    <fieldset>
      <legend>Meet-up point</legend>
      <el-select
        :model-value="Number(filters.meetupPointId) || ''"
        placeholder="Any place"
        aria-label="Meet-up point"
        clearable
        @change="change('meetupPointId', $event)"
      >
        <el-option v-for="point in meetupPoints" :key="point.id" :label="point.name" :value="point.id" />
      </el-select>
    </fieldset>

    <el-checkbox :model-value="filters.leavingSoon === 'true'" @change="change('leavingSoon', $event ? 'true' : undefined)">
      Owner leaves soon
    </el-checkbox>

    <el-button @click="$emit('clear')">Clear filters</el-button>
  </form>
</template>

<style scoped>
.filters {
  display: grid;
  align-content: start;
  justify-items: start;
  gap: 1.75rem;
}

fieldset {
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
}

legend {
  margin-bottom: 0.5rem;
  padding: 0;
  font-family: var(--font-display);
  font-weight: 700;
}

.choices {
  display: grid;
  justify-items: start;
}

.choices .el-radio {
  height: 34px;
}

.price {
  display: flex;
  gap: 0.5rem;
}

.price__error {
  margin-top: 0.4rem;
  color: var(--clay);
  font-size: var(--text-small);
}
</style>
