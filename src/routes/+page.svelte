<script lang="ts">
  import AboutMe from "$lib/components/AboutMe.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import ProjectsSection from "$lib/components/ProjectsSection.svelte";
  import Title from "$lib/components/Title.svelte";
  import TopBar from "$lib/components/TopBar/TopBar.svelte";
</script>

<main>
  <section class="relative min-h-dvh snap-start">
    <Title />
  </section>

  <section class="min-h-dvh snap-start">
    <AboutMe />
  </section>

  <section class="lg:hidden block min-h-dvh snap-start">
    <ProjectsSection />
  </section>

  <footer class="">
    <Footer />
  </footer>
</main>
