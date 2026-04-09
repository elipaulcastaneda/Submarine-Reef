import * as BABYLON from '@babylonjs/core';

import { SubmarineMesh } from './submarine-mesh';

export class Submarine {
    private submarineMesh: SubmarineMesh;
    private submarinePosition: BABYLON.Vector3 = BABYLON.Vector3.Zero();
    
    // Submarine velocity and control
    private velocity: BABYLON.Vector3 = BABYLON.Vector3.Zero();
    private maxSpeed: number = 1.2;
    private boostMultiplier: number = 1.5;
    private boostKey: string = 'alt';
    private dragFactor: number = 0.94;
    private accelerationRate: number = 0.06;
    private throttle: number = 0;
    private turnSpeed: number = 0;
    private maxTurnSpeed: number = 0.05;
    private turnAcceleration: number = 0.004;
    private turnDrag: number = 0.9;
    private pitch: number = 0;
    private pitchSpeed: number = 0;
    private maxPitchSpeed: number = 0.03;
    private pitchAcceleration: number = 0.0025;
    private pitchDrag: number = 0.92;
    
    // Position tracking
    private depth: number = 0;
    private heading: number = 0;
    
    // Input states
    private keys: Map<string, boolean> = new Map();
    
    constructor(submarineMesh: SubmarineMesh) {
        this.submarineMesh = submarineMesh;
        this.submarinePosition = this.submarineMesh.getPosition().clone();
        this.setupInputListeners();
    }
    
    private setupInputListeners(): void {
        // Keyboard
        window.addEventListener('keydown', (e) => {
            this.keys.set(e.key.toLowerCase(), true);
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys.set(e.key.toLowerCase(), false);
        });
        
    }
    
    public update(): void {
        this.handleInput();
        this.updateVelocity();
        this.updatePosition();
    }
    
    private handleInput(): void {
        const isBoosting = this.keys.get(this.boostKey) || false;
        const forwardInput = (this.keys.get('w') ? 1 : 0) - (this.keys.get('s') ? 1 : 0);
        const turnInput = (this.keys.get('d') ? 1 : 0) - (this.keys.get('a') ? 1 : 0);
        const pitchInput = (this.keys.get('e') ? 1 : 0) - (this.keys.get('q') ? 1 : 0);

        this.throttle += forwardInput * this.accelerationRate;
        this.throttle = Math.max(-1, Math.min(1, this.throttle));
        this.throttle *= 0.985;

        this.turnSpeed += turnInput * this.turnAcceleration;
        this.turnSpeed = Math.max(-this.maxTurnSpeed, Math.min(this.maxTurnSpeed, this.turnSpeed));
        this.turnSpeed *= this.turnDrag;
        this.heading += this.turnSpeed;

        // Pitch nose up/down gradually with Q/E
        this.pitchSpeed += pitchInput * this.pitchAcceleration;
        this.pitchSpeed = Math.max(-this.maxPitchSpeed, Math.min(this.maxPitchSpeed, this.pitchSpeed));
        this.pitchSpeed *= this.pitchDrag;
        this.pitch += this.pitchSpeed;
        this.pitch = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, this.pitch));
    }

    private updateVelocity(): void {
        const isBoosting = this.keys.get('shift') || false;
        const currentMaxSpeed = isBoosting ? this.maxSpeed * this.boostMultiplier : this.maxSpeed;

        const desiredSpeed = this.throttle * currentMaxSpeed;
        const horizontalSpeed = Math.cos(this.pitch) * desiredSpeed;
        const desiredX = Math.sin(this.heading) * horizontalSpeed;
        const desiredY = -Math.sin(this.pitch) * desiredSpeed;
        const desiredZ = Math.cos(this.heading) * horizontalSpeed;

        this.velocity.x += (desiredX - this.velocity.x) * 0.18;
        this.velocity.y += (desiredY - this.velocity.y) * 0.18;
        this.velocity.z += (desiredZ - this.velocity.z) * 0.18;
        this.velocity.x *= this.dragFactor;
        this.velocity.y *= this.dragFactor;
        this.velocity.z *= this.dragFactor;
    }

    private updatePosition(): void {
        this.submarinePosition.addInPlace(this.velocity);
        this.submarineMesh.setPosition(this.submarinePosition);
        this.submarineMesh.rotation.x = this.pitch;
        this.submarineMesh.rotation.y = this.heading;
        this.submarineMesh.update();

        this.depth = -this.submarinePosition.y;

        // Keep the submarine within the playable area.
        const boundaryRadius = 500;
        const distFromOrigin = Math.sqrt(
            this.submarinePosition.x ** 2 + this.submarinePosition.z ** 2
        );

        if (distFromOrigin > boundaryRadius) {
            const angle = Math.atan2(this.submarinePosition.z, this.submarinePosition.x);
            this.submarinePosition.x = Math.cos(angle) * boundaryRadius;
            this.submarinePosition.z = Math.sin(angle) * boundaryRadius;
        }

        // Depth limits
        if (this.submarinePosition.y > 0) {
            this.submarinePosition.y = 0;
            this.velocity.y = 0;
        }
        if (this.submarinePosition.y < -380) {
            this.submarinePosition.y = -380;
            this.velocity.y = 0;
        }
    }
    
    public getStats() {
        const horizontalSpeed = Math.sqrt(this.velocity.x ** 2 + this.velocity.z ** 2);

        return {
            depth: Math.round(this.depth),
            speed: horizontalSpeed.toFixed(1),
            heading: (((this.heading * 180) / Math.PI + 360) % 360).toFixed(0),
            pitch: ((this.pitch * 180) / Math.PI).toFixed(0),
            roll: '0',
            hull: 100,
            x: Math.round(this.submarinePosition.x),
            z: Math.round(this.submarinePosition.z),
        };
    }

    public getPosition(): BABYLON.Vector3 {
        return this.submarinePosition.clone();
    }
}
