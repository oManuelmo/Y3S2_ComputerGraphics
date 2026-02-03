import { CGFobject } from '../lib/CGF.js';

export class MyCylinder extends CGFobject {
    constructor(scene, slices, stacks, waveAmplitude = 0.2, waveFrequency = 2) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.waveAmplitude = waveAmplitude;
        this.waveFrequency = waveFrequency;
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];

        const angle = (2 * Math.PI) / this.slices;
        const stackHeight = 1 / this.stacks;

        for (let i = 0; i < this.slices; i++) {
            for (let j = 0; j <= this.stacks; j++) {
                const z = j * stackHeight;
                const x = Math.cos(i * angle);
                const y = Math.sin(i * angle);
                
                this.vertices.push(x, y, z);
                this.normals.push(x, y, 0);
            }
        }

        for (let i = 0; i < this.slices; i++) {
            let nextSlice = (i + 1) % this.slices;
            for (let j = 0; j < this.stacks; j++) {
                let current = i * (this.stacks + 1) + j;
                let next = nextSlice * (this.stacks + 1) + j;
                
                this.indices.push(
                    current, next, next + 1,
                    current, next + 1, current + 1
                );
            }

            
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
