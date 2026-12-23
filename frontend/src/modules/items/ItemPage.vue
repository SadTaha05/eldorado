<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ImageGallery from './components/ImageGallery.vue'
import ItemGrid from './components/ItemGrid.vue'
import SellerBox from './components/SellerBox.vue'
import ModuleSlot from '@/components/ModuleSlot.vue'
import PriceTag from '@/components/PriceTag.vue'
import StateBlock from '@/components/StateBlock.vue'
import { fetchAndRemember, recall } from '@/api/knownAnswers'
import { CONDITION_LABELS, formatDate, formatRelative } from '@/utils/format'
import { openedItem } from '@/utils/openedItem'

const STATUS_NOTES = {
  RESERVED: 'Reserved for another student',
  SOLD: 'Already sold',
  OFF_SHELF: 'Not on sale at the moment',
}

const route = useRoute()
const itemId = ref(null)
const item = ref(null)
const isLoading = ref(true)
const error = ref('')

// The card that the visitor clicked already knows the picture, the title and the price
const preview = computed(() => (openedItem.value?.id === Number(route.params.id) ? openedItem.value : null))

async function load() {
  const id = itemId.value
  isLoading.value = !item.value
  error.value = ''
  try {
    const answer = await fetchAndRemember(`/items/${id}`)
    if (id !== route.params.id) return // the visitor is already somewhere else
    item.value = answer
    document.title = `${answer.title} | El Dorado`
  } catch (failure) {
    if (id !== route.params.id) return
    error.value = failure.message
  }
  isLoading.value = false
}

// The page stays open when the visitor clicks a similar item, so we watch the ID.
// An item that the visitor has seen before appears at once, then the fresh data replaces it.
watch(
  () => route.params.id,
  (id) => {
    if (!id) return // the visitor leaves this page
    itemId.value = id
    item.value = recall(`/items/${id}`)
    load()
  },
  { immediate: true },
)
</script>

<template>
  <div class="page">
    <!-- The key builds everything new for another item, so no part keeps data of the last one -->
    <StateBlock :key="itemId" :loading="isLoading" :error="error" @retry="load">
      <template v-if="preview" #loading>
        <p class="path"><span>All items</span><span>/</span></p>
        <div class="item">
          <ImageGallery :images="[{ id: 0, url: preview.coverUrl }]" :title="preview.title" />
          <div class="item__info">
            <h1>{{ preview.title }}</h1>
            <PriceTag :price="preview.price" large />
            <el-skeleton :rows="6" animated />
          </div>
        </div>
      </template>

      <nav class="path" aria-label="Path">
        <RouterLink to="/items">All items</RouterLink>
        <span aria-hidden="true">/</span>
        <RouterLink :to="{ name: 'browse', query: { categoryId: item.category.id } }">{{ item.category.name }}</RouterLink>
      </nav>

      <article class="item">
        <ImageGallery :images="item.images" :title="item.title" />

        <div class="item__info">
          <h1>{{ item.title }}</h1>
          <div class="item__price">
            <PriceTag :price="item.price" large />
            <span v-if="item.price > 0">{{ item.isNegotiable ? 'You can offer a lower price' : 'Fixed price' }}</span>
          </div>
          <el-alert v-if="STATUS_NOTES[item.status]" :title="STATUS_NOTES[item.status]" type="warning" show-icon :closable="false" />
          <div class="item__actions">
            <!-- Other modules add their buttons here, see utils/slots.js -->
            <ModuleSlot name="item-actions" :item="item" :reload="load" />
          </div>
          <p class="item__description">{{ item.description }}</p>

          <dl class="facts">
            <dt>Condition</dt>
            <dd>{{ CONDITION_LABELS[item.condition] }}</dd>
            <dt>How it was used</dt>
            <dd>{{ item.usageInfo }}</dd>
            <dt>Meet-up point</dt>
            <dd>
              {{ item.meetupPoint.name }}
              <span class="muted facts__hint">{{ item.meetupPoint.description }}</span>
            </dd>
            <template v-if="item.availableUntil">
              <dt>Available until</dt>
              <dd>{{ formatDate(item.availableUntil) }}</dd>
            </template>
            <dt>Published</dt>
            <dd>{{ formatRelative(item.createdAt) }}, seen {{ item.viewCount }} times</dd>
          </dl>

          <!-- More information from other modules, for example the usual price -->
          <ModuleSlot name="item-info" :item="item" />
          <SellerBox :seller="item.seller" />
        </div>
      </article>

      <section v-if="item.similarItems.length" class="similar">
        <h2>More in {{ item.category.name }}</h2>
        <ItemGrid :items="item.similarItems" />
      </section>
    </StateBlock>
  </div>
</template>

<style scoped>
.path {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: start;
  gap: clamp(2rem, 5vw, 4.5rem);
}

.item > :first-child {
  position: sticky;
  top: 96px;
}

.item__info {
  display: grid;
  gap: 1.75rem;
}

.item__info > .price-tag,
.item__price .price-tag {
  justify-self: start;
  transform-origin: 6% 50%;
}

.item__price {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.25rem;
}

.item__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
}

.item__actions:empty {
  display: none;
}

.item__actions :deep(.el-button) {
  margin: 0;
}

.item__description {
  font-size: 1.1rem;
  overflow-wrap: anywhere;
  white-space: pre-line;
}

.facts {
  display: grid;
  grid-template-columns: 9.5rem 1fr;
  margin: 0;
  border-top: 1px solid var(--line);
}

.facts dt,
.facts dd {
  margin: 0;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--line);
}

.facts dt {
  color: var(--ink-soft);
}

.facts__hint {
  display: block;
  font-size: var(--text-small);
}

.similar {
  display: grid;
  gap: 1.5rem;
  margin-top: 4.5rem;
}

@media (max-width: 900px) {
  .item {
    grid-template-columns: minmax(0, 1fr);
  }

  .item > :first-child {
    position: static;
  }
}

@media (max-width: 520px) {
  .facts {
    grid-template-columns: 1fr;
  }

  .facts dt {
    padding-bottom: 0;
    border-bottom: 0;
  }

  .facts dd {
    padding-top: 0;
  }
}
</style>
