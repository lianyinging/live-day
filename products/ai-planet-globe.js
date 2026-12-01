/**
 * Three.js 星球：9 种形态 × 9 套配色预设，刷新时各随机其一。
 * 形态含轨道线/环、粒子与附加光效（见 MORPHOLOGIES）。
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

const host = document.getElementById("ai-planet-3d");
if (!host) {
    throw new Error("ai-planet-3d mount missing");
}

const loadingEl = document.getElementById("planet-loading");

/** @typedef {{ name: string, bg: number, fogDensity: number, bloom: { strength: number, threshold: number, radius: number }, exposure: number, texture: { stops: string[], blobA: number[], blobB: number[], stroke: string, spark: number[] }, planet: { emissive: number, emissiveIntensity: number, roughness: number, metalness: number }, atmosphere: { color: number, emissive: number, opacity: number }, rings: { inner: number, outer: number, glow: number }, stars: { far: number, near: number }, lights: { ambient: number, main: number, mainIntensity: number, back: number, fill: number, hemiSky: number, hemiGround: number, hemiIntensity: number }, sprites: [string, string], dynHue: { base: number, range: number, sat: number, light: number } }} PlanetPreset */

/** @type {PlanetPreset[]} */
const PLANET_PRESETS = [
    {
        name: "玫瑰梦境",
        bg: 0x050b1a,
        fogDensity: 0.0008,
        bloom: { strength: 0.65, threshold: 0.1, radius: 0.5 },
        exposure: 1.2,
        texture: {
            stops: ["#ff6b9d", "#c44569", "#f39c12", "#e84393"],
            blobA: [255, 200, 180],
            blobB: [255, 245, 210],
            stroke: "rgba(255, 220, 160, 0.5)",
            spark: [255, 255, 220]
        },
        planet: { emissive: 0x442244, emissiveIntensity: 0.25, roughness: 0.35, metalness: 0.2 },
        atmosphere: { color: 0xff88aa, emissive: 0x442233, opacity: 0.12 },
        rings: { inner: 0xffaa88, outer: 0xffccaa, glow: 0xffaa88 },
        stars: { far: 0xffffff, near: 0xaaccff },
        lights: {
            ambient: 0x222222,
            main: 0xffccaa,
            mainIntensity: 1.2,
            back: 0xff66aa,
            fill: 0x6688ff,
            hemiSky: 0x443366,
            hemiGround: 0x222222,
            hemiIntensity: 0.5
        },
        sprites: ["#ffaa88", "#ff88aa"],
        dynHue: { base: 0.55, range: 0.1, sat: 0.8, light: 0.6 }
    },
    {
        name: "深海冰原",
        bg: 0x021018,
        fogDensity: 0.001,
        bloom: { strength: 0.55, threshold: 0.12, radius: 0.45 },
        exposure: 1.05,
        texture: {
            stops: ["#0a4f6f", "#1565a8", "#38bdf8", "#0c4a6e"],
            blobA: [120, 200, 255],
            blobB: [200, 240, 255],
            stroke: "rgba(100, 200, 255, 0.45)",
            spark: [220, 250, 255]
        },
        planet: { emissive: 0x113344, emissiveIntensity: 0.35, roughness: 0.28, metalness: 0.35 },
        atmosphere: { color: 0x66ccff, emissive: 0x112233, opacity: 0.14 },
        rings: { inner: 0x88ddff, outer: 0xaaddff, glow: 0x77ccee },
        stars: { far: 0xccddee, near: 0x6699cc },
        lights: {
            ambient: 0x1a2838,
            main: 0xaaddff,
            mainIntensity: 1.0,
            back: 0x4488cc,
            fill: 0x2266aa,
            hemiSky: 0x335588,
            hemiGround: 0x111822,
            hemiIntensity: 0.55
        },
        sprites: ["#88ccff", "#aaddff"],
        dynHue: { base: 0.58, range: 0.08, sat: 0.65, light: 0.55 }
    },
    {
        name: "紫晶虚空",
        bg: 0x12051c,
        fogDensity: 0.00085,
        bloom: { strength: 0.72, threshold: 0.08, radius: 0.55 },
        exposure: 1.15,
        texture: {
            stops: ["#6b2d8f", "#9b59b6", "#e056fd", "#5f27cd"],
            blobA: [220, 160, 255],
            blobB: [255, 200, 255],
            stroke: "rgba(200, 150, 255, 0.5)",
            spark: [255, 240, 255]
        },
        planet: { emissive: 0x551166, emissiveIntensity: 0.32, roughness: 0.32, metalness: 0.28 },
        atmosphere: { color: 0xcc88ff, emissive: 0x331144, opacity: 0.13 },
        rings: { inner: 0xdd99ff, outer: 0xeebbff, glow: 0xcc77ee },
        stars: { far: 0xeeddff, near: 0xaa77dd },
        lights: {
            ambient: 0x221828,
            main: 0xddbbff,
            mainIntensity: 1.1,
            back: 0xaa44cc,
            fill: 0x6644aa,
            hemiSky: 0x553377,
            hemiGround: 0x1a0a22,
            hemiIntensity: 0.48
        },
        sprites: ["#dd99ff", "#bb77ee"],
        dynHue: { base: 0.78, range: 0.12, sat: 0.75, light: 0.58 }
    },
    {
        name: "极光苔原",
        bg: 0x051a14,
        fogDensity: 0.0009,
        bloom: { strength: 0.58, threshold: 0.1, radius: 0.48 },
        exposure: 1.1,
        texture: {
            stops: ["#0d5c4a", "#1a9d7a", "#5eead4", "#134e4a"],
            blobA: [100, 255, 200],
            blobB: [200, 255, 230],
            stroke: "rgba(120, 255, 200, 0.45)",
            spark: [220, 255, 240]
        },
        planet: { emissive: 0x113322, emissiveIntensity: 0.3, roughness: 0.38, metalness: 0.15 },
        atmosphere: { color: 0x66ffcc, emissive: 0x113322, opacity: 0.11 },
        rings: { inner: 0x88ffcc, outer: 0xaaffdd, glow: 0x66eebb },
        stars: { far: 0xddffee, near: 0x66ccaa },
        lights: {
            ambient: 0x182820,
            main: 0xaaffcc,
            mainIntensity: 1.05,
            back: 0x44aa88,
            fill: 0x228866,
            hemiSky: 0x336655,
            hemiGround: 0x0a1810,
            hemiIntensity: 0.52
        },
        sprites: ["#88ffcc", "#66ddaa"],
        dynHue: { base: 0.45, range: 0.1, sat: 0.7, light: 0.52 }
    },
    {
        name: "熔岩核心",
        bg: 0x1a0505,
        fogDensity: 0.00075,
        bloom: { strength: 0.78, threshold: 0.06, radius: 0.52 },
        exposure: 1.25,
        texture: {
            stops: ["#5c0a0a", "#c0392b", "#e74c3c", "#f39c12"],
            blobA: [255, 140, 80],
            blobB: [255, 220, 120],
            stroke: "rgba(255, 160, 80, 0.55)",
            spark: [255, 255, 200]
        },
        planet: { emissive: 0x441100, emissiveIntensity: 0.4, roughness: 0.42, metalness: 0.18 },
        atmosphere: { color: 0xff6644, emissive: 0x331100, opacity: 0.1 },
        rings: { inner: 0xffaa66, outer: 0xffcc88, glow: 0xff8844 },
        stars: { far: 0xffeedd, near: 0xff8866 },
        lights: {
            ambient: 0x281818,
            main: 0xffcc99,
            mainIntensity: 1.25,
            back: 0xff4422,
            fill: 0xaa3311,
            hemiSky: 0x663322,
            hemiGround: 0x1a0808,
            hemiIntensity: 0.45
        },
        sprites: ["#ffaa66", "#ff7744"],
        dynHue: { base: 0.03, range: 0.06, sat: 0.9, light: 0.55 }
    },
    {
        name: "月光银灰",
        bg: 0x0e1014,
        fogDensity: 0.00095,
        bloom: { strength: 0.42, threshold: 0.14, radius: 0.4 },
        exposure: 1.0,
        texture: {
            stops: ["#2a2d35", "#4a5058", "#9ca3af", "#d1d5db"],
            blobA: [200, 210, 220],
            blobB: [240, 245, 250],
            stroke: "rgba(180, 190, 200, 0.4)",
            spark: [255, 255, 255]
        },
        planet: { emissive: 0x222228, emissiveIntensity: 0.18, roughness: 0.45, metalness: 0.45 },
        atmosphere: { color: 0xaabbcc, emissive: 0x222228, opacity: 0.09 },
        rings: { inner: 0xccd0d8, outer: 0xe8eaee, glow: 0xb0b8c4 },
        stars: { far: 0xffffff, near: 0x8899aa },
        lights: {
            ambient: 0x252528,
            main: 0xeeeeff,
            mainIntensity: 0.95,
            back: 0x8899aa,
            fill: 0x556677,
            hemiSky: 0x556070,
            hemiGround: 0x181a1c,
            hemiIntensity: 0.5
        },
        sprites: ["#ccd5e0", "#aab4c0"],
        dynHue: { base: 0.62, range: 0.04, sat: 0.15, light: 0.65 }
    },
    {
        name: "热带日落",
        bg: 0x1a0c08,
        fogDensity: 0.0007,
        bloom: { strength: 0.68, threshold: 0.09, radius: 0.5 },
        exposure: 1.18,
        texture: {
            stops: ["#c0392b", "#e67e22", "#f1c40f", "#d35400"],
            blobA: [255, 200, 120],
            blobB: [255, 240, 200],
            stroke: "rgba(255, 180, 100, 0.5)",
            spark: [255, 255, 200]
        },
        planet: { emissive: 0x553311, emissiveIntensity: 0.28, roughness: 0.36, metalness: 0.22 },
        atmosphere: { color: 0xffaa66, emissive: 0x442211, opacity: 0.11 },
        rings: { inner: 0xffcc88, outer: 0xffeeaa, glow: 0xffaa55 },
        stars: { far: 0xfff5e0, near: 0xffaa77 },
        lights: {
            ambient: 0x282018,
            main: 0xffddaa,
            mainIntensity: 1.15,
            back: 0xff7733,
            fill: 0xcc5522,
            hemiSky: 0x886644,
            hemiGround: 0x221510,
            hemiIntensity: 0.48
        },
        sprites: ["#ffcc88", "#ffaa55"],
        dynHue: { base: 0.08, range: 0.08, sat: 0.85, light: 0.58 }
    },
    {
        name: "赛博霓虹",
        bg: 0x0a0518,
        fogDensity: 0.00088,
        bloom: { strength: 0.88, threshold: 0.05, radius: 0.58 },
        exposure: 1.22,
        texture: {
            stops: ["#16213e", "#0f3460", "#e94560", "#00fff5"],
            blobA: [0, 255, 240],
            blobB: [255, 0, 180],
            stroke: "rgba(0, 255, 255, 0.45)",
            spark: [255, 255, 255]
        },
        planet: { emissive: 0x220044, emissiveIntensity: 0.38, roughness: 0.3, metalness: 0.4 },
        atmosphere: { color: 0xff00aa, emissive: 0x110033, opacity: 0.11 },
        rings: { inner: 0x00ffee, outer: 0xff66ff, glow: 0x66aaff },
        stars: { far: 0xffffff, near: 0xff66cc },
        lights: {
            ambient: 0x1a1028,
            main: 0xffccff,
            mainIntensity: 1.05,
            back: 0xff00aa,
            fill: 0x00ccff,
            hemiSky: 0x442266,
            hemiGround: 0x0a0612,
            hemiIntensity: 0.42
        },
        sprites: ["#00ffee", "#ff66ff"],
        dynHue: { base: 0.85, range: 0.15, sat: 0.9, light: 0.55 }
    },
    {
        name: "翡翠森林",
        bg: 0x051208,
        fogDensity: 0.00082,
        bloom: { strength: 0.52, threshold: 0.11, radius: 0.46 },
        exposure: 1.08,
        texture: {
            stops: ["#14532d", "#166534", "#22c55e", "#15803d"],
            blobA: [120, 255, 160],
            blobB: [200, 255, 200],
            stroke: "rgba(100, 220, 140, 0.45)",
            spark: [230, 255, 235]
        },
        planet: { emissive: 0x0a2810, emissiveIntensity: 0.26, roughness: 0.4, metalness: 0.12 },
        atmosphere: { color: 0x66ff99, emissive: 0x0a2210, opacity: 0.1 },
        rings: { inner: 0x88ffaa, outer: 0xbbffcc, glow: 0x66ee88 },
        stars: { far: 0xe8ffee, near: 0x77cc88 },
        lights: {
            ambient: 0x182218,
            main: 0xccffdd,
            mainIntensity: 1.0,
            back: 0x44aa55,
            fill: 0x228844,
            hemiSky: 0x336644,
            hemiGround: 0x0a120c,
            hemiIntensity: 0.5
        },
        sprites: ["#88ffaa", "#66dd77"],
        dynHue: { base: 0.35, range: 0.08, sat: 0.75, light: 0.5 }
    }
];

