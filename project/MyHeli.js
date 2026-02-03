import { CGFobject, CGFappearance, CGFtexture } from '../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyCone } from './MyCone.js';
import { MySphere } from './MySphere.js';
import { MyUnitCubeQuad } from './MyUnitCubeQuad.js';
import { MyBucket } from './MyBucket.js';

/**
 * MyHeli
 * 
 * Represents a helicopter object with position, rotation, and velocity.
 * It is composed of several 3D components initialized internally.
 * 
 * @constructor
 * @param {CGFscene} scene - Reference to the CGFscene
 * @param {number} slices - Number of slices used for rounded components
 * @param {number} stacks - Number of stacks used for rounded components
 * @param {Array<number>} initialPosition - Initial position of the helicopter [x, y, z]
 * @param {number} initialAngle - Initial rotation angle around the Y-axis
 * @param {Array<number>} initialVelocity - Initial velocity vector [vx, vy, vz]
 */
export class MyHeli extends CGFobject {
    constructor(scene, slices = 16, stacks = 8, initialPosition = [0, 0, 0], initialAngle = 0, initialVelocity = [0, 0, 0]) {
        super(scene);
        this.position = [...initialPosition]; // [x, y, z]
        this.angle = initialAngle; // angle around YY
        this.velocity = [...initialVelocity]; // [vx, vy, vz]
        this.createMaterials();
        this.initComponents(slices, stacks);
        this.initState();
    }

    // ==============================================
    //               INITIALIZATION
    // ==============================================

    initComponents(slices, stacks) {
        this.body = new MySphere(this.scene, 50, 50, false);
        this.window = new MySphere(this.scene, 50, 50, false);
        this.tail = new MyCone(this.scene, slices, stacks);
        this.drift1 = new MyUnitCubeQuad(this.scene, this.metalTexture, this.metalTexture, this.metalTexture, this.metalTexture, this.metalTexture, this.metalTexture);
        this.drift2 = new MyUnitCubeQuad(this.scene, this.metalTexture, this.metalTexture, this.metalTexture, this.metalTexture, this.metalTexture, this.metalTexture);
        this.mainHelixBase = new MyCylinder(this.scene, slices, stacks);
        this.mainHelix1 = new MyUnitCubeQuad(this.scene);
        this.mainHelix2 = new MyUnitCubeQuad(this.scene);
        this.backHelix1 = new MyUnitCubeQuad(this.scene);
        this.backHelix2 = new MyUnitCubeQuad(this.scene);
        this.backHelixBase = new MyCylinder(this.scene, slices, stacks);
        this.landingskid1 = new MyCylinder(this.scene, slices, stacks);
        this.landingskid2 = new MyCylinder(this.scene, slices, stacks);
        this.skidconnection = new MyCylinder(this.scene, slices, stacks);
        this.bucket = new MyBucket(this.scene);
        this.particle = new MySphere(this.scene, slices, stacks);
    }

    initState() {
        // Position and movement
        this.position ??= [0, 0, 0]; // Initial position (x, y, z)
        this.velocity ??= [0, 0, 0]; // Velocity vector (x, y, z)
        this.angle ??= 0; // Orientation angle around Y axis
        this.speed = 0; 
        this.acceleration = 0.1;
        this.maxSpeed = 10;
        this.turnRate = 5; // in degrees

        // Flight Dynamics
        this.isFlying = false;
        this.cruiseAltitude = 4;
        this.minAltitude = -7.8;
        this.isAscending = false;
        this.isDescending = false;
        this.landingAltitude = 0;
        this.reachedCruiseAltitude = false;

        // Return to Heliport logic
        this.returningToHeliport = false;
        this.returnPhase = 'none'; // 'none', 'turning', 'ascending', 'moving', 'descending'
        this.returnTargetAngle = 0;

        // Rotor
        this.rotorAngle = 0;
        this.rotorSpeed = 0;
        this.maxRotorSpeed = 500;
        this.rotorState = 'stopped'; // stopped, accelerating, at_speed, decelerating
        this.rotorAcceleration = 100;
        this.rotorDeceleration = 100; 

        // Tilt
        this.currentTiltAngle = 0;  
        this.targetTiltAngle = 0;   
        this.tiltSpeed = 45;        
        this.maxTiltAngle = 10;     

        // Water Bucket logic
        this.hasBucket = false;
        this.isCollectingWater = false;
        this.hasWater = false;
        this.waterCollectionAltitude = -6.8; 
        this.collectionRadius = 11;

        // Bucket animation
        this.bucketPosition = [0, -1.4, 0]; // relative to helicopter
        this.bucketLoweringSpeed = 2;
        this.bucketRaisingSpeed = 4; 
        this.maxBucketHeight = -1.4;  
        this.minBucketHeight = -2.8; 
        this.isLoweringBucket = false;
        this.isRaisingBucket = false;

        this.waterParticles = [];
        this.waterParticleLifetime = 1.0;
        this.particleSize = 0.3;

        this.firePositions = [];
        this.fireExtinguishRadius = 30;

        // Environment Positions
        this.heliportPosition = [0, 0, 0]; 
        this.lakePosition = [25, -7.8, 10];
        this.heliportRadius = 2;
    }

