<script lang="ts">
  import Projects from "$lib/assets/data/projects.json";
  import type { ProjectData } from "$lib/globals.js";
  import { draw, fade, fly, scale, slide } from "svelte/transition";
  import BlogPost from "./Blog/BlogPost.svelte";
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

  let { blogs, OnClick } = $props();
</script>

<div class="flex flex-col items-center h-full w-full lg:w-2/3">
  <div class="lg:px-0 px-7 w-full felx flex-col">
    <h1 class="text-2xl lg:text-7xl self-start text-white mt-40">Blogs</h1>

    <div
      class="lg:grid lg:grid-cols-2 lg:grid-flow-row mt-4 flex flex-col items-center"
    >
      {#each blogs as blog}
        <BlogPost {OnClick} {blog} />
      {/each}
    </div>
  </div>
</div>