const MORPHOLOGY_NAMES = [
    "经典双环粒子",
    "双月伴轨",
    "碎星带",
    "线框笼星",
    "彗尾粒子",
    "星尘薄盘",
    "卫星蜂群",
    "脉冲双核",
    "正交星轨"
];

function pickPreset() {
    return PLANET_PRESETS[Math.floor(Math.random() * PLANET_PRESETS.length)];
}

function pickMorphology() {
    return Math.floor(Math.random() * MORPHOLOGY_NAMES.length);
}

const preset = pickPreset();
const morphIndex = pickMorphology();

if (host.dataset) {
    host.dataset.planetPreset = preset.name;
    host.dataset.planetMorph = MORPHOLOGY_NAMES[morphIndex];
}
console.log("[AI 星球] 形态:", MORPHOLOGY_NAMES[morphIndex], "｜ 配色:", preset.name);
host.style.background = "#" + (preset.bg >>> 0).toString(16).padStart(6, "0");

function hostSize() {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    return { w, h };
}

/**
 * @param {PlanetPreset} p
 */
function createPlanetTexture(p) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    const tx = p.texture;
    const stops = tx.stops;

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, stops[0]);
    grad.addColorStop(0.35, stops[1] || stops[0]);
    grad.addColorStop(0.65, stops[2] || stops[1]);
    grad.addColorStop(1, stops[3] || stops[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const [ar, ag, ab] = tx.blobA;
    const [br, bg, bb] = tx.blobB;

    for (let i = 0; i < 600; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const radius = Math.random() * 30 + 5;
        const alpha = Math.random() * 0.25;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${alpha})`;
        ctx.fill();
    }

    for (let i = 0; i < 200; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const radius = Math.random() * 50 + 10;
        const alpha = Math.random() * 0.35;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${br}, ${bg}, ${bb}, ${alpha})`;
        ctx.fill();
    }

    ctx.strokeStyle = tx.stroke;
    ctx.lineWidth = 12;
    for (let i = 0; i < 35; i++) {
        ctx.beginPath();
        const startX = Math.random() * canvas.width;
        const startY = Math.random() * canvas.height;
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(
            startX + (Math.random() - 0.5) * 200,
            startY + (Math.random() - 0.5) * 200,
            startX + (Math.random() - 0.5) * 300,
            startY + (Math.random() - 0.5) * 300
        );
        ctx.stroke();
    }

    const [sr, sg, sb] = tx.spark;
    for (let i = 0; i < 800; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        ctx.fillStyle = `rgba(${sr}, ${sg}, ${sb}, ${Math.random() * 0.6})`;
        ctx.fillRect(x, y, Math.random() * 2 + 1, Math.random() * 2 + 1);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    return texture;
}

function createSpriteTexture(color) {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(16, 16, 14, 0, 2 * Math.PI);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(16, 16, 6, 0, 2 * Math.PI);
    ctx.fill();
    return new THREE.CanvasTexture(canvas);
}

/**
 * @param {THREE.Scene} scene
 * @param {number} color
 * @param {number} radius
 * @param {number} [tiltX]
 * @param {number} [tiltZ]
 */
function addOrbitLine(scene, color, radius, tiltX, tiltZ) {
    const segs = 160;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.5
    });
    const line = new THREE.LineLoop(geo, mat);
    line.rotation.x = tiltX || 0;
    line.rotation.z = tiltZ || 0;
    scene.add(line);
    return line;
}

