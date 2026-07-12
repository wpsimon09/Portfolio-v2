// shader code to sample transmittance texture based on the sun`s direction

//=======================================================================
// Helper functions
//=======================================================================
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
  const float radiusBottom = 6360.0;
  const float radiusTop = 6460.0;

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

//=======================================================================
// Main function
// NOTE: Assumes that the transmittance texture is called "transmittance"
//=======================================================================
vec3 GetTransmittance() {
  vec3 worldPosInAtmosphere = worldPosition * 10.0 + vec3(0.0, 6360.0, 0.0);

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