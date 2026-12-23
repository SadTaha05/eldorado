<script setup>
// The end of every page: an invitation to sell, and the most important links.
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppLogo from './AppLogo.vue'
import MapSurface from '@/components/MapSurface.vue'
import { useSessionStore } from '@/stores/session'

const route = useRoute()
const session = useSessionStore()

// Only where somebody looks around, not where somebody works
const showsInvitation = computed(() => ['home', 'browse', 'item', 'how-it-works', 'profile'].includes(route.name) && !session.isAdmin)
</script>

<template>
  <MapSurface class="footer" :lantern="showsInvitation ? [72, 24] : [48, 30]">
    <footer class="footer__inner">
      <section v-if="showsInvitation" class="invitation">
        <h2>What sleeps on your shelf?</h2>
        <p>Take a photo, set a price, meet on campus. It takes two minutes, and your old lamp gets a new desk.</p>
        <RouterLink :to="session.isLoggedIn ? '/sell' : '/register'" class="invitation__button">
          {{ session.isLoggedIn ? 'Sell an item' : 'Create account' }}
        </RouterLink>
      </section>

      <div class="footer__end">
        <div>
          <AppLogo />
          <p>Used things, sold by international students to international students.</p>
        </div>
        <nav aria-label="Footer">
          <RouterLink to="/items">Browse</RouterLink>
          <RouterLink :to="{ name: 'browse', query: { leavingSoon: 'true' } }">Leaving soon</RouterLink>
          <RouterLink to="/how-it-works">How it works</RouterLink>
        </nav>
        <p class="footer__note">Student project at Nanjing University of Information Science and Technology</p>
      </div>
    </footer>
  </MapSurface>
</template>

<style scoped>
.footer__inner {
  max-width: calc(var(--page-width) + 2 * var(--page-side));
  margin: 0 auto;
  padding: 3.5rem var(--page-side) 2.5rem;
}

.invitation {
  display: grid;
  justify-items: start;
  gap: 1.5rem;
  padding: clamp(1rem, 4vw, 3rem) 0 clamp(4rem, 9vw, 7.5rem);
}

.invitation h2 {
  max-width: 12ch;
  font-size: clamp(2.6rem, 1.2rem + 5vw, 5.25rem);
  font-weight: 800;
  line-height: 0.94;
  letter-spacing: -0.032em;
}

.invitation p {
  max-width: 44ch;
  font-size: 1.15rem;
}

.invitation__button {
  padding: 0.85rem 1.6rem;
  border-radius: 8px;
  background: var(--gold);
  color: var(--ink);
  font-size: 1.1rem;
  font-weight: 700;
  text-decoration: none;
  transition: background var(--quick);
}

.invitation__button:hover {
  background: var(--gold-light);
}

.footer__end {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 2rem 3rem;
  color: #c9dcdc;
}

.footer__end p {
  max-width: 44ch;
  margin-top: 0.75rem;
}

.footer nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 2rem;
}

.footer nav a {
  color: var(--paper);
  font-weight: 600;
  text-decoration-color: transparent;
}

.footer nav a:hover {
  text-decoration-color: var(--gold);
  text-decoration-thickness: 3px;
}

.footer .footer__note {
  grid-column: 1 / -1;
  max-width: none;
  margin: 0;
  font-size: var(--text-small);
}

@media (max-width: 760px) {
  .footer__end {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
