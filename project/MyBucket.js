import { CGFobject, CGFappearance, CGFtexture } from '../lib/CGF.js';
import { MyTexturedUnitCube } from './MyTexturedUnitCube.js';
import { MyCylinder } from './MyCylinder.js';

/**
 * MyBucket
 * 
 * Represents a 3D metallic bucket composed of walls, bottom, optional ropes, and optionally water.
 * Includes dynamic features like rope toggling, water filling, and temporary bottom removal (for effects like water draining).
 * 
 * @constructor
 * @param {CGFscene} scene - The scene this object belongs to.
 * @param {number} width - Width of the bucket.
 * @param {number} depth - Depth of the bucket.
 * @param {number} height - Height of the bucket.
 * @param {number} thickness - Thickness of the bucket walls and bottom.
 */
export class MyBucket extends CGFobject {
    constructor(scene, width = 1, depth = 0.8, height = 1, thickness = 0.05) {
        super(scene);
        Object.assign(this, { scene, width, depth, height, thickness});

        this.sides = new MyTexturedUnitCube(scene);
        this.ropes = Array.from({ length: 5 }, () => new MyCylinder(scene, 12, 1));
        this.showRopes = true;
        this.hasWater = false;
        this.showBottom = true;
        this.initMaterials();
    }

    initMaterials() {
        this.metalMaterial = new CGFappearance(this.scene);
        this.metalMaterial.setAmbient(0.3, 0.3, 0.3, 1);
        this.metalMaterial.setDiffuse(0.8, 0.8, 0.8, 1);
        this.metalMaterial.setSpecular(0.9, 0.9, 0.9, 1);
        this.metalMaterial.setShininess(120);
        
        this.ropeMaterial = new CGFappearance(this.scene);
        this.ropeMaterial.setAmbient(0.4, 0.3, 0.1, 1);
        this.ropeMaterial.setDiffuse(0.7, 0.5, 0.2, 1);
        this.ropeMaterial.setSpecular(0.1, 0.1, 0.1, 1);
        this.ropeMaterial.setShininess(10);

        this.waterTexture = new CGFtexture(this.scene, "textures/waterTex.jpg");
        this.waterMaterial = new CGFappearance(this.scene);
        this.waterMaterial.setAmbient(0.4, 0.8, 0.8, 1);
        this.waterMaterial.setDiffuse(0.2, 0.4, 0.8, 1);
        this.waterMaterial.setSpecular(0.6, 0.6, 0.8, 1);
        this.waterMaterial.setShininess(120);
        this.waterMaterial.setTexture(this.waterTexture);
        this.waterMaterial.setTextureWrap('REPEAT', 'REPEAT');
    }

    displayBucket() {
        // bottom
        if (this.showBottom) {
            this.displayWall(0, -this.height/2 + this.thickness/2, 0, this.width, this.thickness, this.depth);
        }

        // walls
        const walls = [
            [0, 0, this.depth/2 - this.thickness/2, this.width, this.height, this.thickness], // front
            [0, 0, -this.depth/2 + this.thickness/2, this.width, this.height, this.thickness], // back
            [-this.width/2 + this.thickness/2, 0, 0, this.thickness, this.height, this.depth], // left
            [this.width/2 - this.thickness/2, 0, 0, this.thickness, this.height, this.depth]   // right
        ];
        walls.forEach(w => this.displayWall(...w));
    }

    displayWall(x, y, z, scaleX, scaleY, scaleZ) {
        this.scene.pushMatrix();
        this.scene.translate(x, y, z);
        this.scene.scale(scaleX, scaleY, scaleZ);
        this.metalMaterial.apply();
        this.sides.display();
        this.scene.popMatrix();
    }

    displayRopes() {
        const ropeRadius = 0.02;
        const hookHeight = this.height * 0.8;
        const connectionPoint = [0, this.height/2 + hookHeight, 0];
        
        const corners = [
            [this.width/2 - this.thickness, this.height/2, this.depth/2 - this.thickness],
            [-this.width/2 + this.thickness, this.height/2, this.depth/2 - this.thickness],
            [this.width/2 - this.thickness, this.height/2, -this.depth/2 + this.thickness],
            [-this.width/2 + this.thickness, this.height/2, -this.depth/2 + this.thickness]
        ];

        this.ropeMaterial.apply();

        // diagonal ropes (4)
        for (let i = 0; i < 4; i++) {
            const [x1, y1, z1] = corners[i];
            const [x2, y2, z2] = connectionPoint;
            
            const dx = x2 - x1;
            const dy = y2 - y1;
            const dz = z2 - z1;
            const length = Math.sqrt(dx*dx + dy*dy + dz*dz);
            
            this.scene.pushMatrix();
            this.scene.translate((x1+x2)/2, (y1+y2)/2, (z1+z2)/2);
            
            if (length > 0.0001) {
                const angle = Math.acos(dy/length);
                const axis = [dz, 0, -dx];
                const axisLength = Math.sqrt(axis[0]**2 + axis[2]**2);
                if (axisLength > 0.0001) {
                    this.scene.rotate(angle, axis[0]/axisLength, 0, axis[2]/axisLength);
                }
            }
            
            this.scene.scale(ropeRadius, length/2, ropeRadius); 
            this.ropes[i].display();
            this.scene.popMatrix();
        }

        // vertical rope (5th)
        const verticalLength = this.height * 1;
        this.scene.pushMatrix();
        this.scene.translate(connectionPoint[0], connectionPoint[1] + verticalLength/2, connectionPoint[2]);
        this.scene.scale(ropeRadius, verticalLength/2, ropeRadius);
        this.ropes[4].display();
        this.scene.popMatrix();
    }

    displayWater() {
        this.scene.pushMatrix();
        
        const waterBottom = -this.height / 2 + this.thickness + 0.02;
        const waterTopClearance = 0.07;
        const waterHeight = this.height - this.thickness - waterTopClearance;

        this.scene.translate(0, waterBottom + waterHeight / 2, 0);

        this.scene.scale(
            this.width * 0.9,
            waterHeight / 1.5,
            this.depth * 0.9
        );

        this.waterMaterial.apply();
        this.sides.display();

        this.scene.popMatrix();
    }


    display() {
        this.scene.pushMatrix();
        this.displayBucket();

        if (this.showRopes) {
            this.displayRopes();
        }

        if (this.hasWater) {
            this.displayWater();
        }

        this.scene.popMatrix();
    }

    toggleRopes() {
        this.showRopes = !this.showRopes;
    }

    fill() {
        this.hasWater = true;
    }

    empty() {
        this.hasWater = false;
    }

    dropBottomTemporarily(duration = 500) {
        this.showBottom = false;
        setTimeout(() => {
            this.showBottom = true;
        }, duration);
    }


}