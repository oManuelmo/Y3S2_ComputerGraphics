import { CGFobject, CGFappearance, CGFshader } from '../lib/CGF.js';
import { MyCircle } from './MyCircle.js';

/**
 * MyLake
 * @constructor
 * @param {CGFscene} scene - Reference to the CGFscene
 * @param {number} size - Scaling factor for the lake's diameter
 * @param {CGFtexture} textureWater - Water texture
 * @param {CGFshader} shader - Shader used for animated water effect
 */
export class MyLake extends CGFobject {
    constructor(scene, size = 5, textureWater, shader) {
        super(scene);
        this.size = size;

        this.plane = new MyCircle(scene, 50);

        this.textureWater = textureWater;

        this.time = 0;

        this.appearance = new CGFappearance(scene);
        this.appearance.setAmbient(0.2, 0.4, 0.8, 1);
        this.appearance.setDiffuse(0.2, 0.4, 0.8, 1);
        this.appearance.setSpecular(0.6, 0.6, 0.8, 1);
        this.appearance.setShininess(50);

        if (textureWater)
            this.appearance.setTexture(textureWater);

        this.shader = shader;
        this.shader.setUniformsValues({ time: 0, uSampler: 0 });
    }

    update(t) {
        this.time = (t % 100000) / 1000.0;

        if (this.shader) {
            this.shader.setUniformsValues({
                time: this.time
            });
        }
    }

    display() {
        
        this.shader.setUniformsValues({
            time: this.time,
        });
        if (this.textureWater) {
            this.textureWater.bind(0);
        }
        this.appearance.apply();
        this.scene.translate(0, 0.1, 0);
        this.scene.scale(this.size, 1, this.size);
        this.scene.rotate(-Math.PI/2, 1, 0, 0);
        this.plane.display();
        if (this.textureWater) {
            this.textureWater.unbind(0);
        }
        
    }

}
