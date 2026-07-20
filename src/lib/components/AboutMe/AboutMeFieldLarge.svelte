<script lang="ts">
  import Me from "$lib/assets/images/me.png";
  import AboutIcon from "$lib/assets/icons/info-circle.svg";
  import Book_Icon from "$lib/assets/icons/book-solid.svg";
  import LinkedIn from "$lib/assets/icons/linkedin-svgrepo-com.svg";
  import Cv_Icon from "$lib/assets/icons/cv.png";
  import Cv_Pdf from "$lib/assets/pdf/Simon Potocnak - CV.pdf";
  import GitHub from "$lib/assets/icons/github-colour.png";
  let hovered = $state(false);

  let born_year = 2003;
  let current_year = new Date().getFullYear();
  let age = $derived(current_year - born_year);
</script>

<div class="w-full flex items-center">
  <div class="flex w-1/3 justify-center items-center">
    <div
      class="lg:h-140 lg:mt-0 lg:w-100 h-120 w-80 flex flex-col items-center"
    >
      <div class=" flex flex-col items-start h-full w-full">
        <h1 class="text-2xl lg:text-4xl text-white">About Me</h1>
        <span class=" mb-1 text-slate-50/35"> Hover/click for more info</span>

        <div
          class="  h-full w-full transition-transform duration-500 transform-3d"
        >
          <div
            class="absolute inset-0 p-1 flex items-center justify-center rounded-t-xl rounded-b-none bg-slate-100 backface-hidden"
          >
            <img
              alt="me"
              class="rounded-t-xl rounded-b-none w-full h-full"
              src={Me}
            />
          </div>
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

  <div
    class="w-2/3 text-2xl text-left text-white h-full flex flex-col justify-center"
  >
    <img alt="icon" src={AboutIcon} class=" w-10 h-10" />
    <div class="p-4">
      <div class=" w-full flex flex-col shadow-2xs">
        <p>My name is Simon and I am {age} years old from Slovakia</p>

        <p>
          I am software developer in fields of computer graphics using Vulkan
          API and C++
        </p>

        <p>
          In my free time I like to play guitar, tinker with raspberry PI, go to
          gym or read.
        </p>
      </div>
    </div>
    <img alt="icon" src={Book_Icon} class="w-10 h-10" />
    <div class="p-4 text-left">
      <div class="w-full flex flex-col shadow-2xs">
        <p>
          I have recieved my Bachelors degree in software engineering from HZ
          University and I am currently doing my masters in computer graphics at
          Breda University
        </p>
      </div>
    </div>
  </div>
</div>