/**
 * @typedef {{
 *   planet: THREE.Mesh,
 *   atmosphere: THREE.Mesh | null,
 *   ringParticles: THREE.Points | null,
 *   ringParticles2: THREE.Points | null,
 *   glowParticles: THREE.Points | null,
 *   extraGlowSprite: THREE.Sprite | null,
 *   extraGlowSprite2: THREE.Sprite | null
 * }} MorphRefs
 */

/** @type {((time: number, floatOffset: number) => void)[]} */
const morphTickers = [];

/**
 * @param {THREE.Scene} scene
 * @param {PlanetPreset} preset
 * @returns {MorphRefs}
 */
function buildMorphology(scene, preset) {
    const planetTexture = createPlanetTexture(preset);
    const matStd = new THREE.MeshStandardMaterial({
        map: planetTexture,
        roughness: preset.planet.roughness,
        metalness: preset.planet.metalness,
        emissive: new THREE.Color(preset.planet.emissive),
        emissiveIntensity: preset.planet.emissiveIntensity,
        color: 0xffffff,
        flatShading: false
    });

    /** @type {MorphRefs} */
    const refs = {
        planet: new THREE.Mesh(new THREE.SphereGeometry(1.2, 128, 128), matStd),
        atmosphere: null,
        ringParticles: null,
        ringParticles2: null,
        glowParticles: null,
        extraGlowSprite: null,
        extraGlowSprite2: null
    };

    const atmMat = new THREE.MeshPhongMaterial({
        color: preset.atmosphere.color,
        emissive: preset.atmosphere.emissive,
        transparent: true,
        opacity: preset.atmosphere.opacity,
        side: THREE.BackSide
    });
    const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(1.27, 96, 96), atmMat);

    function classicRingsAndGlow() {
        const ringParticleCount = 1800;
        const ringGeometry = new THREE.BufferGeometry();
        const ringPositions = new Float32Array(ringParticleCount * 3);
        for (let i = 0; i < ringParticleCount; i++) {
            const angle = (i / ringParticleCount) * Math.PI * 2;
            const radius = 1.75 + Math.sin(angle * 8) * 0.05;
            ringPositions[i * 3] = Math.cos(angle) * radius;
            ringPositions[i * 3 + 1] = Math.sin(angle * 3) * 0.1;
            ringPositions[i * 3 + 2] = Math.sin(angle) * radius;
        }
        ringGeometry.setAttribute("position", new THREE.BufferAttribute(ringPositions, 3));
        refs.ringParticles = new THREE.Points(
            ringGeometry,
            new THREE.PointsMaterial({
                color: preset.rings.inner,
                size: 0.018,
                transparent: true,
                blending: THREE.AdditiveBlending,
                opacity: 0.7
            })
        );

        const ring2Count = 800;
        const ring2Geo = new THREE.BufferGeometry();
        const ring2Pos = new Float32Array(ring2Count * 3);
        for (let i = 0; i < ring2Count; i++) {
            const angle = (i / ring2Count) * Math.PI * 2;
            const radius = 2.05;
            ring2Pos[i * 3] = Math.cos(angle) * radius;
            ring2Pos[i * 3 + 1] = Math.cos(angle * 2) * 0.08 + 0.1;
            ring2Pos[i * 3 + 2] = Math.sin(angle) * radius;
        }
        ring2Geo.setAttribute("position", new THREE.BufferAttribute(ring2Pos, 3));
        refs.ringParticles2 = new THREE.Points(
            ring2Geo,
            new THREE.PointsMaterial({
                color: preset.rings.outer,
                size: 0.012,
                transparent: true,
                blending: THREE.AdditiveBlending
            })
        );

        const glowCount = 800;
        const glowGeo = new THREE.BufferGeometry();
        const glowPositions = new Float32Array(glowCount * 3);
        for (let i = 0; i < glowCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const r = 1.4 + Math.random() * 0.5;
            glowPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            glowPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            glowPositions[i * 3 + 2] = r * Math.cos(phi);
        }
        glowGeo.setAttribute("position", new THREE.BufferAttribute(glowPositions, 3));
        refs.glowParticles = new THREE.Points(
            glowGeo,
            new THREE.PointsMaterial({
                color: preset.rings.glow,
                size: 0.012,
                transparent: true,
                opacity: 0.5,
                blending: THREE.AdditiveBlending
            })
        );
    }

    function addSprites() {
        const sm = new THREE.SpriteMaterial({
            map: createSpriteTexture(preset.sprites[0]),
            blending: THREE.AdditiveBlending,
            opacity: 0.4,
            transparent: true
        });
        refs.extraGlowSprite = new THREE.Sprite(sm);
        refs.extraGlowSprite.scale.set(0.35, 0.35, 1);
        refs.extraGlowSprite.position.set(0.8, 0.9, 0.7);

        const sm2 = new THREE.SpriteMaterial({
            map: createSpriteTexture(preset.sprites[1]),
            blending: THREE.AdditiveBlending,
            opacity: 0.35,
            transparent: true
        });
        refs.extraGlowSprite2 = new THREE.Sprite(sm2);
        refs.extraGlowSprite2.scale.set(0.28, 0.28, 1);
        refs.extraGlowSprite2.position.set(-0.6, -0.8, 1.1);
    }

    if (morphIndex === 0) {
        refs.atmosphere = atmosphere;
        classicRingsAndGlow();
        addSprites();
        scene.add(refs.planet, refs.atmosphere, refs.ringParticles, refs.ringParticles2, refs.glowParticles, refs.extraGlowSprite, refs.extraGlowSprite2);
        addOrbitLine(scene, preset.rings.inner, 1.72, 0.08, 0.05);
        morphTickers.push(function (time, floatOffset) {
            if (refs.ringParticles) {
                refs.ringParticles.rotation.y += 0.008;
                refs.ringParticles.rotation.x = Math.sin(time * 0.3) * 0.1;
            }
            if (refs.ringParticles2) {
                refs.ringParticles2.rotation.y -= 0.005;
                refs.ringParticles2.rotation.z = Math.sin(time * 0.25) * 0.05;
            }
            if (refs.glowParticles) {
                refs.glowParticles.rotation.y += 0.002;
                refs.glowParticles.rotation.x = Math.sin(time * 0.4) * 0.1;
            }
            if (refs.extraGlowSprite) {
                refs.extraGlowSprite.position.x = 0.85 + Math.sin(floatOffset) * 0.08;
                refs.extraGlowSprite.position.y = 0.95 + Math.cos(floatOffset * 1.3) * 0.08;
            }
            if (refs.extraGlowSprite2) {
                refs.extraGlowSprite2.position.x = -0.7 + Math.sin(floatOffset * 0.7) * 0.1;
                refs.extraGlowSprite2.position.z = 1.15 + Math.cos(floatOffset * 1.1) * 0.1;
            }
        });
        return refs;
    }

    if (morphIndex === 1) {
        refs.atmosphere = atmosphere;
        classicRingsAndGlow();
        addSprites();
        const moonMat = new THREE.MeshStandardMaterial({
            color: preset.rings.outer,
            emissive: new THREE.Color(preset.rings.inner),
            emissiveIntensity: 0.4,
            roughness: 0.4,
            metalness: 0.3
        });
        const moonGeo = new THREE.SphereGeometry(0.14, 24, 24);
        const moonA = new THREE.Mesh(moonGeo, moonMat);
        const moonB = new THREE.Mesh(moonGeo, moonMat.clone());
        const moonGroup = new THREE.Group();
        moonA.position.set(1.58, 0.15, 0);
        moonB.position.set(-1.2, 0.2, 1.05);
        moonGroup.add(moonA, moonB);
        scene.add(refs.planet, refs.atmosphere, refs.ringParticles, refs.ringParticles2, refs.glowParticles, moonGroup, refs.extraGlowSprite, refs.extraGlowSprite2);
        addOrbitLine(scene, preset.rings.inner, 1.58, 0.11, 0);
        addOrbitLine(scene, preset.rings.outer, 2.0, -0.14, 0.12);
        morphTickers.push(function (time) {
            moonGroup.rotation.y += 0.014;
            moonGroup.rotation.x = Math.sin(time * 0.25) * 0.06;
        });
        morphTickers.push(function (time, floatOffset) {
            if (refs.ringParticles) {
                refs.ringParticles.rotation.y += 0.007;
                refs.ringParticles.rotation.x = Math.sin(time * 0.28) * 0.08;
            }
            if (refs.ringParticles2) {
                refs.ringParticles2.rotation.y -= 0.004;
            }
            if (refs.glowParticles) refs.glowParticles.rotation.y += 0.002;
            if (refs.extraGlowSprite) {
                refs.extraGlowSprite.position.x = 0.85 + Math.sin(floatOffset) * 0.08;
                refs.extraGlowSprite.position.y = 0.95 + Math.cos(floatOffset * 1.3) * 0.08;
            }
            if (refs.extraGlowSprite2) {
                refs.extraGlowSprite2.position.x = -0.7 + Math.sin(floatOffset * 0.7) * 0.1;
                refs.extraGlowSprite2.position.z = 1.15 + Math.cos(floatOffset * 1.1) * 0.1;
            }
        });
        return refs;
    }

    if (morphIndex === 2) {
        refs.atmosphere = atmosphere;
        const torus = new THREE.Mesh(
            new THREE.TorusGeometry(1.38, 0.055, 16, 120),
            new THREE.MeshStandardMaterial({
                color: preset.rings.inner,
                emissive: new THREE.Color(preset.rings.glow),
                emissiveIntensity: 0.35,
                metalness: 0.35,
                roughness: 0.35,
                transparent: true,
                opacity: 0.55,
                side: THREE.DoubleSide
            })
        );
        torus.rotation.x = Math.PI / 2.15;

        const n = 2200;
        const pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
            const u = Math.random() * Math.PI * 2;
            const v = Math.random() * Math.PI * 2;
            const R = 1.35 + (Math.random() - 0.5) * 0.12;
            const r = 0.04 + Math.random() * 0.09;
            pos[i * 3] = (R + r * Math.cos(v)) * Math.cos(u);
            pos[i * 3 + 1] = r * Math.sin(v) * 0.85;
            pos[i * 3 + 2] = (R + r * Math.cos(v)) * Math.sin(u);
        }
        const debrisGeo = new THREE.BufferGeometry();
        debrisGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        refs.glowParticles = new THREE.Points(
            debrisGeo,
            new THREE.PointsMaterial({
                color: preset.rings.outer,
                size: 0.014,
                transparent: true,
                opacity: 0.65,
                blending: THREE.AdditiveBlending
            })
        );
        refs.glowParticles.rotation.x = Math.PI / 2.2;

        scene.add(refs.planet, refs.atmosphere, torus, refs.glowParticles);
        addOrbitLine(scene, preset.rings.outer, 1.95, 0.18, 0);
        addOrbitLine(scene, preset.rings.inner, 1.62, -0.1, -0.08);

        morphTickers.push(function (time) {
            torus.rotation.z += 0.0035;
            refs.glowParticles.rotation.y += 0.006;
            refs.glowParticles.rotation.x = Math.PI / 2.2 + Math.sin(time * 0.2) * 0.04;
        });
        return refs;
    }

    if (morphIndex === 3) {
        refs.atmosphere = atmosphere;
        const ico = new THREE.IcosahedronGeometry(1.48, 1);
        const edges = new THREE.EdgesGeometry(ico);
        const cage = new THREE.LineSegments(
            edges,
            new THREE.LineBasicMaterial({
                color: preset.rings.inner,
                transparent: true,
                opacity: 0.65
            })
        );
        const innerGlow = new THREE.Points(
            new THREE.BufferGeometry().setFromPoints(
                Array.from({ length: 400 }, function () {
                    const t = Math.random() * Math.PI * 2;
                    const p = Math.acos(2 * Math.random() - 1);
                    const rr = 1.35 + Math.random() * 0.25;
                    return new THREE.Vector3(
                        rr * Math.sin(p) * Math.cos(t),
                        rr * Math.sin(p) * Math.sin(t),
                        rr * Math.cos(p)
                    );
                })
            ),
            new THREE.PointsMaterial({
                color: preset.rings.glow,
                size: 0.02,
                transparent: true,
                blending: THREE.AdditiveBlending,
                opacity: 0.5
            })
        );

        scene.add(refs.planet, refs.atmosphere, cage, innerGlow);
        addOrbitLine(scene, preset.rings.outer, 1.88, 0.22, 0.15);
        addOrbitLine(scene, preset.rings.inner, 1.55, -0.12, 0);

        morphTickers.push(function (time) {
            cage.rotation.y += 0.006;
            cage.rotation.x = Math.sin(time * 0.15) * 0.12;
            innerGlow.rotation.y -= 0.004;
        });
        return refs;
    }

    if (morphIndex === 4) {
        refs.atmosphere = atmosphere;
        const tailN = 900;
        const tailPos = new Float32Array(tailN * 3);
        for (let i = 0; i < tailN; i++) {
            const t = Math.random();
            const spread = (1 - t) * 0.55;
            tailPos[i * 3] = (Math.random() - 0.5) * spread;
            tailPos[i * 3 + 1] = (Math.random() - 0.5) * spread * 0.6;
            tailPos[i * 3 + 2] = -1.35 - t * 2.2 - Math.random() * 0.3;
        }
        const tailGeo = new THREE.BufferGeometry();
        tailGeo.setAttribute("position", new THREE.BufferAttribute(tailPos, 3));
        refs.ringParticles = new THREE.Points(
            tailGeo,
            new THREE.PointsMaterial({
                color: preset.rings.inner,
                size: 0.022,
                transparent: true,
                opacity: 0.75,
                blending: THREE.AdditiveBlending
            })
        );

        scene.add(refs.planet, refs.atmosphere, refs.ringParticles);
        addOrbitLine(scene, preset.rings.outer, 1.75, 0.06, 0);

        morphTickers.push(function (time) {
            refs.ringParticles.position.z = Math.sin(time * 0.5) * 0.04;
            refs.ringParticles.rotation.y += 0.0015;
        });
        return refs;
    }

    if (morphIndex === 5) {
        refs.atmosphere = atmosphere;
        const discN = 2800;
        const dpos = new Float32Array(discN * 3);
        for (let i = 0; i < discN; i++) {
            const a = Math.random() * Math.PI * 2;
            const rr = 1.46 + (Math.random() - 0.5) * 0.48;
            const y = (Math.random() - 0.5) * 0.06 * (0.25 + Math.random());
            dpos[i * 3] = Math.cos(a) * rr;
            dpos[i * 3 + 1] = y;
            dpos[i * 3 + 2] = Math.sin(a) * rr;
        }
        const discGeo = new THREE.BufferGeometry();
        discGeo.setAttribute("position", new THREE.BufferAttribute(dpos, 3));
        refs.ringParticles = new THREE.Points(
            discGeo,
            new THREE.PointsMaterial({
                color: preset.rings.inner,
                size: 0.011,
                transparent: true,
                opacity: 0.52,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );

        const thinHalo = new THREE.Mesh(
            new THREE.TorusGeometry(1.62, 0.0055, 8, 160),
            new THREE.MeshBasicMaterial({
                color: preset.rings.outer,
                transparent: true,
                opacity: 0.32
            })
        );
        thinHalo.rotation.x = Math.PI / 2.02;

        const orbitWide = addOrbitLine(scene, preset.rings.glow, 1.96, 0.09, 0.05);
        const orbitTight = addOrbitLine(scene, preset.rings.inner, 1.36, -0.07, 0);

        scene.add(refs.planet, refs.atmosphere, refs.ringParticles, thinHalo);

        morphTickers.push(function (time) {
            refs.ringParticles.rotation.y += 0.0038;
            thinHalo.rotation.z += 0.0016;
            orbitWide.rotation.y += 0.0014;
            orbitTight.rotation.y -= 0.0011;
            thinHalo.position.y = Math.sin(time * 0.35) * 0.02;
        });
        return refs;
    }

    if (morphIndex === 6) {
        refs.atmosphere = atmosphere;
        const swarm = new THREE.Group();
        const satGeo = new THREE.SphereGeometry(0.09, 12, 12);
        const satMat = new THREE.MeshStandardMaterial({
            color: preset.rings.outer,
            emissive: new THREE.Color(preset.rings.inner),
            emissiveIntensity: 0.55,
            metalness: 0.4,
            roughness: 0.35
        });
        const count = 14;
        for (let i = 0; i < count; i++) {
            const a = (i / count) * Math.PI * 2;
            const m = new THREE.Mesh(satGeo, satMat);
            m.position.set(Math.cos(a) * 1.72, Math.sin(a * 2) * 0.12, Math.sin(a) * 1.72);
            swarm.add(m);
        }
        scene.add(refs.planet, refs.atmosphere, swarm);
        addOrbitLine(scene, preset.rings.inner, 1.72, 0.1, 0);
        addOrbitLine(scene, preset.rings.outer, 1.95, -0.16, 0.1);
        addOrbitLine(scene, preset.rings.glow, 2.12, 0.25, -0.2);

        morphTickers.push(function () {
            swarm.rotation.y += 0.011;
        });
        return refs;
    }

    if (morphIndex === 7) {
        refs.atmosphere = atmosphere;
        const coreMat = new THREE.MeshStandardMaterial({
            color: preset.rings.inner,
            emissive: new THREE.Color(preset.planet.emissive),
            emissiveIntensity: 1.1,
            metalness: 0.2,
            roughness: 0.25
        });
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.52, 48, 48), coreMat);
        const pulseRing = new THREE.Mesh(
            new THREE.TorusGeometry(1.42, 0.012, 8, 96),
            new THREE.MeshBasicMaterial({
                color: preset.rings.outer,
                transparent: true,
                opacity: 0.45
            })
        );
        pulseRing.rotation.x = Math.PI / 2.05;

        const sparksN = 600;
        const sp = new Float32Array(sparksN * 3);
        for (let i = 0; i < sparksN; i++) {
            const a = Math.random() * Math.PI * 2;
            const rr = 1.25 + Math.random() * 0.35;
            sp[i * 3] = Math.cos(a) * rr;
            sp[i * 3 + 1] = (Math.random() - 0.5) * 0.4;
            sp[i * 3 + 2] = Math.sin(a) * rr;
        }
        const sparkGeo = new THREE.BufferGeometry();
        sparkGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
        refs.glowParticles = new THREE.Points(
            sparkGeo,
            new THREE.PointsMaterial({
                color: preset.rings.glow,
                size: 0.018,
                transparent: true,
                blending: THREE.AdditiveBlending,
                opacity: 0.7
            })
        );

        scene.add(refs.planet, refs.atmosphere, core, pulseRing, refs.glowParticles);
        addOrbitLine(scene, preset.rings.inner, 1.65, 0.08, 0);

        morphTickers.push(function (time) {
            const pulse = 1 + Math.sin(time * 2.8) * 0.1;
            core.scale.setScalar(pulse);
            coreMat.emissiveIntensity = 0.85 + Math.sin(time * 4) * 0.35;
            pulseRing.scale.setScalar(1 + Math.sin(time * 1.8) * 0.04);
            pulseRing.rotation.z += 0.005;
            refs.glowParticles.rotation.y += 0.009;
        });
        return refs;
    }

    /* morphIndex === 8 正交星轨 */
    if (morphIndex !== 8) {
        refs.atmosphere = atmosphere;
        scene.add(refs.planet, refs.atmosphere);
        addOrbitLine(scene, preset.rings.inner, 1.75, 0.06, 0);
        return refs;
    }

    refs.atmosphere = atmosphere;
    const beltN = 1500;
    const beltPos = new Float32Array(beltN * 3);
    for (let i = 0; i < beltN; i++) {
        const a = (i / beltN) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
        const rr = 1.72 + (Math.random() - 0.5) * 0.05;
        beltPos[i * 3] = Math.cos(a) * rr;
        beltPos[i * 3 + 1] = (Math.random() - 0.5) * 0.035;
        beltPos[i * 3 + 2] = Math.sin(a) * rr;
    }
    const beltGeo = new THREE.BufferGeometry();
    beltGeo.setAttribute("position", new THREE.BufferAttribute(beltPos, 3));
    refs.ringParticles = new THREE.Points(
        beltGeo,
        new THREE.PointsMaterial({
            color: preset.rings.inner,
            size: 0.013,
            transparent: true,
            blending: THREE.AdditiveBlending,
            opacity: 0.65,
            depthWrite: false
        })
    );

    const orbitEquator = addOrbitLine(scene, preset.rings.inner, 1.86, 0.05, 0);
    const orbitMeridian = addOrbitLine(scene, preset.rings.outer, 1.86, Math.PI / 2 + 0.05, 0.04);

    const beacons = new THREE.Group();
    const bGeo = new THREE.SphereGeometry(0.042, 10, 10);
    const bMat = new THREE.MeshStandardMaterial({
        color: preset.rings.glow,
        emissive: new THREE.Color(preset.rings.outer),
        emissiveIntensity: 0.85,
        metalness: 0.45,
        roughness: 0.28
    });
    const Rb = 1.86;
    [
        [Rb, 0, 0],
        [-Rb, 0, 0],
        [0, Rb, 0],
        [0, -Rb, 0]
    ].forEach(function (p) {
        const b = new THREE.Mesh(bGeo, bMat);
        b.position.set(p[0], p[1], p[2]);
        beacons.add(b);
    });

    scene.add(refs.planet, refs.atmosphere, refs.ringParticles, beacons);
    addOrbitLine(scene, preset.rings.glow, 2.04, 0.11, -0.08);

    morphTickers.push(function (time) {
        refs.ringParticles.rotation.y += 0.0065;
        orbitEquator.rotation.y += 0.0022;
        orbitMeridian.rotation.y += 0.0016;
        beacons.rotation.y += 0.008;
        beacons.children.forEach(function (ch, i) {
            ch.scale.setScalar(1 + Math.sin(time * 2.2 + i * 1.2) * 0.14);
        });
    });
    return refs;
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(preset.bg);
scene.fog = new THREE.FogExp2(preset.bg, preset.fogDensity);

