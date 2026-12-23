// Removes an item after the admin wrote a reason. Used by the item list and by the reports.
import { ElMessage } from 'element-plus'
import { http } from '@/api/http'
import { askReason } from '@/utils/dialogs'

// Returns true when the item was removed.
export async function removeItem({ id, title }) {
  const reason = await askReason({
    title: `Remove "${title}"?`,
    text: 'The item disappears and open requests are cancelled. Write the reason. The seller reads it.',
    button: 'Remove item',
  })
  if (!reason) return false

  try {
    await http.put(`/admin/items/${id}`, { status: 'REMOVED', reason })
    ElMessage.success('Item removed. The seller gets a message.')
    return true
  } catch (failure) {
    ElMessage.error(failure.message)
    return false
  }
}
