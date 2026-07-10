<script lang="ts">
    import Portfolio from "$lib";
  import AboutMe from "$lib/components/AboutMe.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import ProjectsSection from "$lib/components/ProjectsSection.svelte";
  import { onMount } from "svelte";

     let isLoading = $state(true);
    onMount(() =>{
        let portfolio = new Portfolio();
        portfolio.Run().then(  () =>{
          isLoading = false; 
          portfolio.Stop();
         }
        )
        
    })

</script>
<section class="h-screen overflow-y-auto snap-y snap-mandatory">
  {#if isLoading}
    <div
      class="fixed inset-0 z-20 flex items-center justify-center bg-black"
    >
      <span class="text-white">Loading...</span>
    </div>
  {/if}

    <section class="relative z-10 min-h-screen snap-start">

  <canvas
    id="three-canvas"
    class="absolute inset-0 z-10 h-screen w-screen pointer-events-none"
  ></canvas>
  </section>
  <section class="relative z-10 min-h-screen snap-start">
    <AboutMe />
  </section>

  <section class="relative z-10 min-h-screen snap-start">
    <ProjectsSection />
  </section>

  <section class="relative z-10 min-h-screen snap-start">
    <Footer />
  </section>
</section>