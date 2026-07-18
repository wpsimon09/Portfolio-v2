<script lang="ts">
  import "./layout.css";
  import favicon from "$lib/assets/favicon.svg";
  import TopBar from "$lib/components/TopBar/TopBar.svelte";

  let { children } = $props();
</script>

<TopBar />
<svelte:head><link rel="icon" href={favicon} /></svelte:head>

{@render children()}
