<script lang="ts">
  import Me from "$lib/assets/images/me.png";
  import AboutIcon from "$lib/assets/icons/info-circle.svg";
  import Book_Icon from "$lib/assets/icons/book-solid.svg";
  import LinkedIn from "$lib/assets/icons/linkedin-svgrepo-com.svg";
  import Cv_Icon from "$lib/assets/icons/cv.png";
  import Cv_Pdf from "$lib/assets/pdf/Simon Potocnak - CV.pdf";
  import GitHub from "$lib/assets/icons/github-142-svgrepo-com.svg";
  import { onMount } from "svelte";
  import { AboutMe } from "$lib";
  let hovered = $state(false);

  let born_year = 2003;
  let current_year = new Date().getFullYear();
  let age = $derived(current_year - born_year);

  let isLoading = $state(true);
  onMount(() => {
    let destroyed = false;
    const aboutMe = new AboutMe();

    aboutMe
      .Run()
      .then(() => {
        if (!destroyed) isLoading = false;
      })
      .catch((error) => {
        if (!destroyed) console.error(error);
      });

    return () => {
      destroyed = true;
      aboutMe.Destroy();
    };
  });

  class Social {
    public name: string;
    public img: string;
    public url: string;

    constructor(name: string, img: string, url: string) {
      this.name = name;
      this.img = img;
      this.url = url;
    }
  }

  let socials = new Array<Social>();

  socials.push(
    new Social(
      "LinkedIn",
      LinkedIn,
      "https://www.linkedin.com/in/simonpotocnak/",
    ),
  );
  socials.push(new Social("GitHub", GitHub, "https://github.com/wpsimon09"));
  socials.push(new Social("Resume", Cv_Icon, Cv_Pdf));
</script>

<div
  class="lg:px-10 flex flex-col lg:flex-row items-center w-full h-full justify-center"
>
  <div class="lg:flex lg:flex-row flex-col items-center w-full">
    <div
      class="relative lg:p-10 p-2 lg:w-1/3 w-full flex flex-col items-center"
    >
      {#if isLoading}
        <div
          class="absolute text-white w-full h-full flex items-center justify-center gap-5"
        >
          <div
            class="h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-white"
          ></div>
          Loading...
        </div>
      {/if}
      <canvas
        id="about-me-canvas"
        class="rounded-xl h-100 lg:h-150 w-full hover:cursor-pointer"
      >
      </canvas>
      <p class="text-lg text-white/40">Rotate Me :)</p>
    </div>
    <div class="lg:w-2/3 w-full flex items-center h-full justify-center">
      <div
        class="lg:text-2xl text-md flex flex-col w-full lg:px-4 px-5 lg:w-2/3"
      >
        <h1
          class="lg:text-6xl text-xl font-bold bg-linear-to-r transition text-white"
        >
          About Me
        </h1>
        <div class="mt-3 flex text-white/85 flex-col gap-4">
          <p>My name is Simon, and I am a software developer.</p>

          <p>
            I received my bachelor's degree in Software Engineering from HZ
            University, and I am currently pursuing a master's degree in
            Computer Graphics at Breda University of Applied Sciences.
          </p>

          <p>
            I specialize in computer graphics using C++ and the Vulkan API. In
            my free time, I enjoy playing the guitar, experimenting with
            Raspberry Pi projects, going to the gym, and reading.
          </p>
        </div>
        <h1
          class="lg:text-3xl mt-4 text-xl font-bold bg-linear-to-r text-white hover:cursor-default duration-700 bg-clip-text text-transparent"
        >
          More info
        </h1>
        <div class="mt-4 ml-2 flex items-center gap-10">
          {#each socials as social}
            <div
              class="lg:w-15 lg:h-15 h-10 w-10 hover:scale-110 duration-150 flex flex-col items-center"
            >
              <a href={social.url} target="_blank">
                <img alt={social.name} src={social.img} />
              </a>
              <p class="text-white text-sm">
                {social.name}
              </p>
            </div>
          {/each}
        </div>
      </div>
    </div>
  </div>
</div>
