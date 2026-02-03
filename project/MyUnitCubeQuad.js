import { CGFobject } from "../lib/CGF.js";
import { MyQuad } from "./MyQuad.js";

/**
* MyUnitCubeQuad
* @constructor
* @param scene - Reference to MyScene object
* @param top - Texture for top face
* @param front - Texture for front face
* @param right - Texture for right face
* @param back - Texture for back face
* @param left - Texture for left face
* @param bottom - Texture for bottom face
*/
export class MyUnitCubeQuad extends CGFobject {
  constructor(scene, top=null, front=null, right=null, back=null, left=null, bottom=null) {
    super(scene);
    this.scene = scene;
    this.quad = new MyQuad(scene);
    this.textures = { top, front, right, back, left, bottom };
  }

  display() {
    // Store current appearance texture
    const prevAmbient = [...this.scene.appearance.ambient];
    const prevDiffuse = [...this.scene.appearance.diffuse];
    const prevTexture = this.scene.appearance.texture;
  
    // Front face
    this.scene.pushMatrix();
    this.scene.translate(0, 0, 0.5);
    this.scene.appearance.setTexture(this.textures.front || null);
    this.scene.appearance.apply();
    this.quad.display();
    this.scene.popMatrix();
  
    // Back face
    this.scene.pushMatrix();
    this.scene.translate(0, 0, -0.5);
    this.scene.rotate(Math.PI, 0, 1, 0);
    this.scene.appearance.setTexture(this.textures.back || null);
    this.scene.appearance.apply();
    this.quad.display();
    this.scene.popMatrix();
  
    // Right face
    this.scene.pushMatrix();
    this.scene.translate(0.5, 0, 0);
    this.scene.rotate(Math.PI / 2, 0, 1, 0);
    this.scene.appearance.setTexture(this.textures.right || null);
    this.scene.appearance.apply();
    this.quad.display();
    this.scene.popMatrix();
  
    // Left face
    this.scene.pushMatrix();
    this.scene.translate(-0.5, 0, 0);
    this.scene.rotate(-Math.PI / 2, 0, 1, 0);
    this.scene.appearance.setTexture(this.textures.left || null);
    this.scene.appearance.apply();
    this.quad.display();
    this.scene.popMatrix();
  
    // Top face
    this.scene.pushMatrix();
    this.scene.translate(0, 0.5, 0);
    this.scene.rotate(-Math.PI / 2, 1, 0, 0);
    this.scene.appearance.setTexture(this.textures.top || null);
    this.scene.appearance.apply();
    this.quad.display();
    this.scene.popMatrix();
  
    // Bottom face
    this.scene.pushMatrix();
    this.scene.translate(0, -0.5, 0);
    this.scene.rotate(Math.PI / 2, 1, 0, 0);
    this.scene.appearance.setTexture(this.textures.bottom || null);
    this.scene.appearance.apply();
    this.quad.display();
    this.scene.popMatrix();
  
    // Restore previous texture
    this.scene.appearance.setAmbient(...prevAmbient);
    this.scene.appearance.setDiffuse(...prevDiffuse);
    this.scene.appearance.setTexture(prevTexture);
    this.scene.appearance.apply();
  }
  
}