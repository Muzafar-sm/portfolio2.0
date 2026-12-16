// Chrome bot built from primitives, plus its environment and shader additions (docs/ui-spec.md §7).
import * as THREE from 'three';

export interface BotUniforms {
    uReveal: { value: number };
    uTime: { value: number };
    uBand: { value: number };
    uMinY: { value: number };
    uMaxY: { value: number };
    uRootY: { value: number };
    uScale: { value: number };
    uHit: { value: THREE.Vector3 };
    uHover: { value: number };
}

export function makeEnvironment(renderer: THREE.WebGLRenderer) {
    const env = new THREE.Scene();
    env.background = new THREE.Color(0x0a0a0b);
    const room = new THREE.Mesh(
        new THREE.BoxGeometry(18, 14, 18),
        new THREE.MeshBasicMaterial({ color: 0x0a0a0b, side: THREE.BackSide }),
    );
    env.add(room);
    const panel = (w: number, h: number, intensity: number, pos: [number, number, number], look: [number, number, number]) => {
        const m = new THREE.Mesh(
            new THREE.PlaneGeometry(w, h),
            new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(intensity), side: THREE.DoubleSide }),
        );
        m.position.set(...pos);
        m.lookAt(...look);
        env.add(m);
    };
    panel(14, 5, 1.1, [0, 6, 0], [0, 0, 0]);
    panel(3.2, 10, 1.0, [-6, 0, 0], [0, 0, 0]);
    panel(2.4, 10, 0.85, [6, 0, 0], [0, 0, 0]);
    panel(12, 2.2, 0.6, [0, -1.5, -6], [0, -1.5, 0]);
    panel(5, 4, 0.8, [3, 2.5, 6], [0, 0, 0]);
    panel(14, 6, 0.22, [0, -6, 0], [0, 0, 0]);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const rt = pmrem.fromScene(env, 0.04);
    pmrem.dispose();
    return rt.texture;
}

const noiseGLSL = /* glsl */ `
float bHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(bHash(i), bHash(i + vec2(1, 0)), u.x), mix(bHash(i + vec2(0, 1)), bHash(i + vec2(1, 1)), u.x), u.y);
}`;

/** Liquid-glass reveal + hover glow, injected into any built-in material. */
function inject(mat: THREE.Material, u: BotUniforms) {
    mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, u);
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vBotWorld;')
            .replace(
                '#include <project_vertex>',
                '#include <project_vertex>\nvBotWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;',
            );
        shader.fragmentShader = shader.fragmentShader
            .replace(
                '#include <common>',
                `#include <common>
varying vec3 vBotWorld;
uniform float uReveal, uTime, uBand, uMinY, uMaxY, uRootY, uScale, uHover;
uniform vec3 uHit;
${noiseGLSL}`,
            )
            .replace(
                '#include <dithering_fragment>',
                `#include <dithering_fragment>
{
    float yl = (vBotWorld.y - uRootY) / uScale;
    vec2 xz = (vBotWorld.xz) / uScale;
    float wave = (bNoise(xz * 2.2 + vec2(uTime * 0.6, -uTime * 0.4)) - 0.5) * 0.95 * (1.0 - uReveal);
    float front = mix(uMinY - uBand, uMaxY + 0.25 * uBand, uReveal) + wave;
    if (yl > front) discard;
    float d = (front - yl) / uBand;
    if (d < 1.0) {
        float k = 1.0 - d;
        vec3 liquid = gl_FragColor.rgb * 1.35 + vec3(0.27, 1.0, 0.42) * 0.35;
        gl_FragColor.rgb = mix(gl_FragColor.rgb, liquid, k);
        float shimmer = 0.75 + 0.25 * sin(uTime * 6.0 + xz.x * 9.0);
        float men = pow(k, 3.0) * 1.4 * shimmer;
        gl_FragColor.rgb += vec3(0.0, 0.869, 0.080) * men; // accent #00F050 (linear)
    }
    float dist = length(vBotWorld - uHit) / uScale;
    float g = pow(1.0 - smoothstep(0.0, 1.09 + 0.262, dist), 3.0) * 0.4 * uHover;
    gl_FragColor.rgb += vec3(0.0, 0.869, 0.080) * g;
}`,
            );
    };
}

export function buildBot(envMap: THREE.Texture, u: BotUniforms) {
    const chrome = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.07, envMap });
    const visorMat = new THREE.MeshPhysicalMaterial({
        color: 0x040405,
        metalness: 0.3,
        roughness: 0.12,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        envMap,
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xf2f2ee });
    [chrome, visorMat, eyeMat].forEach((m) => inject(m, u));

    const root = new THREE.Group();
    const bot = new THREE.Group(); // rotates (mouse follow)
    root.add(bot);

    const head = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), chrome);
    head.scale.set(1.1, 1, 0.98);
    bot.add(head);

    const visor = new THREE.Mesh(
        new THREE.SphereGeometry(1, 64, 32, Math.PI / 2 - 1.02, 2.04, Math.PI / 2 - 0.5, 1.0),
        visorMat,
    );
    visor.scale.set(1.1 * 1.015, 1.015, 0.98 * 1.015);
    bot.add(visor);

    const eyes: THREE.Mesh[] = [];
    for (const sx of [-0.3, 0.3]) {
        const eye = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.2, 6, 12), eyeMat);
        const z = 0.98 * 1.015 * Math.sqrt(Math.max(0, 1 - (sx / 1.1) ** 2 - 0.03 ** 2));
        eye.position.set(sx, 0.03, z);
        eye.scale.set(1, 1, 0.45);
        bot.add(eye);
        eyes.push(eye);
    }

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.42, 16), chrome);
    stem.position.y = 1.15;
    bot.add(stem);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 16), chrome);
    ball.position.y = 1.38;
    bot.add(ball);

    for (const sx of [-1.1, 1.1]) {
        const ear = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.065, 16, 40), chrome);
        ear.position.x = sx;
        ear.rotation.y = Math.PI / 2;
        bot.add(ear);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 32), visorMat);
        cap.position.x = sx;
        cap.rotation.z = Math.PI / 2;
        bot.add(cap);
    }

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.05, 16, 80), chrome);
    halo.position.y = -1.28;
    halo.rotation.x = 0.92 * (Math.PI / 2);
    bot.add(halo);

    // Centre on the bounding box.
    const box = new THREE.Box3().setFromObject(bot);
    const c = box.getCenter(new THREE.Vector3());
    bot.children.forEach((ch) => ch.position.sub(c));
    const size = box.getSize(new THREE.Vector3());
    u.uMinY.value = -size.y / 2;
    u.uMaxY.value = size.y / 2;

    return { root, bot, eyes, halo, height: size.y, materials: [chrome, visorMat, eyeMat] };
}
