<script lang="ts">
  import type { ProjectData } from "$lib/globals";

  interface Props {
    project: ProjectData;
    onShowMore: Function;
  }
  import Me from "$lib/assets/images/me.png";
  import Github from "$lib/assets/icons/github.svg";
  import Link from "$lib/assets/icons/link.svg";
  let { project, onShowMore }: Props = $props();
  let hovered = $state(false);
</script>

<div
  class="relative lg:h-65 lg:w-65 w-35 h-35 flex flex-col items-center m-4 hover:cursor-pointer"
>
  <div
    class="relative group flex flex-col items-center w-full h-full rounded-lg {project.job
      ? 'border border-amber-300'
      : ``}"
  >
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <img
      onclick={() => {
        onShowMore(project);
      }}
      src={project.image[0]}
      alt=""
      class="absolute rounded-xl border border-zinc-800 inset-0 h-full w-full object-cover transition duration-300 group-hover:blur-sm group-hover:brightness-50 lg:p-1"
    />

    <div
      class="hidden lg:flex absolute w-full gap-4 inset-0 flex-col items-center justify-center opacity-0 transition duration-300 group-hover:opacity-100"
    >
      <p class="text-xl text-zinc-100">{project.title}</p>
      <p class="text-md text-zinc-100">
        {project.year_start} - {project.year_end}
      </p>
      {#if project.job}
        <p class="text-amber-300">Work experience</p>
      {/if}
      <button
        class="rounded-lg hover:border-4 hover:cursor-pointer duration-200 border border-zinc-100 text-zinc-100 px-4 py-2 backdrop-blur-md"
        onclick={() => {
          onShowMore(project);
        }}
      >
        Learn More
      </button>
      <div class="flex items-center gap-6">
        {#if project.link_deployement != ""}
          <a
            target="_blank"
            class="hover:scale-105 duration-300"
            href={project.link_deployement}
          >
            <img alt="link" src={Link} />
          </a>
        {/if}
        {#if project.link != ""}
          <a
            target="_blank"
            class="hover:scale-105 duration-300"
            href={project.link}
          >
            <img alt="gh" src={Github} />
          </a>
        {/if}
      </div>
    </div>
  </div>
  <div class="lg:hidden flex text-sm text-white/60 flex-col items-center">
    <p>{project.title}</p>
    {#if project.job}
      <p class="text-amber-300">Work experience</p>
    {/if}
  </div>
</div>
