<script>
  import { fade, fly } from "svelte/transition";
  import { quintOut } from "svelte/easing";
  import TopBarItem from "./TopBarItem.svelte";
  import GithubIcon from "$lib/assets/icons/github.svg";
  import Home from "$lib/assets/icons/home.svg";

  import { page } from "$app/state";
  import { scale } from "svelte/transition";

  let hash = $state("");

  let width = $state(0);

  let displayBackButton = $state(true);

  function updateHash() {
    hash = window.location.hash;
    displayBackButton = false;
    console.log(window.location.pathname);
  }

  let onMobile = $derived(width > 1024);
  let menuBarItems = $derived(
    onMobile
      ? [
          { name: "Title", href: "#Title" },
          { name: "About", href: "#About" },
          { name: "Projects", href: "#Projects" },
          { name: "Blog", href: "#Blog" },
        ]
      : [
          { name: "About", href: "#About" },
          { name: "Projects", href: "#Projects" },
          { name: "Blog", href: "#Blog" },
        ],
  );

  const navTransition = {
    duration: 350,
    easing: quintOut,
  };
</script>

<svelte:window
  bind:innerWidth={width}
  onhashchange={updateHash}
  on:urlchange={updateHash}
  on:blog-opened={() => {
    displayBackButton = true;
  }}
/>

<nav
  class="fixed left-0 lg:top-4 flex w-full justify-center px-4 z-99"
  aria-label="Main navigation"
>
  <div
    class="flex h-10 lg:h-15 items-center justify-center gap-5 lg:rounded-2xl rounded-xl border-2 border-white/20 bg-black/60 px-4 backdrop-blur-3xl"
  >
    {#if displayBackButton}
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        onclick={() => {
          displayBackButton = false;
        }}
        class="lg:h-10 lg:w-10 h-8 w-8 rounded-full border border-transparent p-1 duration-500 hover:scale-105"
      >
        <a href="/#Blog">
          <img alt="Home" src={Home} class="h-full w-full" />
        </a>
      </div>
    {:else}
      <div
        class="lg:h-10 lg:w-10 h-8 w-8 rounded-full border border-transparent p-1 duration-300 hover:border-slate-50"
      >
        <a target="_blank" href="https://github.com/wpsimon09">
          <img alt="GitHub" src={GithubIcon} class="h-full w-full" />
        </a>
      </div>

      {#each menuBarItems as menuItem}
        <TopBarItem {...menuItem} selected={menuItem.href == hash} />
      {/each}
    {/if}
  </div>
</nav>
