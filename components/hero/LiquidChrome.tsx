'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

function buildRibbonCurve(seed: number, radius = 1.35) {
    const points: THREE.Vector3[] = [];
    const turns = 2.2;
    const segments = 80;

    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const angle = t * Math.PI * 2 * turns + seed;
        const r = radius * (0.72 + 0.28 * Math.sin(t * Math.PI * 3 + seed));
        const x = Math.cos(angle) * r;
        const y = (t - 0.5) * 2.6 + Math.sin(angle * 1.5) * 0.35;
        const z = Math.sin(angle) * r * 0.85;
        points.push(new THREE.Vector3(x, y, z));
    }

    return new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);
}

function ChromeRibbon({
    seed,
    radius,
    tube,
    offset,
}: {
    seed: number;
    radius: number;
    tube: number;
    offset: [number, number, number];
}) {
    const meshRef = useRef<THREE.Mesh>(null);
    const geometry = useMemo(() => {
        const curve = buildRibbonCurve(seed, radius);
        return new THREE.TubeGeometry(curve, 160, tube, 16, false);
    }, [seed, radius, tube]);

    useFrame((state) => {
        if (!meshRef.current) return;
        const t = state.clock.elapsedTime;
        meshRef.current.rotation.y = t * 0.12 + seed * 0.2;
        meshRef.current.rotation.x = Math.sin(t * 0.18 + seed) * 0.12;
        meshRef.current.rotation.z = Math.cos(t * 0.14 + seed) * 0.08;
    });

    return (
        <mesh ref={meshRef} geometry={geometry} position={offset}>
            <meshStandardMaterial
                color="#c9ced8"
                metalness={1}
                roughness={0.16}
                envMapIntensity={1.35}
            />
        </mesh>
    );
}

function ChromeCore() {
    const ref = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if (!ref.current) return;
        const t = state.clock.elapsedTime;
        ref.current.rotation.x = t * 0.08;
        ref.current.rotation.y = t * 0.11;
    });

    return (
        <mesh ref={ref} scale={0.55}>
            <torusKnotGeometry args={[1, 0.32, 180, 28, 2, 5]} />
            <meshStandardMaterial
                color="#d5dae3"
                metalness={1}
                roughness={0.12}
                envMapIntensity={1.5}
            />
        </mesh>
    );
}

function Sculpture() {
    return (
        <Float speed={0.8} rotationIntensity={0.15} floatIntensity={0.35}>
            <group scale={1.05}>
                <ChromeRibbon
                    seed={0.2}
                    radius={1.45}
                    tube={0.055}
                    offset={[0.1, 0.05, 0]}
                />
                <ChromeRibbon
                    seed={2.1}
                    radius={1.2}
                    tube={0.04}
                    offset={[-0.15, -0.1, 0.1]}
                />
                <ChromeRibbon
                    seed={4.4}
                    radius={1.05}
                    tube={0.03}
                    offset={[0.05, 0.2, -0.15]}
                />
                <ChromeCore />
            </group>
        </Float>
    );
}

interface Props {
    className?: string;
}

const LiquidChrome = ({ className }: Props) => {
    return (
        <div className={className} aria-hidden>
            <Canvas
                dpr={[1, 1.5]}
                camera={{ position: [0, 0.2, 4.6], fov: 38 }}
                gl={{
                    antialias: true,
                    alpha: true,
                    powerPreference: 'high-performance',
                    failIfMajorPerformanceCaveat: true,
                }}
                onCreated={({ gl }) => {
                    gl.setClearColor(0x000000, 0);
                }}
            >
                <ambientLight intensity={0.25} />
                <directionalLight
                    position={[4, 6, 3]}
                    intensity={1.1}
                    color="#f2f4f8"
                />
                <directionalLight
                    position={[-5, -2, -3]}
                    intensity={0.35}
                    color="#8a93a3"
                />
                <spotLight
                    position={[2, 5, 4]}
                    angle={0.35}
                    penumbra={0.7}
                    intensity={0.85}
                    color="#ffffff"
                />
                <Environment preset="studio" />
                <Sculpture />
            </Canvas>
        </div>
    );
};

export default LiquidChrome;
