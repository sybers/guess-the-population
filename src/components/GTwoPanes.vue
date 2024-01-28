<template>
  <div class="g-two-panes">
    <div class="g-two-panes__left relative">
      <slot name="left" />
    </div>
    <div class="g-two-panes__right">
      <slot name="right" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.g-two-panes {
  margin: 0 auto;
  max-width: 32rem;

  .g-two-panes__left {
    align-self: center;
    margin-top: 1rem;
  }

  .g-two-panes__right {
    align-self: center;
    margin-top: 1rem;
  }
}
</style>
