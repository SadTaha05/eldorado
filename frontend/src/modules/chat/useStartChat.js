// Opens the conversation about an item or a trade. The server creates it when it does not exist yet.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { http } from '@/api/http'


export function useStartChat() {
  const router = useRouter()
  const isStarting = ref(false)


  // about: { itemId: 5 } or { orderId: 7 }
  async function startChat(about) {
    isStarting.value = true
    try {
      const { id } = await http.post('/conversations', about)
      await router.push({ name: 'messages', params: { id } })
    } catch (failure) {
      ElMessage.error(failure.message)
    } finally {
      isStarting.value = false
    }
  }


  return { isStarting, startChat }
}
