<script>
  import TopBarItem from "./TopBarItem.svelte";
  import GithubIcon from "$lib/assets/icons/github.svg";
  import Home from "$lib/assets/icons/home.svg";

  import { page } from "$app/state";
  import { scale } from "svelte/transition";
  import { resolve } from "$app/paths";

  let hash = $state("");

  let width = $state(0);

  let displayBackButton = $state(false);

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
  class="fixed left-0 z-99 flex w-full justify-center px-4 lg:top-4"
  aria-label="Main navigation"
>
  <div
    class="flex h-10 items-center justify-center gap-5 rounded-xl border-2 border-white/20 bg-black/60 px-4 backdrop-blur-3xl lg:h-15 lg:rounded-2xl"
  >
    {#if displayBackButton}
      <div
        transition:scale={{ duration: 400 }}
        class="h-8 w-8 rounded-full border border-transparent p-1 duration-500 hover:scale-105 lg:h-10 lg:w-10"
      >
        <a
          href={resolve("/#Blog")}
          onclick={() => {
            displayBackButton = false;
          }}
        >
          <img alt="Home" src={Home} class="h-full w-full" />
        </a>
      </div>
    {:else}
      <div
        class="h-8 w-8 rounded-full border border-transparent p-1 duration-300 hover:border-slate-50 lg:h-10 lg:w-10"
      >
        <a target="_blank" href="https://github.com/wpsimon09">
          <img alt="GitHub" src={GithubIcon} class="h-full w-full" />
        </a>
      </div>

      {#each menuBarItems as menuItem}
        <TopBarItem {...menuItem} selected={menuItem.href === hash} />
      {/each}
    {/if}
  </div>
</nav>
