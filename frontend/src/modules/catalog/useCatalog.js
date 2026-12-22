// Shared logic of the two admin pages: load, create, edit, delete.
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { http } from '@/api/http'
import { useForm } from '@/utils/useForm'

export function useCatalog({ listPath, adminPath, emptyForm, label }) {
  const entries = ref([])
  const isLoading = ref(true)
  const loadError = ref('')
  const isDialogOpen = ref(false)
  const editedId = ref(null) // null means: a new entry
  const form = useForm(emptyForm)

  async function load() {
    loadError.value = ''
    isLoading.value = true
    try {
      entries.value = await http.get(listPath)
    } catch (failure) {
      loadError.value = failure.message
    } finally {
      isLoading.value = false
    }
  }

  function openCreate() {
    editedId.value = null
    form.reset()
    isDialogOpen.value = true
  }

  function openEdit(entry) {
    editedId.value = entry.id
    // Copy only the fields of the form, not the counters of the list
    const values = Object.fromEntries(Object.keys(emptyForm).map((key) => [key, entry[key] ?? emptyForm[key]]))
    form.reset(values)
    isDialogOpen.value = true
  }

  async function save() {
    const isSaved = await form.submit((values) =>
      editedId.value === null
        ? http.post(adminPath, values)
        : http.put(`${adminPath}/${editedId.value}`, values),
    )
    if (!isSaved) return
    isDialogOpen.value = false
    ElMessage.success(`${label} saved.`)
    await load()
  }

  async function remove(entry) {
    const isConfirmed = await ElMessageBox.confirm(`"${entry.name}" will be deleted for good.`, `Delete this ${label.toLowerCase()}?`, {
      confirmButtonText: 'Delete',
      cancelButtonText: 'Keep it',
      confirmButtonClass: 'el-button--danger',
      type: 'warning',
    }).then(() => true, () => false)
    if (!isConfirmed) return

    try {
      await http.delete(`${adminPath}/${entry.id}`)
      ElMessage.success(`${label} deleted.`)
      await load()
    } catch (failure) {
      ElMessage.error(failure.message)
    }
  }

  onMounted(load)

  return { entries, isLoading, loadError, isDialogOpen, editedId, form, load, openCreate, openEdit, save, remove }
}
