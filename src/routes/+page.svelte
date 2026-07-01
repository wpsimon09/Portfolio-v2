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
  class="fixed inset-0 w-screen h-screen"
></canvas>

<div class="h-[400vh]"></div>