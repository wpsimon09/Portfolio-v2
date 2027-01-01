---
title: CLAS pt.1
description: This post covers most of what I have managed to learn about CLAS. In the first part, I am going to focus on explaining what CLAS is and what its advantages are, and in part 2, I will try to provide a simple overview of how to implement it in Vulkan.
date: 2026-07-23
published: true
tags:
  - Vulkan
  - Clas
  - Ray tracing
---

# CLAS

Hello, this is a small deep dive into the cluster level acceleration structure, or CLAS for short. Everything written here is in the context of real-time ray tracing and the Vulkan API.

Thank you!

## Why does CLAS exist?

**TLDR**

> CLAS speeds up the acceleration structure build by giving the driver small clusters of triangles instead of a huge number of individual triangles.

---

When hardware ray tracing was first introduced, we relied on algorithms implemented in the GPU driver to build the acceleration structure. It worked, and still does, by giving the driver information about our meshes in the form of a bottom-level acceleration structure (BLAS). A BLAS is built per mesh in the scene, so it contains that mesh's vertices, usually as triangles. We also needed a way to tell the driver where to place those BLASes, so we had to create a top-level acceleration structure (TLAS).

For static scenes this was not a problem, since the whole process could be done in advance or split across frames, and usually not every piece of geometry in the scene needed to take part in the acceleration structure build. In dynamic scenes, especially those with rigid motion, the acceleration structure becomes invalid. We could, of course, rebuild it from scratch, but that has its shortcomings (more on that later). There is a better and, more importantly, faster way. We can simply update one or both of the two structures. When triangles move or deform, we can update the affected BLAS, and when the position of a model as a whole changes, we can simply update the TLAS.

However, when the topology of the underlying geometry changes, updating the acceleration structure is not an option. Technically it is still possible, but the bounding volumes that enclose parts of the geometry would overlap a lot, which would result in slow ray traversal. In those cases we are forced to rebuild the acceleration structure from the ground up. Depending on the scene, this can be quite an issue, because rebuilding the acceleration structure can take a lot of time. For example, in my tests, rebuilding the acceleration structure for a scene that contained 14 million triangles took a staggering 50 ms on my RTX 4050. This is because, when building the acceleration structure, the builder algorithm in the driver has to go over all the triangles in the scene, order them spatially, and enclose them in bounding boxes. How this is done is out of scope here, but you can have a look at [this blog post series](https://jacco.ompf2.com/2022/04/13/how-to-build-a-bvh-part-1-basics/), which goes over how BVHs are built.

But what if we are forced to rebuild the acceleration structure every frame? Well, we can, but we would no longer be in the realm of real-time rendering. This situation most commonly happens when we are dealing with procedurally generated geometry, such as fluids, or with dynamic tessellation. Because the topology of the geometry keeps changing in those cases, a full rebuild is our only option.

To make rebuilding faster, a new acceleration structure was proposed, called the cluster level acceleration structure (CLAS). The whole point of CLAS is to help the driver build the BVH by providing it with spatially coherent **geometry clusters**. Until now, we just threw triangles at the driver and let it do its work. A nice way to think about it is to imagine that you have a huge pile of minerals (ruby, sapphire, etc.), and you want to sort them by color into smaller piles and then arrange those piles in the order of the colors of the rainbow. If the piles were already made, arranging them would be much faster than making the piles first and arranging them afterwards. This is one of the reasons why building with clusters is faster. The driver already gets organized triangles and can perform various operations at the cluster level.

Oh, lastly, it is important to note that the driver still gets the BLAS and TLAS combo, with the difference that BLASes now **reference clusters** of the mesh instead of raw triangles. This is called a clustered bottom level acceleration structure, or C-BLAS for short.

## When to use clusters

**TLDR**

> When the scene is static or changes very rarely, using BLASes will provide better tracing performance. **Also, CLASes cannot be refitted.**

Now that we understand what CLAS is and why it is faster, it is important to note that clusters do not completely replace the classic BLAS and TLAS combo.

When scenes are static, it is usually better **not to use** CLAS, since a BLAS may provide better tracing performance, assuming both are built with the `FAST_TRACE` flag. Even if a scene is dynamic, the classic approach is sometimes preferable. This stems from the fact that CLAS does **not support the refit operation**, unlike the C-BLAS and TLAS. For this reason, when the scene is dynamic but the motion is rigid, it is again much more efficient to simply refit the BVH instead of doing a full rebuild. Therefore, it is always important to consider your scene and use the tool best suited for the job.

On the other hand, the power of CLASes comes from the fact that their rebuild performance and memory consumption are much better. If we take a look at the graph below, which shows the build time of the full acceleration structure as the triangle count grows, we can see that using C-BLAS is much faster than using BLAS. It also makes real-time dynamic tessellation possible.

## Memory considerations and mantissa drops

A BLAS keeps its own copy of the triangle data, and the driver stores the vertices in its own hardware-specific format, so there isn't much room for compression of any kind. As a result, the acceleration structure is about one to three times larger than the scene data on its own. On top of that, with dynamic scenes we usually can't afford to compact the acceleration structure, so it ends up using even more memory, in most cases around 50 percent more. And techniques like level of detail need a separate BLAS for each LOD level, which means copying the triangles for every level. With CLASes, however, C-BLASes only reference the clusters instead of copying them. It is also important to mention that larger clusters might consume less memory but will result in worse ray tracing performance. This trade-off will be discussed a bit later.

To improve memory usage further, the Vulkan API gives us the option to drop mantissa bits of the vertex positions in local space. Let's consider a single vertex position component stored in `float32` format, which has 23 mantissa bits (**note that for simplicity, I won't list all the bits in the example**).

