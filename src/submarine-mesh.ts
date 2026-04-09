import * as BABYLON from '@babylonjs/core';

export class SubmarineMesh {
    private mesh: BABYLON.TransformNode;
    private scene: BABYLON.Scene;
    public position: BABYLON.Vector3;
    public rotation: BABYLON.Vector3;
    
    constructor(scene: BABYLON.Scene) {
        this.scene = scene;
        this.position = new BABYLON.Vector3(0, -125, 0);
        this.rotation = new BABYLON.Vector3(0, 0, 0);
        
        // Create a transform node to hold all submarine components
        this.mesh = new BABYLON.TransformNode('submarine', scene);
        this.mesh.position = this.position;
        
        this.createSubmarine();
    }
    
    private createSubmarine(): void {
        // Main hull (ellipsoid body)
        const hullMaterial = new BABYLON.StandardMaterial('hullMat', this.scene) as any;
        hullMaterial.diffuse = new BABYLON.Color3(0.2, 0.25, 0.3);
        hullMaterial.emissiveColor = new BABYLON.Color3(0.05, 0.06, 0.07);
        hullMaterial.specularColor = new BABYLON.Color3(0.4, 0.4, 0.4);
        
        // Create elongated hull shape (cylinder for body)
        const hull = BABYLON.MeshBuilder.CreateCylinder('hull', {
            height: 60,
            diameter: 20,
            tessellation: 16
        }, this.scene);
        hull.material = hullMaterial;
        hull.parent = this.mesh;
        hull.rotation.z = Math.PI / 2; // Rotate to point forward
        
        // Cockpit dome (sphere at front)
        const domeGlass = new BABYLON.StandardMaterial('domeGlass', this.scene) as any;
        domeGlass.diffuse = new BABYLON.Color3(0.3, 0.5, 0.7);
        domeGlass.emissiveColor = new BABYLON.Color3(0.1, 0.15, 0.2);
        domeGlass.specularColor = new BABYLON.Color3(0.6, 0.6, 0.6);
        
        const dome = BABYLON.MeshBuilder.CreateSphere('dome', {
            diameter: 15,
            segments: 16
        }, this.scene);
        dome.material = domeGlass;
        dome.position.x = 25;
        dome.parent = this.mesh;
        
        // Tail fins
        const finMaterial = new BABYLON.StandardMaterial('finMat', this.scene) as any;
        finMaterial.diffuse = new BABYLON.Color3(0.15, 0.2, 0.25);
        finMaterial.specularColor = new BABYLON.Color3(0.3, 0.3, 0.3);
        
        // Vertical fin
        const verticalFin = BABYLON.MeshBuilder.CreateBox('vFin', {
            width: 3,
            height: 20,
            depth: 1
        }, this.scene);
        verticalFin.material = finMaterial;
        verticalFin.position.x = -25;
        verticalFin.parent = this.mesh;
        
        // Horizontal fins (port and starboard)
        for (let side of [-1, 1]) {
            const horizFin = BABYLON.MeshBuilder.CreateBox('hFin_' + side, {
                width: 20,
                height: 2,
                depth: 3
            }, this.scene);
            horizFin.material = finMaterial;
            horizFin.position.x = -20;
            horizFin.position.y = side * 8;
            horizFin.parent = this.mesh;
        }
        
        // Propeller (at rear)
        const propellerMat = new BABYLON.StandardMaterial('propMat', this.scene) as any;
        propellerMat.diffuse = new BABYLON.Color3(0.3, 0.3, 0.35);
        propellerMat.specularColor = new BABYLON.Color3(0.5, 0.5, 0.5);
        
        const propellerShaft = BABYLON.MeshBuilder.CreateCylinder('propShaft', {
            height: 10,
            diameter: 3
        }, this.scene);
        propellerShaft.material = propellerMat;
        propellerShaft.position.x = -30;
        propellerShaft.rotation.z = Math.PI / 2;
        propellerShaft.parent = this.mesh;
        
        // Blade 1
        const blade1 = BABYLON.MeshBuilder.CreateBox('blade1', {
            width: 12,
            height: 2,
            depth: 0.5
        }, this.scene);
        blade1.material = propellerMat;
        blade1.position.x = -30;
        blade1.parent = this.mesh;
        
        // Blade 2
        const blade2 = BABYLON.MeshBuilder.CreateBox('blade2', {
            width: 12,
            height: 2,
            depth: 0.5
        }, this.scene);
        blade2.material = propellerMat;
        blade2.position.x = -30;
        blade2.rotation.z = Math.PI / 2;
        blade2.parent = this.mesh;
    }
    
    public update(): void {
        this.mesh.position = this.position;
        this.mesh.rotation = this.rotation;
    }
    
    public getMesh(): BABYLON.TransformNode {
        return this.mesh;
    }
    
    public getPosition(): BABYLON.Vector3 {
        return this.position;
    }
    
    public setPosition(pos: BABYLON.Vector3): void {
        this.position = pos;
    }
}