    // ==============================================
    //               MATERIALS
    // ==============================================

    createMaterials() {
        this.metalTexture = new CGFtexture(this.scene, 'textures/metal.jpg');
        
        this.bodyMaterial = new CGFappearance(this.scene);
        this.bodyMaterial.setAmbient(0.2, 0.2, 0.2, 1);
        this.bodyMaterial.setDiffuse(0.4, 0.4, 0.4, 1);
        this.bodyMaterial.setSpecular(0.1, 0.1, 0.1, 1);
        this.bodyMaterial.setShininess(10);
        this.bodyMaterial.setTexture(this.metalTexture);
        this.bodyMaterial.setTextureWrap('REPEAT', 'REPEAT');


        // Window material (baby blue)
        this.windowMaterial = new CGFappearance(this.scene);
        this.windowMaterial.setAmbient(0.2, 0.2, 0.3, 0.7);
        this.windowMaterial.setDiffuse(0.7, 0.8, 0.9, 0.7);
        this.windowMaterial.setSpecular(0.9, 0.9, 0.9, 0.7);
        this.windowMaterial.setShininess(120);

        // Metal parts material
        this.metalMaterial = new CGFappearance(this.scene);
        this.metalMaterial.setAmbient(0.3, 0.3, 0.3, 1);
        this.metalMaterial.setDiffuse(0.8, 0.8, 0.8, 1);
        this.metalMaterial.setSpecular(0.9, 0.9, 0.9, 1);
        this.metalMaterial.setShininess(150);

        // Water particles material
        this.waterTexture = new CGFtexture(this.scene, "textures/waterTex.jpg");
        this.waterMaterial = new CGFappearance(this.scene);
        this.waterMaterial.setAmbient(0.4, 0.8, 0.8, 1);
        this.waterMaterial.setDiffuse(0.2, 0.4, 0.8, 1);
        this.waterMaterial.setSpecular(0.6, 0.6, 0.8, 1);
        this.waterMaterial.setShininess(120);
        this.waterMaterial.setTexture(this.waterTexture);
        this.waterMaterial.setTextureWrap('REPEAT', 'REPEAT');

    }

    // ==============================================
    //               UPDATE LOGIC
    // ==============================================

    update(delta_t) {
        this.handleVerticalMovement();

        this.updatePosition(delta_t);

        this.enforceAltitudeLimits();

        this.updateRotorSystem(delta_t);

        this.updateTiltSystem(delta_t);

        this.updateReturnToHeliport(delta_t);

        if (this.isAscending && this.position[1] > 1 && !this.hasBucket) {
            this.hasBucket = true;
        }

        if (this.reachedCruiseAltitude && !this.isLoweringBucket && !this.isRaisingBucket && 
            this.bucketPosition[1] >= this.maxBucketHeight) {
            this.isLoweringBucket = true;
        }

        this.updateBucketPosition(delta_t);

        if (this.isAtWaterCollectionAltitude() && 
            this.calculateDistance(this.position, this.lakePosition) < this.collectionRadius) {
            this.fillBucket();
        }

        this.updateWaterParticles(delta_t);

        this.worldPosition = [
            this.scene.heliOffset.x + (this.position[0] * this.scene.heliScale),
            this.scene.heliOffset.y + (this.position[1] * this.scene.heliScale),
            this.scene.heliOffset.z + (this.position[2] * this.scene.heliScale)
        ];
    }

