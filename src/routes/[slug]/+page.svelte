<script lang="ts">
  let { data } = $props();

  const PostContent = $derived(data.content);
</script>

<svelte:head>
  <title>{data.metadata.title}</title>
</svelte:head>

<section class="w-full flex flex-col items-center">
  <article
    class="flex flex-col items-center lg:w-1/2 w-full lg:px-0 px-10 mt-30"
  >
    <header>
      <div class="flex flex-col w-full">
        <h1 class="lg:text-8xl text-5xl text-white/75 font-bold">
          {data.metadata.title}
        </h1>
        <div
          class="mt-4 text-white/30 flex flex-row w-full items-center justify-between"
        >
          <time datetime={data.metadata.date}>
            {new Date(data.metadata.date).toLocaleDateString()}
          </time>
          <p>Simon Potocnak</p>
        </div>
      </div>
    </header>

    <div
      class="
            w-full mt-10 prose-sky prose prose-invert lg:prose-xl
            prose-h1:border-b prose-h1:border-zinc-700 prose-h1:py-2
            prose-h2:border-b prose-h2:border-zinc-700 prose-h2:py-2
            prose-code:before:content-none prose-code:after:content-none prose-code:text-orange-400
            pb-20
            "
    >
      <PostContent />
    </div>
  </article>
</section>
