<script lang="ts">
  import Me from "$lib/assets/images/me.png";
  import AboutIcon from "$lib/assets/icons/info-circle.svg";
  import Book_Icon from "$lib/assets/icons/book-solid.svg";
  import LinkedIn from "$lib/assets/icons/linkedin-svgrepo-com.svg";
  import Cv_Icon from "$lib/assets/icons/cv.png";
  import Cv_Pdf from "$lib/assets/pdf/Simon Potocnak - CV.pdf";
  import GitHub from "$lib/assets/icons/github-colour.png";
  import { onMount } from "svelte";
  import { AboutMe } from "$lib";
  let hovered = $state(false);

  let born_year = 2003;
  let current_year = new Date().getFullYear();
  let age = $derived(current_year - born_year);

  onMount(() => {
    let aboutMe = new AboutMe();
    aboutMe.Run().then(() => {
      //portfolio.Stop();
    });
  });
</script>

<div class=" flex items-center h-full justify-center">
  <div class="flex justify-center items-center">
    <div class="w-1/3 h-full flex flex-col items-center">
      <canvas id="about-me-canvas" class="w-full h-full bg-red-50"> </canvas>
    </div>

    <div
      class="w-1/3 gap-2 ml-20 text-2xl text-left text-slate-100 flex flex-col justify-center"
    >
      <h1 class="text-6xl text-white">About Me</h1>
      <div class="flex flex-col h-full justify-between">
        <div class="w-full flex flex-col shadow-2xs">
          <p>My name is Simon and I am {age} years old from Slovakia</p>

          <p>
            I am software developer in fields of computer graphics using Vulkan
            API and C++
          </p>

          <p>
            In my free time I like to play guitar, tinker with raspberry PI, go
            to gym or read.
          </p>
        </div>
      </div>
      <div class="text-left">
        <div class="w-full flex flex-col shadow-2xs">
          <p>
            I have recieved my Bachelors degree in software engineering from HZ
            University and I am currently doing my masters in computer graphics
            at Breda University
          </p>
        </div>
      </div>
      <div
        class="flex flex-row items-center w-full justify-between p-4 bg-slate-100 rounded-b-xl"
      >
        <a href="https://www.linkedin.com/in/simonpotocnak/" target="_blank">
          <img
            alt="linkedin"
            src={LinkedIn}
            class="w-10 h-10 hover:grayscale duration-300"
          />
        </a>
        <a href={Cv_Pdf} target="_blank">
          <img
            alt="cv"
            src={Cv_Icon}
            class="w-10 h-10 hover:grayscale duration-300"
          />
        </a>
        <a href="https://github.com/wpsimon09" target="_blank">
          <img
            alt="github"
            src={GitHub}
            class="w-10 h-10 hover:grayscale duration-300"
          />
        </a>
      </div>
    </div>
  </div>
</div>
