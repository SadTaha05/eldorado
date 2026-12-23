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
  font-size: 1.45rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  white-space: nowrap;
}

.logo__mark {
  width: 2.1rem;
  height: 2.1rem;
}
</style>
