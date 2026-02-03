import {CGFobject} from '../lib/CGF.js';
/**
 * MyUnitCube
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyUnitCube extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [
            0.5, 0.5, 0.5,	    //0
            0.5, -0.5, 0.5,	    //1
            0.5, 0.5, -0.5,	    //2
            0.5, -0.5, -0.5,    //3
            -0.5, 0.5, 0.5,     //4
            -0.5, -0.5, 0.5,    //5
            -0.5, 0.5, -0.5,    //6
            -0.5, -0.5, -0.5,   //7

            0.5, 0.5, 0.5,	    //0
            0.5, -0.5, 0.5,	    //1
            0.5, 0.5, -0.5,	    //2
            0.5, -0.5, -0.5,    //3
            -0.5, 0.5, 0.5,     //4
            -0.5, -0.5, 0.5,    //5
            -0.5, 0.5, -0.5,    //6
            -0.5, -0.5, -0.5,   //7
            
            0.5, 0.5, 0.5,	    //0
            0.5, -0.5, 0.5,	    //1
            0.5, 0.5, -0.5,	    //2
            0.5, -0.5, -0.5,    //3
            -0.5, 0.5, 0.5,     //4
            -0.5, -0.5, 0.5,    //5
            -0.5, 0.5, -0.5,    //6
            -0.5, -0.5, -0.5,   //7
        ];


        this.indices = [
            // Face frontal (Z positivo)
            0, 4, 1,
            1, 4, 5,
        
            // Face traseira (Z negativo)
            2, 3, 6,
            3, 7, 6,
        
            // Face esquerda (X negativo)
            4, 6, 5,
            5, 6, 7,
        
            // Face direita (X positivo)
            0, 1, 2,
            1, 3, 2,
        
            // Face superior (Y positivo)
            0, 2, 4,
            2, 6, 4,
        
            // Face inferior (Y negativo)
            1, 5, 3,
            3, 5, 7
        ];
        
        
        this.normals = [
            // Normais para cada vértice
            1, 0, 0,  //0
            1, 0, 0,  //1
            1, 0, 0,  //2
            1, 0, 0,  //3
            -1, 0, 0, //4
            -1, 0, 0, //5
            -1, 0, 0, //6
            -1, 0, 0, //7
            
            0, 1, 0,  //0
            0, -1, 0, //1
            0, 1, 0,  //2
            0, -1, 0, //3
            0, 1, 0,  //4
            0, -1, 0, //5
            0, 1, 0,  //6
            0, -1, 0, //7
            
            0, 0, 1,  //0
            0, 0, 1,  //1
            0, 0, -1, //2
            0, 0, -1, //3
            0, 0, 1,  //4
            0, 0, 1,  //5
            0, 0, -1, //6
            0, 0, -1  //7
        ];

        //The defined indices (and corresponding vertices)
        //will be read in groups of three to draw triangles
        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }
}

