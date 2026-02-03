import { CGFobject, CGFshader } from '../lib/CGF.js';
import { MyWindow } from './MyWindow.js';
import { MyUnitCubeQuad } from './MyUnitCubeQuad.js';
import { MyDoor} from './MyDoor.js';
import { MySign} from './MySign.js';

/**
 * MyBuilding
 * @constructor
 * @param scene - Reference to MyScene object
 * @param width - Total width of the building (of the 3 modules)
 * @param sideFloors - Number of floors of the lateral modules
 * @param numWindows - Number of windows per floor
 * @param windowTexture - Texture for the windows
 * @param buildingColor - Color of the building
 * @param heliportTexture - Texture for the heliport
 * @param signTexture - Texture for the sign
 * @param doorTexture - Texture for the door
 */

  export class MyBuilding extends CGFobject {
    constructor(scene, width, sideFloors, numWindows, numFloors, windowTexture, buildingColor, heliportTexture, signTexture, doorTexture, heliportUpTexture, heliportDownTexture, signalShader) {
      super(scene);
      this.scene = scene;
      this.width = width;
      this.depth = width * 0.75;
      this.sideFloors = sideFloors;
      this.numWindows = numWindows; // Number of windows per floor
      this.numFloors = numFloors;
      this.windowTexture = windowTexture;
      this.buildingColor = buildingColor;
      this.heliportTexture = heliportTexture;
      this.signTexture = signTexture;
      this.doorTexture = doorTexture;
      this.heliportUpTexture = heliportUpTexture;
      this.heliportDownTexture = heliportDownTexture;

      this.currentHeliportTexture = heliportTexture;
      this.textureChangeTime = 0;
      this.textureChangeInterval = 500; // milliseconds between texture changes
      this.lastTextureChange = 0;

      this.signalIntensity = 0;
      this.helicopterManeuvering = false;

      this.door = new MyDoor(this.scene, this.doorTexture);
      this.sign = new MySign(this.scene, this.signTexture);
      this.signal = new MyUnitCubeQuad(this.scene);

      this.helicopterShader = new CGFshader(this.scene.gl, "shaders/heliport.vert", "shaders/heliport.frag");

      this.signalShader = signalShader;

      this.signalShader.setUniformsValues({uIntensity: 0, uTime: 0});

      this.modules = [];
      this.createBuildingModules();
    }

  update(t, helicopterState) {
    this.helicopterManeuvering = helicopterState === 'ascending' || helicopterState === 'landing';

    if (this.helicopterManeuvering) {
      if (t - this.lastTextureChange > this.textureChangeInterval) {
        if (helicopterState === 'ascending') {
            this.currentHeliportTexture = this.currentHeliportTexture === this.heliportTexture ? this.heliportUpTexture : this.heliportTexture;
        } else {
            this.currentHeliportTexture = this.currentHeliportTexture === this.heliportTexture ? this.heliportDownTexture : this.heliportTexture;
        }
        this.lastTextureChange = t;
      }

      const timeSinceChange = t - this.lastTextureChange;
      const pulseProgress = timeSinceChange / this.textureChangeInterval;

      this.signalIntensity = Math.sin(pulseProgress * Math.PI) * 0.8 + 0.2;
    } 
    else {
        this.currentHeliportTexture = this.heliportTexture;
        this.signalIntensity = 0;
    }
    
    this.signalShader.setUniformsValues({uIntensity: this.signalIntensity,uTime: t / 1000 });
  }

  createBuildingModules() {
    this.createSideModule();
    this.createCentralModule();
    this.createSideModule();
  }

  getHeight() {
    return (this.sideFloors + this.numFloors) * 1.5*10;
  }

  createSideModule() {
    const centralWidth = this.width / 2.5;
    const sideWidth = centralWidth * 0.75;
    const floorHeightMultiplier = 1.5;

    const sideModule = {
      width: sideWidth,
      height: this.sideFloors * floorHeightMultiplier,
      depth: sideWidth * 0.75,
      windows: [] 
    };

    for (let floor = 0; floor < this.sideFloors; floor++) {
      const floorWindows = [];
      for (let windowIndex = 0; windowIndex < this.numWindows; windowIndex++) {
        const window = new MyWindow(this.scene, this.windowTexture, this.buildingColor);
        floorWindows.push({
        window: window,
        offsetX: (windowIndex - (this.numWindows - 1) / 2) * (sideWidth / this.numWindows) // Horizontal spacing
        });
      }
      sideModule.windows.push(floorWindows);
    }
    this.modules.push(sideModule);
  }

  createCentralModule() { 
    const centralWidth = this.width/2.5;
    const floorHeightMultiplier = 1.5;

    const centralModule = {
      width: centralWidth,
      height: (this.sideFloors + this.numFloors) * floorHeightMultiplier, // One extra floor compared to side modules
      depth: centralWidth * 0.75,
      windows: [] 
    };

    for (let floor = 1; floor <= this.sideFloors; floor++) {
      const floorWindows = [];
      for (let windowIndex = 0; windowIndex < this.numWindows; windowIndex++) {
        const window = new MyWindow(this.scene, this.windowTexture, this.buildingColor);
        floorWindows.push({
          window: window,
          offsetX: (windowIndex - (this.numWindows - 1) / 2) * (centralWidth / this.numWindows) // Horizontal spacing
        });
      }
      centralModule.windows.push(floorWindows);
    } 
    this.modules.push(centralModule);
  }

  drawDoor() {
    this.scene.pushMatrix();
    this.scene.translate(0, -0.41, 0.51);
    this.scene.scale(0.25, 0.25, 0.1);
    
    this.door.display();
    
    this.scene.popMatrix()
  }

  drawSign() {
    this.scene.pushMatrix();
    this.scene.translate(0, -0.26, 0.51);
    this.scene.scale(0.4, 0.1, 0.1);
    
    this.sign.display();

    this.scene.popMatrix();
  } 

  display() {
    this.scene.pushMatrix();
    this.scene.scale(10, 10, 10);

    const originalState = {
      ambient: [...this.scene.appearance.ambient],
      diffuse: [...this.scene.appearance.diffuse],
      specular: [...this.scene.appearance.specular],
      shininess: this.scene.appearance.shininess,
      texture: this.scene.appearance.texture
    };

    this.scene.appearance.setAmbient(...this.buildingColor);
    this.scene.appearance.setDiffuse(...this.buildingColor);
    this.scene.appearance.setSpecular(0.1, 0.1, 0.1, 1);
    this.scene.appearance.setShininess(10);
    this.scene.appearance.setTexture(null);
    this.scene.appearance.apply();

    this.modules.forEach((module, index) => {
      this.scene.pushMatrix();

      // Position each module
      if (index === 0) {
        this.scene.translate(-(this.modules[1].width / 2 + module.width / 2), module.height / 2, 0);
      } 
      else if (index === 1) {
        this.scene.translate(0, module.height / 2, 0);
      } 
      else if (index === 2) {
        this.scene.translate(this.modules[1].width / 2 + module.width / 2, module.height / 2, 0);
      }

      // Display building structure
      this.scene.pushMatrix();
      this.scene.scale(module.width, module.height, module.depth);

      if (index === 1) { // Central module - only top face has texture
        const buildingColorState = {
          ambient: [...this.scene.appearance.ambient],
          diffuse: [...this.scene.appearance.diffuse]
        };

        // USE CURRENT HELIPORT TEXTURE HERE
        this.scene.appearance.setTexture(this.currentHeliportTexture);
        this.scene.appearance.apply();
        
        new MyUnitCubeQuad(
          this.scene,
          this.currentHeliportTexture, // Top face
          null, null, null, null, null // Other faces
        ).display();

        const originalAmbient = [...this.scene.appearance.ambient];
        const originalDiffuse = [...this.scene.appearance.diffuse];
        const originalSpecular = [...this.scene.appearance.specular];
        const originalShininess = this.scene.appearance.shininess;
        const originalTexture = this.scene.appearance.texture;

        this.scene.appearance.setAmbient(0.4, 0.4, 0, 1);
        this.scene.appearance.setDiffuse(1, 1, 0, 0.8);
        this.scene.appearance.setSpecular(0.2, 0.2, 0.2, 1);
        this.scene.appearance.setShininess(10);
        this.scene.appearance.setTexture(null);
        this.scene.appearance.apply();

        const signalSize = 0.08;
        const signalHeight = 0.02;
        const margin = 0.1;

        this.scene.setActiveShader(this.signalShader);
        this.drawSignal(0.5 - margin, 0.5 - margin, signalSize, signalHeight);
        this.drawSignal(-0.5 + margin, 0.5 - margin, signalSize, signalHeight);
        this.drawSignal(0.5 - margin, -0.5 + margin, signalSize, signalHeight);
        this.drawSignal(-0.5 + margin, -0.5 + margin, signalSize, signalHeight);
        this.scene.setActiveShader(this.scene.defaultShader);

        this.scene.appearance.setAmbient(...originalAmbient);
        this.scene.appearance.setDiffuse(...originalDiffuse);
        this.scene.appearance.setSpecular(...originalSpecular);
        this.scene.appearance.setShininess(originalShininess);
        this.scene.appearance.setTexture(originalTexture);
        this.scene.appearance.apply();

        this.scene.appearance.setAmbient(...buildingColorState.ambient);
        this.scene.appearance.setDiffuse(...buildingColorState.diffuse);
        this.scene.appearance.setTexture(null);

      } else { // Side modules - no textures
        this.scene.appearance.setTexture(null);
        this.scene.appearance.apply();
        new MyUnitCubeQuad(this.scene).display(); 
      }

      this.scene.popMatrix();

      // Draw door and sign for central module
      if (index === 1) {
        this.scene.pushMatrix();
        this.scene.scale(module.width, module.height, module.depth);
        this.drawDoor();
        this.drawSign();
        this.scene.popMatrix();
      }

      // Display windows
      const floorOffset = index === 1 ? 1 : 0;
      this.displayModuleWindows(module, floorOffset);
      
      this.scene.popMatrix();
    });
    
    // Restore original appearance state
    this.scene.appearance.setAmbient(...originalState.ambient);
    this.scene.appearance.setDiffuse(...originalState.diffuse);
    this.scene.appearance.setSpecular(...originalState.specular);
    this.scene.appearance.setShininess(originalState.shininess);
    this.scene.appearance.setTexture(originalState.texture);
    this.scene.appearance.apply();

    this.scene.popMatrix();
  }

  drawSignal(x, z, size, height) {
    this.scene.pushMatrix();
    this.scene.translate(x, 0.5 + height/2, z);
    this.scene.scale(size, height, size);
    this.signal.display();
    this.scene.popMatrix();
  }

  displayModuleWindows(module, floorOffset) {
    const floorHeight = module.height / (module.windows.length + floorOffset);
      
    module.windows.forEach((floorWindows, floorIndex) => {
      const floorCenterY = (floorIndex + floorOffset + 0.5) * floorHeight;
      const yPos = floorCenterY - (module.height / 2);
        
      floorWindows.forEach((windowData) => {
        this.scene.pushMatrix();
        const zOffset = module.depth / 2 + 0.05;
        
        this.scene.translate(
          windowData.offsetX, 
          yPos, 
          zOffset
        );
        this.scene.scale(0.8, 0.8, 0.1);
        
        this.scene.appearance.setTexture(this.windowTexture);
        this.scene.appearance.apply();
        windowData.window.display();
        this.scene.popMatrix();
      });
    });
  } 
}
