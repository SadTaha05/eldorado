<script setup>
// Frame of all admin pages. The menu collects every admin route that has meta.nav.
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const links = computed(() =>
  router
    .getRoutes()
    .filter(({ meta }) => meta.nav && meta.requires === 'admin')
    .sort((a, b) => a.meta.nav.order - b.meta.nav.order),
)
</script>

<template>
  <div class="page admin">
    <nav class="admin__menu" aria-label="Admin menu">
      <RouterLink v-for="link in links" :key="link.path" :to="link.path" class="admin__link">
        {{ link.meta.nav.label }}
      </RouterLink>
    </nav>
    <section class="admin__content">
      <slot />
    </section>
  </div>
</template>

<style scoped>
.admin {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 3rem;
}

.admin__menu {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.admin__link {
  padding: 0.6rem 0.9rem;
  border-left: 4px solid transparent;
  color: var(--ink);
  font-weight: 600;
  text-decoration: none;
}

.admin__link:hover {
  background: var(--mist);
}

.admin__link.router-link-active {
  border-color: var(--gold);
  background: var(--mist);
}

@media (max-width: 900px) {
  .admin {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
  }

  .admin__menu {
    flex-direction: row;
    overflow-x: auto;
  }

  .admin__link {
    border-bottom: 4px solid transparent;
    border-left: 0;
    white-space: nowrap;
  }
}
</style>
