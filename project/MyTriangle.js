import { CGFobject } from '../lib/CGF.js';

/**
 * MyTriangle
 * @constructor
 * @param scene - Reference to MyScene object
 * @param divisions - Number of divisions of the triangle for animation purposes
 */
export class MyTriangle extends CGFobject {
    constructor(scene, divisions = 40) {
        super(scene);
        this.divisions = divisions;
        this.initBuffers();
    }

    lerpVec(a, b, t) {
        return [
            a[0] * (1 - t) + b[0] * t,
            a[1] * (1 - t) + b[1] * t,
            a[2] * (1 - t) + b[2] * t
        ];
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const A = [-1, 0, 0];  // left base
        const B = [1, 0, 0];   // right base
        const C = [0, 2, 0];   // top

        const rows = [];
        let index = 0;

        // Generate vertices row by row
        for (let i = 0; i <= this.divisions; i++) {
            const t = i / this.divisions;
            const left = this.lerpVec(A, C, t);
            const right = this.lerpVec(B, C, t);

            const row = [];

            for (let j = 0; j <= i; j++) {
                const s = i === 0 ? 0 : j / i;
                const pos = this.lerpVec(left, right, s);

                this.vertices.push(...pos);
                this.normals.push(0, 0, 1);
                this.texCoords.push((pos[0] + 1) / 2, 1 - (pos[1] / 2));

                row.push(index++);
            }

            rows.push(row);
        }

        // Generate triangle indices (front face)
        for (let i = 0; i < this.divisions; i++) {
            const currentRow = rows[i];
            const nextRow = rows[i + 1];

            for (let j = 0; j <= i; j++) {
                // Always create downward triangle (current -> next left -> next right)
                this.indices.push(currentRow[j], nextRow[j], nextRow[j + 1]);
                
                // Only create upward triangle if we're not at the first vertex in first row
                if (!(i === 0 && j === 0) && j < i) {
                    this.indices.push(currentRow[j], nextRow[j + 1], currentRow[j + 1]);
                }
            }
        }

        // Back face (duplicated geometry with inverted normals)
        const vertexCount = this.vertices.length / 3;
        for (let i = 0; i < vertexCount; i++) {
            this.vertices.push(
                this.vertices[i * 3], 
                this.vertices[i * 3 + 1], 
                this.vertices[i * 3 + 2]
            );
            this.normals.push(0, 0, -1);
            this.texCoords.push(
                this.texCoords[i * 2], 
                this.texCoords[i * 2 + 1]
            );
        }

        for (let i = 0; i < this.divisions; i++) {
            const currentRow = rows[i].map(v => v + vertexCount);
            const nextRow = rows[i + 1].map(v => v + vertexCount);

            for (let j = 0; j <= i; j++) {
                // Downward triangle (inverted)
                this.indices.push(nextRow[j + 1], nextRow[j], currentRow[j]);
                
                // Upward triangle (inverted) for all but first vertex in first row
                if (!(i === 0 && j === 0) && j < i) {
                    this.indices.push(currentRow[j + 1], nextRow[j + 1], currentRow[j]);
                }
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}