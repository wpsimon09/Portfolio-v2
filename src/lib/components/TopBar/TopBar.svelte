<script>
  import TopBarItem from "./TopBarItem.svelte";
  import GithubIcon from "$lib/assets/icons/github.svg";

  const menuBarItems = ["Title", "About", "Projects", "Blog"];
</script>

<nav
  class="fixed left-0 lg:top-4 z-40 flex w-full justify-center px-4"
  aria-label="Main navigation"
>
  <div
    class="flex h-10 lg:h-15 items-center justify-center gap-5 rounded-2xl border-2 border-white/20 bg-black/60 px-4 backdrop-blur-3xl"
  >
    <div
      class="lg:h-10 lg:w-10 h-8 w-8 rounded-full border border-transparent p-1 duration-300 hover:border-slate-50"
    >
      <img alt="GitHub" src={GithubIcon} class="h-full w-full" />
    </div>

    {#each menuBarItems as menuItem}
      <TopBarItem name={menuItem} />
    {/each}
  </div>
</nav>
