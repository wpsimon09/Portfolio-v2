<script>
  import AboutMeField from "./AboutMe/AboutMeField.svelte";
  import ProjectsSection from "./ProjectsSection.svelte";
</script>

<div class="flex items-center justify-center h-screen w-screen">
  <div
    class="flex mt-10 flex-col items-center justify-center w-full lg:w-1/3 lg:items-start h-full"
  >
    <AboutMeField />
  </div>
  <div
    class="lg:flex lg:items-center lg:justify-center hidden w-full h-screen border border-l-slate-400/20"
  >
    <ProjectsSection />
  </div>
</div>
