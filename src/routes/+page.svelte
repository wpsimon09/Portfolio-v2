<script lang="ts">
    import Portfolio from "$lib";
  import { onMount } from "svelte";

     let isLoading = $state(true);
    onMount(() =>{
        let portfolio = new Portfolio();
        portfolio.Run().then(  () =>{
            isLoading = false; 
          }
        )
        
    })

</script>
{#if isLoading}
  <p>loading...</p>
{/if}
<canvas
  id="three-canvas"
  class="fixed inset-0 w-screen h-screen z-10 pointer-events-none"
></canvas>

<div class="h-[400vh] z-40"></div>