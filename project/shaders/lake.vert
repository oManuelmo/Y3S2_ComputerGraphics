precision mediump float;

attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;
uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float time;

varying vec2 vTexCoord;

void main(void) {
    // Pass through original position
    gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition, 1.0);
    
    // Only modify texture coordinates
    vTexCoord = aTextureCoord + vec2(
        0.01 * sin(time + aVertexPosition.x * 2.0), 
        0.01 * cos(time + aVertexPosition.z * 2.0)
    );
}