const { w: iw, h: ih } = hostSize();
const camera = new THREE.PerspectiveCamera(45, iw / ih, 0.1, 1000);
camera.position.set(0, 1, 4.5);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(iw, ih);
renderer.toneMapping = THREE.ReinhardToneMapping;
renderer.toneMappingExposure = preset.exposure;
renderer.domElement.style.display = "block";
renderer.domElement.style.width = "100%";
renderer.domElement.style.height = "100%";
host.appendChild(renderer.domElement);

const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(iw, ih), 1.2, 0.3, 0.85);
bloomPass.threshold = preset.bloom.threshold;
bloomPass.strength = preset.bloom.strength;
bloomPass.radius = preset.bloom.radius;
const effectComposer = new EffectComposer(renderer);
effectComposer.addPass(renderScene);
effectComposer.addPass(bloomPass);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.rotateSpeed = 1.0;
controls.zoomSpeed = 1.2;
controls.enableZoom = true;
controls.enablePan = false;
controls.autoRotate = false;
controls.target.set(0, 0, 0);

const starGeometry = new THREE.BufferGeometry();
const starCount = 1800;
const starPositions = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
    const radius = 80 + Math.random() * 50;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    starPositions[i * 3 + 2] = radius * Math.cos(phi);
}
starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
const starMaterial = new THREE.PointsMaterial({
    color: preset.stars.far,
    size: 0.2,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending
});
const stars = new THREE.Points(starGeometry, starMaterial);
scene.add(stars);

