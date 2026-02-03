import {CGFobject} from '../lib/CGF.js';
import { MyQuad } from './MyQuad.js';

/**
* MySign
* @constructor
* @param scene - Reference to MyScene object
* @param texture - Texture for the sign
*/
export class MySign extends CGFobject {
    constructor(scene, texture) {
        super(scene);
        this.texture = texture;
        this.quad = new MyQuad(scene);
    }

    display() {
        this.scene.pushMatrix();
        this.scene.scale(0.8, 0.8, 1); 
        
        this.scene.appearance.setTexture(this.texture);
        this.scene.appearance.apply();
        this.quad.display();
        
        this.scene.popMatrix();
    }
}