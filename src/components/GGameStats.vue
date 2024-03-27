<script setup lang="ts">
import { useGameStore } from '~/stores/game';

const game = useGameStore();
</script>

<template>
  <div class="flex px-2 py-4">
    <div class="grow text-center">
      <span class="inline-block min-w-[160px] rounded-xl bg-bg px-4 py-2 color-primary">
        Round:&nbsp;<b>{{ game.history.length + 1 }}&nbsp;/&nbsp;{{ game.numberOfRounds }}</b>
      </span>
    </div>

    <div class="grow text-center">
      <span class="inline-block min-w-[160px] rounded-xl bg-bg px-4 py-2 color-primary">
        Score:&nbsp;<b>{{ game.totalScore }}</b>
      </span>
    </div>
  </div>
</template>
