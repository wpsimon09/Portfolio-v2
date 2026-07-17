<script lang="ts">
  import Me from "$lib/assets/images/me.png";

  let hovered = $state(false);

  let born_year = 2003;
  let current_year = new Date().getFullYear();
  let age = $derived(current_year - born_year);
</script>

<div class="h-140 w-100 perspective-1000px">
  <button
    class="relative ml-20 flex flex-col items-start h-full w-full"
    onmouseenter={() => (hovered = true)}
    onmouseleave={() => (hovered = false)}
  >
    <h1 class="text-4xl text-white">About Me</h1>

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
        class="absolute w-full inset-0 flex flex-col items-center rounded-xl bg-slate-100 border-slate-800 border text-black transform-[rotateY(180deg)] backface-hidden"
      >
        <div class="w-full flex flex-col items-start p-3">
          <h2 class="text-slate-800 text-2xl justify-self-start">
            Personal info:
          </h2>
          <div class="w-1/2 h-0.5 bg-black/30"></div>
          <p>My name is Simon and I am {age} years old</p>
          <p>I am computer graphics developer efficient wih C++ and Vulkan</p>
        </div>
      </div>
    </div>
  </button>
</div>
