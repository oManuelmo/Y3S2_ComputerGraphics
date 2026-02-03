import {CGFobject} from '../lib/CGF.js';
/**
* MyCone
* @constructor
 * @param scene - Reference to MyScene object
 * @param slices - number of divisions around the Y axis
 * @param stacks - number of divisions along the Y axis
*/
export class MyCone extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];
    
        const alphaAng = 2 * Math.PI / this.slices;
    
        // Base Vertices
        this.vertices.push(0, 0, 0);
        this.normals.push(0, -1, 0);
        this.texCoords.push(0.5, 0.5);
    
        for (let i = 0; i <= this.slices; i++) {
            const ang = i * alphaAng;
            const x = Math.cos(ang);
            const z = -Math.sin(ang);
            
            this.vertices.push(x, 0, z);
            this.normals.push(0, -1, 0);
            // Base texture coordinates (circular mapping)
            this.texCoords.push(
                0.5 + 0.5 * x, // u
                0.5 + 0.5 * z  // v
            );
        }
    
        // Side Vertices
        for (let s = 0; s <= this.stacks; s++) {
            const y = s / this.stacks; 
            const radius = 1 - y;    
    
            for (let i = 0; i <= this.slices; i++) {
                const ang = i * alphaAng;
                const x = radius * Math.cos(ang);
                const z = -radius * Math.sin(ang);
                
                this.vertices.push(x, y, z);
                
                // Inclined normals (pointing outwards)
                const normalLength = Math.sqrt(Math.cos(ang)**2 + Math.sin(ang)**2 + 1);
                this.normals.push(
                    Math.cos(ang) / normalLength,
                    1 / normalLength,
                    -Math.sin(ang) / normalLength
                );
                
                // Texcoords - cylindrical mapping
                this.texCoords.push(
                    i / this.slices,
                    1 - y            
                );
            }
        }
    
        // Apex Vertex
        const apexIdx = (this.slices + 2) + (this.stacks + 1) * (this.slices + 1);
        this.vertices.push(0, 1, 0);
        this.normals.push(0, 1, 0);
        this.texCoords.push(0.5, 0);
    
        // Create side faces with proper unwrapped texture mapping
        for (let i = 1; i <= this.slices; i++) {
            this.indices.push(0, i, (i % this.slices) + 1);
        }
    
        // Indices for side faces
        for (let s = 0; s < this.stacks; s++) {
            const stackStart = 1 + this.slices + 1 + s * (this.slices + 1);
            
            for (let i = 0; i < this.slices; i++) {
                const current = stackStart + i;
                const next = stackStart + ((i + 1) % (this.slices + 1));
                const above = current + this.slices + 1;
                const aboveNext = next + this.slices + 1;
                
                // two triangles per face quad
                this.indices.push(current, next, above);
                this.indices.push(next, aboveNext, above);
            }
        }
    
        // Top Indices connecting to apex
        const topStart = 1 + this.slices + 1 + this.stacks * (this.slices + 1);
        for (let i = 0; i < this.slices; i++) {
            this.indices.push(
                topStart + i,
                topStart + ((i + 1) % (this.slices + 1)),
                apexIdx
            );
        }
    
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }


    /**
     * Called when user interacts with GUI to change object's complexity.
     * @param {integer} complexity - changes number of slices
     */
    updateBuffers(complexity){
        this.slices = 3 + Math.round(9 * complexity);
        this.initBuffers();
        this.initNormalVizBuffers();
    }
}