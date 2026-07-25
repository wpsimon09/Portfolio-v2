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

<div class="flex flex-col items-center w-full lg:w-2/3 lg:h-screen">
  <div class="flex flex-col lg:px-0 px-7 w-full h-full">
    <h1 class="text-2xl lg:text-7xl text-white mt-40">Blogs</h1>
    <p class="text-white/50">Click to read full blog post</p>
    <div
      class="mt-4 lg:grid lg:grid-cols-2 gap-5 lg:px-7 lg:py-6
             flex flex-col items-center overflow-y-auto mb-4 w-full"
    >
      {#each blogs as blog}
        <BlogPost {OnClick} {blog} />
      {/each}
    </div>
  </div>
</div>
