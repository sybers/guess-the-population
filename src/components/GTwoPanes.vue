<template>
  <div class="g-two-panes">
    <div class="g-two-panes__left lg:b-r-2 lg:b-[var(--color-bg-muted)]">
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

  @media (min-width: 1024px) {
    margin: 0;
    max-width: none;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
  }

  .g-two-panes__left {
    align-self: center;
    margin-top: 1rem;

    @media (min-width: 1024px) {
      margin-top: 0;
      padding-right: 2rem;
    }
  }

  .g-two-panes__right {
    align-self: center;
    margin-top: 1rem;

    @media (min-width: 1024px) {
      margin-top: 0;
      padding-left: 2rem;
    }
  }
}
</style>
