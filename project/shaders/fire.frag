#ifdef GL_ES
precision mediump float;
#endif

varying vec2 vTexCoord;

uniform sampler2D uSampler;

void main(void) {
    vec4 texColor = texture2D(uSampler, vTexCoord);
    gl_FragColor = texColor;
}
