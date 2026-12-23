<script setup> 

// One trade: what was agreed, what to do next, and everything that happened so far. 

import { computed, ref, watch } from 'vue' 

import { useRoute } from 'vue-router' 

import { ElMessage } from 'element-plus' 

import OrderDialog from './components/OrderDialog.vue' 

import OrderTrail from './components/OrderTrail.vue' 

import ModuleSlot from '@/components/ModuleSlot.vue' 

import PriceTag from '@/components/PriceTag.vue' 

import StateBlock from '@/components/StateBlock.vue' 

import UserAvatar from '@/components/UserAvatar.vue' 

import { nextStepText, ORDER_STATUS, STEPS, TIMELINE_TEXT } from './orderTexts' 

import { http } from '@/api/http' 

import { useNotificationsStore } from '@/stores/notifications' 

import { askReason, confirmAction } from '@/utils/dialogs' 

import { formatDateTime, formatPrice } from '@/utils/format' 

 

const route = useRoute() 

const notifications = useNotificationsStore() 

 

const order = ref(null) 

const isLoading = ref(true) 

const error = ref('') 

const isWorking = ref(false) 

const isEditOpen = ref(false) 

 

const nextStep = computed(() => nextStepText(order.value)) 

const people = computed(() => [ 

  { role: 'Buyer', ...order.value.buyer }, 

  { role: 'Seller', ...order.value.seller }, 

]) 

 

async function load() { 

  if (!route.params.id) return 

  error.value = '' 

  try { 

    order.value = await http.get(`/orders/${route.params.id}`) 

    document.title = `Order: ${order.value.item.title} | El Dorado` 

  } catch (failure) { 

    error.value = failure.message 

  } finally { 

    isLoading.value = false 

  } 

} 

 

watch( 

  () => route.params.id, 

  () => { 

    isLoading.value = true 

    load() 

  }, 

  { immediate: true }, 

) 

// A new notification often means that the other side did something in this trade 

watch(() => notifications.unreadCount, load) 

 

// Asks the question of the step. Returns null for "no", otherwise the data for the server. 

async function ask(name) { 

  const { title, text, label } = STEPS[name] 

  const isRequestOnly = order.value.status === 'PENDING' 

  if (STEPS[name].ask === 'reason' && !isRequestOnly) { 

    const note = await askReason({ title, text, button: label, max: 200, isDanger: false }) 

    return note && { note } 

  } 

  const question = isRequestOnly && name === 'cancel' ? 'The seller will not see your request any more.' : text 

  return (await confirmAction({ title, text: question, button: label, keep: 'Not now' })) ? {} : null 

} 

 

async function run(name) { 

  const body = await ask(name) 

  if (!body) return 

 

  isWorking.value = true 

  const address = `/orders/${order.value.id}` 

  try { 

    if (['complete', 'refund'].includes(name)) { 

      await http.post(`/admin${address}/resolve`, { ...body, result: name === 'complete' ? 'COMPLETED' : 'CANCELLED' }) 

    } else { 

      await http.post(`${address}/${name}`, body) 

    } 

    ElMessage.success(STEPS[name].done) 

  } catch (failure) { 

    ElMessage.error(failure.message) 

  } finally { 

    isWorking.value = false 

    await load() // also after an error, because the other side may have been faster 

  } 

} 

</script> 

 