    handleVerticalMovement() {
        if (this.isAscending || this.isDescending) {
            this.velocity[0] = 0; 
            this.velocity[2] = 0;
        }
    }

    updatePosition(delta_t) {
        this.position[0] += this.velocity[0] * delta_t;
        this.position[1] += this.velocity[1] * delta_t;
        this.position[2] += this.velocity[2] * delta_t;
    }

    enforceAltitudeLimits() {
        // cruise altitude limit
        if (this.position[1] >= this.cruiseAltitude) {
            this.position[1] = this.cruiseAltitude;
            this.velocity[1] = 0;
            this.isAscending = false;
            if (!this.reachedCruiseAltitude) {
                this.reachedCruiseAltitude = true;
                if (this.hasBucket && !this.isLoweringBucket && !this.isRaisingBucket) {
                    this.isLoweringBucket = true;
                }
            }
        }
        else {
            this.reachedCruiseAltitude = false;
        }

        // landing logic
        if (this.isLanding && this.position[1] <= this.landingAltitude) {
            this.handleLandingCompletion();
        }

        // water collection logic
        if (this.isCollectingWater && this.position[1] <= this.waterCollectionAltitude) {
            this.handleWaterCollectionCompletion();
        }  

        // minimum altitude limit
        this.position[1] = Math.max(this.minAltitude, this.position[1]);
    }

    handleLandingCompletion() {
        this.position[1] = this.landingAltitude;
        this.velocity = [0, 0, 0];
        this.isFlying = false;
        this.isLanding = false;
        this.isDescending = false;
        this.hasBucket = false;
        this.rotorState = 'decelerating';
        this.targetTiltAngle = 0;
        this.currentTiltAngle = 0;

        this.bucketPosition[1] = this.maxBucketHeight;
        this.isRaisingBucket = true;
        this.isLoweringBucket = false;

         if (this.position[1] < 0.5) {
            this.hasBucket = false;
        }
    }

    handleWaterCollectionCompletion() {
        this.position[1] = this.waterCollectionAltitude;
        this.velocity = [0, 0, 0];
        this.speed = 0;
        this.velocity[1] = 0;
        this.isDescending = false;
        this.isCollectingWater = false;
        this.rotorState = 'at_speed';
        this.rotorSpeed = this.maxRotorSpeed;
        this.targetTiltAngle = 0;

        this.bucketPosition[1] = this.minBucketHeight;
        this.isRaisingBucket = false;
        this.isLoweringBucket = false;
        this.fillBucket();
    }

    updateRotorSystem(delta_t) {
        this.updateRotorSpeed(delta_t);
        this.rotorAngle += this.rotorSpeed * delta_t * 0.01;
    }

    updateTiltSystem(delta_t) {
        if (Math.abs(this.currentTiltAngle - this.targetTiltAngle) > 0.1) {
            const direction = this.targetTiltAngle > this.currentTiltAngle ? 1 : -1;
            this.currentTiltAngle += direction * this.tiltSpeed * delta_t;
            
            if ((direction > 0 && this.currentTiltAngle > this.targetTiltAngle) ||
                (direction < 0 && this.currentTiltAngle < this.targetTiltAngle)) {
                this.currentTiltAngle = this.targetTiltAngle;
            }
        } else {
            this.currentTiltAngle = this.targetTiltAngle;
        }
    }

    updateReturnToHeliport(delta_t) {
        if (!this.returningToHeliport) return;

        switch (this.returnPhase) {
            case 'turning':
                this.handleTurningPhase(delta_t);
                break;
                
            case 'ascending':
                this.isAscending = true;
                this.isDescending = false;
                this.handleAscendingPhase(delta_t);
                break;
                
            case 'moving':
                this.isAscending = false;
                this.isDescending = false;
                this.handleMovingPhase(delta_t);
                break;
                
            case 'descending':
                this.isAscending = false;
                this.isDescending = true;
                this.isLanding = true;
                this.handleDescendingPhase(delta_t);
                break;
        }
    }

