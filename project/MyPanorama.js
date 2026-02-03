import {CGFobject} from '../lib/CGF.js';
import { MySphere } from './MySphere.js';
/**
* MyPlane
* @constructor
 * @param scene - Reference to MyScene object
 * @param texture - Texture to be applied
*/
export class MyPanorama extends CGFobject {
    constructor(scene, texture) {
        super(scene);
        this.texture = texture;
        this.sphere = new MySphere(scene, 30, 30, true);
        this.initBuffers();
    }    

    initBuffers() {

    }

    display() {
        this.scene.pushMatrix();
        this.scene.appearance.setTexture(this.texture);
        this.texture.bind();
        this.scene.scale(1000, 1000, 1000);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.sphere.display();
        this.texture.unbind();
        this.scene.popMatrix();
    }

    setPosition(position) {
        this.scene.translate(position[0], position[1], position[2]);
    }

    setFillMode() { 
        this.primitiveType=this.scene.gl.TRIANGLE_STRIP;
    }

    setLineMode() { 
        this.primitiveType=this.scene.gl.LINES;
    };

}