const nearStarGeo = new THREE.BufferGeometry();
const nearStarCount = 800;
const nearStarPos = new Float32Array(nearStarCount * 3);
for (let i = 0; i < nearStarCount; i++) {
    nearStarPos[i * 3] = (Math.random() - 0.5) * 200;
    nearStarPos[i * 3 + 1] = (Math.random() - 0.5) * 100;
    nearStarPos[i * 3 + 2] = (Math.random() - 0.5) * 80 - 40;
}
nearStarGeo.setAttribute("position", new THREE.BufferAttribute(nearStarPos, 3));
const nearStarMat = new THREE.PointsMaterial({
    color: preset.stars.near,
    size: 0.08,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending
});
const nearStars = new THREE.Points(nearStarGeo, nearStarMat);
scene.add(nearStars);

const morphRefs = buildMorphology(scene, preset);

const L = preset.lights;
const ambientLight = new THREE.AmbientLight(L.ambient);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(L.main, L.mainIntensity);
mainLight.position.set(3, 5, 2);
scene.add(mainLight);

const backLight = new THREE.PointLight(L.back, 0.5);
backLight.position.set(-2, -1, -3);
scene.add(backLight);

const fillLight = new THREE.PointLight(L.fill, 0.45);
fillLight.position.set(2, 1, -2);
scene.add(fillLight);

