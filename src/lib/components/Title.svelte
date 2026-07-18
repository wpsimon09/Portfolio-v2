<script lang="ts">
  import Portfolio from "$lib";
  import { onMount } from "svelte";

  let isLoading = $state(false);
  /*
  onMount(() => {
    let portfolio = new Portfolio();
    portfolio.Run().then(() => {
      //portfolio.Stop();
      isLoading = false;
    });
  });
*/
  let controls = ["W", "A", "S", "D"];
</script>

{#if isLoading}
  <div class="fixed z-20 flex items-center justify-center bg-black">
    <span class="text-white">Loading...</span>
  </div>
{/if}

<section class="flex items-end absolute z-10 h-full bg-transparent snap-start">
  <canvas
    id="three-canvas"
    class="absolute inset-0 z-10 h-full w-full pointer-events-none"
  >
  </canvas>
  {#if !isLoading}
    <div class="lg:flex mb-2 ml-2 z-20 hidden justify-self-end items-center">
      <div class="flex flex-col w-full gap-2 h-full">
        <div
          class="w-full flex h-15 items-center justify-center gap-5 rounded-2xl border-2 border-white/20 bg-black/60 px-4 backdrop-blur-3xl p-1"
        >
          <span class=" text-white flex items-center">Sun control:</span>
          {#each controls as control}
            <span
              class="text-center flex items-center p-2 w-10 h-10 rounded-lg bg-slate-50 shadow-2xl"
            >
              <div class="w-full text-center">
                {control}
              </div>
            </span>
          {/each}
        </div>
      </div>
    </div>
  {/if}
</section>
