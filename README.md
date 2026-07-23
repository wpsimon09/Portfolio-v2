# Portfolio v2

## Atmosphere

The title pages uses Eric Bruneton's atmospheric scattering model implemented into the the three.js by [shotamatsuda](https://www.npmjs.com/~shotamatsuda).

The atmosphere is rendered first as a post processing full screen pass onto which resides rest of the scene. My only issue with this implementation was that camera was moved into the atmospheric coordinate system which caused it to be positioned redicously far away from the world origin. This caused floating point errors and the rest of the geometry was not rendered properly, even some post processing effects did not work quite as i would like.

For this reason rendering is split into the two parts. First part renders the atmosphere using atmospheric camera which lives in the `ECEF` coordinate space and its layer is set to 1. This means that this camera will only render elements of hte scene that share the same layer id. For this reason `SkyMehs` full screen quad also received layer with number 1. Putting it all together we arrive at the code that looks like this.