    updateBucketPosition(delta_t) {
        if (this.isLoweringBucket) {
            // lower if at cruise altitude and not above lake
            if (this.reachedCruiseAltitude && this.calculateDistance(this.position, this.lakePosition) >= this.collectionRadius) {
                this.bucketPosition[1] -= this.bucketLoweringSpeed * delta_t;
                if (this.bucketPosition[1] <= this.minBucketHeight) {
                    this.bucketPosition[1] = this.minBucketHeight;
                    this.isLoweringBucket = false;
                }
            }
        } else if (this.isRaisingBucket) {
            // raise the bucket unless we're collecting water
            if (this.isLanding) {
                this.bucketPosition[1] += this.bucketRaisingSpeed * delta_t;
                if (this.bucketPosition[1] >= this.maxBucketHeight) {
                    this.bucketPosition[1] = this.maxBucketHeight;
                    this.isRaisingBucket = false;
                }
            }
        }

        // stop any bucket movement when above lake and descending
        if (this.isDescending && this.calculateDistance(this.position, this.lakePosition) < this.collectionRadius) {
            this.isLoweringBucket = false;
            this.isRaisingBucket = false;
            if (this.isCollectingWater) {
                this.bucketPosition[1] = this.minBucketHeight;
            }
        }
    }
    
    // ==============================================
    //               ROTOR CONTROL
    // ==============================================

    updateRotorSpeed(delta_t) {
        switch(this.rotorState) {
            case 'stopped':
                if (this.isFlying) {
                    this.rotorState = 'accelerating';
                }
                break;
                
            case 'accelerating':
                this.rotorSpeed = Math.min(this.rotorSpeed + this.rotorAcceleration * delta_t, this.maxRotorSpeed);
                
                // only starts ascending when rotors reach maxspeed
                if (this.rotorSpeed >= this.maxRotorSpeed && this.isAscending) {
                    this.velocity[1] = 3;
                    this.rotorState = 'at_speed';
                }
                
                break;
                
            case 'at_speed':
                // keep maximum rotor speed
                this.rotorSpeed = this.maxRotorSpeed;
                
                // if it's landing, starts decelerating when it reaches the floor
                if (this.isLanding && this.position[1] <= this.landingAltitude) {
                    this.rotorState = 'decelerating';
                }
                break;
                
            case 'decelerating':
                this.rotorSpeed = Math.max(this.rotorSpeed - this.rotorDeceleration * delta_t, 0);
                
                if (this.rotorSpeed <= 0) {
                    this.rotorState = 'stopped';
                    this.rotorSpeed = 0;
                }
                break;
        }
    }

    // ==============================================
    //               MOVEMENT CONTROL
    // ==============================================

    turn(v) { // v is the direction
        if (this.returningToHeliport || !this.isFlying || this.isAscending || this.isDescending) return;

        this.angle += v * this.turnRate;
        this.angle = (this.angle + 360) % 360;

        if (!this.isAtWaterCollectionAltitude()) {
            this.updateVelocity();
        }
    }

    levelOut() {
        this.targetTiltAngle = 0;
    }

    accelerate(v) { // v is the direction
        if (this.returningToHeliport || this.isAscending || this.isDescending) return;
        if (!this.isFlying) return;

        if (this.isAtWaterCollectionAltitude()) {
            this.speed = 0;
            this.targetTiltAngle = 0;
            this.updateVelocity();
            return;
        }
        
        if (v !== 0) {
            this.speed = Math.max(0, Math.min(this.speed + v * this.acceleration, this.maxSpeed));
            if (v > 0) {
                this.targetTiltAngle = -this.maxTiltAngle;
            } else if (v < 0) {
                this.targetTiltAngle = this.maxTiltAngle;
            }
        } else {
            this.targetTiltAngle = 0;
        }
        this.updateVelocity();
    }

    updateVelocity() {
        if (this.isAtWaterCollectionAltitude()) {
            this.velocity[0] = 0;
            this.velocity[2] = 0;
            this.speed = 0;
            return;
        }
        const radians = (this.angle + 90) * Math.PI / 180;
        this.velocity[0] = this.speed * Math.sin(radians);
        this.velocity[2] = this.speed * Math.cos(radians);
    }

    // ==============================================
    //               VERTICAL CONTROL
    // ==============================================

