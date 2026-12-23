<template>
  <footer class="footer">
    <div class="footer__inner">
      <p class="footer__name">El Dorado</p>
      <p>Used things, sold by international students to international students.</p>
      <p>Student project at Nanjing University of Information Science and Technology.</p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: var(--lake);
  color: #c4d8d9;
  font-size: var(--text-small);
}

.footer__inner {
  max-width: calc(var(--page-width) + 2 * var(--page-side));
  margin: 0 auto;
  padding: 2rem var(--page-side);
}

.footer__name {
  margin-bottom: 0.25rem;
  color: var(--paper);
  font-family: var(--font-display);
  font-size: var(--text-large);
  font-weight: 700;
}
</style>
