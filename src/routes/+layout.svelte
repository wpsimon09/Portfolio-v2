<script lang="ts">
  import "./layout.css";
  import favicon from "$lib/assets/favicon.svg";
  import TopBar from "$lib/components/TopBar/TopBar.svelte";

  let { children } = $props();
</script>

<TopBar />
<svelte:head>
  <link rel="icon" href={favicon} />
  <title>Simon's portfolio</title>
  <meta
    name="description"
    content="Portfolio of the Simon Potocnak. Might contain blogs in the future as well"
  /></svelte:head
>

{@render children()}
