# Portfolio v2

## Atmosphere

The title pages uses Eric Bruneton's atmospheric scattering model implemented into the the three.js by [shotamatsuda](https://www.npmjs.com/~shotamatsuda).

The atmosphere is rendered as a post processing effect which is depthmasked with the rest of the scene to be visible in the world. My only issue with this implementation was that camera was moved into the atmospheric coordinate system which caused it to be positioned redicously far away from the world origin. This caused floating point errors and the rest of the geometry was not rendered properly, even some post processing effects did not work quite as i would like.

For this reason rendering is split into the two parts. First part renders the atmosphere using atmospheric camera which lives in the `ECEF` coordinate space and its layer is set to 1. This means that this camera will only render elements of hte scene that share the same layer id. For this reason `SkyMesh` full screen quad also received layer with number 1. Putting it all together we arrive at the code that looks like this.

```ts
// renders the scene geometry (layer 0)
const geometryPass = new RenderPass(this._scene, this._camera);
geometryPass.clear = true;
this._effectComposer.addPass(geometryPass);

// renders the atmosphere (layer 1)
const skyPass = new RenderPass(this._scene, atmosphere.GetAtmosphereCamera());
skyPass.clear = false;

this._effectComposer.addPass(skyPass);
```

Unfortunately I was not able to find an efficient and easy solution to incorporate the atmosphere into the SSR model of three.js in order to see it reflecting on the ocean.

## Ocean

The ocean is a custom version of the [Three.js Water](https://threejs.org/docs/#Water) module. It is basically the same with a difference that it accepts transmittance texture as one of the parameters which allows the irradiance of the sun to be attenuated based on its elevation and azimuth giving it red-ish look near horizon like in the real world.

In order to sample the transmitance map we have to convert sun`s direction into the elevation and