    ascend() {
        if (this.returningToHeliport) return;

        if (this.position[1] <= this.waterCollectionAltitude) {
            this.handleWaterLevelAscent();
            return;
        }

        // if heli is descending or landing, abort
        if (this.isDescending || this.isLanding) {
            this.isDescending = false;
            this.isLanding = false;
            this.isCollectingWater = false;
            this.velocity[1] = 3; // Immediate upward velocity
        }

        if (!this.isFlying) {
            this.isFlying = true;
            this.hasBucket = false;
            this.rotorState = 'accelerating';
            this.velocity[1] = 0;
            this.reachedCruiseAltitude = false;

            this.bucketPosition[1] = this.maxBucketHeight;
            this.isLoweringBucket = false;
            this.isRaisingBucket = false;
        }

        if (!this.isAscending) {
            this.isAscending = true;
            this.isDescending = false;
            this.isLanding = false;
            this.isCollectingWater = false;

            if (this.rotorState !== 'accelerating' && this.rotorState !== 'at_speed') {
                this.rotorState = 'accelerating';
            }
        }
    }

    handleWaterLevelAscent() {
        this.isFlying = true;
        this.hasBucket = true;
        this.isAscending = true;
        this.isDescending = false;
        this.isLanding = false;
        this.isCollectingWater = false;
        
        if (this.rotorState === 'at_speed') {
            this.velocity[1] = 3;
        } 
        else {
            this.rotorState = 'accelerating';
        }
    }

    descend() {
        if (this.returningToHeliport || !this.isFlying) return;

        const shouldDescend = this.checkDescentConditions();
        const distanceToLake = this.calculateDistance(this.position, this.lakePosition);
        if (shouldDescend) {
            this.prepareForDescent();

            if (this.calculateDistance(this.position, this.heliportPosition) < this.heliportRadius) {
                this.isRaisingBucket = true;
                this.isLoweringBucket = false;
                this.isDescending = true;
                this.isCollectingWater = true;
            }
        } 
        else if (distanceToLake > this.collectionRadius) {
            this.startReturnToHeliport();
        }
    }

    checkDescentConditions() {
        // check if heli is above heliport or lake (within a certain radius)
        const distanceToHeliport = this.calculateDistance(this.position, this.heliportPosition);
        const distanceToLake = this.calculateDistance(this.position, this.lakePosition);

        // to descend on lake it must be stopped
        if (distanceToLake < this.collectionRadius && this.hasBucket) {
            return this.speed === 0 && Math.abs(this.velocity[0]) < 0.01 && Math.abs(this.velocity[2]) < 0.01;
        }

        return distanceToHeliport < this.heliportRadius || (distanceToLake < this.collectionRadius && this.hasBucket);
    }

    calculateDistance(pos1, pos2) {
        return Math.sqrt(
            Math.pow(pos1[0] - pos2[0], 2) +
            Math.pow(pos1[2] - pos2[2], 2)
        );
    }

    prepareForDescent() {
        this.isDescending = true;
        this.isAscending = false;

        this.velocity = [0, 0, 0];
        this.speed = 0;
        this.targetTiltAngle = 0;

        const distanceToHeliport = this.calculateDistance(this.position, this.heliportPosition);
        const distanceToLake = this.calculateDistance(this.position, this.lakePosition);

        if (distanceToHeliport < this.heliportRadius) {
            this.initiateLanding();
            if (this.bucketPosition[1] < this.maxBucketHeight) {
                this.isRaisingBucket = true;
            }
        } 
        else if (distanceToLake < this.collectionRadius && this.hasBucket) {
            this.initiateWaterCollection();
            this.isRaisingBucket = false;
            this.isLoweringBucket = false;
        }
    }

    initiateLanding() {
        this.isLanding = true;
        // Start raising bucket when landing
        if (this.bucketPosition[1] < this.maxBucketHeight) {
            this.isRaisingBucket = true;
            this.isLoweringBucket = false;
        }
        if (this.position[1] > this.landingAltitude) {
            this.velocity = [this.velocity[0], -3, this.velocity[2]];
        }
    }

    initiateWaterCollection() {
        this.isCollectingWater = true;
        if (this.position[1] > this.waterCollectionAltitude) {
            this.velocity = [this.velocity[0], -3, this.velocity[2]];
        }
        this.isLoweringBucket = false;
        this.isRaisingBucket = false;
    }

    isAtWaterCollectionAltitude() {
        return Math.abs(this.position[1] - this.waterCollectionAltitude) < 0.1;
    }

    
    // ==============================================
    //            RETURN TO HELIPORT
    // ==============================================

