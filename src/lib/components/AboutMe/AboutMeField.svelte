<script lang="ts">
  import Me from "$lib/assets/images/me.png";
  import Bonfire from "$lib/assets/icons/bonfire.svg";
  import Book_Icon from "$lib/assets/icons/book-solid.svg";
  import LinkedIn from "$lib/assets/icons/linkedin-svgrepo-com.svg";
  import Cv_Icon from "$lib/assets/icons/cv-file-interface-symbol-svgrepo-com.svg";
  import Cv_Pdf from "$lib/assets/pdf/Simon Potocnak - CV.pdf";
  import GitHub from "$lib/assets/icons/github-142-svgrepo-com.svg";
  let hovered = $state(false);

  let born_year = 2003;
  let current_year = new Date().getFullYear();
  let age = $derived(current_year - born_year);
</script>

<div
  class="lg:h-140 lg:mt-0 lg:w-100 h-120 w-80 perspective-1000px flex flex-col items-center"
>
  <button
    class="lg:ml-20 flex flex-col items-start h-full w-full"
    onmouseenter={() => (hovered = true)}
    onmouseleave={() => (hovered = false)}
    onclick={() => {
      hovered = !hovered;
    }}
  >
    <h1 class="text-2xl lg:text-4xl text-white">About Me</h1>
    <span class="blok lg:hidden text-slate-50/35">
      Hover/click for more info</span
    >

    <div
      class="relative h-full w-full transition-transform duration-500 transform-3d"
      style:transform={hovered ? "rotateY(180deg)" : "rotateY(0deg)"}
    >
      <div
        class="absolute inset-0 p-1 flex items-center justify-center rounded-xl bg-slate-100 backface-hidden"
      >
        <img alt="me" class="rounded-xl w-full h-full" src={Me} />
      </div>

      <div
        class="absolute w-full inset-0 flex flex-col p-3 items-center rounded-xl bg-slate-100 border-slate-800 border text-black transform-[rotateY(180deg)] backface-hidden overflow-y-auto"
      >
        <img alt="icon" src={Bonfire} class=" w-10 h-10" />
        <div class="p-4 text-left">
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
          </div>
        </div>
        <img alt="icon" src={Book_Icon} class="w-10 h-10" />
        <div class="p-4 text-left">
          <div class="w-full flex flex-col shadow-2xs">
            <p>
              I have recieved my Bachelors degree in software engineering from
              HZ University and I am currently doing my masters in computer
              graphics at Breda University
            </p>
          </div>
        </div>

        <div class="flex flex-row items-center w-full gap-5 p-4">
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
              class="w-10 h-10 hover:p-1 duration-300"
            />
          </a>
          <a href="https://github.com/wpsimon09" target="_blank">
            <img
              alt="cv"
              src={GitHub}
              class="w-10 h-10 hover:p-1 duration-300"
            />
          </a>
        </div>
      </div>
    </div>
    <span class="lg:blok hidden text-slate-50/35">
      Hover/click for more info</span
    >
  </button>
</div>
