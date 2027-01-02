---
title: CLAS overview pt.1
description: This post covers most of what I have managed to learn about CLAS. In the first part, I am going to focus on explaining what CLAS is and what its advantages are, and in part 2, I will try to provide a simple overview of how to implement it in Vulkan.
date: 2026-07-23
published: true
tags:
  - Vulkan
  - Clas
  - Ray tracing
---

Hello, this is a smaller deep dive into the cluster level acceleration structure, or CLAS for short. Everything written here is in the context of real-time ray tracing and the Vulkan API. In the Vulkan the extension is called `VK_NV_cluster_acceleration_structure` and as of time of writing it is only available on the NVIDIA hardware.

As with everything this topic is much larger and clas is only one of the parts that makes RTX Mega geometry possible.

Thank you!

## Why does CLAS exist?

When hardware ray tracing was first introduced, we relied on algorithms implemented in the GPU driver to build the acceleration structure. It works by giving the driver information about our meshes in the form of a bottom-level acceleration structure (BLAS). A BLAS is built per mesh in the scene, so it contains that mesh's vertices, usually as triangles. We also needed a way to tell the driver where to place and orient those BLASes in the world, so we had to create a top-level acceleration structure (TLAS) for this purpose.

For static scenes this was not a problem, since the whole process could be done in advance or split across frames, and usually not every piece of geometry in the scene needed to take part in the acceleration structure build. In dynamic scenes, especially those with rigid motion, the **acceleration structure becomes invalid**. We could, of course, rebuild it from scratch, but that has its shortcomings (more on that later). There is a better and, more importantly, faster way. We can simply update one or both of the two acceleration structures. When triangles move or deform, we can update the affected BLAS, and when the position of a model as a whole changes, we can simply update the TLAS. This update operation is called a _refit_.

