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
        <div class="flex flex-col w-2/3">
          <h1 class="text-xl lg:text-3xl font-bold text-zinc-100/85 w-full">
            {project.title}
          </h1>
          <p class="text-white">{project.year_start} - {project.year_end}</p>
        </div>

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
      <div class="w-40 h-px lg:h-3px bg-white/30"></div>

      <!-- Main content -->
      <div class="overflow-y-scroll mt-4 h-100 lg:h-145">
        <div class="text-white self-center w-full text-md lg:text-xl my-2">
          {project.description}
        </div>

        <div class="flex items-center lg:text-xl mt-4">
          <h2 class="text-white/80 font-bold">Acquired skills:</h2>
        </div>

        <div
          class="flex items-center gap-2 mt-3 overflow-x-auto scrollbar-thin"
        >
          {#each project.tech_stack as skill}
            <div
              class=" hover:cursor-default flex-none rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-sm lg:text-base text-white transition-colors hover:bg-white/10 whitespace-nowrap"
            >
              {skill}
            </div>
          {/each}
        </div>

        <div class="flex items-center lg:text-xl mt-5">
          <h2 class="text-white/80 font-bold">Notable features:</h2>
        </div>

        <div class="lg:grid lg:grid-cols-3 lg:gap-3 mt-3 flex flex-col gap-4">
          {#each project.features as feature}
            <div
              class=" hover:cursor-default flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-center text-sm lg:text-base text-white transition-colors hover:bg-white/10"
            >
              {feature}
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
    class="hover:cursor-pointer self-center border mb-4 lg:mb-10 border-white rounded-xl lg:py-2 lg:px-4 py-1 px-3 hover:border-red-500 hover:text-red-500 duration-300 text-white"
    onclick={() => {
      onclose();
    }}
  >
    Close
  </button>
</div>
