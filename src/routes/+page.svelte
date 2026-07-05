<script lang="ts">
    import Portfolio from "$lib";
  import { onMount } from "svelte";

    onMount(() =>{
        let portfolio = new Portfolio();
        portfolio.Run();
    })

</script>
<canvas
  id="three-canvas"
  class="fixed inset-0 w-screen h-screen z-10 pointer-events-none"
></canvas>

<div class="h-[400vh] z-40"></div>