import { CGFobject } from "../lib/CGF.js";
import { MyQuad } from "./MyQuad.js";


export class MyUnitCubeQuad extends CGFobject {
  constructor(scene, top, front, right, back, left, bottom) {
    super(scene);
    this.scene = scene;
    
    this.quad = new MyQuad(scene);
    this.textures = {
      top: top,
      front: front,
      right: right,
      back: back,
      left: left,
      bottom: bottom
    };
  }

  display() {
    // Front face
    this.scene.pushMatrix();
    this.scene.translate(0, 0, 0.5);
    this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
    this.textures.front.bind();
    this.quad.display();
    this.scene.popMatrix();

    // Back face
    this.scene.pushMatrix();
    this.scene.translate(0, 0, -0.5);
    this.scene.rotate(Math.PI, 0, 1, 0); // Rotate 180° around Y-axis
    this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
    this.textures.back.bind();
    this.quad.display();
    this.scene.popMatrix();

    // Right face
    this.scene.pushMatrix();
    this.scene.translate(0.5, 0, 0);
    this.scene.rotate(Math.PI / 2, 0, 1, 0); // Rotate 90° around Y-axis
    this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
    this.textures.right.bind();
    this.quad.display();
    this.scene.popMatrix();

    // Left face
    this.scene.pushMatrix();
    this.scene.translate(-0.5, 0, 0);
    this.scene.rotate(-Math.PI / 2, 0, 1, 0); // Rotate -90° around Y-axis
    this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
    this.textures.left.bind();
    this.quad.display();
    this.scene.popMatrix();

    // Top face
    this.scene.pushMatrix();
    this.scene.translate(0, 0.5, 0);
    this.scene.rotate(-Math.PI / 2, 1, 0, 0); // Rotate -90° around X-axis
    this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
    this.textures.top.bind();
    this.quad.display();
    this.scene.popMatrix();

    // Bottom face
    this.scene.pushMatrix();
    this.scene.translate(0, -0.5, 0);
    this.scene.rotate(Math.PI / 2, 1, 0, 0); // Rotate 90° around X-axis
    this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
    this.textures.bottom.bind();
    this.quad.display();
    this.scene.popMatrix();
  }
}