    startReturnToHeliport() {
        if (this.returningToHeliport) return;

        this.returningToHeliport = true;
        this.returnPhase = 'turning';
        
        this.velocity = [0, 0, 0];
        this.speed = 0;
        this.targetTiltAngle = 0;

        this.isAscending = false;
        this.isDescending = false;
        this.isLanding = false;

        if (this.rotorState !== 'at_speed') {
            this.rotorState = 'accelerating';
        }
    }

    handleTurningPhase(delta_t) {
        const dx = this.heliportPosition[0] - this.position[0];
        const dz = this.heliportPosition[2] - this.position[2];

        let targetAngle = Math.atan2(dx, dz) * (180 / Math.PI) - 90; // degrees
        targetAngle = (targetAngle + 360) % 360;
        let currentAngle = (this.angle + 360) % 360;

        let angleDiff = (targetAngle - currentAngle + 540) % 360 - 180;

        if (Math.abs(angleDiff) > 1) {
            const turnStep = Math.min(this.turnRate, Math.abs(angleDiff)); 
            this.angle += (angleDiff > 0 ? 1 : -1) * turnStep;
            this.angle = (this.angle + 360) % 360;
        } else {
            this.angle = targetAngle;
            this.returnPhase = this.position[1] < this.cruiseAltitude ? 'ascending' : 'moving';
        }
    }

    handleAscendingPhase(delta_t) {
        if (this.position[1] < this.cruiseAltitude) {
            this.velocity[1] = 3;
        } else {
            this.position[1] = this.cruiseAltitude;
            this.velocity[1] = 0;
            this.returnPhase = 'moving';
        }
    }

    handleMovingPhase(delta_t) {
        const distanceToHeliportCenter = this.calculateDistance(this.position, this.heliportPosition);
        
        if (distanceToHeliportCenter > 0.1) {
            const moveSpeed = 5;
            const radians = (this.angle + 90) * Math.PI / 180;
            this.velocity[0] = moveSpeed * Math.sin(radians);
            this.velocity[2] = moveSpeed * Math.cos(radians);

            if (distanceToHeliportCenter < 0.3) {
                this.position[0] = this.heliportPosition[0];
                this.position[2] = this.heliportPosition[2];
                this.velocity = [0, 0, 0];
                this.returnPhase = 'descending';
            }
        } else {
            this.velocity = [0, 0, 0];
            this.returnPhase = 'descending';
        }
    }

    handleDescendingPhase(delta_t) {
        if (this.position[1] > this.landingAltitude) {
            // raise bucket when close to landing
            if (this.position[1] < 2 && this.bucketPosition[1] < this.maxBucketHeight) {
                this.isRaisingBucket = true;
            }
            this.velocity[1] = -3;
        } else {
            this.position[1] = this.landingAltitude;
            this.velocity = [0, 0, 0];
            this.isFlying = false;
            this.returningToHeliport = false;
            this.returnPhase = 'none';
            this.rotorState = 'decelerating';
            this.hasBucket = false;
            this.isRaisingBucket = false;
            this.isDescending = false;
            this.isLanding = false;
        }
    }

    // ==============================================
    //                Bucket Logic
    // ==============================================

    fillBucket() {
        if (!this.hasWater && this.hasBucket) {
            this.hasWater = true;
            this.bucket.fill();
        }
        this.isCollectingWater = false;
    }

    releaseWater() {
        if (!this.hasWater || !this.hasBucket) return false;

        const isAboveFire = this.firePositions.some(firePos => {
            const dx = this.worldPosition[0] - firePos[0];
            const dz = this.worldPosition[2] - firePos[2];
            const horizontalDist = Math.sqrt(dx * dx + dz * dz);
            return horizontalDist < this.fireExtinguishRadius;
        }); 

        if (!isAboveFire) {
            return false;
        }

        this.hasWater = false;
        this.bucket.empty();
        this.bucket.dropBottomTemporarily();
        this.createWaterParticles();
        return true;
    }

