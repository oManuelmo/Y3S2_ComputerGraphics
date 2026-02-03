import { CGFobject } from "../lib/CGF.js";
import { MyQuad } from "./MyQuad.js";


export class MyUnitCubeQuad extends CGFobject {
  constructor(scene) {
    super(scene);
    this.scene = scene;
    
    this.quad = new MyQuad(scene);
  }

  display() {
    // Front face
    this.scene.pushMatrix();
    this.scene.translate(0, 0, 0.5);
    this.quad.display();
    this.scene.popMatrix();

    // Back face
    this.scene.pushMatrix();
    this.scene.translate(0, 0, -0.5);
    this.scene.rotate(Math.PI, 0, 1, 0); // Rotate 180° around Y-axis
    this.quad.display();
    this.scene.popMatrix();

    // Right face
    this.scene.pushMatrix();
    this.scene.translate(0.5, 0, 0);
    this.scene.rotate(Math.PI / 2, 0, 1, 0); // Rotate 90° around Y-axis
    this.quad.display();
    this.scene.popMatrix();

    // Left face
    this.scene.pushMatrix();
    this.scene.translate(-0.5, 0, 0);
    this.scene.rotate(-Math.PI / 2, 0, 1, 0); // Rotate -90° around Y-axis
    this.quad.display();
    this.scene.popMatrix();

    // Top face
    this.scene.pushMatrix();
    this.scene.translate(0, 0.5, 0);
    this.scene.rotate(-Math.PI / 2, 1, 0, 0); // Rotate -90° around X-axis
    this.quad.display();
    this.scene.popMatrix();

    // Bottom face
    this.scene.pushMatrix();
    this.scene.translate(0, -0.5, 0);
    this.scene.rotate(Math.PI / 2, 1, 0, 0); // Rotate 90° around X-axis
    this.quad.display();
    this.scene.popMatrix();
  }
}
