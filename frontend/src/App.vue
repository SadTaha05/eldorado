<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/layout/AppHeader.vue'
import AppFooter from '@/layout/AppFooter.vue'
import AccountBanner from '@/layout/AccountBanner.vue'
import AdminLayout from '@/layout/AdminLayout.vue'
import LiveNote from '@/layout/LiveNote.vue'

const route = useRoute()
const isAdminPage = computed(() => route.meta.requires === 'admin')
</script>

<template>
  <a class="skip-link" href="#content">Skip to the content</a>
  <AppHeader />
  <AccountBanner />
  <main id="content" class="app-main">
    <AdminLayout v-if="isAdminPage">
      <RouterView />
    </AdminLayout>
    <RouterView v-else />
  </main>
  <AppFooter />
  <LiveNote />
</template>
