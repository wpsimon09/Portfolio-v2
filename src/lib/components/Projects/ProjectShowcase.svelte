<script lang="ts">
  import Projects from "$lib/assets/data/projects.json";
  import type { ProjectData } from "$lib/globals";
  import ProjectCard from "./ProjectCard.svelte";
  import ProjectInfo from "./ProjectInfo.svelte";
  import { draw, fade, fly, scale, slide } from "svelte/transition";
  const p_unknown = Projects as unknown;
  const p_casted = p_unknown as ProjectData[];
  let currentProject: null | ProjectData = $state(null);
  function OnShowProject(project: ProjectData) {
    document.body.style.overflow = "hidden";
    currentProject = project;
  }

  function OnCloseProject() {
    document.body.style.overflow = "";
    currentProject = null;
  }
</script>

<div
  class="lg:mt-0 mt-20 flex flex-col items-center justify-self-center w-full lg:w-2/3"
>
  <div class="lg:px-0 px-7 w-full felx flex-col">
    <h1 class="text-2xl lg:text-4xl self-start text-white">My work</h1>
    <span class="mb-1 text-slate-50/35 self-start">
      Click/hover on project to show more info</span
    >
  </div>

  <div
    class="
    grid grid-cols-2 gap-2
    lg:grid-flow-col lg:grid-rows-2 lg:grid-cols-none
    lg:auto-cols-[minmax(280px,1fr)]
    lg:gap-4 lg:overflow-x-auto
    w-full
  "
  >
    {#each p_casted as project}
      <div class="flex flex-col w-full items-center gap-4">
        <ProjectCard {project} onShowMore={() => OnShowProject(project)} />
      </div>
    {/each}
  </div>
</div>
{#if currentProject !== null}
  <div
    transition:fade
    class="fixed inset-0 z-50 bg-white/30 backdrop-blur-md"
  ></div>

  <div
    transition:fly
    class="fixed inset-0 z-51 flex items-center justify-center overflow-y-auto p-2 lg:p-6"
  >
    <ProjectInfo project={currentProject} onclose={OnCloseProject} />
  </div>
{/if}
