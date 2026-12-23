// Tells components whether the screen is small. The value changes when the window changes.
import { ref } from 'vue'

const query = window.matchMedia('(max-width: 640px)')
export const isPhone = ref(query.matches)
query.addEventListener('change', (event) => (isPhone.value = event.matches))
