import * as BABYLON from '@babylonjs/core';

export class OceanScene {
    private scene: BABYLON.Scene;
    private activeChunks: Map<string, BABYLON.Mesh> = new Map();
    private reefNodes: Map<string, BABYLON.TransformNode> = new Map();
    private waterPlane: BABYLON.Mesh | null = null;
    private waterBasePositions: number[] | null = null;
    private waveTime: number = 0;
    private chunkSize: number = 40;
    private viewRadius: number = 4;
    private floorDepthMin: number = -350;
    private floorDepthMax: number = -200;
    private floorHeightFrequency: number = 0.015;
    private floorHeightAmplitude: number = 30;
    
    constructor(scene: BABYLON.Scene) {
        this.scene = scene;
    }
    
    public setup(): void {
        console.log('Setting up ocean scene...');
        this.setupLighting();
        this.createWaterSurface();
        this.setupFog();
        this.update(new BABYLON.Vector3(0, 0, 0));
        console.log('Ocean scene setup complete');
    }

    public update(center: BABYLON.Vector3, submarineY: number): void {
        this.updateTerrainChunks(center);
        this.updateReefChunks(center);
        this.updateOceanWaves(submarineY);
    }
    
    private setupLighting(): void {
        // Directional light for sun rays effect
        const sunLight = new BABYLON.DirectionalLight('sunLight', new BABYLON.Vector3(0.3, -0.8, 0.4), this.scene);
        sunLight.intensity = 0.8;
        sunLight.range = 2000;
        
        // Ambient light for overall brightness
        const ambientLight = new BABYLON.HemisphericLight('ambientLight', new BABYLON.Vector3(0, 1, 0), this.scene);
        ambientLight.intensity = 0.7;
        ambientLight.groundColor = new BABYLON.Color3(0, 0.1, 0.2);
        ambientLight.specular = new BABYLON.Color3(0, 0, 0);
        
        // Undersea blue tint
        this.scene.clearColor = new BABYLON.Color4(0.02, 0.08, 0.16, 1);
        console.log('Lighting setup complete');
    }
    
    private updateTerrainChunks(center: BABYLON.Vector3): void {
        const centerChunkX = Math.floor(center.x / this.chunkSize);
        const centerChunkZ = Math.floor(center.z / this.chunkSize);
        const neededChunks = new Set<string>();

        for (let dz = -this.viewRadius; dz <= this.viewRadius; dz++) {
            for (let dx = -this.viewRadius; dx <= this.viewRadius; dx++) {
                const chunkX = centerChunkX + dx;
                const chunkZ = centerChunkZ + dz;
                const chunkKey = this.getChunkKey(chunkX, chunkZ);
                neededChunks.add(chunkKey);

                if (!this.activeChunks.has(chunkKey)) {
                    this.activeChunks.set(chunkKey, this.createTerrainChunk(chunkX, chunkZ));
                }
            }
        }

        for (const [chunkKey, mesh] of this.activeChunks.entries()) {
            if (!neededChunks.has(chunkKey)) {
                mesh.dispose();
                this.activeChunks.delete(chunkKey);
            }
        }
    }

    private createTerrainChunk(chunkX: number, chunkZ: number): BABYLON.Mesh {
        const chunk = BABYLON.MeshBuilder.CreateGround(
            `floor_${chunkX}_${chunkZ}`,
            {
                width: this.chunkSize,
                height: this.chunkSize,
                subdivisions: 6,
                updatable: false,
            },
            this.scene
        );

        chunk.position.x = chunkX * this.chunkSize + this.chunkSize / 2;
        chunk.position.z = chunkZ * this.chunkSize + this.chunkSize / 2;
        chunk.material = this.createFloorMaterial(chunkX, chunkZ);
        chunk.checkCollisions = true;
        this.displaceTerrain(chunk, chunkX, chunkZ);

        return chunk;
    }

    private displaceTerrain(chunk: BABYLON.Mesh, chunkX: number, chunkZ: number): void {
        const vertexData = chunk.getVerticesData(BABYLON.VertexBuffer.PositionKind);
        if (!vertexData) {
            return;
        }

        const positions = vertexData.slice();

        for (let index = 0; index < positions.length; index += 3) {
            const localX = positions[index];
            const localZ = positions[index + 2];
            const worldX = localX + chunk.position.x;
            const worldZ = localZ + chunk.position.z;
            const height = this.getTerrainHeight(worldX, worldZ);
            positions[index + 1] = height;
        }

        chunk.updateVerticesData(BABYLON.VertexBuffer.PositionKind, positions);
        chunk.refreshBoundingInfo();
    }

