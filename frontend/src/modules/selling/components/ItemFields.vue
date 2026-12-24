<script setup>
// All text fields of an item. The pages "Sell an item" and "Edit item" both use it.
// "values" is a reactive object from useForm, so the fields write directly into it.
import { computed, onMounted, ref } from 'vue'
import PriceGuide from '@/modules/prices/PriceGuide.vue'
import { http } from '@/api/http'
import { CONDITION_LABELS } from '@/utils/format'

const props = defineProps({
  values: { type: Object, required: true },
  errors: { type: Object, required: true },
})

const categories = ref([])
const meetupPoints = ref([])
const loadError = ref('')

async function load() {
  loadError.value = ''
  try {
    ;[categories.value, meetupPoints.value] = await Promise.all([http.get('/categories'), http.get('/meetup-points')])
  } catch (failure) {
    loadError.value = failure.message
  }
}
onMounted(load)

// The text field contains "40". The price guide needs the number 40, or null for an empty field.
const price = computed(() => (props.values.price === '' ? null : Number(props.values.price)))

const isPast = (date) => date < new Date().setHours(0, 0, 0, 0)
</script>

<template>
  <el-alert v-if="loadError" :title="loadError" type="error" show-icon :closable="false">
    <el-button size="small" @click="load">Try again</el-button>
  </el-alert>

  <el-form-item label="Title" :error="errors.title" for="title">
    <el-input id="title" v-model="values.title" maxlength="80" show-word-limit placeholder="For example: Desk lamp with adjustable arm" />
  </el-form-item>

  <div class="pair">
    <el-form-item label="Category" :error="errors.categoryId" for="category">
      <el-select id="category" v-model="values.categoryId" placeholder="Choose">
        <el-option v-for="category in categories" :key="category.id" :label="category.name" :value="category.id" />
      </el-select>
    </el-form-item>
    <el-form-item label="Condition" :error="errors.condition" for="condition">
      <el-select id="condition" v-model="values.condition" placeholder="Choose">
        <el-option v-for="(label, value) in CONDITION_LABELS" :key="value" :label="label" :value="value" />
      </el-select>
    </el-form-item>
  </div>

  <el-form-item label="Description" :error="errors.description" for="description">
    <el-input
      id="description"
      v-model="values.description"
      type="textarea"
      :rows="5"
      maxlength="2000"
      show-word-limit
      placeholder="What is it, what is included, what does not work?"
    />
  </el-form-item>

  <el-form-item label="How it was used" :error="errors.usageInfo" for="usage">
    <el-input
      id="usage"
      v-model="values.usageInfo"
      type="textarea"
      :rows="2"
      maxlength="300"
      show-word-limit
      placeholder="For example: One year on my desk, about two hours each evening"
    />
  </el-form-item>

  <div class="pair">
    <el-form-item label="Price in yuan (0 = free)" :error="errors.price" for="price">
      <el-input id="price" v-model="values.price" inputmode="decimal" maxlength="8" placeholder="For example 40">
        <template #prefix>¥</template>
      </el-input>
    </el-form-item>
    <el-form-item label="Lower offers" :error="errors.isNegotiable">
      <el-switch v-model="values.isNegotiable" active-text="Buyers can offer less" />
    </el-form-item>
  </div>
  <PriceGuide class="guide" :category-id="values.categoryId || null" :price="price" />

  <div class="pair">
    <el-form-item label="Meet-up point" :error="errors.meetupPointId" for="meetupPoint">
      <el-select id="meetupPoint" v-model="values.meetupPointId" placeholder="Choose">
        <el-option v-for="point in meetupPoints" :key="point.id" :label="point.name" :value="point.id" />
      </el-select>
    </el-form-item>
    <el-form-item label="Last day (optional)" :error="errors.availableUntil" for="lastDay">
      <el-date-picker
        id="lastDay"
        v-model="values.availableUntil"
        type="date"
        value-format="YYYY-MM-DD"
        format="D MMM YYYY"
        placeholder="When do you leave?"
        :disabled-date="isPast"
      />
    </el-form-item>
  </div>
</template>

<style scoped>
.pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 1.25rem;
}

.guide {
  margin-bottom: 1.5rem;
}

.pair :deep(.el-date-editor) {
  width: 100%;
}

@media (max-width: 520px) {
  .pair {
    grid-template-columns: 1fr;
  }
}
</style>
