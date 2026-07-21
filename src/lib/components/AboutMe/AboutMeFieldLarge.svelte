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

<div class="px-10 flex items-center h-full w-full justify-center">
  <div class="flex items-center w-full h-full">
    <div class="h-2/3 p-10 w-1/3 flex flex-col items-center">
      <canvas
        id="about-me-canvas"
        class="rounded-xl border border-zinc-500 w-full h-full"
      >
      </canvas>
    </div>
    <div class="w-2/3 flex justify-center">
      <div class="flex flex-col w-2/3">
        <h1 class="text-6xl text-white">About me</h1>
        <div class="w-full flex text-3xl mt-4 text-slate-100">
          <div class=" text-left">
            <div class="w-full flex flex-col shadow-2xs">
              <p>My name is Simon and I am {age} years old from Slovakia</p>

              <p>
                I am software developer in fields of computer graphics using
                Vulkan API and C++
              </p>

              <p>
                In my free time I like to play guitar, tinker with raspberry PI,
                go to gym or read.
              </p>
              <div class="w-[80%] my-4 h-0.5 bg-white/13"></div>
              <p>
                I have recieved my Bachelors degree in software engineering from
                HZ University and I am currently doing my masters in computer
                graphics at Breda University
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