    createWaterParticles() {
        const baseY = this.bucketPosition[1] - 0.5;
        
        for (let i = 0; i < 30; i++) {
            this.waterParticles.push({
                position: [
                    (Math.random() - 0.5) * 0.5, 
                    baseY + Math.random() * 0.2, 
                    (Math.random() - 0.5) * 0.3
                ],
                velocity: [
                    (Math.random() - 0.5) * 1.5,
                    -3.0 - Math.random() * 2,   
                    (Math.random() - 0.5) * 1.5
                ],
                size: this.particleSize * (0.8 + Math.random() * 0.4),
                lifetime: this.waterParticleLifetime * (0.5 + Math.random())
            });
        }
    }

    updateWaterParticles(delta_t) {
        const extinguishedFires = new Set();

        for (let i = this.waterParticles.length - 1; i >= 0; i--) {
            const p = this.waterParticles[i];
            
            p.position[0] += p.velocity[0] * delta_t;
            p.position[1] += p.velocity[1] * delta_t;
            p.position[2] += p.velocity[2] * delta_t;
            
            p.velocity[1] -= 3.0 * delta_t;
            
            p.lifetime -= delta_t;
            
            if (p.lifetime <= 0) {
                this.waterParticles.splice(i, 1);

                this.firePositions.forEach((firePos, index) => {
                    const dist = Math.sqrt(
                        Math.pow(this.worldPosition[0] - firePos[0], 2) +
                        Math.pow(this.worldPosition[2] - firePos[2], 2)
                    );
                    
                    if (dist < this.fireExtinguishRadius) {
                        extinguishedFires.add(index);
                    }
                });
            }
        }
        return Array.from(extinguishedFires);
    }


    displayWaterParticles() {
        if (!this.waterParticles.length) return;

        const prevAmbient = [...this.scene.appearance.ambient];
        const prevDiffuse = [...this.scene.appearance.diffuse];
        const prevSpecular = [...this.scene.appearance.specular];
        const prevShininess = this.scene.appearance.shininess;
        const prevTexture = this.scene.appearance.texture;

        this.waterMaterial.apply();
        
        for (const p of this.waterParticles) {
            this.scene.pushMatrix();
            this.scene.translate(p.position[0], p.position[1], p.position[2]);
            this.scene.scale(p.size, p.size, p.size);
            this.particle.display();
            this.scene.popMatrix();
        }

        this.scene.appearance.setAmbient(...prevAmbient);
        this.scene.appearance.setDiffuse(...prevDiffuse);
        this.scene.appearance.setSpecular(...prevSpecular);
        this.scene.appearance.setShininess(prevShininess);
        this.scene.appearance.setTexture(prevTexture);
        this.scene.appearance.apply();
    }

    updateFirePositions(fireOffsets) {
        this.firePositions = fireOffsets.map(fire => [fire.x, fire.y, fire.z]);
    }

    // ==============================================
    //               RESET
    // ==============================================

    reset() {
        this.position = [0, 0, 0];
        this.velocity = [0, 0, 0];
        this.angle = 0;
        this.speed = 0;

        this.isFlying = false;
        this.isAscending = false;
        this.isDescending = false;
        this.isLanding = false;
        this.returningToHeliport = false;
        this.isCollectingWater = false;
        this.hasBucket = false;
        this.hasWater = false;

        this.rotorAngle = 0;
        this.rotorSpeed = 0;
        this.rotorState = 'stopped';

        this.currentTiltAngle = 0;
        this.targetTiltAngle = 0;

        this.bucketPosition = [0, -1.4, 0];
        this.isLoweringBucket = false;
        this.isRaisingBucket = false;
        this.reachedCruiseAltitude = false;
    }

