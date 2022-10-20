<template>
  <button class="g-button" v-bind="$attrs">
    <slot />
  </button>
</template>

<style scoped lang="scss">
.g-button {
  position: relative;
  padding: 4px 8px;
  border-radius: 4px;
  background-color: #23a6d5;
  color: white;
  cursor: pointer;
  transition: background-color .2s ease;

  &:disabled {
    pointer-events: none;
    background-color: gray;
    color: lightgray;
  }

  &:hover {
    background-color: #1383ab;

    &::before {
      transform: translateX(4px) translateY(4px);
    }
  }

  &::before {
    content: '';
    position: absolute;
    z-index: -1;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    border-radius: 4px;
    background-color: #e73c7e;
    transform: translateX(2px) translateY(2px);
    transition: transform .2s ease;
  }
}
</style>
