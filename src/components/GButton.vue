<template>
  <button px-2 py-1 bg-green text-black disabled:bg-green-200 disabled:text-gray-600 v-bind="$attrs">
    <slot />
  </button>
</template>