Okay, so let's say that our single floating-point position value looks like this in bits.

```
[0]  [0][0][0]  [0][0][0][0][0][0][0][0][0][1][1][0][1]
sign exponent   mantissa
```

Through the API, we can say that we want to truncate the last two bits. The result will look like this.

```
[0]  [0][0][0]  [0][0][0][0][0][0][0][0][0][1][1] | [0][0]
sign exponent   mantissa
```

The last two bits were cut away, so when we access them, we get zero. This also means that the driver does not have to store them.

Let's look at another example. As mentioned, `float32` has 23 mantissa bits. Say we cut `12` of them, and this time let's see what happens to the number it represents.

| Original   | Truncated  | Error (original − truncated) |
| ---------- | ---------- | ---------------------------- |
| 1.370000   | 1.369629   | ~0.0004                      |
| 12.370000  | 12.367188  | ~0.003                       |
| 300.370000 | 300.250000 | ~0.12                        |

Hm, that is strange. The larger the number, the higher the error. Why is that? Well, we can imagine that dropping mantissa bits is like snapping the position to an imaginary grid. The step length, or how big the cells are, is calculated as `pow(2, exponent - 23 + N)`, where `N` is the number of bits we want to drop, in our case 12. So the further away we are from the origin, the bigger the exponent, which results in a bigger grid step. And since the grid step is larger, the snapping is more aggressive. So it makes sense to choose the number of bits to drop based on the largest local vertex position.

To summarize, cutting away mantissa bits of the vertex positions is like snapping them to a grid. We can see this in the picture below as well. On the very left, not a single mantissa bit was dropped. As we move to the right, I have dropped `12`, `20` and `23` bits respectively. We can see that the bunny starts to look "voxelized" due to snapping the positions to the imaginary grid.

![Showcase of the snapping](/blog/clas/grid-snap.png "On the left, all mantissa bits are present, and on the right, all 23 mantissa bits were dropped")

# Getting the clusters

I said that in this post I wouldn't go into much detail about using the API itself. However, this time I will make an exception to show how clusters are stored in a buffer and how we index this buffer. First, take a look at the picture below.

![Memory layout of the cluster buffer](/blog/clas/memory.png "How clusters are stored in the buffer")
