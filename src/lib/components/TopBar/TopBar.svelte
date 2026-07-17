<script>
  import TopBarItem from "./TopBarItem.svelte";
  import GithubIcon from "$lib/assets/icons/github.svg";
  const menuBarItems = ["About", "Projects", "Blog"];
</script>

<div class="w-full flex flex-col items-center">
  <div
    class="absolute top-5 z-40 flex h-15 items-center justify-center gap-5 rounded-2xl border-2 border-white/20 bg-black/60 px-4 backdrop-blur-3xl"
  >
    <div
      class="rounded-full border w-10 p-1 h-10 hover:border-slate-50 border-transparent duration-300"
    >
      <img alt="github" src={GithubIcon} class="w-full h-full" />
    </div>
    {#each menuBarItems as menuItem}
      <TopBarItem name={menuItem} />
    {/each}
  </div>
</div>
