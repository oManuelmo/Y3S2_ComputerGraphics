import {CGFobject} from '../lib/CGF.js';
import { MyQuad } from './MyQuad.js';
/**
* MyDoor
* @constructor
 * @param scene - Reference to MyScene object
 * @param texture - Texture for the door
*/
export class MyDoor extends CGFobject {
    constructor(scene, texture) {
        super(scene);
        this.texture = texture;
        this.quad = new MyQuad(scene);
    }

    display() {
        this.scene.pushMatrix();
        this.scene.scale(0.8, 0.7, 0.1);
        
        this.scene.appearance.setTexture(this.texture);
        this.scene.appearance.apply();
        
        this.quad.display();
        this.scene.popMatrix();
    }
}