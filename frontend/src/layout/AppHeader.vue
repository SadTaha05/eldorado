<script setup>
// The header is the same on every page. Its links come from the routes of the modules.
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search, ArrowDown, Close } from '@element-plus/icons-vue'
import AppLogo from './AppLogo.vue'
import ModuleSlot from '@/components/ModuleSlot.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { useSessionStore } from '@/stores/session'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()

const keyword = ref('')
const isMenuOpen = ref(false)
// After a reload the first page waits for the account. Until then nobody knows if "Log in" is right.
const isStarting = computed(() => route.matched.length === 0)

// Collects the links that the modules define in their routes, but only those the user may open
function collectLinks(place) {
  return router
    .getRoutes()
    .filter(({ meta }) => meta[place] && meta.requires !== 'admin' && (meta.requires !== 'approved' || session.canTrade))
    .sort((a, b) => a.meta[place].order - b.meta[place].order)
    .map(({ path, meta }) => ({ path, ...meta[place] }))
}

const links = computed(() => collectLinks('nav'))
const menuLinks = computed(() => collectLinks('menu'))

watch(
  () => route.fullPath,
  () => {
    keyword.value = route.name === 'browse' ? (route.query.keyword ?? '') : ''
    isMenuOpen.value = false
  },
  { immediate: true },
)

function search() {
  const text = keyword.value.trim()
  router.push({ path: '/items', query: text ? { keyword: text } : {} })
}

async function handleCommand(command) {
  if (command !== 'logout') return router.push(command)
  await session.logout()
  ElMessage.success('You are logged out.')
  router.push('/')
}
</script>

<template>
  <header class="header">
    <div class="header__inner">
      <RouterLink to="/" class="header__logo" aria-label="El Dorado, home page"><AppLogo /></RouterLink>

      <form class="header__search" role="search" aria-label="Search in the header" @submit.prevent="search">
        <el-input v-model="keyword" placeholder="Search for books, bikes, lamps" aria-label="Search items" maxlength="80">
          <template #suffix>
            <button class="header__search-button" type="submit" aria-label="Search">
              <el-icon><Search /></el-icon>
            </button>
          </template>
        </el-input>
      </form>

      <button
        class="header__toggle"
        type="button"
        :aria-expanded="isMenuOpen"
        :aria-label="isMenuOpen ? 'Close menu' : 'Open menu'"
        @click="isMenuOpen = !isMenuOpen"
      >
        <el-icon v-if="isMenuOpen" :size="26"><Close /></el-icon>
        <svg v-else width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <path d="M3 7h20M3 13h20M3 19h20" stroke="currentColor" stroke-width="2.5" />
        </svg>
      </button>

      <nav class="header__nav" :class="{ 'header__nav--open': isMenuOpen }" aria-label="Main menu">
        <RouterLink v-for="link in links" :key="link.path" :to="link.path" :class="link.isMain ? 'header__main' : 'header__link'">
          {{ link.label }}
        </RouterLink>

        <template v-if="session.isLoggedIn">
          <RouterLink v-if="session.isAdmin" to="/admin" class="header__link">Admin</RouterLink>
          <el-dropdown trigger="click" @command="handleCommand">
            <button class="header__user" type="button">
              <UserAvatar :name="session.user.name" :url="session.user.avatarUrl" :size="32" />
              {{ session.user.name }}
              <el-icon><ArrowDown /></el-icon>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-for="link in menuLinks" :key="link.path" :command="link.path">{{ link.label }}</el-dropdown-item>
                <el-dropdown-item command="logout" divided>Log out</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template v-else-if="!isStarting">
          <RouterLink to="/login" class="header__link">Log in</RouterLink>
          <RouterLink to="/register" class="header__main">Create account</RouterLink>
        </template>
      </nav>

      <!-- Other modules add small tools here, see utils/slots.js -->
      <div v-if="session.isLoggedIn" class="header__tools"><ModuleSlot name="header" /></div>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--lake);
  color: var(--paper);
  /* The header stays still while the page below it changes */
  view-transition-name: header;
}

.header__inner {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  max-width: calc(var(--page-width) + 2 * var(--page-side));
  min-height: 72px;
  margin: 0 auto;
  padding: 0.75rem var(--page-side);
}

.header__logo {
  color: inherit;
  text-decoration: none;
}

.header__search {
  flex: 1;
  max-width: 420px;
}

.header__search-button,
.header__toggle,
.header__user {
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.header__search-button {
  display: grid;
  padding: 0.5rem 0;
}

.header__nav {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-left: auto;
}

.header__link {
  position: relative;
  padding: 0.35rem 0;
  color: inherit;
  font-weight: 600;
  text-decoration: none;
}

/* A gold line that grows from the left */
.header__link::after {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 3px;
  background: var(--gold);
  content: '';
  transform: scaleX(0);
  transform-origin: left;
  transition: transform var(--calm) var(--settle);
}

.header__link:hover::after,
.header__link.router-link-active::after {
  transform: scaleX(1);
}

.header__main {
  padding: 0.55rem 1.1rem;
  border-radius: 8px;
  background: var(--gold);
  color: var(--ink);
  font-weight: 700;
  text-decoration: none;
  transition: background var(--quick);
}

.header__main:hover {
  background: var(--gold-light);
}

.header__user {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem;
  color: var(--paper);
  font-weight: 600;
}

.header__tools {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.header__toggle {
  display: none;
  margin-left: auto;
  padding: 0.5rem;
}

@media (max-width: 900px) {
  .header__inner {
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  /* On a phone the tools stay visible, next to the menu button */
  .header__tools {
    order: 1;
    margin-left: auto;
  }

  .header__toggle {
    display: grid;
    order: 2;
    margin-left: 0;
  }

  .header__inner:not(:has(.header__tools)) .header__toggle {
    margin-left: auto;
  }

  .header__search {
    order: 3;
    flex-basis: 100%;
    max-width: none;
  }

  .header__nav {
    display: none;
    order: 4;
    flex-basis: 100%;
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
    padding: 0.5rem 0;
  }

  .header__nav--open {
    display: flex;
    animation: open-menu 260ms var(--settle);
  }

  @keyframes open-menu {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
  }
}
</style>
