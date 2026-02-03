#version 300 es
precision mediump float;

out vec4 fragColor;
uniform float uIntensity;
uniform float uTime;

void main() {
    vec3 baseColor = vec3(1.0, 1.0, 0.0);

    float shaderPulse = 0.7 + 0.3 * sin(uTime * 3.0);

    float finalIntensity = uIntensity * shaderPulse;

    fragColor = vec4(baseColor * finalIntensity, 1.0);

    if (finalIntensity > 0.6) {
        float glow = smoothstep(0.6, 1.0, finalIntensity);
        fragColor.rgb += vec3(0.3, 0.3, 0.0) * glow;
    }
}