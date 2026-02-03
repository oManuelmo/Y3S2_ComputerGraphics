import { CGFobject } from '../lib/CGF.js';

/**
 * MyCircle
 * @constructor
 * @param scene - Reference to MyScene object
 * @param slices - Number of divisions around the circumference
 * @param radius - Radius of the circle (default 1)
 */
export class MyCircle extends CGFobject {
    constructor(scene, slices, radius = 1) {
        super(scene);
        this.slices = slices;
        this.radius = radius;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];
        
        const angleIncrement = (2 * Math.PI) / this.slices;
        
        // Center vertex
        this.vertices.push(0, 0, 0);
        this.normals.push(0, 0, 1);
        this.texCoords.push(0.5, 0.5);
        
        // Generate vertices around the circumference
        for (let i = 0; i <= this.slices; i++) {
            const angle = i * angleIncrement;
            const x = Math.cos(angle) * this.radius;
            const y = Math.sin(angle) * this.radius;
            
            this.vertices.push(x, y, 0);
            this.normals.push(0, 0, 1);
            
            // Texture coordinates (radial mapping)
            this.texCoords.push(
                0.5 + 0.5 * Math.cos(angle),
                0.5 - 0.5 * Math.sin(angle)
            );
        }
        
        // Generate indices (triangle fan)
        for (let i = 1; i <= this.slices; i++) {
            this.indices.push(0, i, i + 1);
        }
        // Close the circle
        this.indices.push(0, this.slices, 1);
        
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    /**
     * Updates the texture coordinates
     * @param {number} length_s - Texture scale factor in S direction
     * @param {number} length_t - Texture scale factor in T direction
     */
    updateTexCoords(length_s, length_t) {
        // For a circle, you might want to adjust the texture scaling differently
        // This simple implementation scales the default coords
        const scaledTexCoords = [];
        for (let i = 0; i < this.texCoords.length; i += 2) {
            scaledTexCoords.push(this.texCoords[i] / length_s);
            scaledTexCoords.push(this.texCoords[i+1] / length_t);
        }
        this.texCoords = scaledTexCoords;
        this.updateTexCoordsGLBuffers();
    }

    display() {
        super.display();
    }
}