However, when the topology of the underlying geometry changes, refitting the acceleration structure is no longer an option. Technically it is still possible, but the bounding volumes that enclose parts of the geometry would overlap a lot, which would result in slow ray traversal. In even worse scenarios, the leaf nodes might reference primitives that no longer exist. In those cases we are forced to rebuild the acceleration structure from the ground up. Depending on the scene, this can be quite an issue, because rebuilding the acceleration structure can take a lot of time. For example, in my tests, rebuilding the acceleration structure for a scene that contained 14 million triangles took a staggering 50 ms on my RTX 4050. This is because, when building the acceleration structure, the builder algorithm in the driver has to go over all the triangles in the scene, order them spatially, and enclose them in bounding boxes. How this is done is out of scope here, but you can have a look at [this blog post series](https://jacco.ompf2.com/2022/04/13/how-to-build-a-bvh-part-1-basics/), which goes over how acceleration structures are built.

But what if we are forced to rebuild the acceleration structure every frame? Well, we can, but we would no longer be in the realm of real-time rendering. This situation most commonly happens when we are dealing with procedurally generated geometry, such as in fluid simulation rendering, volume data rendering, or dynamic tessellation. Because the topology of the geometry keeps changing in those cases, a full rebuild is our only option. What would really help in these scenarios is a partial rebuild of the BLAS, where only the parts of the mesh that changed are rebuilt and the rest is simply refitted. Unfortunately, a BLAS can only be rebuilt as a whole. So even when only a small part of the mesh has changed, we have to rebuild the entire BLAS from the ground up, including all the parts that did not change at all.

## Hello CLAS

To make rebuilding faster, a new acceleration structure was proposed, called the cluster level acceleration structure (CLAS). The whole point of CLAS is to help the driver build the acceleration structure by providing it with spatially coherent **geometry clusters**. Until now, we just threw triangles at the driver and let it do its work. A nice way to think about it is to imagine that you have a huge pile of minerals (ruby, sapphire, etc.), and you want to sort them by color into smaller piles and then arrange those piles in the order of the colors of the rainbow. If the piles were already made, arranging them would be much faster than making the piles first and arranging them afterwards. This is one of the reasons why building with clusters is faster. The driver already gets organized triangles and can perform various operations at the cluster level. Also, note that the driver still gets the BLAS and TLAS combo, with the difference that BLASes now **reference clusters** of the mesh instead of raw triangles. This is called a clustered bottom level acceleration structure, or C-BLAS for short.

Since clusters are now only referenced by the C-BLAS, we can finally perform partial rebuilds, that is, rebuild only the affected parts of the mesh in the form of clusters. When something in the scene changes, we only have to rebuild the affected CLASes and then rebuild the C-BLAS, which is cheap because it only works with the bounds of the clusters rather than with individual triangles. All the clusters that did not change are left as they are and simply referenced again by the new C-BLAS.

Another advantage of using the CLAS + C-BLAS combo is that the building all of the CLASes and C-BLASes is happening at once indirectly via the `vkCmdBuildClusterAccelerationStructureIndirectNV`, which means that build arguments live on the GPU and something like a compute shader can be in charge of filling in the buffers serving as parameters for the acceleration structure build. This means that no round trips to the CPU are required, what is required instead is proper synchronization via pipeline barres or semaphores.

> To generate clusters you can use [meshoptimizer](https://meshoptimizer.org/v1.html)'s `meshopt_buildMeshletsSpatial` function which is crafted to maximite the quality of the spatial splits to limit the bounding box overlap

## When to use clusters

Now that we understand what C-BLAS is and why it is faster, it is important to note that clusters do not completely replace the classic BLAS and TLAS approach.

When scenes are static, it is usually better **not to use** CLAS + C-BLAS, since a BLAS may provide better tracing performance, assuming both are built with the `FAST_TRACE` flag. Even if a scene is dynamic, the classic approach is sometimes preferable. This stems from the fact that CLAS and C-BLAS do **not support the refit operation**, unlike the classic BLAS and TLAS. For this reason, when the scene is dynamic but the motion is rigid, it is again much more efficient to simply refit the acceleration structure instead of doing a full rebuild.

On the other hand, the power of CLASes comes from the fact that their rebuild performance and memory consumption are much better. If we take a look at the graph below, which shows the build time of the full acceleration structure as the triangle count grows, we can see that using C-BLAS is much faster than using BLAS. It also makes real-time dynamic tessellation possible.

![Build time](/blog/clas/build-time-with-triangle-count.png "Comparison of the build time between using C-BLAS and BLAS")

## Memory considerations and mantissa drops

Okay, using C-BLAS + CLAS is much faster at building the acceleration structure, but what about the memory footprint? This section is going to explore the memory consumption of both approaches.

A BLAS keeps its own copy of the triangle data, and the driver stores the vertices in its own hardware-specific format, so there isn't much room for compression of any kind. As a result, the acceleration structure is about one to three times larger than the scene data on its own. On top of that, with dynamic scenes we usually can't afford to compact the acceleration structure, so it ends up using even more memory, in most cases around 50% more. And techniques like level of detail need a separate BLAS for each LOD level, which means copying the triangles for every level. With CLASes, however, C-BLASes only reference the clusters instead of copying them. Which makes it possible to reference different LOD level clusters within the same BLAS making Nanite style continuous level of detail possible in ray tracing.

Furthermore, clusters also make memory much more predictable. Since every cluster has a fixed upper limit of triangles and vertices, we know the largest possible size of every CLAS ahead of time. We still have to allocate for the worst case, but this worst case is much tighter than with a classic BLAS, and if we need to, we can ask the driver to compute the exact size of each CLAS on the GPU before building it.

To further reduce memory consumption, the Vulkan API gives us the option to drop mantissa bits of the vertex positions in local space. Let's consider a single vertex position component stored in `float32` format, which has 23 mantissa bits (**note that for simplicity, I won't list all the bits in the example**).

Okay, so let's say that our single floating-point position value looks like this in bits.

```
[0]  [0][0][1]  [0][0][0][0][0][0][0][0][0][1][1][0][1]
sign exponent   mantissa
```

Through the API, we can say that we want to truncate the last two bits. The result will look like this.

```
[0]  [0][0][1]  [0][0][0][0][0][0][0][0][0][1][1] | [0][0]
sign exponent   mantissa
```

The last two bits were cut away, so when we access them, we get zero. This also means that the driver does not have to store them.

Let's look at another example. As mentioned, `float32` has 23 mantissa bits. Say we cut `12` of them, and this time let's see what happens to the number it represents.

| Original   | Truncated  | Error (original − truncated) |
| ---------- | ---------- | ---------------------------- |
| 1.370000   | 1.369629   | ~0.0004                      |
| 12.370000  | 12.367188  | ~0.003                       |
| 300.370000 | 300.250000 | ~0.12                        |

Hm, that is strange. The larger the number, the higher the error. Why is that? Well, we can imagine that dropping mantissa bits is like snapping the position to an imaginary grid. The step length, or how big the cells are, is calculated as `pow(2, exponent - 23 + N)`, where `N` is the number of bits we want to drop, in our case 12. So the further away we are from the origin, the bigger the exponent, which results in a bigger grid step. And since the grid step is larger, the snapping is more aggressive. So it makes sense to choose the number of bits to drop based on the largest local vertex position. The next table shows the grid steps on for the given mantissa drops.

| Original   | Truncated  | Error (original − truncated) | Grid step |
| ---------- | ---------- | ---------------------------- | --------- |
| 1.370000   | 1.369629   | ~0.0004                      | ~0.0005   |
| 12.370000  | 12.367188  | ~0.003                       | ~0.004    |
| 300.370000 | 300.250000 | ~0.12                        | 0.125     |

When you are not sure which number to select, you can calculate it from what you know about your scene. You will need the `exponent` of the largest vertex position and a maximum step size you are willing to accept (`s`), good starting point can be 0.125, in other words, how aggressive the snapping is allowed to be. Then plug those values into the equation below, which is just the grid step size calculation rearranged.

```
N = floor(log2(s)) + 23 - exponent
```

We can see this snapping in the picture below as well. On the very left, not a single mantissa bit was dropped. As we move to the right, I have dropped `12`, `20` and `23` bits respectively. We can see that the bunny starts to look "voxelized" due to snapping the positions to the imaginary grid.

![Showcase of the snapping](/blog/clas/grid-snap.png "On the left, all mantissa bits are present, and on the right, all 23 mantissa bits were dropped")

## Getting the clusters

I said that in this post I won't go into much detail about using the API itself. However, this time I will make an exception to show how clusters are stored in a buffer and how we index this buffer. First, take a look at the picture below.

![Memory layout of the cluster buffer](/blog/clas/memory.png "How clusters are stored in the buffer")

Note that the picture shows our own index buffer, not the CLAS itself. The CLAS is built by the driver in its own format and we cannot read from it. The buffer is also a single flat array, and the rows are only there to show which triangles belong to which cluster. Since clusters can have a different number of triangles, we store where each cluster starts in the `clusterTriangleOffset` buffer. We create this buffer ourselves on the CPU when we split the mesh into clusters. `ClusterID()` returns the ID **we assigned to the cluster** when building the CLAS, so if we set it to the cluster's index, we can use it directly to look up that offset.

## Properties of a cluster

Using clusters has some limitations. The most important one is that the number of triangles and vertices a cluster can contain is limited. This limit depends on the driver and can be found in `VkPhysicalDeviceClusterAccelerationStructurePropertiesNV`. On my hardware, the largest cluster we can create has 256 triangles and 256 vertices.

```cpp
VkPhysicalDeviceClusterAccelerationStructurePropertiesNV::maxTrianglesPerCluster
VkPhysicalDeviceClusterAccelerationStructurePropertiesNV::maxVerticesPerCluster
```

Furthermore, when it comes to managing the memory of the clusters, `VkPhysicalDeviceClusterAccelerationStructurePropertiesNV` dictates the alignments of both the scratch buffer and the actual AS buffers, which we need to adhere to. Here is the list of them. The names should be fairly self-explanatory.

```cpp
VkPhysicalDeviceClusterAccelerationStructurePropertiesNV::clusterScratchByteAlignment
VkPhysicalDeviceClusterAccelerationStructurePropertiesNV::clusterByteAlignment
VkPhysicalDeviceClusterAccelerationStructurePropertiesNV::clusterTemplateByteAlignment // cluster templates will be discussed shortly
VkPhysicalDeviceClusterAccelerationStructurePropertiesNV::clusterBottomLevelByteAlignment
VkPhysicalDeviceClusterAccelerationStructurePropertiesNV::clusterTemplateBoundsByteAlignment
VkPhysicalDeviceClusterAccelerationStructurePropertiesNV::maxClusterGeometryIndex
```

### Size tradeoff

A single cluster with more triangles is of course bigger, but the mesh as a whole has the same number of triangles no matter how we split it. What changes is the number of clusters. Every cluster comes with a small fixed cost, like its header and bounding box, and vertices on the border between two clusters have to be stored in both. So if we split the mesh into fewer, bigger clusters with more triangles each, we pay that cost fewer times and the whole mesh takes up less memory. The downside is that clusters with more triangles usually cover a larger area, so their bounding boxes are looser, and rays end up testing more triangles, which makes tracing slower.

Lastly the lower limit can be as low as 1 triangle. However, according to meshoptimizer's documentation, it is best to generate clusters with a lower limit of ideally `max_limit / 4`, but no larger than `max_limit / 2`. In practice, clusters with 64 triangles and 64 vertices are a good starting point and should offer a balanced tradeoff between tracing performance and memory consumption.

## Cluster templates

Since neither CLASes nor C-BLASes support the refit operation, the same extension offers another way to speed up the build, called cluster templates. A cluster template, as the name suggests, is a blueprint for a cluster. It fixes the cluster's topology, in other words how the triangles are connected and in what order they are stored. What is not fixed are the vertex positions, which we only provide when we create a cluster from the template. This is demonstrated in the image below. The clusters have their own vertex positions and ultimately a different shape, but if we were to look at the underlying triangles and how they are connected, nothing would change.

![cluster templates](/blog/clas/clustertemaplates.png "Figure showing how clusters are instantiated form the cluster template, while they look completely different than the template they follow the same topology as the template")

In practice we build a template for every cluster of a mesh only once, during the clustering step. When we have to rebuild the acceleration structure because that mesh is animated or deformed, we instantiate its clusters from the templates with the new vertex positions instead of building each cluster from scratch. Since a template already does as much of the work as possible without knowing the final positions, instantiating is much faster than a full build.

This makes templates a great fit for meshes whose topology stays the same and only the vertices move. When the topology is generated or changes at runtime, we can still use templates, but only if the generated triangles always follow one of a known set of patterns. For example, in the [dynamic tessellation sample](https://github.com/nvpro-samples/vk_tessellated_clusters) a template is precomputed for each entry in the subdivision lookup table, and when the surface is tessellated, new clusters are instantiated from those templates.

Finally, since when our scene is using purely clusters we know exactly the size of the acceleration structure ahead of time and we can allocate it exactly instead of thinking of worst possible allocations.

## Conclusion

When real-time ray tracing became possible with the introduction of RT hardware, one of the biggest bottlenecks was rebuilding the acceleration structures. This bottleneck has been reduced quite a lot with the introduction of cluster level acceleration structures into the Vulkan API. Instead of working with a triangle soup, the driver works with patches of geometry called clusters, which makes building the acceleration structure much faster. Since clusters have a fixed upper limit, the worst-case allocations are also much tighter, and the API lets us reduce memory even further by dropping mantissa bits of the vertex positions. To make rebuilding the acceleration structure faster still, we can use cluster templates, which let us instantiate clusters that share the template's topology instead of building each of them from scratch. However, CLASes are not a silver bullet, and we should not use them for static scenes or scenes with only rigid motion, where refits are much faster. While this extension is currently only available on NVIDIA hardware, I hope this will not be the case in the near future.

So to conclude this blog post I have one last graph that compares build time of different approaches of building the acceleration structure showcasing the strength of the new extension. In the measurements i have use `FAST_TRACE` flags where possible.

![allbuildapproaches](/blog/clas/all-compared.png "Comparison of the build time over multiple strategies of building the acceleration structure")

## References

[vk_animated_clusters sample](https://github.com/nvpro-samples/vk_animated_clusters)

[vk_tessellated_clusters sample](https://github.com/nvpro-samples/vk_tessellated_clusters)

[vk_lod_clusters sample](https://github.com/nvpro-samples/vk_lod_clusters)

[Ray Tracing with Clusters and Partitions, GPC 2026 talk](https://graphicsprogrammingconference.com/archive/2026/#ray-tracing-with-clusters-and-partitions)

[Towards Fully Ray-Traced Games: Addressing System-Level Challenges (Holger Gruen, Intel)](https://www.highperformancegraphics.org/slides20/monday_gruen.pdf)

[meshoptimizer docs](https://meshoptimizer.org/)

[VK_NV_cluster_acceleration_structure proposal](https://docs.vulkan.org/features/latest/features/proposals/VK_NV_cluster_acceleration_structure.html)
