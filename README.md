# Portfolio v2

## Atmosphere

The title pages uses Eric Bruneton's atmospheric scattering model implemented into the the three.js by [shotamatsuda](https://www.npmjs.com/~shotamatsuda).

The atmosphere is rendered into the separate frame buffer and depth-masked onto the scene render. My only issue with this implementation was that camera was moved into the atmospheric coordinate system which caused it to be positioned redicously far away from the world origin. This caused floating point errors and the rest of the geometry was not rendered properly, even some post processing effects did not work quite as i would like.

For this reason
