import { CGFobject, CGFappearance } from "../lib/CGF.js";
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
    this.triangleSmall = new MyTriangleSmall(scene, [0, 0, 0, 0.5, 0.25, 0.25, 0, 0, 0, 0.5, 0.25, 0.25]);
    this.triangleSmall2 = new MyTriangleSmall(scene, [0.25, 0.75, 0.5, 0.5, 0.75, 0.75, 0.25, 0.75, 0.5, 0.5, 0.75, 0.75]);
    this.triangleBig = new MyTriangleBig(scene, [0, 0, 0.5, 0.5, 1, 0, 0, 0, 0.5, 0.5, 1, 0]);
    this.triangleBig2 = new MyTriangleBig(scene, [0.5, 0.5, 1, 0, 1, 1, 0.5, 0.5, 1, 0, 1, 1]);
    this.initMaterials();
  }

  initMaterials() {
    this.materialDiamond = new CGFappearance(this.scene);
    this.materialDiamond.setAmbient(0.0, 1.0, 0.0, 1);
    this.materialDiamond.setDiffuse(0.0, 1.0, 0.0, 1);
    this.materialDiamond.setSpecular(1.0, 1.0, 1.0, 1);
    this.materialDiamond.setShininess(10.0);

    this.materialTriangle = new CGFappearance(this.scene);
    this.materialTriangle.setAmbient(1.0, 0.0, 1.0, 1);
    this.materialTriangle.setDiffuse(1.0, 0.0, 1.0, 1);
    this.materialTriangle.setSpecular(1.0, 1.0, 1.0, 1);
    this.materialTriangle.setShininess(10.0);

    this.materialParallelogram = new CGFappearance(this.scene);
    this.materialParallelogram.setAmbient(1.0, 1.0, 0.0, 1);
    this.materialParallelogram.setDiffuse(1.0, 1.0, 0.0, 1);
    this.materialParallelogram.setSpecular(1.0, 1.0, 1.0, 1);
    this.materialParallelogram.setShininess(10.0);

    this.materialTriangleSmall = new CGFappearance(this.scene);
    this.materialTriangleSmall.setAmbient(0.5, 0.0, 0.5, 1);
    this.materialTriangleSmall.setDiffuse(0.5, 0.0, 0.5, 1);
    this.materialTriangleSmall.setSpecular(1.0, 1.0, 1.0, 1);
    this.materialTriangleSmall.setShininess(10.0);

    this.materialTriangleSmall2 = new CGFappearance(this.scene);
    this.materialTriangleSmall2.setAmbient(1.0, 0.0, 0.0, 1);
    this.materialTriangleSmall2.setDiffuse(1.0, 0.0, 0.0, 1);
    this.materialTriangleSmall2.setSpecular(1.0, 1.0, 1.0, 1);
    this.materialTriangleSmall2.setShininess(10.0);

    this.materialTriangleBig = new CGFappearance(this.scene);
    this.materialTriangleBig.setAmbient(0.0, 0.0, 1.0, 1);
    this.materialTriangleBig.setDiffuse(0.0, 0.0, 1.0, 1);
    this.materialTriangleBig.setSpecular(1.0, 1.0, 1.0, 1);
    this.materialTriangleBig.setShininess(10.0);

    this.materialTriangleBig2 = new CGFappearance(this.scene);
    this.materialTriangleBig2.setAmbient(1.0, 0.65, 0.0, 1);
    this.materialTriangleBig2.setDiffuse(1.0, 0.65, 0.0, 1);
    this.materialTriangleBig2.setSpecular(1.0, 1.0, 1.0, 1);
    this.materialTriangleBig2.setShininess(10.0);

    this.texture = new CGFappearance(this.scene);
    this.texture.setAmbient(0.1, 0.1, 0.1, 1);
    this.texture.setDiffuse(0.9, 0.9, 0.9, 1);
    this.texture.setSpecular(0.1, 0.1, 0.1, 1);
    this.texture.setShininess(10.0);
    this.texture.loadTexture('images/tangram.png');
  }

  display() {
    this.scene.pushMatrix();
    this.scene.scale(0.25, 0.25, 0.25); // makes the tagram half the size so that it fits better in the screen

    // Diamond
    this.scene.pushMatrix();
    this.scene.translate(-1.8, 1.3, 0);
    this.scene.rotate(Math.PI / 8, 0, 0, 1);
    this.texture.apply();
    this.diamond.display();
    this.scene.popMatrix();

    // Triangle
    this.scene.pushMatrix();
    this.scene.translate(1.25, -0.543, 0);
    this.scene.rotate(-7 * Math.PI/8, 0, 0, 1);
    this.materialTriangle.apply();
    this.texture.apply();
    this.triangle.display();
    this.scene.popMatrix();

    // Parallelogram
    this.scene.pushMatrix();
    this.scene.translate(0.168, -3.15, 0);
    this.scene.rotate(-3 * Math.PI/8, 0, 0, 1);
    this.scene.translate(-3, 0, 0);
    this.materialParallelogram.apply();
    this.texture.apply();
    this.parallelogram.display();
    this.scene.popMatrix();

    // Small Triangle 1
    this.scene.pushMatrix();
    this.scene.translate(1.64,-3.3,0);
    this.scene.rotate(- 5 * Math.PI / 8, 0, 0, 1);
    this.materialTriangleSmall.apply();
    this.texture.apply();
    this.triangleSmall.display();
    this.scene.popMatrix();

    // Small Triangle 2
    this.scene.pushMatrix();
    this.scene.translate(-0.65, -3, 0);
    this.scene.rotate(- 5 * Math.PI / 8, 0, 0, 1);
    this.materialTriangleSmall2.apply();
    this.texture.apply();
    this.triangleSmall2.display();
    this.scene.popMatrix();

    // Big Triangle 1
    this.scene.pushMatrix();
    this.scene.translate(-0.05, 0, 0);
    this.scene.rotate(Math.PI/8, 0, 0, 1);
    this.materialTriangleBig.apply();
    this.texture.apply();
    this.triangleBig.display();
    this.scene.popMatrix();

    // Big Triangle 2
    this.scene.pushMatrix();
    this.scene.translate(0.71,-1.85,0);
    this.scene.rotate(-3 * Math.PI/8, 0, 0, 1);
    this.materialTriangleBig2.apply();
    this.texture.apply();
    this.triangleBig2.display();
    this.scene.popMatrix();

    this.scene.popMatrix();
  }

  enableNormalViz() {
    this.diamond.enableNormalViz();
    this.triangle.enableNormalViz();
    this.parallelogram.enableNormalViz();
    this.triangleSmall.enableNormalViz();
    this.triangleSmall2.enableNormalViz();
    this.triangleBig.enableNormalViz();
    this.triangleBig2.enableNormalViz();
  };

  disableNormalViz() {
    this.diamond.disableNormalViz();
    this.triangle.disableNormalViz();
    this.parallelogram.disableNormalViz();
    this.triangleSmall.disableNormalViz();
    this.triangleSmall2.disableNormalViz();
    this.triangleBig.disableNormalViz();
    this.triangleBig2.disableNormalViz();
  };
}
