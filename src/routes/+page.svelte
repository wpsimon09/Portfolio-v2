<script lang="ts">
  import AboutMe from "$lib/components/AboutMe.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import ProjectsSection from "$lib/components/ProjectsSection.svelte";
  import Title from "$lib/components/Title.svelte";
  import TopBar from "$lib/components/TopBar/TopBar.svelte";
</script>

<main class="min-h-dvh snap-none lg:snap-y lg:snap-mandatory">
  <section class="relative min-h-dvh lg:snap-start">
    <Title />
  </section>

  <section class="min-h-dvh flex items-center lg:snap-start">
    <AboutMe />
  </section>

  <section
    class="min-h-dvh flex flex-col items-center justify-center lg:snap-start"
  >
    <ProjectsSection />
  </section>

  <footer>
    <Footer />
  </footer>
</main>
