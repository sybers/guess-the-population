import type { AccuracyTone } from '~/lib/accuracy';
import type { Framing, Rect } from '~/lib/globe-framing';
import type { MapFeature, WorldMap } from '~/types';
import * as THREE from 'three';
import ThreeGlobe from 'three-globe';
import { computeFlagPlacement } from '~/lib/flag-placement';
import { geometryContains, mainlandExtentDeg, needsMarker, pickDemoCountry, zoomForExtent } from '~/lib/geo-extent';
import { computeFraming, shortestAngle } from '~/lib/globe-framing';
import { createQualityGovernor, initialPixelRatio } from '~/lib/quality-governor';
import { createAtmosphere } from './atmosphere';
import { createFlagRig } from './flag';
import { createPostProcessing } from './post-processing';

const colors = {
  globe: '#48228f',
  atmosphere: '#fffc4e',
  country: '#220d47',
  countrySelected: '#fffc4e',
  countryPulse: '#ffffff',
  countryStroke: '#7251af',
  countrySide: '#220d47',
};

const GLOBE_RADIUS = 100;
const FOV = 35;
const INTRO_DURATION = 900;
const INTRO_FROM_SCALE = 0.94;
const IDLE_SPEED = (Math.PI * 2) / 150;
const MAX_TILT = THREE.MathUtils.degToRad(70);
const INERTIA_DECAY = 0.9;
const TARGET_TIME_CONSTANT = 0.35;
const FRAMING_TIME_CONSTANT = 0.3;
const ZOOM_TIME_CONSTANT = 0.5;
const PULSE_STEP_MS = 140;
const TONE_COLORS: Record<AccuracyTone, string> = { great: '#4bdf48', close: '#fffc4e', off: '#ff7a7a' };
const COUNTRY_ALTITUDE = 0.01;
// Neighbouring borders overlap slightly in the simplified GeoJSON; at equal altitude the
// overlap z-fights, so the selected country sits a notch above the others.
const SELECTED_COUNTRY_ALTITUDE = 0.018;
const DEMO_COUNTRY_ALTITUDE = 0.07;
const ALTITUDE_TRANSITION_MS = 450;
const DEMO_INTERVAL_MS = 3500;
const DEMO_RETRY_MS = 600;
const DEMO_RESUME_AFTER_MS = 3000;
const DEMO_RECENT_COUNT = 8;
const TAP_MAX_DISTANCE = 6;
const TAP_MAX_DURATION = 300;
/** Camera-space depth of the flag: in front of the globe and its atmosphere at every framing. */
const FLAG_DEPTH = 120;
// Aiming a little off the country reads as a framed shot rather than a crosshair.
const AIM_OFFSET = { lat: 6, lon: 8 };
const RESTING_ORIENTATION = { x: THREE.MathUtils.degToRad(20), y: THREE.MathUtils.degToRad(-10) };
const MAP_FADE_MS = 160;
const MARKER_DIAMETER_PX = 30;
const MARKER_ALTITUDE = 0.02;
const MAP_FADE_OPACITY = 0.35;

export class WebGLUnavailableError extends Error {}

function createRingTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d')!;
  context.strokeStyle = '#ffffff';
  context.lineWidth = 10;
  context.beginPath();
  context.arc(size / 2, size / 2, size / 2 - context.lineWidth, 0, Math.PI * 2);
  context.stroke();
  return new THREE.CanvasTexture(canvas);
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

function orientationFor({ lat, lon }: { lat: number; lon: number }) {
  return { x: THREE.MathUtils.degToRad(lat), y: THREE.MathUtils.degToRad(-lon) };
}

function aimedOrientationFor({ lat, lon }: { lat: number; lon: number }, zoom: number) {
  return orientationFor({ lat: lat - AIM_OFFSET.lat * zoom, lon: lon + AIM_OFFSET.lon * zoom });
}

