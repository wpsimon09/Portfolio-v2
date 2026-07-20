<script lang="ts">
  import type { ProjectData } from "$lib/globals";
  import Github from "$lib/assets/icons/github.svg";
  import Link from "$lib/assets/icons/link.svg";
  import { Carousel, CarouselIndicators, Controls } from "flowbite-svelte";
  import { fly, scale } from "svelte/transition";
  import { quintOut } from "svelte/easing";

  const scaleAnimation = (node: HTMLElement) =>
    fly(node, { duration: 500, easing: quintOut });

  interface Props {
    project: ProjectData;
    onclose: Function;
  }
  let { project, onclose }: Props = $props();

  const images = project.image.map((img: string) => ({
    alt: img.split("/").pop()?.split(".")[0] ?? "Image",
    src: img,
    title: img.split("/").pop() ?? img,
  }));
</script>

<div
  class="absolute flex flex-col items-start bg-zinc-900 border border-zinc-600 rounded-xl"
>
  <div class=" flex flex-col w-full h-full p-2 lg:p-20">
    <div class="w-full flex justify-between items-center">
      <h1 class="text-3xl font-bold text-zinc-100/85 my-2">{project.title}</h1>
      <div class="flex items-center mr-2 gap-4">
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
    <!-- Main content -->
    <div class="text-white self-center w-full text-xl my-2">
      {project.short_description}
    </div>

    <div class="self-center w-full max-w-2xl mt-10">
      <Carousel {images} transition={scaleAnimation}>
        <Controls />
        <CarouselIndicators />
      </Carousel>
    </div>
    <button
      class="self-center my-4 hover:text-red-500 duration-300 text-white"
      onclick={() => {
        onclose();
      }}
    >
      Close
    </button>
  </div>
</div>
