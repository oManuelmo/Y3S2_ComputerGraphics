import { CGFobject } from '../lib/CGF.js';


/**
 * MySphere
 * @constructor
 * @param {CGFscene} scene - Reference to the CGFscene
 * @param {number} slices - Number of slices (longitudinal divisions)
 * @param {number} stacks - Number of stacks (latitudinal divisions)
 * @param {boolean} inverted - If true, normals are inverted (inside-out sphere)
 */
export class MySphere extends CGFobject {
    constructor(scene, slices, stacks, inverted = false) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.inverted = inverted;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.normals = [];
        this.indices = [];
        this.texCoords = [];

        const deltaAlpha = Math.PI / this.stacks;
        const deltaTheta = (2 * Math.PI) / this.slices;

        // North Pole (y = 1)
        this.vertices.push(0, 1, 0);
        this.normals.push(0, this.inverted ? -1 : 1, 0);
        this.texCoords.push(0.5, 0);

        // Intermediate stacks
        for (let stack = 1; stack < this.stacks; stack++) {
            const alpha = stack * deltaAlpha;
            const sinAlpha = Math.sin(alpha);
            const cosAlpha = Math.cos(alpha);

            for (let slice = 0; slice <= this.slices; slice++) {
                const theta = slice * deltaTheta;
                const sinTheta = Math.sin(theta);
                const cosTheta = Math.cos(theta);

                const x = sinAlpha * cosTheta;
                const y = cosAlpha;
                const z = sinAlpha * sinTheta;

                this.vertices.push(x, y, z);
                this.normals.push(
                    this.inverted ? -x : x,
                    this.inverted ? -y : y,
                    this.inverted ? -z : z
                );
                this.texCoords.push(
                    1 - (slice / this.slices),
                    stack / this.stacks
                );
            }
        }

        // South Pole (y = -1)
        this.vertices.push(0, -1, 0);
        this.normals.push(0, this.inverted ? 1 : -1, 0);
        this.texCoords.push(0.5, 1);

        // Indexes for the North Pole
        for (let slice = 0; slice < this.slices; slice++) {
            if (!this.inverted) {
                this.indices.push(
                    0,
                    (slice + 1) % (this.slices + 1) + 1,
                    slice + 1
                );
            } else {
                this.indices.push(
                    0,
                    slice + 1,
                    (slice + 1) % (this.slices + 1) + 1
                );
            }
        }

        // Indexes for the intermediate stacks
        for (let stack = 0; stack < this.stacks - 2; stack++) {
            const base1 = 1 + stack * (this.slices + 1);
            const base2 = base1 + this.slices + 1;

            for (let slice = 0; slice < this.slices; slice++) {
                const v1 = base1 + slice;
                const v2 = base1 + (slice + 1) % (this.slices + 1);
                const v3 = base2 + slice;
                const v4 = base2 + (slice + 1) % (this.slices + 1);

                if (!this.inverted) {
                    this.indices.push(v1, v2, v3);
                    this.indices.push(v3, v2, v4);
                } else {
                    this.indices.push(v2, v1, v3);
                    this.indices.push(v2, v3, v4);
                }
            }
        }

        // Indexes for the South Pole
        const southPoleIndex = this.vertices.length / 3 - 1;
        const lastRingStart = 1 + (this.stacks - 2) * (this.slices + 1);

        for (let slice = 0; slice < this.slices; slice++) {
            if (!this.inverted) {
                this.indices.push(
                    southPoleIndex,
                    lastRingStart + slice,
                    lastRingStart + (slice + 1) % (this.slices + 1)
                );
            } else {
                this.indices.push(
                    lastRingStart + (slice + 1) % (this.slices + 1),
                    lastRingStart + slice,
                    southPoleIndex
                );
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    setFillMode() {
        this.primitiveType = this.scene.gl.TRIANGLES;
    }

    setLineMode() {
        this.primitiveType = this.scene.gl.LINES;
    }
}