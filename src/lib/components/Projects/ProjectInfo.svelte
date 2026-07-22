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
  class="flex flex-col items-start bg-zinc-900 border border-zinc-600 rounded-xl lg:w-1/2 w-full shadow-2xl h-140 lg:h-200"
>
  <div class=" flex flex-col w-full h-full p-4 lg:p-10">
    <div class="px-4">
      <div class="w-full flex justify-between items-center">
        <h1 class="text-xl lg:text-3xl font-bold text-zinc-100/85 my-2 w-2/3">
          {project.title}
        </h1>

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
      <div class="w-40 h-px bg-white/30"></div>

      <!-- Main content -->
      <div class="overflow-y-auto mt-4 h-100 lg:h-150">
        <div class="text-white self-center w-full text-md lg:text-xl my-2">
          {project.description}
        </div>

        <div class="flex items-center lg:text-xl mt-4">
          <h2 class="text-white/80 font-bold">Acquired skills</h2>
        </div>

        <div class="flex items-center overflow-x-auto gap-2 mt-2">
          {#each project.tech_stack as skill}
            <div
              class="flex-none lg:text-lg text-sm text-white p-2 border border-amber-50 rounded-2xl"
            >
              {skill}
            </div>
          {/each}
        </div>

        <div class="self-center w-full max-w-2xl mt-10">
          <Carousel {images} transition={scaleAnimation}>
            <Controls />
            <CarouselIndicators />
          </Carousel>
        </div>
      </div>
    </div>
  </div>
  <button
    class="self-center border mb-4 lg:mb-10 border-white rounded-xl lg:py-2 lg:px-4 py-1 px-3 hover:text-red-500 duration-300 text-white"
    onclick={() => {
      onclose();
    }}
  >
    Close
  </button>
</div>
