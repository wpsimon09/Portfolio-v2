<script>
  let { blog, OnClick } = $props();
  import Book from "$lib/assets/icons/book-solid.svg";
  import { redirect } from "@sveltejs/kit";
  import { resolve } from "$app/paths";
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<a
  onclick={OnClick}
  href={resolve(`/blogs/${blog.slug}`)}
  class="h-90 lg:w-md w-full p-4 border border-zinc-700 rounded-xl hover:border-white duration-500 lg:hover:scale-105 bg-zinc-700/20 flex flex-col items-start"
>
  <div class="w-full flex items-center gap-4">
    <img src={Book} alt="book" />
    <h1 class="text-white text-xl font-bold">{blog.title}</h1>
  </div>
  <time datetime={blog.date} class="text-white/50">
    {new Date(blog.date).toLocaleDateString()}
  </time>
  <p class="text-white/50">By <span class="text-it">Simon Potocnak</span></p>
  <p class="mt-2 text-white/80 font-bold">Tags:</p>
  <div class=" w-full items-center flex overflow-x-auto p-1 gap-4 py-3">
    {#each blog.tags as tag}
      <div
        class=" hover:cursor-default flex-none rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-sm lg:text-base text-white transition-colors hover:bg-white/10 whitespace-nowrap"
      >
        {tag}
      </div>
    {/each}
  </div>
  <div class="lg:mt-5 w-full overflow-y-auto p-1 text-white">
    {blog.description}
  </div>
</a>
