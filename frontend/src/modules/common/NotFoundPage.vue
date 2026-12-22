<template>
  <div class="page not-found">
    <h1>No gold at this address</h1>
    <p class="muted">The page does not exist, or it has moved.</p>
    <RouterLink to="/">Go to the home page</RouterLink>
  </div>
</template>

<style scoped>
.not-found {
  display: grid;
  align-content: start;
  gap: 1rem;
  min-height: 50vh;
}
</style>
