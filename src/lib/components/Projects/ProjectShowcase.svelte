<script lang="ts">
  import Projects from "$lib/assets/data/projects.json";
  import type { ProjectData } from "$lib/globals";
  import ProjectCard from "./ProjectCard.svelte";
  import ProjectInfo from "./ProjectInfo.svelte";
  import { draw, scale, slide } from "svelte/transition";
  const p_unknown = Projects as unknown;
  const p_casted = p_unknown as ProjectData[];
  let currentProject: null | ProjectData = $state(null);
  function OnShowProject(project: ProjectData) {
    console.log(project);
    currentProject = project;
  }

  function OnCloseProject() {
    currentProject = null;
  }

  console.log(p_casted);
</script>

<div class="relative flex flex-col items-center h-full">
  <h1 class="text-2xl lg:text-4xl self-start text-white">Projects</h1>
  <span class=" mb-1 text-slate-50/35 self-start">
    Click on project to show more info</span
  >

  <div class=" grid lg:grid-cols-4 grid-cols-3 gap-6">
    {#each p_casted as project}
      <ProjectCard
        {project}
        onShowMore={() => {
          OnShowProject(project);
        }}
      />
    {/each}
    {#if currentProject != null}
      <div transition:slide class="absolute h-full w-full">
        <ProjectInfo
          project={currentProject}
          onclose={() => {
            OnCloseProject();
          }}
        />
      </div>
    {/if}
  </div>
</div>
