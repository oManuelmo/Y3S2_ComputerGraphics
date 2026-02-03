import { CGFobject, CGFappearance, CGFtexture } from '../lib/CGF.js'; // Add CGFappearance to imports
import { MyCone } from './MyCone.js';
import { MyPyramid } from './MyPyramid.js';

/**
* MyTree
* @constructor
* @param scene - Reference to MyScene object
* @param options - Configuration object for the tree
*/
export class MyTree extends CGFobject {
    constructor(scene, options = {}) {
        super(scene);
        
        // Default parameters
        const defaults = {
            tiltAngle: 0,        // degrees (0 = vertical)
            tiltAxis: 'Z',       // 'X' or 'Z'
            baseRadius: 0.5,     // trunk base radius
            height: 2.0,         // total tree height
            canopyColor: {r: 0.2, g: 0.8, b: 0.2}, // RGB color
            trunkColor: {r: 0.5, g: 0.3, b: 0.15}, // RGB color
            leafCount: 5,        // number of pyramids
            leafSlices: 6,
            leafStacks: 1,
            textureTrunk: null,
            textureCanopy: null
        };
        
        this.options = {...defaults, ...options};

        this.leafPositions = [];
        this.leaves = [];
        
        this.initTree();
    }

    initTree() {
        this.canopyHeight = this.options.height * 0.8;
        this.trunkHeight = this.options.height;
        this.leafSize = this.options.baseRadius * 2;

        this.trunk = new MyCone(this.scene, 8, 4);

        this.initLeafPositions();
        this.initMaterials();
    }


    initLeafPositions() {
        const pyramidSpacing = this.canopyHeight / (this.options.leafCount);
        const topPosition = this.trunkHeight;
        
        for (let i = 0; i < this.options.leafCount; i++) {
            const yPos = topPosition - (i * pyramidSpacing);
            const scale = 1.0 + (i * 0.15);
            
            this.leaves.push(new MyPyramid(this.scene, this.options.leafSlices, this.options.leafStacks));
            this.leafPositions.push({
                x: 0,
                y: yPos,
                z: 0,
                angle: 0, //Rotate if necessary
                scale: scale
            });
        }
    }

    initMaterials() {
        // Trunk material
        this.materialTrunk = new CGFappearance(this.scene);
        this.materialTrunk.setAmbient(
            this.options.trunkColor.r * 0.6,
            this.options.trunkColor.g * 0.6,
            this.options.trunkColor.b * 0.6,
            1
        );
        this.materialTrunk.setDiffuse(
            this.options.trunkColor.r,
            this.options.trunkColor.g,
            this.options.trunkColor.b,
            1
        );
        
        // Leaf material
        this.materialLeaf = new CGFappearance(this.scene);
        this.materialLeaf.setAmbient(
            this.options.canopyColor.r * 0.6,
            this.options.canopyColor.g * 0.6,
            this.options.canopyColor.b * 0.6,
            1
        );
        this.materialLeaf.setDiffuse(
            this.options.canopyColor.r,
            this.options.canopyColor.g,
            this.options.canopyColor.b,
            1
        );
    }

    display() {
        this.scene.pushMatrix();

        const angleRad = this.options.tiltAngle * Math.PI / 180;
        if (this.options.tiltAngle !== 0) {
            const axis = this.options.tiltAxis === 'X' ? [1, 0, 0] : [0, 0, 1];
            this.scene.rotate(angleRad, ...axis);

            const offsetY = this.trunkHeight * (1 - Math.cos(angleRad));
            this.scene.translate(0, -offsetY, 0);
        }
        
        this.scene.pushMatrix();
        this.materialTrunk.apply();
        if (this.options.textureTrunk) {
            this.scene.appearance.setTexture(this.options.textureTrunk);
            this.options.textureTrunk.bind();
        }

        this.scene.scale(this.options.baseRadius, this.trunkHeight, this.options.baseRadius);
        this.trunk.display();
        if (this.options.textureTrunk) {
            this.options.textureTrunk.unbind();
        }
        this.scene.popMatrix();

        this.materialLeaf.apply();
        if (this.options.textureCanopy) {
            this.scene.appearance.setTexture(this.options.textureCanopy);
            this.options.textureCanopy.bind();
        }


        for (let i = 0; i < this.options.leafCount; i++) {
            const leaf = this.leafPositions[i];
            
            this.scene.pushMatrix();
            this.scene.translate(leaf.x, leaf.y, leaf.z);
            this.scene.rotate(leaf.angle, 0, 1, 0);
            this.scene.scale(
                this.leafSize * leaf.scale,
                this.leafSize * leaf.scale * 1.4,
                this.leafSize * leaf.scale
            );
            this.leaves[i].display();
            this.scene.popMatrix();
        }

        if (this.options.textureCanopy) {
            this.options.textureCanopy.unbind();
        }
        
        this.scene.popMatrix();
    }
}