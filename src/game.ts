import * as BABYLON from '@babylonjs/core';
import { OceanScene } from './scene';
import { Submarine } from './submarine';
import { SubmarineMesh } from './submarine-mesh';

export class Game {
    private engine: BABYLON.Engine;
    private scene: BABYLON.Scene;
    private camera: BABYLON.ArcRotateCamera;
    private submarine: Submarine;
    private oceanScene: OceanScene;
    private canvas: HTMLCanvasElement;
    private submarineMesh: SubmarineMesh;
    private cameraTargetOffset: BABYLON.Vector3 = new BABYLON.Vector3(0, -120, 0);
    
    constructor(canvasId: string) {
        this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
        if (!this.canvas) {
            throw new Error(`Canvas with id "${canvasId}" not found`);
        }
        
        console.log('Canvas found:', this.canvas);
        this.engine = new BABYLON.Engine(this.canvas, true, { preserveDrawingBuffer: true, stencil: true });
        console.log('Engine created');
        
        this.scene = new BABYLON.Scene(this.engine);
        this.scene.collisionsEnabled = true;
        console.log('Scene created');
        
        // Initialize a high, angled top-down camera
        this.camera = new BABYLON.ArcRotateCamera(
            'playerCamera',
            -Math.PI / 2,
            0.45,
            180,
            new BABYLON.Vector3(0, -125, 0),
            this.scene
        );
        this.camera.attachControl(this.canvas, true);
        this.camera.inertia = 0;
        this.camera.wheelPrecision = 60;
        this.camera.lowerRadiusLimit = 120;
        this.camera.upperRadiusLimit = 260;
        this.camera.panningSensibility = 0;
        this.camera.allowUpsideDown = false;
        
        // Set camera clipping planes
        this.camera.minZ = 0.1;
        this.camera.maxZ = 5000;
        
        // Create submarine mesh
        this.submarineMesh = new SubmarineMesh(this.scene);
        console.log('Submarine mesh created');
        this.camera.setTarget(this.submarineMesh.getPosition().add(this.cameraTargetOffset));
        
        // Initialize game systems
        this.oceanScene = new OceanScene(this.scene);
        this.submarine = new Submarine(this.submarineMesh);
        this.handleResize();
    }
    
    public start(): void {
        console.log('Starting game...');
        this.oceanScene.setup();
        this.oceanScene.addParticles();
        console.log('Scene setup complete, starting render loop');
        
        // Main game loop
        this.engine.runRenderLoop(() => {
            this.update();
            this.scene.render();
        });
        
        console.log('Render loop started');
        
        // Handle window resize
        window.addEventListener('resize', () => this.handleResize());
    }
    
    private update(): void {
        // Update submarine physics and controls
        this.submarine.update();
        this.camera.setTarget(this.submarineMesh.getPosition().add(this.cameraTargetOffset));
        const submarinePosition = this.submarine.getPosition();
        this.oceanScene.update(submarinePosition, submarinePosition.y);
        
        // Update UI
        this.updateUI();
    }
    
    private updateUI(): void {
        const stats = this.submarine.getStats();
        
        // Update stat displays
        const depthValue = document.getElementById('depthValue');
        if (depthValue) depthValue.textContent = `${stats.depth} m`;
        
        const speedValue = document.getElementById('speedValue');
        if (speedValue) speedValue.textContent = `${stats.speed} kn`;
        
        const headingValue = document.getElementById('headingValue');
        if (headingValue) headingValue.textContent = `${stats.heading}°`;
        
        const pitchValue = document.getElementById('pitchValue');
        if (pitchValue) pitchValue.textContent = `${stats.pitch}°`;
        
        const hullValue = document.getElementById('hullValue');
        if (hullValue) hullValue.textContent = `${stats.hull}%`;
        
        // Update depth bar
        const depthPercentage = (stats.depth / 350) * 100;
        const depthBar = document.getElementById('depthBar');
        if (depthBar) {
            depthBar.style.height = Math.min(100, Math.max(0, depthPercentage)) + '%';
        }
    }
    
    private handleResize(): void {
        this.engine.resize();
    }
}