const colorLight = new THREE.PointLight(0xff66cc, 0.6);
colorLight.position.set(1, 1.5, 1.8);
scene.add(colorLight);

if (morphIndex === 5 || morphIndex === 7) {
    const spot = new THREE.SpotLight(preset.rings.inner, 0.9, 12, 0.45, 0.35, 1);
    spot.position.set(3.2, 2.5, 2);
    spot.target.position.set(0, 0, 0);
    scene.add(spot);
    scene.add(spot.target);
    morphTickers.push(function (time) {
        spot.position.x = 2.8 + Math.sin(time * 0.4) * 0.5;
        spot.intensity = 0.65 + Math.sin(time * 2.1) * 0.25;
    });
}

const hemiLight = new THREE.HemisphereLight(L.hemiSky, L.hemiGround, L.hemiIntensity);
scene.add(hemiLight);

let time = 0;
let floatOffset = 0;

function animateStars() {
    stars.rotation.y += 0.0005;
    stars.rotation.x += 0.0003;
    nearStars.rotation.y -= 0.0002;
}

function onResize() {
    const { w, h } = hostSize();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h);
    if (typeof effectComposer.setPixelRatio === "function") {
        effectComposer.setPixelRatio(pr);
    }
    effectComposer.setSize(w, h);
}

