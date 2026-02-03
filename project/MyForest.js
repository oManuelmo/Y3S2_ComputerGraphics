import { CGFobject } from '../lib/CGF.js';
import { MyTree } from './MyTree.js';

/**
 * MyForest
 * 
 * Generates a grid-based randomized forest composed of multiple MyTree instances.
 * Each tree has variations in size, tilt, color, and position to simulate natural distribution.
 * 
 * @constructor
 * @param {CGFscene} scene - Reference to the CGFscene
 * @param {number} rows - Number of rows in the forest grid
 * @param {number} cols - Number of columns in the forest grid
 * @param {number} areaWidth - Total width of the forest area
 * @param {number} areaDepth - Total depth of the forest area
 * @param {CGFtexture} textureTrunk - Texture applied to the tree trunks
 * @param {CGFtexture} textureCanopy - Texture applied to the tree canopies
 */
export class MyForest extends CGFobject {
    constructor(scene, rows = 5, cols = 4, areaWidth = 10, areaDepth = 8, textureTrunk, textureCanopy) {
        super(scene);
        this.rows = rows;
        this.cols = cols;
        this.areaWidth = areaWidth;
        this.areaDepth = areaDepth;
        this.textureTrunk = textureTrunk;
        this.textureCanopy = textureCanopy;
        this.trees = [];
        
        this.generateForest();
    }

    generateForest() {
        const rowSpacing = this.rows > 1 ? this.areaWidth / (this.rows - 1) : 0;
        const colSpacing = this.cols > 1 ? this.areaDepth / (this.cols - 1) : 0;
        
        
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                // Base position
                let x = -this.areaWidth/2 + r * rowSpacing;
                let z = -this.areaDepth/2 + c * colSpacing;
                
                // Random offsets
                x += (Math.random() - 0.5) * rowSpacing * 0.5;
                z += (Math.random() - 0.5) * colSpacing * 0.5;
                
                // Random tree parameters
                const height = 1.5 + Math.random() * 1;         // 1.5-2.5 units
                const radius = 0.3 + Math.random() * 0.2;       // 0.3-0.5 units
                const tiltAngle = Math.random() * 15;           // 0-15 degrees
                const tiltAxis = Math.random() > 0.5 ? 'X' : 'Z';
                
                
                // Random green color variation
                const greenIntensity = 0.6 + Math.random() * 0.8;
                const canopyColor = {
                    r: 0.1 + Math.random() * 0.5,
                    g: greenIntensity,
                    b: 0.1 + Math.random() * 0.5
                };
                
                
                const tree = new MyTree(this.scene, {
                    tiltAngle: tiltAngle,
                    tiltAxis: tiltAxis,
                    baseRadius: radius,
                    height: height,
                    textureTrunk: this.textureTrunk,
                    textureCanopy: this.textureCanopy,
                    canopyColor: canopyColor,
                    leafCount: 3 + Math.floor(height) // Taller trees get more leaves
                });
                
                this.trees.push({
                    tree: tree,
                    x: x,
                    z: z
                });
            }
        }
    }

    display() {
        this.scene.pushMatrix();
        if (this.textureTrunk) {
            this.scene.appearance.setTexture(this.textureTrunk);
            this.textureTrunk.bind();
        }
        for (const treeObj of this.trees) {
            this.scene.pushMatrix();
            this.scene.translate(treeObj.x, 0, treeObj.z);
            treeObj.tree.display();
            this.scene.popMatrix();
        }
        
        this.scene.popMatrix();
    }
}