    // ==============================================
    //               DISPLAY
    // ==============================================

    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.position[0], this.position[1], this.position[2]);
        this.scene.rotate(this.angle * Math.PI / 180, 0, 1, 0); // rotate around Y axis
        this.scene.rotate(this.currentTiltAngle * Math.PI / 180, 0, 0, 1);

        
        // Body
        this.scene.pushMatrix();
        this.scene.scale(2, 1, 1);
        this.bodyMaterial.apply();
        this.body.display();
        this.scene.popMatrix();

        // Front window
        this.scene.pushMatrix();
        this.scene.translate(1, 0.2, 0);
        this.scene.scale(0.9, 0.6, 0.9);
        this.windowMaterial.apply();
        this.window.display();
        this.scene.popMatrix();

        // Side windows
        this.scene.pushMatrix();
        this.scene.translate(0.0, 0.2, 0);
        this.scene.scale(0.6, 0.7, 1.05);
        this.windowMaterial.apply();
        this.window.display();
        this.scene.popMatrix();

        // Tail
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI/2, 0, 0, 1);
        this.scene.scale(0.5, 5, 0.8);
        this.bodyMaterial.apply();
        this.tail.display();
        this.scene.popMatrix();

        // Drift
        this.scene.pushMatrix();
        this.scene.translate(-5, 0.3, 0);
        this.scene.rotate(Math.PI/5, 0, 0, 1);
        this.scene.scale(0.25, 1, 0.05);
        this.drift1.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(-5, -0.3, 0);
        this.scene.rotate(-Math.PI/5, 0, 0, 1);
        this.scene.scale(0.3, 0.8, 0.05);
        this.drift2.display();
        this.scene.popMatrix();

        
        // Right skid
        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI/2, 0, 1, 0);
        this.scene.translate(1, -1.5, -1);
        this.scene.scale(0.07,0.07, 2);
        this.metalMaterial.apply();
        this.landingskid1.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0.9, -0.8, 0.3);
        this.scene.rotate(Math.PI/4, 1, 0, 0);
        this.scene.scale(0.05, 0.05, 1);
        this.skidconnection.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(-0.9, -0.8, 0.3);
        this.scene.rotate(Math.PI/4, 1, 0, 0);
        this.scene.scale(0.05, 0.05, 1);
        this.skidconnection.display();
        this.scene.popMatrix();

        // Left skid
        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI/2, 0, 1, 0);
        this.scene.translate(-1, -1.5, -1);
        this.scene.scale(0.07,0.07, 2);
        this.landingskid2.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0.9, -1.5, -1);
        this.scene.rotate(-Math.PI/4, 1, 0, 0);
        this.scene.scale(0.05, 0.05, 1);
        this.skidconnection.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(-0.9, -1.5, -1);
        this.scene.rotate(-Math.PI/4, 1, 0, 0);
        this.scene.scale(0.05, 0.05, 1);
        this.skidconnection.display();
        this.scene.popMatrix();

        // Bucket
        this.scene.pushMatrix();
        this.scene.translate(0, this.bucketPosition[1], 0);
        this.scene.scale(0.8, 0.8, 0.8);
        if (this.hasBucket) {
            this.bucket.display();
        }
        this.scene.popMatrix();

        //Back helix
        this.scene.pushMatrix();
        this.scene.translate(-4.7, 0, -0.4);
        this.scene.scale(0.07, 0.07, 0.4);
        this.metalMaterial.apply();
        this.backHelixBase.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(-4.7, 0, -0.3);
        this.scene.rotate(Math.PI/2, 0, 1, 0);
        this.scene.rotate(this.rotorAngle, 1, 0, 0);
        this.scene.scale(0.15, 0.02, 1);
        this.backHelix1.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(-4.7, 0, -0.3);
        this.scene.rotate(Math.PI/2, 0, 1, 0);
        this.scene.rotate(this.rotorAngle, 1, 0, 0);
        this.scene.scale(0.15, 1, 0.02);
        this.backHelix2.display();
        this.scene.popMatrix();

        this.scene.popMatrix();



        this.scene.pushMatrix();
        this.scene.translate(this.position[0], this.position[1], this.position[2]);
        this.scene.rotate(this.currentTiltAngle * Math.PI / 180, 0, 0, 1);

        
        //Main Helix
        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI/2, 1, 0, 0);
        this.scene.translate(0, 0, 0.9);
        this.scene.scale(0.2, 0.2, 0.4);
        this.metalMaterial.apply();
        this.mainHelixBase.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0, 1.2, 0);
        this.scene.rotate(this.rotorAngle, 0, 1, 0);
        this.scene.scale(8, 0.05, 0.3);
        this.mainHelix1.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0, 1.2, 0);
        this.scene.rotate(this.rotorAngle, 0, 1, 0);
        this.scene.scale(0.3, 0.05, 8);
        this.mainHelix2.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.displayWaterParticles();
        this.scene.popMatrix();
        this.scene.popMatrix();
    }

    // ==============================================
    //               RENDERING MODES
    // ==============================================

    setFillMode() {
        this.body.setFillMode();
        this.head.setFillMode();
    }

    setLineMode() {
        this.body.setLineMode();
        this.head.setLineMode();
    }
}
