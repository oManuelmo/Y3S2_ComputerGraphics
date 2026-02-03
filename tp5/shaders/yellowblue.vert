attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;
uniform float normScale;

varying vec4 vertexCoords;
uniform float timeFactor;

void main() {
    float translationX = normScale *0.1* sin(timeFactor);
    gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition + vec3(translationX, 0.0, 0.0), 1.0);
    
    vertexCoords = gl_Position;
}