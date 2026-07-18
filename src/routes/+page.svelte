<script lang="ts">
  import AboutMe from "$lib/components/AboutMe.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import ProjectsSection from "$lib/components/ProjectsSection.svelte";
  import Title from "$lib/components/Title.svelte";
  import TopBar from "$lib/components/TopBar/TopBar.svelte";
</script>

<div class="min-h-dvh bg-zinc-900">
  <main>
    <section class="relative min-h-dvh snap-start">
      <TopBar />
      <Title />
    </section>

    <section class="min-h-dvh w-full snap-start flex">
      <AboutMe />
    </section>

    <section class="min-h-dvh snap-start">
      <ProjectsSection />
    </section>

    <footer class="min-h-dvh snap-start">
      <Footer />
    </footer>
  </main>
</div>
