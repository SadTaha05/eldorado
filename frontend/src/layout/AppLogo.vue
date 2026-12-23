<template>
  <span class="logo">
    <svg class="logo__mark" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="var(--gold)" />
      <path d="M8 27h7v-6h5v-6h8v6h5v6h7M12 34h24" fill="none" stroke="var(--lake)" stroke-width="4" />
    </svg>
    El Dorado
  </span>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.logo__mark {
  width: 2.2rem;
  height: 2.2rem;
}

/* The logo is a gold coin, so it turns like one */
@media (prefers-reduced-motion: no-preference) {
  .logo:hover .logo__mark {
    animation: turn-coin 0.8s var(--settle);
  }

  @keyframes turn-coin {
    to {
      transform: rotateY(360deg);
    }
  }
}
</style>
