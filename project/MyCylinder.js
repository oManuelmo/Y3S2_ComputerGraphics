import { CGFobject } from '../lib/CGF.js';

/**
 * MyCylinder
 * 
 * Represents a customizable 3D cylinder geometry with optional wave parameters for advanced shaders.
 * Generates vertex positions, normals, texture coordinates, and indices for both side surfaces and caps.
 * 
 * @constructor
 * @param {CGFscene} scene - The scene this object belongs to.
 * @param {number} slices - Number of vertical divisions (like slices of a cake).
 * @param {number} stacks - Number of horizontal divisions (like stack levels).
 * @param {number} waveAmplitude - Amplitude used for wave deformation (for use in shaders).
 * @param {number} waveFrequency - Frequency used for wave deformation (for use in shaders).
 */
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
        this.texCoords = [];

        const angle = (2 * Math.PI) / this.slices;
        const stackHeight = 1 / this.stacks;

        // Create side vertices and normals
        for (let i = 0; i <= this.slices; i++) {
            const currentAngle = i * angle;
            const cos = Math.cos(currentAngle);
            const sin = Math.sin(currentAngle);
            
            for (let j = 0; j <= this.stacks; j++) {
                const z = j * stackHeight;
                
                this.vertices.push(cos, sin, z);
                this.normals.push(cos, sin, 0);
                this.texCoords.push(i / this.slices, 1 - j / this.stacks);
            }
        }

        // Create side indices
        for (let i = 0; i < this.slices; i++) {
            for (let j = 0; j < this.stacks; j++) {
                const current = i * (this.stacks + 1) + j;
                const next = (i + 1) * (this.stacks + 1) + j;
                
                this.indices.push(
                    current, next, next + 1,
                    current, next + 1, current + 1
                );
            }
        }

        // Create bottom and top centers
        const bottomCenterIndex = this.vertices.length / 3;
        this.vertices.push(0, 0, 0);
        this.normals.push(0, 0, -1);
        this.texCoords.push(0.5, 0.5);

        const topCenterIndex = bottomCenterIndex + 1;
        this.vertices.push(0, 0, 1);
        this.normals.push(0, 0, 1);
        this.texCoords.push(0.5, 0.5);

        // Create bottom and top vertices
        const bottomVertices = [];
        const topVertices = [];
        
        for (let i = 0; i <= this.slices; i++) {
            const currentAngle = i * angle;
            const cos = Math.cos(currentAngle);
            const sin = Math.sin(currentAngle);
            
            // Bottom vertices
            this.vertices.push(cos, sin, 0);
            this.normals.push(0, 0, -1);
            this.texCoords.push(0.5 + 0.5 * cos, 0.5 + 0.5 * sin);
            bottomVertices.push(this.vertices.length / 3 - 1);
            
            // Top vertices
            this.vertices.push(cos, sin, 1);
            this.normals.push(0, 0, 1);
            this.texCoords.push(0.5 + 0.5 * cos, 0.5 + 0.5 * sin);
            topVertices.push(this.vertices.length / 3 - 1);
        }

        // Create bottom and top indices
        for (let i = 0; i < this.slices; i++) {
            // Bottom face
            this.indices.push(
                bottomVertices[i],
                bottomCenterIndex,
                bottomVertices[i + 1]
            );
            
            // Top face
            this.indices.push(
                topVertices[i + 1],
                topCenterIndex,
                topVertices[i]
            );
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}