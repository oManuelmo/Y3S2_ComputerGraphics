import { CGFscene, CGFcamera, CGFaxis, CGFtexture, CGFappearance, CGFshader } from "../lib/CGF.js";
import { MyPlane } from "./MyPlane.js";
import { MySphere } from "./MySphere.js";
import { MyBuilding } from "./MyBuilding.js";
import { MyPanorama } from "./MyPanorama.js";
import { MyForest } from "./MyForest.js";
import { MyHeli } from "./MyHeli.js";
import { MyFire } from "./MyFire.js";
import { MyLake } from "./MyLake.js";

/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
  constructor() {
    super();

    this.heliScale = 8;
    this.heliOffset = { x: 0, y: 74, z: -50 };

    this.forestRows = 5;
    this.forestCols = 4;
    this.forestAreaWidth = 10;
    this.forestAreaDepth = 8;

    this.fireCount = 3;
    this.fireAreaWidth = 10;
    this.fireAreaDepth = 8;
    this.fireAreaCenter = { x: 0, y: 0, z: 130 };
    this.fireExtinguishRadius = 15;

    this.centralExtraFloors = 1;
    this.sideFloors = 3;
    this.buildingWidth = 12;
    this.numWindows = 2;
  }

  init(application) {
    super.init(application);

    this.initCameras();
    this.initLights();

    //Background color
    this.gl.clearColor(0, 0, 0, 1.0);

    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);

    this.enableTextures(true);

    this.setUpdatePeriod(50);
    
    //Textures initialization
    this.appearance = new CGFappearance(this);
    this.appearance.setAmbient(0.3, 0.3, 0.3, 1);
		this.appearance.setDiffuse(0.7, 0.7, 0.7, 1);
		this.appearance.setSpecular(0.0, 0.0, 0.0, 1);
		this.appearance.setShininess(120);
    
    this.textureGrass = new CGFtexture(this, "textures/grass.jpg");
    this.textureEarth = new CGFtexture(this, "textures/earth.jpg");
    this.texturePanorama = new CGFtexture(this, "textures/panorama.jpg");
    this.textureTrunk = new CGFtexture(this, "textures/trunk.jpg");
    this.textureCanopy = new CGFtexture(this, "textures/canopy.jpg");
    this.textureFire = new CGFtexture(this, "textures/fire.jpg");
    this.textureWater = new CGFtexture(this, "textures/waterTex.jpg");
    this.appearance.setTextureWrap('REPEAT', 'REPEAT');
    
    //Initialize scene objects
    this.axis = new CGFaxis(this, 20, 1);
    this.selectedObject = 0

    this.textureWindow = new CGFtexture(this, "textures/window.png");
    this.heliportTexture = new CGFtexture(this, "textures/heliport.png");
    this.heliportUpTexture = new CGFtexture(this, "textures/heliport_up.jpg");
    this.heliportDownTexture = new CGFtexture(this, "textures/heliport_down.jpg");
    this.signTexture = new CGFtexture(this, "textures/sign.png");
    this.doorTexture = new CGFtexture(this, "textures/door.png");
    this.walkwayTexture = new CGFtexture(this, "textures/walkway.jpg");
    
    this.signalShader = new CGFshader(this.gl,"shaders/signal.vert","shaders/signal.frag");
    this.fireShader = new CGFshader(this.gl, "shaders/fire.vert", "shaders/fire.frag");
    this.lakeShader = new CGFshader(this.gl, "shaders/lake.vert", "shaders/lake.frag");

    this.building = new MyBuilding(this, this.buildingWidth, this.sideFloors, this.numWindows, this.centralExtraFloors, this.textureWindow, [0.533, 0.6, 0.6, 1], this.heliportTexture, this.signTexture, this.doorTexture, this.heliportUpTexture, this.heliportDownTexture, this.signalShader);
    this.plane = new MyPlane(this, 64),
    this.panorama= new MyPanorama(this, this.texturePanorama);
    
    // Forest with 5x4 trees
    this.forest = new MyForest(
      this,
      this.forestRows,
      this.forestCols,
      this.forestAreaWidth,
      this.forestAreaDepth,
      this.textureTrunk,
      this.textureCanopy
    );

    this.heli = new MyHeli(this, 32, 16);
    this.lastUpdateTime = 0;
    this.speedFactor = 1.0;

    this.fire = new MyFire(this, 3, 3, this.textureFire, this.fireShader);
    this.fireOffsets = [];

    for (let i = 0; i < this.fireCount; i++) {
      const x = this.fireAreaCenter.x + (Math.random() - 0.5) * this.fireAreaWidth*8;
      const y = this.fireAreaCenter.y + (Math.random() - 0.5) * 1.5;
      const z = this.fireAreaCenter.z + (Math.random() - 0.5) * this.fireAreaDepth*8;
      const scale = 4.5 + Math.random()*5;
      const rot = Math.random() * 2 * Math.PI;

      this.fireOffsets.push({ x, y, z, scale, rot });
    }
    this.lake = new MyLake(this, 100, this.textureWater, this.lakeShader);

    this.walkway = new MyPlane(this, 64);
  }

  initLights() {
    this.lights[0].setAmbient(0.8, 0.8, 0.8, 1);
    this.lights[0].setPosition(200, 200, 200, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].enable();
    this.lights[0].update();
  }

  initCameras() {
    this.camera = new CGFcamera(
      0.6,
      0.1,
      1000,
      vec3.fromValues(300, 100, 350),
      vec3.fromValues(0, 0, 0)
    );
  }

  checkKeys() {
    var text = "Keys pressed: ";
    var keysPressed = false;

    // Check for key codes e.g. in https://keycode.info/

    if (this.gui.isKeyPressed("KeyW")) {
        this.heli.accelerate(this.speedFactor);
    }
    else if (this.gui.isKeyPressed("KeyS")) {
        this.heli.accelerate(-this.speedFactor);
    }
    else {
      this.heli.levelOut();
    }

    if (this.gui.isKeyPressed("KeyA")) {
        this.heli.turn(this.speedFactor);
    }
    if (this.gui.isKeyPressed("KeyD")) {
        this.heli.turn(-this.speedFactor);
    }

    if (this.gui.isKeyPressed("KeyP")) {
        this.heli.ascend();
    }
    if (this.gui.isKeyPressed("KeyL")) {
        this.heli.descend();
    }
    if (this.gui.isKeyPressed("KeyO")) {
        this.heli.releaseWater();
    }
  }

  update(t) {
    
    if (!this.lastUpdateTime) {
        this.lastUpdateTime = t;
        return;
    }

    const delta_t = (t - this.lastUpdateTime) / 1000;
    this.lastUpdateTime = t;
    
    this.heli.update(delta_t);
    this.fire.update(t);
    this.lake.update(t);

    let heliState = 'normal';
    if (this.heli.isAscending && !this.heli.hasBucket) heliState = 'ascending';
    else if (this.heli.isLanding) heliState = 'landing';
    
    this.building.update(t, heliState);

    this.heli.updateFirePositions(this.fireOffsets);

    const extinguishedFires = this.heli.updateWaterParticles(delta_t);

    if (extinguishedFires.length > 0) {
        this.fireOffsets = this.fireOffsets.filter((_, index) => 
            !extinguishedFires.includes(index)
        );
    }
    
    this.checkKeys();
  }

  setDefaultAppearance() {
    this.setAmbient(1.0, 1.0, 1.0, 1.0);
    this.setDiffuse(0.5, 0.5, 0.5, 1.0);
    this.setSpecular(0.5, 0.5, 0.5, 1.0);
    this.setShininess(10.0);
  }

  regenerateForest() {
    this.forest = new MyForest(
      this,
      this.forestRows,
      this.forestCols,
      this.forestAreaWidth,
      this.forestAreaDepth,
      this.textureTrunk,
      this.textureCanopy
    );
  }

  regenerateBuilding() {
    this.building = new MyBuilding(
      this,
      this.buildingWidth,
      this.sideFloors,
      this.numWindows,
      this.centralExtraFloors,
      this.textureWindow,
      [0.533, 0.6, 0.6, 1],
      this.heliportTexture,
      this.signTexture,
      this.doorTexture,
      this.heliportUpTexture,
      this.heliportDownTexture,
      this.signalShader
    );
  }

  regenerateFire() {
    this.fireOffsets = [];
    for (let i = 0; i < this.fireCount; i++) {
      const x = this.fireAreaCenter.x + (Math.random() - 0.5) * this.fireAreaWidth*8;
      const y = this.fireAreaCenter.y + (Math.random() - 0.5) * 1.5;
      const z = this.fireAreaCenter.z + (Math.random() - 0.5) * this.fireAreaDepth*8;
      const scale = 4.5 + Math.random()*5;
      const rot = Math.random() * 2 * Math.PI;

      this.fireOffsets.push({ x, y, z, scale, rot });
    }
  }

  display() {
    // ---- BEGIN Background, camera and axis setup
    // Clear image and depth buffer everytime we update the scene
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    // Initialize Model-View matrix as identity (no transformation
    this.updateProjectionMatrix();
    this.loadIdentity();
    // Apply transformations corresponding to the camera position relative to the origin
    this.applyViewMatrix();

    // Draw axis
    //this.axis.display();

    this.appearance.apply()

    this.setDefaultAppearance();

    this.pushMatrix();
    this.appearance.setTexture(this.textureGrass);
    this.textureGrass.bind();
    this.scale(1300, 1, 1300);
    this.rotate(-Math.PI / 2, 1, 0, 0);
    this.plane.display();
    this.textureGrass.unbind();
    this.popMatrix();

    this.pushMatrix();
    this.appearance.setTexture(null); 
    this.appearance.apply();
    this.translate(0, 0, -50);
    this.building.display();
    this.popMatrix();

    this.pushMatrix();
    this.panorama.setPosition(this.camera.position);
    this.panorama.display();
    this.popMatrix();

    this.pushMatrix();
    this.translate(0, 0, 130);
    this.scale(10, 10, 10); 
    this.forest.display();
    this.popMatrix();

    this.pushMatrix();
    this.translate(0, 13, -50); 
    this.translate(0, this.building.getHeight(), 0); 
    this.scale(8, 8, 8);
    this.heli.display();
    this.popMatrix(); 

    this.pushMatrix();
    this.setActiveShader(this.fireShader);
    for (let i = 0; i < this.fireOffsets.length; i++) {
      const t = this.fireOffsets[i];
      this.pushMatrix();
      this.translate(t.x, t.y, t.z);
      this.rotate(t.rot, 0, 1, 0);
      this.scale(t.scale, t.scale, t.scale);
      this.fire.display();
      this.popMatrix();
    }
    this.setActiveShader(this.defaultShader);
    this.popMatrix();


    this.pushMatrix();
    this.setActiveShader(this.lakeShader);
    this.translate(200, 0.5, 24); 
    this.lake.display();
    this.setActiveShader(this.defaultShader);
    this.popMatrix();

    this.pushMatrix();
    this.textureWater.unbind();
    this.appearance.setTexture(this.walkwayTexture);
    this.walkwayTexture.bind();
    this.translate(0, 0.5, 0); 
    this.scale(15, 1, 15);
    this.rotate(-Math.PI / 2, 1, 0, 0);

    for (let y = 2; y >= -5; y--) {
      this.pushMatrix();
      this.translate(0, y, 0); 
      this.walkway.display();
      this.popMatrix();
    }

    for (let x = 1; x <= 6; x++) {
      this.pushMatrix();
      this.translate(x, -2, 0); 
      this.walkway.display();
      this.popMatrix();
    }

    this.walkwayTexture.unbind();
    this.popMatrix();

  }
}