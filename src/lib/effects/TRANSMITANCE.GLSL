
vec2 GetTransmittanceTextureUvFromRMu(vec2 transmitanceWH, float height,
                                      float viewZenith) {
  float bottomRadius = 6360;
  float upperRadius = 6460;
}

vec3 worldPosInAtmosphere =
    fsIn.vertexData.fragPos * 10.0 + vec3(0.0, 6360.0, 0.0);

float height = length(worldPosInAtmosphere);
vec3 upVector = worldPosInAtmosphere / height;

// Depending on how your light direction is defined,
// you may need to negate it here.
float viewZenithAngle = dot(sunDirection, upVector);

vec2 transLutParams = vec2(height, viewZenithAngle);

// GLSL texture dimensions
ivec2 transmittanceTextureSize = textureSize(TransmittanceLUT, 0);
vec2 transmittanceTextureWH = vec2(transmittanceTextureSize);

vec2 transUv = GetTransmittanceTextureUvFromRMu(
    vec2(globalData.atmosphereParams.x, globalData.atmosphereParams.y),
    transmittanceTextureWH, height, viewZenithAngle);

vec3 transmittanceToSun = texture(TransmittanceLUT, transUv).rgb;

TransmittanceToSun = transmittanceToSun;