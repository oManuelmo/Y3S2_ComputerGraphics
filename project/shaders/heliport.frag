#version 300 es
precision mediump float;

in vec2 vTexCoord;
out vec4 fragColor;

uniform sampler2D uMainTexture;
uniform sampler2D uTransitionTexture;
uniform float uTransitionFactor;
uniform float uTime;

void main() {
    vec4 mainColor = texture(uMainTexture, vTexCoord);
    vec4 transitionColor = texture(uTransitionTexture, vTexCoord);
    fragColor = mix(mainColor, transitionColor, uTransitionFactor);
}