export function createGlobe() {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  }
  catch (error) {
    throw new WebGLUnavailableError('WebGL is not available', { cause: error });
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const quality = createQualityGovernor({
    initial: initialPixelRatio({ devicePixelRatio: window.devicePixelRatio, isCoarsePointer }),
  });
  renderer.setPixelRatio(quality.pixelRatio);

  const canvas = renderer.domElement;
  canvas.style.touchAction = 'none';
  canvas.style.opacity = '0';
  canvas.style.transition = prefersReducedMotion ? 'none' : `opacity ${INTRO_DURATION}ms ease-out`;

  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 5000);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(colors.country);

  scene.add(new THREE.AmbientLight(0xCCCCCC, 1));
  const keyLight = new THREE.DirectionalLight(0xFFFFFF, 3);
  keyLight.position.set(0, 0, 1);
  camera.add(keyLight);

  // Lights hang off the camera so they follow it; the rim light needs its target there too,
  // otherwise it aims at the world origin and lights the scene from the front.
  const rimLight = new THREE.DirectionalLight(colors.atmosphere, 1.5);
  rimLight.position.set(-1, 1.2, -1.5);
  rimLight.target.position.set(0, 0, 0);
  camera.add(rimLight, rimLight.target);
  scene.add(camera);

  const flag = createFlagRig();
  camera.add(flag.object);

  const post = createPostProcessing({ renderer, scene, camera, bloom: !isCoarsePointer });

  const globe = new ThreeGlobe({ animateIn: false })
    .polygonsTransitionDuration(0)
    .polygonsData([])
    .globeMaterial(new THREE.MeshStandardMaterial({ color: colors.globe }))
    .showAtmosphere(false)
    .polygonAltitude(COUNTRY_ALTITUDE)
    .polygonCapColor(() => colors.country)
    .polygonSideColor(() => colors.countrySide)
    .polygonStrokeColor(() => colors.countryStroke)
    .polygonsTransitionDuration(prefersReducedMotion ? 0 : ALTITUDE_TRANSITION_MS);
  scene.add(globe);

  const atmosphere = createAtmosphere({ radius: GLOBE_RADIUS, altitude: 0.2, color: colors.atmosphere });
  scene.add(atmosphere.object);

  const orientation = { ...RESTING_ORIENTATION };
  const velocity = { x: 0, y: 0 };
  let targetCoordinates: { lat: number; lon: number } | null = null;
  let isIdleRotating = true;
  let drag: { pointerId: number; startX: number; startY: number; startTime: number; lastX: number; lastY: number; lastTime: number } | null = null;
  let lastInteractionAt = Number.NEGATIVE_INFINITY;
  let radiusPx = 1;

  let rootElement: HTMLElement | null = null;
  let viewport = { width: 0, height: 0 };
  let focusRect: Rect | null = null;
  let flagAnchor: HTMLElement | null = null;
  let flagOverhang = 0;
  let framingTarget: Framing | null = null;
  let framing: Framing | null = null;
  let zoom = 1;
  let zoomTarget = 1;
  let introStartedAt: number | null = null;
  let fadeTimer: ReturnType<typeof setTimeout> | null = null;
  const ringTexture = createRingTexture();
  const rings = new Map<string, THREE.Sprite>();

  function updateFramingTarget({ snap }: { snap: boolean }) {
    if (viewport.width === 0 || viewport.height === 0)
      return;
    framingTarget = computeFraming({
      viewport,
      focus: focusRect ?? { x: 0, y: 0, ...viewport },
      fovDeg: FOV,
      radius: GLOBE_RADIUS,
      flagOverhang,
    });
    radiusPx = framingTarget.radiusPx;
    if (snap || !framing || prefersReducedMotion)
      framing = { ...framingTarget };
  }

  function resize() {
    if (!rootElement)
      return;
    viewport = { width: rootElement.clientWidth, height: rootElement.clientHeight };
    if (viewport.width === 0 || viewport.height === 0)
      return;

    renderer.setSize(viewport.width, viewport.height, false);
    post.setSize(viewport.width, viewport.height, renderer.getPixelRatio());
    camera.aspect = viewport.width / viewport.height;
    updateFramingTarget({ snap: true });
  }

  function updateCamera(dt: number) {
    if (!framing || !framingTarget)
      return;
    const blend = 1 - Math.exp(-dt / FRAMING_TIME_CONSTANT);
    for (const key of ['distance', 'viewOffsetX', 'viewOffsetY'] as const)
      framing[key] += (framingTarget[key] - framing[key]) * blend;

    zoom += (zoomTarget - zoom) * (prefersReducedMotion ? 1 : 1 - Math.exp(-dt / ZOOM_TIME_CONSTANT));
    camera.position.set(0, 0, GLOBE_RADIUS + (framing.distance - GLOBE_RADIUS) * zoom);
    camera.lookAt(0, 0, 0);
    camera.setViewOffset(viewport.width, viewport.height, framing.viewOffsetX, framing.viewOffsetY, viewport.width, viewport.height);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  const flagFoot = new THREE.Vector3();

  function updateFlag(elapsedSeconds: number) {
    if (!flag.object.visible || !flagAnchor || !rootElement) {
      if (flagOverhang !== 0) {
        flagOverhang = 0;
        updateFramingTarget({ snap: false });
      }
      return;
    }

    const root = rootElement.getBoundingClientRect();
    const anchor = flagAnchor.getBoundingClientRect();
    const placement = computeFlagPlacement({ x: anchor.left - root.left, y: anchor.top - root.top, width: anchor.width, height: anchor.height });

    if (Math.abs(placement.overhangPx - flagOverhang) > 1) {
      flagOverhang = placement.overhangPx;
      updateFramingTarget({ snap: false });
    }

    flagFoot.set((placement.footX / viewport.width) * 2 - 1, -(placement.footY / viewport.height) * 2 + 1, 0.5).unproject(camera);
    camera.worldToLocal(flagFoot);
    flagFoot.multiplyScalar(-FLAG_DEPTH / flagFoot.z);

    const pixelSize = (2 * FLAG_DEPTH * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / viewport.height;
    flag.place({ foot: flagFoot, pixelSize, clothHeightPx: placement.clothHeightPx });
    flag.update(prefersReducedMotion ? 0 : elapsedSeconds);
  }

  function updateOrientation(dt: number) {
    if (drag)
      return;

    const hasInertia = Math.abs(velocity.x) + Math.abs(velocity.y) > 1e-4;
    if (hasInertia) {
      orientation.x += velocity.x * dt;
      orientation.y += velocity.y * dt;
      const decay = INERTIA_DECAY ** (dt * 60);
      velocity.x *= decay;
      velocity.y *= decay;
    }

    if (targetCoordinates) {
      const target = aimedOrientationFor(targetCoordinates, zoom);
      const blend = prefersReducedMotion ? 1 : 1 - Math.exp(-dt / TARGET_TIME_CONSTANT);
      orientation.x += (target.x - orientation.x) * blend;
      orientation.y += shortestAngle(orientation.y, target.y) * blend;
    }
    else if (isIdleRotating && !prefersReducedMotion) {
      orientation.y += IDLE_SPEED * dt;
    }

    orientation.x = THREE.MathUtils.clamp(orientation.x, -MAX_TILT, MAX_TILT);
  }

  function updateIntro(now: number) {
    if (introStartedAt === null)
      return;
    const t = Math.min(1, (now - introStartedAt) / INTRO_DURATION);
    const scale = INTRO_FROM_SCALE + (1 - INTRO_FROM_SCALE) * easeOutCubic(t);
    globe.scale.setScalar(scale);
    atmosphere.object.scale.setScalar(scale);
    if (t >= 1)
      introStartedAt = null;
  }

  let rafHandle: number | null = null;
  let lastFrameAt: number | null = null;

  function tick(now: number) {
    rafHandle = requestAnimationFrame(tick);

    const frameMs = lastFrameAt === null ? 0 : now - lastFrameAt;
    lastFrameAt = now;

    const lowered = quality.recordFrame(frameMs);
    if (lowered !== null) {
      post.disableBloom();
      renderer.setPixelRatio(lowered);
      resize();
    }

    const dt = Math.min(frameMs, 100) / 1000;
    const elapsedSeconds = now / 1000;
    updateIntro(now);
    updateOrientation(dt);
    globe.rotation.set(orientation.x, orientation.y, 0);
    updateCamera(dt);
    updateFlag(elapsedSeconds);
    updateDemo(now);
    sizeRings();

    post.render(elapsedSeconds);
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0)
      return;
    canvas.setPointerCapture(event.pointerId);
    drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTime: event.timeStamp,
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: event.timeStamp,
    };
    velocity.x = 0;
    velocity.y = 0;
    lastInteractionAt = performance.now();
    canvas.style.cursor = 'grabbing';
  }

  function onPointerMove(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.pointerId)
      return;
    const dx = event.clientX - drag.lastX;
    const dy = event.clientY - drag.lastY;
    const dt = Math.max(1, event.timeStamp - drag.lastTime) / 1000;

    orientation.y += dx / radiusPx;
    orientation.x = THREE.MathUtils.clamp(orientation.x + dy / radiusPx, -MAX_TILT, MAX_TILT);
    velocity.x = (dy / radiusPx) / dt;
    velocity.y = (dx / radiusPx) / dt;

    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.lastTime = event.timeStamp;
  }

  function onPointerUp(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.pointerId)
      return;
    if (event.timeStamp - drag.lastTime > 60) {
      velocity.x = 0;
      velocity.y = 0;
    }
    const isTap = event.type === 'pointerup'
      && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < TAP_MAX_DISTANCE
      && event.timeStamp - drag.startTime < TAP_MAX_DURATION;
    drag = null;
    lastInteractionAt = performance.now();
    canvas.style.cursor = 'grab';
    if (isTap)
      handleTap(event);
  }

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  const resizeObserver = new ResizeObserver(resize);

  function mount(element: HTMLElement) {
    rootElement = element;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    rootElement.appendChild(canvas);
    resizeObserver.observe(rootElement);
    resize();

    rafHandle = requestAnimationFrame(tick);

    if (!prefersReducedMotion)
      introStartedAt = performance.now();
    requestAnimationFrame(() => {
      canvas.style.opacity = '1';
    });
  }

  function unmount() {
    if (rafHandle !== null)
      cancelAnimationFrame(rafHandle);
    resizeObserver.disconnect();
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    canvas.remove();
    if (fadeTimer !== null)
      clearTimeout(fadeTimer);
    for (const ring of rings.values())
      ring.material.dispose();
    ringTexture.dispose();
    cancelPulse();
    flag.dispose();
    atmosphere.dispose();
    post.dispose();
    renderer.dispose();
  }

  function setFocus(rect: Rect | null) {
    focusRect = rect;
    updateFramingTarget({ snap: true });
  }

  function setFlag(value: { src: string; anchor: HTMLElement } | null) {
    flag.setFlagUrl(value?.src ?? null);
    flagAnchor = value?.anchor ?? null;
  }

  let highlights = new Map<string, { color: string; altitude: number }>();
  let pulseTimers: ReturnType<typeof setTimeout>[] = [];

  /** Highlighted countries too small to see get a ring of constant on-screen size around them. */
  function syncRings() {
    for (const [code, ring] of rings) {
      if (!highlights.has(code)) {
        globe.remove(ring);
        ring.material.dispose();
        rings.delete(code);
      }
    }
    for (const [code, { color }] of highlights) {
      const country = countryOf(code);
      if (!country || !needsMarker(country.geometry))
        continue;
      let ring = rings.get(code);
      if (!ring) {
        ring = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTexture, transparent: true, depthWrite: false, sizeAttenuation: false }));
        const { x, y, z } = globe.getCoords(country.coordinates.lat, country.coordinates.lon, MARKER_ALTITUDE);
        ring.position.set(x, y, z);
        globe.add(ring);
        rings.set(code, ring);
      }
      ring.material.color.set(color);
    }
  }

  function sizeRings() {
    if (rings.size === 0 || viewport.height === 0)
      return;
    const scale = (MARKER_DIAMETER_PX * 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / viewport.height;
    for (const ring of rings.values())
      ring.scale.set(scale, scale, 1);
  }

  function paintColors() {
    syncRings();
    globe
      .polygonCapColor((feature: any) => highlights.get(feature.properties.code)?.color ?? colors.country)
      // The simplified borders carry a few spikes; a stroke matching the cap hides them.
      .polygonStrokeColor((feature: any) => highlights.get(feature.properties.code)?.color ?? colors.countryStroke);
  }

  /** Altitude changes make three-globe rebuild polygon geometry, so only reapply them when they change. */
  function setHighlights(next: Map<string, { color: string; altitude: number }>) {
    const altitudesChanged = next.size !== highlights.size
      || [...next].some(([code, { altitude }]) => highlights.get(code)?.altitude !== altitude);
    highlights = next;
    paintColors();
    if (altitudesChanged) {
      const altitudes = new Map(Array.from(next, ([code, { altitude }]) => [code, altitude]));
      globe.polygonAltitude((feature: any) => altitudes.get(feature.properties.code) ?? COUNTRY_ALTITUDE);
    }
  }

  function recolor(code: string, color: string) {
    const highlight = highlights.get(code);
    if (!highlight)
      return;
    highlight.color = color;
    paintColors();
  }

  function cancelPulse() {
    pulseTimers.forEach(clearTimeout);
    pulseTimers = [];
  }

  type Mode = 'demo' | 'round' | 'summary';
  let mode: Mode = 'demo';
  let selectedCode: string | null = null;
  let nextDemoAt = 0;
  const recentDemoCodes: string[] = [];
  let onCountryTap: ((code: string) => void) | null = null;

  function setMode(next: Mode) {
    mode = next;
    cancelPulse();
    zoomTarget = 1;
    targetCoordinates = null;
    selectedCode = null;
    isIdleRotating = next !== 'round';
    nextDemoAt = 0;
    setHighlights(new Map());
  }

  let worldMap: WorldMap = {};
  let demoCandidates: { code: string; coordinates: MapFeature['coordinates']; extentDeg: number }[] = [];

  function countryOf(code: string | null): MapFeature | undefined {
    return code ? worldMap[code] : undefined;
  }

  function applyMap(map: WorldMap) {
    worldMap = map;
    demoCandidates = Object.values(map).map(country => ({
      code: country.code,
      coordinates: country.coordinates,
      extentDeg: mainlandExtentDeg(country.geometry),
    }));
    recentDemoCodes.length = 0;
    nextDemoAt = 0;
    setHighlights(new Map());
    globe.polygonsData(Object.values(map).map(({ code, geometry }) => ({ type: 'Feature', geometry, properties: { code } })));
  }

  /** The first map appears with the intro; later ones swap behind a short dip so borders never jump. */
  function setMap(map: WorldMap) {
    if (map === worldMap)
      return;
    if (fadeTimer !== null)
      clearTimeout(fadeTimer);
    if (prefersReducedMotion || Object.keys(worldMap).length === 0) {
      applyMap(map);
      return;
    }
    canvas.style.transition = `opacity ${MAP_FADE_MS}ms ease-in-out`;
    canvas.style.opacity = String(MAP_FADE_OPACITY);
    fadeTimer = setTimeout(() => {
      fadeTimer = null;
      applyMap(map);
      canvas.style.opacity = '1';
    }, MAP_FADE_MS);
  }

  const facingPoint = new THREE.Vector3();

  function updateDemo(now: number) {
    if (mode !== 'demo' || drag || now < nextDemoAt)
      return;
    if (now - lastInteractionAt < DEMO_RESUME_AFTER_MS) {
      if (highlights.size > 0)
        setHighlights(new Map());
      return;
    }

    facingPoint.copy(camera.position);
    globe.worldToLocal(facingPoint);
    const { lat, lng } = globe.toGeoCoords(facingPoint);
    const code = pickDemoCountry({ candidates: demoCandidates, facing: { lat, lon: lng }, recent: recentDemoCodes });

    if (code === null) {
      setHighlights(new Map());
      nextDemoAt = now + DEMO_RETRY_MS;
      return;
    }
    recentDemoCodes.push(code);
    if (recentDemoCodes.length > DEMO_RECENT_COUNT)
      recentDemoCodes.shift();
    setHighlights(new Map([[code, { color: colors.countrySelected, altitude: DEMO_COUNTRY_ALTITUDE }]]));
    nextDemoAt = now + DEMO_INTERVAL_MS;
  }

  function selectCountryCode(code: string | null) {
    setMode('round');
    selectedCode = code;
    setHighlights(code ? new Map([[code, { color: colors.countrySelected, altitude: SELECTED_COUNTRY_ALTITUDE }]]) : new Map());
    targetCoordinates = countryOf(code)?.coordinates ?? null;
  }

  function revealCountry({ tone, pulseAfterMs }: { tone: AccuracyTone; pulseAfterMs: number | null }) {
    const code = selectedCode;
    const country = countryOf(code);
    if (!code || !country)
      return;

    cancelPulse();
    zoomTarget = zoomForExtent(mainlandExtentDeg(country.geometry));
    const color = TONE_COLORS[tone];
    recolor(code, color);

    if (pulseAfterMs !== null && !prefersReducedMotion) {
      [colors.countryPulse, color, colors.countryPulse, color].forEach((step, index) => {
        pulseTimers.push(setTimeout(recolor, pulseAfterMs + PULSE_STEP_MS * index, code, step));
      });
    }
  }

  function showSummary(rounds: { code: string; tone: AccuracyTone }[]) {
    setMode('summary');
    setHighlights(new Map(rounds.map(({ code, tone }) => [code, { color: TONE_COLORS[tone], altitude: SELECTED_COUNTRY_ALTITUDE }])));
  }

  function focusCountry(code: string | null) {
    const country = countryOf(code);
    targetCoordinates = country?.coordinates ?? null;
    zoomTarget = country ? zoomForExtent(mainlandExtentDeg(country.geometry)) : 1;
  }

  const raycaster = new THREE.Raycaster();
  const globeSphere = new THREE.Sphere(new THREE.Vector3(), GLOBE_RADIUS);
  const tapPoint = new THREE.Vector3();

  function handleTap(event: PointerEvent) {
    if (mode !== 'summary' || !onCountryTap)
      return;
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    if (!raycaster.ray.intersectSphere(globeSphere, tapPoint))
      return;

    globe.worldToLocal(tapPoint);
    const { lat, lng } = globe.toGeoCoords(tapPoint);
    const code = [...highlights.keys()].find(candidate =>
      geometryContains(countryOf(candidate)!.geometry, { lon: lng, lat }));
    if (code)
      onCountryTap(code);
  }

  function setCountryTapHandler(handler: ((code: string) => void) | null) {
    onCountryTap = handler;
  }

  return {
    mount,
    unmount,
    setMap,
    setFocus,
    setFlag,
    setMode,
    selectCountryCode,
    revealCountry,
    showSummary,
    focusCountry,
    setCountryTapHandler,
  };
}
