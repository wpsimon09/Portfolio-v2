<script lang="ts">
  import type { ProjectData } from "$lib/globals";
  import Github from "$lib/assets/icons/github.svg";
  import Link from "$lib/assets/icons/link.svg";
  interface Props {
    project: ProjectData;
    onclose: Function;
  }
  let { project, onclose }: Props = $props();
</script>

<div
  class="w-full h-full flex flex-col items-start bg-zinc-800 rounded-xl absolute"
>
  <div class="w-full h-full p-20">
    <div class="w-full felx flex-row justify-between items-center">
      <h1 class="text-2xl text-zinc-100/75">{project.title}</h1>
      <div class="flex items-center">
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
    <div class="w-full h-0.5 bg-white/30"></div>
  </div>
  <button
    class="self-center mb-10 text-white"
    onclick={() => {
      onclose();
    }}
  >
    Close
  </button>
</div>