<template> 

  <div class="page order"> 

    <StateBlock :loading="isLoading" :error="error" @retry="load"> 

      <header class="order__header"> 

        <img v-if="order.item.coverUrl" :src="order.item.coverUrl" alt="" width="128" height="128" /> 

        <div> 

          <el-tag :type="ORDER_STATUS[order.status].type" disable-transitions>{{ ORDER_STATUS[order.status].label }}</el-tag> 

          <h1> 

            <RouterLink :to="{ name: 'item', params: { id: order.item.id } }">{{ order.item.title }}</RouterLink> 

          </h1> 

          <PriceTag :price="order.offerPrice" /> 

          <span v-if="order.offerPrice !== order.item.price" class="muted"> asking price {{ formatPrice(order.item.price) }}</span> 

        </div> 

      </header> 

 

      <OrderTrail :status="order.status" /> 

 

      <section v-if="nextStep" class="next"> 

        <h2>What happens next</h2> 

        <p>{{ nextStep }}</p> 

        <div v-if="order.steps.length" class="next__buttons"> 

          <el-button 

            v-for="name in order.steps" 

            :key="name" 

            :class="{ 'button-gold': STEPS[name].kind === 'gold' }" 

            size="large" 

            :disabled="isWorking" 

            @click="run(name)" 

          > 

            {{ STEPS[name].label }} 

          </el-button> 

          <el-button v-if="order.canEdit" size="large" @click="isEditOpen = true">Change request</el-button> 

        </div> 

      </section> 

 

      <ModuleSlot name="order" :order="order" :reload="load" /> 

 

      <div class="order__columns"> 

        <section> 

          <h2>Agreement</h2> 

          <dl class="facts"> 

            <dt>Place</dt> 

            <dd> 

              {{ order.meetupPoint.name }} 

              <span class="muted">{{ order.meetupPoint.description }}</span> 

            </dd> 

            <dt>Time</dt> 

            <dd>{{ formatDateTime(order.meetAt) }}</dd> 

            <template v-if="order.note"> 

              <dt>Note</dt> 

              <dd>{{ order.note }}</dd> 

            </template> 

            <template v-for="person in people" :key="person.role"> 

              <dt>{{ person.role }}</dt> 

              <dd class="person"> 

                <UserAvatar :name="person.name" :url="person.avatarUrl" :size="28" /> 

                <RouterLink :to="{ name: 'profile', params: { id: person.id } }">{{ person.name }}</RouterLink> 

              </dd> 

            </template> 

          </dl> 

        </section> 

 

        <section> 

          <h2>History</h2> 

          <el-timeline class="history"> 

            <el-timeline-item v-for="entry in order.timeline" :key="entry.id" :timestamp="formatDateTime(entry.createdAt)"> 

              <strong>{{ TIMELINE_TEXT[entry.status] }}</strong> by {{ entry.changedBy ?? 'El Dorado' }} 

              <p v-if="entry.note" class="history__note">{{ entry.note }}</p> 

            </el-timeline-item> 

          </el-timeline> 

        </section> 

      </div> 

 

      <OrderDialog v-if="order.canEdit" v-model="isEditOpen" :item="order.item" :order="order" @saved="load" /> 

    </StateBlock> 

  </div> 

</template> 

 

<style scoped> 

.order { 

  display: grid; 

  gap: 2.5rem; 

  max-width: 1000px; 

} 

 

.order h2 { 

  margin-bottom: 0.75rem; 

  font-size: var(--text-large); 

} 

 

.order__header { 

  display: flex; 

  gap: 1.5rem; 

} 

 

.order__header img { 

  flex: none; 

  width: 128px; 

  height: 128px; 

  background: var(--mist); 

  object-fit: cover; 

} 

 

.order__header h1 { 

  margin: 0.5rem 0 0.75rem; 

  font-size: clamp(1.5rem, 1.2rem + 1.4vw, 2.1rem); 

  overflow-wrap: anywhere; 

} 

 

.order__header h1 a { 

  color: inherit; 

  text-decoration: none; 

} 

 

.order__header h1 a:hover { 

  text-decoration: underline; 

  text-decoration-color: var(--gold); 

} 

 

.next { 

  padding: 1.5rem 1.75rem; 

  background: var(--mist); 

} 

 

.next__buttons { 

  display: flex; 

  flex-wrap: wrap; 

  gap: 0.6rem; 

  margin-top: 1.25rem; 

} 

 

.next__buttons .el-button { 

  margin: 0; 

} 

 

.order__columns { 

  display: grid; 

  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); 

  gap: 2.5rem 3.5rem; 

} 

 

.facts { 

  display: grid; 

  grid-template-columns: 5rem 1fr; 

  margin: 0; 

  border-top: 1px solid var(--line); 

} 

 

.facts dt, 

.facts dd { 

  margin: 0; 

  padding: 0.7rem 0; 

  border-bottom: 1px solid var(--line); 

  overflow-wrap: anywhere; 

} 

 

.facts dt { 

  color: var(--ink-soft); 

} 

 

.facts .muted { 

  display: block; 

  font-size: var(--text-small); 

} 

 

.person { 

  display: flex; 

  align-items: center; 

  gap: 0.6rem; 

} 

 

.history { 

  padding-left: 0.25rem; 

} 

 

.history__note { 

  color: var(--ink-soft); 

  overflow-wrap: anywhere; 

} 

 

@media (max-width: 520px) { 

  .order__header img { 

    width: 88px; 

    height: 88px; 

  } 

} 

</style> 