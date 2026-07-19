<script lang="ts">
  import Projects from "$lib/assets/data/projects.json";
  import type { ProjectData } from "$lib/globals";
  import ProjectCard from "./ProjectCard.svelte";

  const p_unknown = Projects as unknown;
  const p_casted = p_unknown as ProjectData[];

  function OnShowProject(project: ProjectData) {
    console.log(project);
  }

  console.log(p_casted);
</script>

<div class="flex flex-col items-center h-full">
  <h1 class="text-2xl lg:text-4xl self-start text-white">Projects</h1>
  <span class=" mb-1 text-slate-50/35 self-start">
    Click on project to show more info</span
  >

  <div class="grid lg:grid-cols-4 grid-cols-3 gap-6">
    {#each p_casted as project}
      <ProjectCard
        {project}
        onShowMore={() => {
          OnShowProject(project);
        }}
      />
    {/each}
  </div>
</div>
