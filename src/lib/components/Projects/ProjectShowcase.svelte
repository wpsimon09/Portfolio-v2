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
    currentProject = project;
  }

  function OnCloseProject() {
    currentProject = null;
  }
</script>

<div class="flex flex-col items-center justify-self-center mt-20 h-full w-2/3">
  <h1 class="text-2xl lg:text-4xl self-start text-white">Projects</h1>
  <span class=" mb-1 text-slate-50/35 self-start">
    Click on project to show more info</span
  >

  <div class="grid lg:grid-cols-4 grid-cols-2 w-full gap-10">
    {#each p_casted as project}
      <div class="flex flex-col w-full items-center">
        <ProjectCard
          {project}
          onShowMore={() => {
            OnShowProject(project);
          }}
        />
        <p class="lg:hidden flex text-sm text-white/60">{project.title}</p>
      </div>
    {/each}
  </div>
</div>
{#if currentProject != null}
  <div
    transition:fade
    class="absolute z-50 h-screen w-screen bg-white/30 backdrop-blur-md"
  ></div>
  <div
    transition:fly
    class="absolute inset-0 z-50 flex items-center justify-center p-6"
  >
    <ProjectInfo project={currentProject} onclose={OnCloseProject} />
  </div>
{/if}
