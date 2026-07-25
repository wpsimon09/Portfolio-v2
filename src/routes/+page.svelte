<script lang="ts">
  import AboutMe from "$lib/components/AboutMe.svelte";
  import Blog from "$lib/components/Blog.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import ProjectsSection from "$lib/components/ProjectsSection.svelte";
  import Title from "$lib/components/Title.svelte";
  import TopBar from "$lib/components/TopBar/TopBar.svelte";
  import { page } from "$app/state";
  import { replaceState } from "$app/navigation";

  console.log("Nothing to see here, have a nice day :D");
  let { data } = $props();

  let isTitleVisible = $state(true);

  function DispatchUrlChanged() {
    window.dispatchEvent(new CustomEvent("blog-opened"));
  }

  function observeSection(node: HTMLElement) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (node.id === "Title") {
          isTitleVisible = entry.isIntersecting;
        }

        if (!entry.isIntersecting) return;

        const url = new URL(page.url);
        url.hash = node.id;

        if (window.location.hash !== url.hash) {
          replaceState(url, page.state);
          window.dispatchEvent(new CustomEvent("urlchange"));
        }
      },
      {
        threshold: 0.55,
      },
    );

    observer.observe(node);

    return {
      destroy() {
        observer.disconnect();
      },
    };
  }
</script>

<main class="snap-none lg:snap-y lg:snap-mandatory">
  <section
    use:observeSection
    id="Title"
    class="hidden lg:block min-h-dvh lg:snap-start"
  >
    <Title isVisible={isTitleVisible} />
  </section>

  <section
    use:observeSection
    id="About"
    class="lg:min-h-dvh lg:h-screen lg:snap-start"
  >
    <AboutMe />
  </section>

  <section
    use:observeSection
    id="Projects"
    class="min-h-dvh flex flex-col items-center justify-center lg:snap-start"
  >
    <ProjectsSection />
  </section>

  <section
    use:observeSection
    id="Blog"
    class="min-h-dvh w-full flex flex-col items-center lg:snap-start"
  >
    <Blog
      OnClick={() => {
        DispatchUrlChanged();
      }}
      blogs={data.posts}
    />
  </section>

  <footer>
    <Footer />
  </footer>
</main>
