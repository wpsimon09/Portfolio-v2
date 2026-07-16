<script lang="ts">
  import Portfolio from "$lib";
  import AboutMe from "$lib/components/AboutMe.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import ProjectsSection from "$lib/components/ProjectsSection.svelte";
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

<section class="h-screen overflow-y-auto snap-y snap-mandatory">
  {#if isLoading}
    <div class="fixed inset-0 z-20 flex items-center justify-center bg-black">
      <span class="text-white">Loading...</span>
    </div>
  {/if}

  <section class="relative z-10 min-h-screen snap-start">
    <canvas
      id="three-canvas"
      class="absolute inset-0 z-10 h-screen w-screen pointer-events-none"
    >
    </canvas>
    {#if !isLoading}
      <div class="mt-2 absolute z-20 flex items-center">
        <div class="flex flex-col w-full gap-2 h-full">
          <div
            class="flex w-full gap-2 h-full border-slate-100 border-2 p-1 rounded-lg"
          >
            <span class="text-white flex items-center">Sun control:</span>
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
  <section class="relative z-10 min-h-screen snap-start">
    <AboutMe />
  </section>

  <section class="relative z-10 min-h-screen snap-start">
    <ProjectsSection />
  </section>

  <footer
    class="min-h-screen snap-start snap-always flex flex-col justify-between"
  >
    <div class="flex flex-1 items-center justify-center"></div>

    <Footer />
  </footer>
</section>
