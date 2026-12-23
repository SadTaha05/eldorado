// What a seller can do with an own item. Used by "My items" and by the item page.
import { ElMessage } from 'element-plus'
import { http } from '@/api/http'
import { confirmAction } from '@/utils/dialogs'

async function run(request, successText) {
  try {
    await request()
    ElMessage.success(successText)
    return true
  } catch (failure) {
    ElMessage.error(failure.message)
    return false
  }
}

export const hideItem = (item) =>
  run(() => http.put(`/items/${item.id}/status`, { status: 'OFF_SHELF' }), 'Nobody can see the item now.')

export const showItem = (item) =>
  run(() => http.put(`/items/${item.id}/status`, { status: 'ON_SALE' }), 'The item is on sale again.')

export async function deleteItem(item) {
  const isSure = await confirmAction({
    title: `Delete "${item.title}"?`,
    text: 'The item disappears, and open requests are cancelled. This cannot be undone.',
    button: 'Delete item',
    keep: 'Keep it',
  })
  return isSure && run(() => http.delete(`/items/${item.id}`), 'Item deleted.')
}
