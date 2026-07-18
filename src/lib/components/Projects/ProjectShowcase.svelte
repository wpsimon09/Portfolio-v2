<script lang="ts">
  import Projects from "$lib/assets/data/projects.json";
  import ProjectCard from "./ProjectCard.svelte";
</script>

<div class="flex flex-col items-center h-full">
  <h1 class="text-2xl lg:text-4xl self-start text-white">Projects</h1>
  <span class=" mb-1 text-slate-50/35 self-start">
    Click on project to show more info</span
  >

  <div class="grid lg:grid-cols-4 grid-cols-3 gap-6">
    {#each Projects as project}
      <ProjectCard />
    {/each}
  </div>
</div>
