<script lang="ts">
  import Projects from "$lib/assets/data/projects.json";
  import type { ProjectData } from "$lib/globals.js";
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

<div class="flex flex-col items-center h-full w-full lg:w-2/3">
  <div class="lg:px-0 px-7 w-full felx flex-col">
    <h1 class="text-2xl lg:text-7xl self-start text-white mt-40">Blog</h1>
    <p class="text-xl lg:text-3xl text-white/60">Nothing here yet :)</p>
  </div>
</div>
