import { CGFobject, CGFappearance, CGFshader } from '../lib/CGF.js';
import { MyTriangle } from './MyTriangle.js';

/**
 * MyFire
 * 
 * Creates an animated fire effect using triangle meshes and a custom shader.
 * Multiple flame instances are randomly placed within a specified area to simulate a campfire or firepit.
 * 
 * @constructor
 * @param {CGFscene} scene - Reference to the CGFscene
 * @param {number} areaWidth - Width of the fire area (x-axis)
 * @param {number} areaDepth - Depth of the fire area (z-axis)
 * @param {CGFtexture} textureFire - Texture used for the fire flames
 * @param {CGFshader} fireShader - Shader used to animate the fire effect
 */

export class MyFire extends CGFobject {
    constructor(scene, areaWidth = 10, areaDepth = 8, textureFire, fireShader) {
        super(scene);
        this.rows = 1 + Math.floor(Math.random() * 3);
        this.cols = 1 + Math.floor(Math.random() * 3);
        this.areaWidth = areaWidth;
        this.areaDepth = areaDepth;
        this.textureFire = textureFire;
        this.time = 0;
        this.flames = [];

        this.fireShader = fireShader;
        this.fireShader.setUniformsValues({ time: 0 });

        this.initMaterials();
        this.generateFire();
    }
    initMaterials() {
        this.fireMaterial = new CGFappearance(this.scene);
        this.fireMaterial.setAmbient(1.0, 0.5, 0.0, 1.0);
        this.fireMaterial.setDiffuse(1.0, 0.3, 0.0, 1.0);
        this.fireMaterial.setSpecular(1.0, 1.0, 1.0, 1.0);
        this.fireMaterial.setShininess(10.0);
        
        if (this.textureFire) {
            this.fireMaterial.setTexture(this.textureFire);
            this.fireMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }
    }

    generateFire() {
        const rowSpacing = this.rows > 1 ? this.areaWidth / (this.rows - 1) : 0;
        const colSpacing = this.cols > 1 ? this.areaDepth / (this.cols - 1) : 0;
        const positionJitter = Math.min(rowSpacing, colSpacing) * 0.2;
        const aFlame = new MyTriangle(this.scene, 15);

        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const x = -this.areaWidth/2 + r * rowSpacing + (Math.random() - 0.5) * positionJitter*0.5;
                const z = -this.areaDepth/2 + c * colSpacing + (Math.random() - 0.5) * positionJitter*0.5;
                
                this.flames.push({
                    triangle: aFlame,
                    x: x,
                    z: z,
                    scale: 0.5 + Math.random() * 0.7,
                    heightOffset: 0.3 + Math.random()*0.5,
                    randomOffset: Math.random() * 10.0,
                    rotation: Math.random() * 2 * Math.PI
                });
            }
        }
    }

    update(t) {
        if (this.fireShader) {
            this.fireShader.setUniformsValues({time: t / 300%300});
        }
    }
    
    display() {
        
        this.fireMaterial.apply();

        if (this.textureFire) {this.textureFire.bind(0);}

        for (let flame of this.flames) {
            this.scene.pushMatrix();
            this.scene.translate(flame.x, flame.heightOffset, flame.z);
            this.scene.rotate(flame.rotation, 0, 1, 0);
            this.scene.scale(flame.scale, flame.scale, 1.2);
            
            flame.triangle.display();
            this.scene.popMatrix();
        }
    }

}