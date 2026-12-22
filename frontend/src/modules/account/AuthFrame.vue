<script setup>
// Shared frame of the login page and the register page
defineProps({ title: { type: String, required: true } })
</script>

<template>
  <div class="auth">
    <section class="auth__form">
      <h1>{{ title }}</h1>
      <slot />
    </section>
    <aside class="auth__side">
      <slot name="side" />
    </aside>
  </div>
</template>

<style scoped>
.auth {
  display: grid;
  grid-template-columns: minmax(0, 480px) minmax(0, 1fr);
  gap: clamp(2rem, 7vw, 7rem);
  max-width: calc(var(--page-width) + 2 * var(--page-side));
  margin: 0 auto;
  padding: 3.5rem var(--page-side) 5rem;
}

.auth__form {
  display: grid;
  align-content: start;
  gap: 1.5rem;
}

.auth__side {
  align-self: start;
  padding: clamp(1.5rem, 4vw, 3rem);
  background: var(--lake) url('/contours.svg') center / cover;
  color: var(--paper);
}

@media (max-width: 900px) {
  .auth {
    grid-template-columns: minmax(0, 1fr);
    padding-top: 2rem;
  }
}
</style>
