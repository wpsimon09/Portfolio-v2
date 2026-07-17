<script lang="ts">
  import Portfolio from "$lib";
  import AboutMe from "$lib/components/AboutMe.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import ProjectsSection from "$lib/components/ProjectsSection.svelte";
  import Title from "$lib/components/Title.svelte";
  import TopBar from "$lib/components/TopBar/TopBar.svelte";
  import { onMount } from "svelte";
</script>

<div class="h-screen flex flex-col bg-zinc-900">
  <nav class="shrink-0">
    <TopBar />
  </nav>

  <main class="flex-1 overflow-y-auto snap-y snap-mandatory">
    <section class="h-full snap-start">
      <Title />
    </section>

    <section class="min-h-full snap-start">
      <AboutMe />
    </section>

    <section class="min-h-full snap-start">
      <ProjectsSection />
    </section>

    <footer class="min-h-full snap-start">
      <Footer />
    </footer>
  </main>
</div>