requestAnimationFrame(function () {
    onResize();
});

window.addEventListener("resize", onResize);
if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(function () {
        onResize();
    });
    ro.observe(host);
}

const dyn = preset.dynHue;
let rafId = 0;

function animate() {
    rafId = requestAnimationFrame(animate);
    time += 0.008;
    floatOffset += 0.02;

    const planet = morphRefs.planet;
    if (planet.material && planet.material.map) {
        planet.material.map.offset.x += 0.002;
    }
    planet.rotation.y += 0.003;
    planet.rotation.x = Math.sin(time * 0.2) * 0.05;
    planet.rotation.z = Math.cos(time * 0.18) * 0.03;

    if (morphRefs.atmosphere) {
        morphRefs.atmosphere.rotation.y = planet.rotation.y;
        morphRefs.atmosphere.rotation.x = planet.rotation.x;
    }

    const hueWave = (time * 0.2) % (Math.PI * 2);
    colorLight.color.setHSL(dyn.base + Math.sin(hueWave) * dyn.range, dyn.sat, dyn.light);

    for (let i = 0; i < morphTickers.length; i++) {
        morphTickers[i](time, floatOffset);
    }

    animateStars();
    controls.update();
    effectComposer.render();
}

setTimeout(function () {
    if (loadingEl) {
        loadingEl.style.animation = "planet-fade-out 0.8s forwards";
        setTimeout(function () {
            if (loadingEl) loadingEl.style.display = "none";
        }, 900);
    }
}, 800);

animate();

document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
    } else if (!rafId) {
        animate();
    }
});
