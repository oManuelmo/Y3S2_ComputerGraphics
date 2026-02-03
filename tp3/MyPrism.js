import {CGFobject} from '../lib/CGF.js';
/**
 * MyPrism
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyPrism extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [];

        //Counter-clockwise reference of vertices
        this.indices = [];

        this.normals = [];

        const angle = (2 * Math.PI) / this.slices;
        const stackHeight = 1 / this.stacks;
        let index = 0;

        for (let i = 0; i < this.slices; i++) {
            const x1 = Math.cos(i*angle);
            const y1 = Math.sin(i*angle);
            const x2 = Math.cos((i+1)*angle);
            const y2 = Math.sin((i+1)*angle);

            const normalX = Math.cos((i + 0.5) * angle);
            const normalY = Math.sin((i + 0.5) * angle);

            for (let j = 0; j < this.stacks; j++) {
                const z1 = j * stackHeight;
                const z2 = (j + 1) * stackHeight;

                this.vertices.push(
                    x1, y1, z1, x2, y2, z1,
                    x1, y1, z2, x2, y2, z2
                )

                this.indices.push(
                    index + 2, index, index + 1,
                    index + 1, index + 3, index + 2
                )

                this.normals.push(
                    normalX, normalY, 0, normalX, normalY, 0,
                    normalX, normalY, 0, normalX, normalY, 0
                )

                index += 4;
            }

        //The defined indices (and corresponding vertices)
        //will be read in groups of three to draw triangles
        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
        }
    }
}