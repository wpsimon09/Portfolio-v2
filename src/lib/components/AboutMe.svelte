<script>
  import AboutMeField from "./AboutMe/AboutMeField.svelte";
  import AboutMeFieldLarge from "./AboutMe/AboutMeFieldLarge.svelte";
  import ProjectsSection from "./ProjectsSection.svelte";
</script>

<div class=" h-screen w-screen">
  <div
    class="lg:hidden flex mt-10 flex-col items-center justify-center w-full lg:w-1/3 lg:items-center h-full"
  >
    <AboutMeField />
  </div>
  <div class="hidden lg:flex items-center w-full h-full">
    <AboutMeFieldLarge />
  </div>
</div>
