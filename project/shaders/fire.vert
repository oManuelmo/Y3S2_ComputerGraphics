attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

uniform float time;

varying vec2 vTexCoord;

void main(void) {
    float bend = 0.05 * sin(time * 3.0 + aVertexPosition.y * 6.0);
    float verticalFlameFlicker = 0.15 * sin(time * 5.0 + aVertexPosition.x * 8.0);

    vec3 displaced = aVertexPosition;

    displaced.x += bend * aVertexPosition.y;

    displaced.y += verticalFlameFlicker * aVertexPosition.y;

    vec2 animatedTexCoord = aTextureCoord;

    animatedTexCoord.y += 0.2 * time;
    animatedTexCoord.x += 0.01 * sin(time * 3.0 + aVertexPosition.y * 10.0); 

    vTexCoord = animatedTexCoord;

    gl_Position = uPMatrix * uMVMatrix * vec4(displaced, 1.0);
}
