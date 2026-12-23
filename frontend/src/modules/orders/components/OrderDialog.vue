<script setup> 

// The form for a new request and for changes of an open request. 

// item: what the buyer wants. order: an existing request to edit (or null). 

import { ref, watch } from 'vue' 

import { useRouter } from 'vue-router' 

import { ElMessage } from 'element-plus' 

import { http } from '@/api/http' 

import { formatPrice } from '@/utils/format' 

import { useForm } from '@/utils/useForm' 

 

const ALREADY_REQUESTED = 40962 // the code of the backend for "You already have an open order" 

const DAYS_AHEAD = 14 

 

const props = defineProps({ 

  item: { type: Object, required: true }, 

  order: { type: Object, default: null }, 

}) 

const emit = defineEmits(['saved']) 

const isOpen = defineModel({ type: Boolean, required: true }) 

 

const router = useRouter() 

const meetupPoints = ref([]) 

const { values, errors, generalError, isSending, submit, reset } = useForm({ 

  offerPrice: '', 

  meetupPointId: null, 

  meetAt: null, 

  note: '', 

}) 

 

watch(isOpen, async (open) => { 

  if (!open) return 

  const { order, item } = props 

  reset({ 

    offerPrice: String(order?.offerPrice ?? item.price), 

    meetupPointId: order?.meetupPoint.id ?? item.meetupPoint?.id ?? null, 

    meetAt: order ? new Date(order.meetAt) : null, 

    note: order?.note ?? '', 

  }) 

  if (meetupPoints.value.length === 0) meetupPoints.value = await http.get('/meetup-points').catch(() => []) 

}) 

 

const isOutside = (date) => { 

  const today = new Date().setHours(0, 0, 0, 0) 

  return date < today || date > today + DAYS_AHEAD * 24 * 3600 * 1000 

} 

 

async function save() { 

  let saved = null 

  let existingId = null 

  const isSaved = await submit(async (form) => { 

    const data = { ...form, offerPrice: form.offerPrice === '' ? null : Number(form.offerPrice) } 

    try { 

      saved = props.order 

        ? await http.put(`/orders/${props.order.id}`, data) 

        : await http.post('/orders', { ...data, itemId: props.item.id }) 

    } catch (failure) { 

      if (failure.code === ALREADY_REQUESTED) existingId = failure.data.orderId 

      throw failure 

    } 

  }) 

 

  if (existingId) { 

    ElMessage.info('You already have an open order for this item. Here it is.') 

    return router.push({ name: 'order', params: { id: existingId } }) 

  } 

  if (!isSaved) return 

  isOpen.value = false 

  ElMessage.success(props.order ? 'Request changed.' : 'Request sent. The seller gets a message.') 

  emit('saved', saved) 

} 

</script> 

 

<template> 

  <el-dialog v-model="isOpen" :title="order ? 'Change your request' : `Request &quot;${item.title}&quot;`" append-to-body> 

    <el-form label-position="top" :disabled="isSending" @submit.prevent="save"> 

      <el-alert v-if="generalError" :title="generalError" type="error" show-icon :closable="false" /> 

 

      <el-form-item 

        :label="item.isNegotiable ? `Your price (the seller asks for ${formatPrice(item.price)})` : 'Fixed price'" 

        :error="errors.offerPrice" 

        for="offer" 

      > 

        <el-input id="offer" v-model="values.offerPrice" inputmode="decimal" maxlength="8" :disabled="!item.isNegotiable"> 

          <template #prefix>¥</template> 

        </el-input> 

      </el-form-item> 

 

      <el-form-item label="Where do you want to meet?" :error="errors.meetupPointId" for="order-point"> 

        <el-select id="order-point" v-model="values.meetupPointId" placeholder="Choose"> 

          <el-option v-for="point in meetupPoints" :key="point.id" :label="point.name" :value="point.id" /> 

        </el-select> 

      </el-form-item> 

 

      <el-form-item label="When?" :error="errors.meetAt" for="order-time"> 

        <el-date-picker 

          id="order-time" 

          v-model="values.meetAt" 

          type="datetime" 

          format="ddd D MMM, HH:mm" 

          placeholder="Day and time, within 14 days" 

          :disabled-date="isOutside" 

          :default-time="new Date(2000, 0, 1, 18, 0)" 

        /> 

      </el-form-item> 

 

      <el-form-item label="Note to the seller (optional)" :error="errors.note" for="order-note"> 

        <el-input id="order-note" v-model="values.note" type="textarea" :rows="2" maxlength="300" show-word-limit /> 

      </el-form-item> 

 

      <p class="hint">Do not pay now. Pay the seller in person, after you have checked the item.</p> 

      <div class="buttons"> 

        <el-button @click="isOpen = false">Cancel</el-button> 

        <el-button class="button-gold" native-type="submit" :loading="isSending">{{ order ? 'Save request' : 'Send request' }}</el-button> 

      </div> 

    </el-form> 

  </el-dialog> 

</template> 

 

<style scoped> 

.el-form :deep(.el-date-editor) { 

  width: 100%; 

} 

 

.hint { 

  margin-bottom: 1.25rem; 

  padding: 0.75rem 1rem; 

  background: var(--gold-pale); 

} 

 

.buttons { 

  display: flex; 

  justify-content: flex-end; 

} 

</style> 