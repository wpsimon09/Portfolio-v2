<script>
  import TopBarItem from "./TopBarItem.svelte";
  import GithubIcon from "$lib/assets/icons/github.svg";
  import ArrowLeft from "$lib/assets/icons/arrow-left.svg";

  import { page } from "$app/state";
  import { scale } from "svelte/transition";
  import { resolve } from "$app/paths";

  let hash = $state("");

  let width = $state(0);

  let onBlogPost = $derived(page.route.id === "/blogs/[slug]");

  function updateHash() {
    hash = window.location.hash;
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
/>

<nav
  class="fixed left-0 z-99 flex w-full justify-center px-4 lg:top-4 top-2"
  aria-label="Main navigation"
>
  <div
    class="flex h-12 items-center justify-center gap-5 rounded-xl border-2 border-white/20 bg-black/60 px-4 backdrop-blur-3xl lg:h-15 lg:rounded-2xl"
  >
    <div class="grid h-8 w-8 lg:h-10 lg:w-10">
      {#if onBlogPost}
        <div
          transition:scale={{ duration: 300 }}
          class="col-start-1 row-start-1 rounded-full border border-transparent p-1 duration-300 hover:border-slate-50"
        >
          <a href={resolve("/#Blog")}>
            <img alt="Back to blogs" src={ArrowLeft} class="h-full w-full" />
          </a>
        </div>
      {:else}
        <div
          transition:scale={{ duration: 300 }}
          class="col-start-1 row-start-1 rounded-full border border-transparent p-1 duration-300 hover:border-slate-50"
        >
          <a target="_blank" href="https://github.com/wpsimon09">
            <img alt="GitHub" src={GithubIcon} class="h-full w-full" />
          </a>
        </div>
      {/if}
    </div>

    {#each menuBarItems as menuItem}
      <TopBarItem
        {...menuItem}
        selected={!onBlogPost && menuItem.href === hash}
      />
    {/each}
  </div>
</nav>
