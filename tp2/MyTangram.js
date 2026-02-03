import { CGFobject } from "../lib/CGF.js";
import { MyDiamond } from "./MyDiamond.js";
import { MyTriangle } from "./MyTriangle.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
import { MyTriangleBig } from "./MyTriangleBig.js";

export class MyTangram extends CGFobject {
  constructor(scene) {
    super(scene);
    this.scene = scene;
    
    // Inicializar as peças do Tangram
    this.diamond = new MyDiamond(scene);
    this.triangle = new MyTriangle(scene);
    this.parallelogram = new MyParallelogram(scene);
    this.triangleSmall = new MyTriangleSmall(scene);
    this.triangleSmall2 = new MyTriangleSmall(scene);
    this.triangleBig = new MyTriangleBig(scene);
    this.triangleBig2 = new MyTriangleBig(scene);
  }

  display() {
    // Diamond
    this.scene.pushMatrix();
    let rotationMatrix = [
      Math.cos(Math.PI / 8), Math.sin(Math.PI / 8), 0, 0,   
      -Math.sin(Math.PI / 8), Math.cos(Math.PI / 8), 0, 0,   
      0, 0, 1, 0,                                           
      0, 0, 0, 1                                            
    ];

    let translationMatrix = [
        1, 0, 0, 0,   // X-axis
        0, 1, 0, 0,   // Y-axis
        0, 0, 1, 0,   // Z-axis
        -1.1, 1.97, 0, 1
    ];

  this.scene.multMatrix(rotationMatrix);
  this.scene.multMatrix(translationMatrix);
    this.scene.setDiffuse(0.0, 1.0, 0.0, 1.0);
    this.diamond.display();
    this.scene.popMatrix();

    // Triangle
    this.scene.pushMatrix();
    this.scene.setDiffuse(1.0, 0.0, 1.0, 1.0);
    this.scene.translate(1.25, -0.543, 0);
    this.scene.rotate(-7 * Math.PI/8, 0, 0, 1);
    this.triangle.display();
    this.scene.popMatrix();

    // Parallelogram
    this.scene.pushMatrix();
    this.scene.setDiffuse(1.0, 1.0, 0.0, 1.0);
    this.scene.translate(0.168, -3.15, 0);
    this.scene.rotate(Math.PI, 1, 0, 0);
    this.scene.rotate(-5 * Math.PI/8, 0, 0, 1);
    this.parallelogram.display();
    this.scene.popMatrix();

    // Small Triangle 1
    this.scene.pushMatrix();
    this.scene.setDiffuse(0.5, 0.0, 0.5, 1.0);
    this.scene.translate(1.64,-3.3,0);
    this.scene.rotate(- 5 * Math.PI / 8, 0, 0, 1);
    this.triangleSmall.display();
    this.scene.popMatrix();

    // Small Triangle 2
    this.scene.pushMatrix();
    this.scene.setDiffuse(1.0, 0.0, 0.0, 1.0);
    this.scene.translate(-0.65, -3, 0);
    this.scene.rotate(- 5 * Math.PI / 8, 0, 0, 1);
    this.triangleSmall2.display();
    this.scene.popMatrix();

    // Big Triangle 1
    this.scene.pushMatrix();
    this.scene.setDiffuse(0.0, 0.0, 1.0, 1.0);
    this.scene.translate(-0.05, 0, 0);
    this.scene.rotate(Math.PI/8, 0, 0, 1);
    this.triangleBig.display();
    this.scene.popMatrix();

    // Big Triangle 2
    this.scene.pushMatrix();
    this.scene.setDiffuse(1.0, 0.65, 0.0, 1.0);
    this.scene.translate(0.71,-1.85,0);
    this.scene.rotate(-3 * Math.PI/8, 0, 0, 1);
    this.triangleBig2.display();
    this.scene.popMatrix();
  }
}
