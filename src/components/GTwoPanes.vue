<template>
  <div class="flex flex-row items-center justify-center mx-auto h-full w-full">
    <div class="grow text-right pr-8 b-r-2 b-[var(--color-bg-muted)] w-1/2">
      <slot name="left" />
    </div>
    <div class="text-left pl-8 w-1/2">
      <slot name="right" />
    </div>
  </div>
</template>
