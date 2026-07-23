---
title: New portfolio
description: This post briefly goes over how was the title page implemented as i thin it might bring some value. If you are on phone, the title page consists of god rays, atmospheric scattering and reflective ocean all in the web browser thanks to the three.js.
date: 2026-07-23
published: true
tags:
  - three.js
  - Rendering
  - Computer graphics
  - Atmosphere
---

# Atmosphere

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

In order to sample the transmitance map we have to convert height of the amtosphere oberver in the world and zenith (cosine of the agnle between horizon and the sun) since those are the parameters required to sample the transmitance texture. Once we have those we can sample the transmitance texture T and multiply the results with the light irradiance.

Here are the `glsl` helper function to do that

```glsl
/*
Code from
*/
float SafeSqrt(float a) { return sqrt(max(a, 0.0)); }

float ClampDistance(float d) { return max(d, 0.0); }

float ClampRadius(float bottom, float top, float r) {
    return clamp(r, bottom, top);
}

float DistanceToTopAtmosphereBoundary(float radiusTop, float r, float mu) {
    float discriminant = r * r * (mu * mu - 1.0) + radiusTop * radiusTop;

    return ClampDistance(-r * mu + SafeSqrt(discriminant));
}

float GetTextureCoordFromUnitRange(float x, int textureSize) {
    return 0.5 / float(textureSize) + x * (1.0 - 1.0 / float(textureSize));
}

/**
Based on the sun directions retrieve the correct UV coordinates to sample the
precomputed transmittance texture
*/
vec2 GetTransmittanceTextureUvFromRMu(vec2 transmittanceWH, float r, float mu) {
    const float radiusBottom = 6360.0; // from core to the surface
    const float radiusTop = 6460.0; // from surface to the "end" of the atmosphere

    // Keep the radius inside the valid atmosphere range.
    r = ClampRadius(radiusBottom, radiusTop, r);
    mu = clamp(mu, -1.0, 1.0);

    float H = SafeSqrt(radiusTop * radiusTop - radiusBottom * radiusBottom);

    float rho = SafeSqrt(r * r - radiusBottom * radiusBottom);

    float d = DistanceToTopAtmosphereBoundary(radiusTop, r, mu);

    float dMin = radiusTop - r;
    float dMax = rho + H;

    float xMu = (d - dMin) / max(dMax - dMin, 1e-6);
    float xR = rho / max(H, 1e-6);

    xMu = clamp(xMu, 0.0, 1.0);
    xR = clamp(xR, 0.0, 1.0);

    return vec2(GetTextureCoordFromUnitRange(xMu, int(transmittanceWH.x)),
            GetTextureCoordFromUnitRange(xR, int(transmittanceWH.y)));
}

vec3 GetTransmittance() {
    vec3 worldPosInAtmosphere =
    worldPosition.xyz * 10.0 + vec3(0.0, 6360.0, 0.0);

    float radius = length(worldPosInAtmosphere);

    if (radius <= 0.0) {
    return vec3(0.0);
    }

    vec3 upVector = worldPosInAtmosphere / radius;

    // This assumes sunDirection points from the sample toward the Sun.
    vec3 directionToSun = normalize(sunDirection);
    float mu = dot(directionToSun, upVector);

    ivec2 textureDimensions = textureSize(transmittance, 0);
    vec2 transmittanceWH = vec2(textureDimensions);

    vec2 transmittanceUv =
    GetTransmittanceTextureUvFromRMu(transmittanceWH, radius, mu);

    return texture(transmittance, transmittanceUv).rgb;
}
```

No we can multiple the final irradiance from the sun with the transmittance.

```glsl

vec3 T = GetTransmittance();

sunContribution *= T;
```
