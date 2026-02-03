import {CGFobject} from '../lib/CGF.js';
/**
* MyPyramid
* @constructor
 * @param scene - Reference to MyScene object
 * @param slices - number of divisions around the Y axis
 * @param stacks - number of divisions along the Y axis
*/
export class MyPyramid extends CGFobject {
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
    
        var ang = 0;
        var alphaAng = 2*Math.PI/this.slices;
    
        // Create sides of the pyramid
        for(var i = 0; i < this.slices; i++){
            var sa = Math.sin(ang);
            var saa = Math.sin(ang+alphaAng);
            var ca = Math.cos(ang);
            var caa = Math.cos(ang+alphaAng);
    
            // Vertices: apex (top), current bottom, next bottom
            this.vertices.push(0,1,0);  // apex
            this.vertices.push(ca, 0, -sa);
            this.vertices.push(caa, 0, -saa);
    
            // triangle normal computed by cross product of two edges
            var normal= [
                saa-sa,
                ca*saa-sa*caa,
                caa-ca
            ];
    
            // normalization
            var nsize=Math.sqrt(
                normal[0]*normal[0]+
                normal[1]*normal[1]+
                normal[2]*normal[2]
            );
            normal[0]/=nsize;
            normal[1]/=nsize;
            normal[2]/=nsize;
            
            // push normal once for each vertex of this triangle
            this.normals.push(...normal);
            this.normals.push(...normal);
            this.normals.push(...normal);
            
            // Texture coordinates for the side triangle
            if (ang < Math.PI) {
                // Front faces - uniform mapping
                this.texCoords.push(
                    0.5, 1,               // Apex
                    i/this.slices, 0,     // Current bottom vertex
                    (i+1)/this.slices, 0  // Next bottom vertex
                );
            } else {
                // Back faces - adjusted mapping to prevent stretching
                var backAdjust = 0.2; // Adjustment factor for back faces
                this.texCoords.push(
                    0.5, 1, 
                    i/this.slices + backAdjust, 0, 
                    (i+1)/this.slices - backAdjust, 0
                );
            }
    
            // Triangle indices for the side
            this.indices.push(0 + 3*i, 1 + 3*i, 2 + 3*i);
            
            ang += alphaAng;
        }
    
        // Create base of the pyramid
        const baseCenterIndex = this.vertices.length / 3;
        this.vertices.push(0, 0, 0); // Center of base
        
        // Base normal (facing downward)
        this.normals.push(0, -1, 0);
        
        // Texture coordinate for base center
        this.texCoords.push(0.5, 0.5);
        
        ang = 0;
        const baseVerticesStart = baseCenterIndex + 1;
        
        for (var i = 0; i < this.slices; i++) {
            var sa = Math.sin(ang);
            var ca = Math.cos(ang);
            
            // Bottom vertices (reusing the side bottom vertices would be better, but we'll create new ones for clarity)
            this.vertices.push(ca, 0, -sa);
            this.normals.push(0, -1, 0); // All base normals point down
            
            // Texture coordinates for base vertices - arranged in a circle
            this.texCoords.push(
                0.5 + 0.5 * ca,  // x ranges from 0 to 1
                0.5 + 0.5 * sa   // y ranges from 0 to 1
            );
            
            ang += alphaAng;
        }
        
        // Create base triangles
        for (var i = 0; i < this.slices; i++) {
            const nexti = (i + 1) % this.slices;
            this.indices.push(
                baseCenterIndex,
                baseVerticesStart + nexti,  // Note the order is reversed for correct face orientation
                baseVerticesStart + i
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
        this.slices = 3 + Math.round(9 * complexity); //complexity varies 0-1, so slices varies 3-12

        // reinitialize buffers
        this.initBuffers();
        this.initNormalVizBuffers();
    }
}