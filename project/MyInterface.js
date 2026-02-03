import { CGFinterface, dat } from '../lib/CGF.js';

/**
* MyInterface
* @constructor
*/
export class MyInterface extends CGFinterface {
    constructor() {
        super();
    }

    init(application) {
        // call CGFinterface init
        super.init(application);

        // init GUI. For more information on the methods, check:
        // https://github.com/dataarts/dat.gui/blob/master/API.md
        this.gui = new dat.GUI();
        
        this.initKeys();

        return true;
    }

    initKeys() {
        // create reference from the scene to the GUI
        this.scene.gui = this;

        // disable the processKeyboard function
        this.processKeyboard = function () { };

        // create a named array to store which keys are being pressed
        this.activeKeys = {};

        this.gui.add(this.scene, 'speedFactor', 0.1, 3).name('Speed Factor');

        let buildingFolder = this.gui.addFolder('Building Options');
        buildingFolder.add(this.scene, 'centralExtraFloors', 0, 5, 1).name('Central Extra Floors').onChange(() => this.scene.regenerateBuilding());
        buildingFolder.add(this.scene, 'sideFloors', 1, 10, 1).name('Side Floors').onChange(() => this.scene.regenerateBuilding());
        buildingFolder.add(this.scene, 'buildingWidth', 5, 30, 1).name('Building Width').onChange(() => this.scene.regenerateBuilding());
        buildingFolder.add(this.scene, 'numWindows', 1, 5, 1).name('Windows per Floor').onChange(() => this.scene.regenerateBuilding());

        let forestFolder = this.gui.addFolder('Forest Options');
        forestFolder.add(this.scene, 'forestRows', 1, 10, 1).name('Rows').onChange(() => this.scene.regenerateForest());
        forestFolder.add(this.scene, 'forestCols', 1, 10, 1).name('Cols').onChange(() => this.scene.regenerateForest());
        forestFolder.add(this.scene, 'forestAreaWidth', 1, 25, 1).name('Area Width').onChange(() => this.scene.regenerateForest());
        forestFolder.add(this.scene, 'forestAreaDepth', 1, 25, 1).name('Area Depth').onChange(() => this.scene.regenerateForest());

        let fireFolder = this.gui.addFolder('Fire Options');
        fireFolder.add(this.scene, 'fireCount', 1, 10, 1).name('Fire Count').onChange(() => this.scene.regenerateFire());
        fireFolder.add(this.scene, 'fireAreaWidth', 1, 20, 1).name('Area Width').onChange(() => this.scene.regenerateFire());
        fireFolder.add(this.scene, 'fireAreaDepth', 1, 20, 1).name('Area Depth').onChange(() => this.scene.regenerateFire());
    }
    processKeyDown(event) {
        // called when a key is pressed down
        // mark it as active in the array
        this.activeKeys[event.code] = true;

        if (event.code === 'KeyR') {
            this.scene.heli.reset();
        }
    };

    processKeyUp(event) {
        // called when a key is released, mark it as inactive in the array
        this.activeKeys[event.code] = false;
    };

    isKeyPressed(keyCode) {
        // returns true if a key is marked as pressed, false otherwise
        return this.activeKeys[keyCode] || false;
    }

}