    private createFloorMaterial(chunkX: number, chunkZ: number): BABYLON.StandardMaterial {
        const material = new BABYLON.StandardMaterial(`floorMat_${chunkX}_${chunkZ}`, this.scene) as any;
        material.diffuse = new BABYLON.Color3(0.28, 0.24, 0.18);
        material.emissiveColor = new BABYLON.Color3(0.08, 0.06, 0.04);
        material.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2);
        return material;
    }

    private getTerrainHeight(x: number, z: number): number {
        const waveA = Math.sin(x * this.floorHeightFrequency) * this.floorHeightAmplitude;
        const waveB = Math.cos(z * this.floorHeightFrequency * 1.3) * (this.floorHeightAmplitude * 0.75);
        const waveC = Math.sin((x + z) * this.floorHeightFrequency * 0.7) * (this.floorHeightAmplitude * 0.45);
        const reefBump = (this.hashNoise(Math.floor(x / 24), Math.floor(z / 24)) - 0.5) * 8;
        return this.clamp(-275 + waveA + waveB + waveC + reefBump, this.floorDepthMin, this.floorDepthMax);
    }

    private hashNoise(x: number, z: number): number {
        const value = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
        return value - Math.floor(value);
    }

    private clamp(value: number, min: number, max: number): number {
        return Math.max(min, Math.min(max, value));
    }
    
    private createWaterSurface(): void {
        const waterMaterial = new BABYLON.StandardMaterial('waterMat', this.scene) as any;
        waterMaterial.diffuse = new BABYLON.Color3(0.05, 0.12, 0.18);
        waterMaterial.emissiveColor = new BABYLON.Color3(0.01, 0.03, 0.05);
        waterMaterial.specularColor = new BABYLON.Color3(0.08, 0.1, 0.12);
        waterMaterial.specularPower = 8;
        waterMaterial.alpha = 0.06;
        waterMaterial.alphaMode = BABYLON.Engine.ALPHA_COMBINE;
        waterMaterial.backFaceCulling = false;
        
        this.waterPlane = BABYLON.MeshBuilder.CreateGround(
            'waterPlane',
            { width: 1000, height: 1000, subdivisions: 64, updatable: true },
            this.scene
        );
        this.waterPlane.position.y = 0;
        this.waterPlane.material = waterMaterial;
        this.waterPlane.isPickable = false;

        const waterPositions = this.waterPlane.getVerticesData(BABYLON.VertexBuffer.PositionKind);
        if (waterPositions) {
            this.waterBasePositions = waterPositions.slice();
        }
        console.log('Water surface created');
    }

    private updateOceanWaves(submarineY: number): void {
        const isUnderwater = submarineY < 0;

        if (isUnderwater) {
            this.waveTime += 0.03;
            const r = 0.02 + Math.sin(this.waveTime * 0.6) * 0.004;
            const g = 0.08 + Math.sin(this.waveTime * 0.9) * 0.006;
            const b = 0.16 + Math.cos(this.waveTime * 0.7) * 0.01;
            this.scene.clearColor = new BABYLON.Color4(r, g, b, 1);
        } else {
            this.scene.clearColor = new BABYLON.Color4(0.12, 0.2, 0.3, 1);
        }

        if (!this.waterPlane || !this.waterBasePositions) {
            return;
        }

        const positions = this.waterPlane.getVerticesData(BABYLON.VertexBuffer.PositionKind);
        if (!positions) {
            return;
        }

        for (let index = 0; index < positions.length; index += 3) {
            const baseX = this.waterBasePositions[index];
            const baseZ = this.waterBasePositions[index + 2];
            const waveY = isUnderwater
                ? Math.sin(baseX * 0.03 + this.waveTime) * 0.6 + Math.cos(baseZ * 0.025 + this.waveTime * 1.2) * 0.45
                : 0;
            positions[index + 1] = waveY;
        }

        this.waterPlane.updateVerticesData(BABYLON.VertexBuffer.PositionKind, positions);
    }
    
    private updateReefChunks(center: BABYLON.Vector3): void {
        const centerChunkX = Math.floor(center.x / this.chunkSize);
        const centerChunkZ = Math.floor(center.z / this.chunkSize);
        const targetReefCount = 14;
        const neededReefs = new Set<string>();

        for (let dz = -this.viewRadius; dz <= this.viewRadius; dz++) {
            for (let dx = -this.viewRadius; dx <= this.viewRadius; dx++) {
                const chunkX = centerChunkX + dx;
                const chunkZ = centerChunkZ + dz;
                const reefKey = this.getChunkKey(chunkX, chunkZ);
                neededReefs.add(reefKey);

                if (!this.reefNodes.has(reefKey) && this.shouldCreateReef(chunkX, chunkZ)) {
                    this.reefNodes.set(reefKey, this.createReefCluster(chunkX, chunkZ));
                }
            }
        }

        for (const [reefKey, reef] of this.reefNodes.entries()) {
            if (!neededReefs.has(reefKey)) {
                reef.dispose();
                this.reefNodes.delete(reefKey);
            }
        }

        if (this.reefNodes.size > targetReefCount) {
            const extras = Array.from(this.reefNodes.keys()).slice(targetReefCount);
            for (const reefKey of extras) {
                const reef = this.reefNodes.get(reefKey);
                if (reef) {
                    reef.dispose();
                }
                this.reefNodes.delete(reefKey);
            }
        }
    }

    private shouldCreateReef(chunkX: number, chunkZ: number): boolean {
        return this.hashNoise(chunkX * 17, chunkZ * 31) > 0.55;
    }

    private createReefCluster(chunkX: number, chunkZ: number): BABYLON.TransformNode {
        const reefRoot = new BABYLON.TransformNode(`reef_${chunkX}_${chunkZ}`, this.scene);
        const clusterX = chunkX * this.chunkSize + this.chunkSize * 0.5;
        const clusterZ = chunkZ * this.chunkSize + this.chunkSize * 0.5;
        const clusterDepth = this.getTerrainHeight(clusterX, clusterZ) + 14;

        for (let index = 0; index < 4; index++) {
            const angle = (index / 4) * Math.PI * 2;
            const offsetX = Math.cos(angle) * 18;
            const offsetZ = Math.sin(angle) * 18;
            this.createCoral(
                clusterX + offsetX,
                clusterDepth + this.hashNoise(chunkX + index, chunkZ - index) * 18,
                clusterZ + offsetZ,
                0.55 + this.hashNoise(chunkZ, chunkX + index) * 0.5,
                reefRoot
            );
        }

        return reefRoot;
    }
    
    private createCoral(x: number, y: number, z: number, scale: number, parent?: BABYLON.TransformNode): void {
        const coralMaterial = new BABYLON.StandardMaterial('coralMat_' + Math.random(), this.scene) as any;
        coralMaterial.diffuse = new BABYLON.Color3(
            0.7 + Math.random() * 0.3,
            0.3 + Math.random() * 0.3,
            0.3 + Math.random() * 0.3
        );
        coralMaterial.emissiveColor = new BABYLON.Color3(0.2, 0.05, 0.05);
        coralMaterial.specularColor = new BABYLON.Color3(0.5, 0.5, 0.5);
        
        // Simple coral shape using cylinders
        const base = BABYLON.MeshBuilder.CreateCylinder(
            'coral_' + Math.random(),
            { height: 80 * scale, diameter: 30 * scale },
            this.scene
        );
        base.position = new BABYLON.Vector3(x, y, z);
        base.material = coralMaterial;
        base.checkCollisions = false;
        if (parent) {
            base.parent = parent;
        }
        
        // Add some branches
        for (let i = 0; i < 3; i++) {
            const branch = BABYLON.MeshBuilder.CreateCylinder(
                'branch_' + Math.random(),
                { height: 50 * scale, diameter: 15 * scale },
                this.scene
            );
            const angle = (i / 3) * Math.PI * 2;
            branch.position = new BABYLON.Vector3(
                x + Math.cos(angle) * 25 * scale,
                y + 20 * scale,
                z + Math.sin(angle) * 25 * scale
            );
            branch.rotation.z = Math.PI / 4;
            branch.material = coralMaterial;
            if (parent) {
                branch.parent = parent;
            }
        }
    }

    private getChunkKey(chunkX: number, chunkZ: number): string {
        return `${chunkX}:${chunkZ}`;
    }
    
    private setupFog(): void {
        // Underwater fog effect
        this.scene.fogMode = BABYLON.Scene.FOGMODE_LINEAR;
        this.scene.fogStart = 50;
        this.scene.fogEnd = 800;
        this.scene.fogColor = new BABYLON.Color3(0, 0.05, 0.1);
    }
    
    public addParticles(): void {
        // Bubble particles
        const particleSystem = new BABYLON.ParticleSystem('bubbles', 500, this.scene);
        
        const sphere = BABYLON.MeshBuilder.CreateSphere('particleEmitter', { segments: 10 }, this.scene);
        sphere.position.y = -200;
        particleSystem.emitter = sphere;
        
        particleSystem.particleTexture = new BABYLON.DynamicTexture('bubbleTexture', 64);
        const bubbleCtx = (particleSystem.particleTexture as any).getContext();
        bubbleCtx.fillStyle = 'white';
        bubbleCtx.beginPath();
        bubbleCtx.arc(32, 32, 20, 0, Math.PI * 2);
        bubbleCtx.fill();
        (particleSystem.particleTexture as any).update();
        
        particleSystem.minEmitBox = new BABYLON.Vector3(-50, 0, -50);
        particleSystem.maxEmitBox = new BABYLON.Vector3(50, 0, 50);
        
        particleSystem.minLifeTime = 3;
        particleSystem.maxLifeTime = 8;
        
        particleSystem.minEmitPower = 0.1;
        particleSystem.maxEmitPower = 0.3;
        particleSystem.emitRate = 30;
        
        particleSystem.addVelocityGradient(0, 0.2);
        particleSystem.addVelocityGradient(1, 0.1);
        
        particleSystem.gravity = new BABYLON.Vector3(0, -0.1, 0);
        particleSystem.addColorGradient(0, new BABYLON.Color4(0.8, 0.9, 1, 1));
        particleSystem.addColorGradient(1, new BABYLON.Color4(1, 1, 1, 0.3));
        
        particleSystem.start();
    }
}
