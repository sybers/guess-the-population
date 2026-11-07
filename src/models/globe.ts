import type { Rect } from '~/lib/globe-framing';
import type { Country } from '~/types';
import * as THREE from 'three';
import ThreeGlobe from 'three-globe';
import countriesJSON from '~/assets/countries.json';
import { computeFraming, shortestAngle } from '~/lib/globe-framing';
import { createQualityGovernor, initialPixelRatio } from '~/lib/quality-governor';

const colors = {
  globe: '#48228f',
  atmosphere: '#fffc4e',
  country: '#220d47',
  countrySelected: '#fffc4e',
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
// Aiming a little off the country reads as a framed shot rather than a crosshair.
const AIM_OFFSET = { lat: 6, lon: 8 };
const RESTING_ORIENTATION = { x: THREE.MathUtils.degToRad(20), y: THREE.MathUtils.degToRad(-10) };

export class WebGLUnavailableError extends Error {}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

function orientationFor({ lat, lon }: { lat: number; lon: number }) {
  return { x: THREE.MathUtils.degToRad(lat), y: THREE.MathUtils.degToRad(-lon) };
}

function aimedOrientationFor({ lat, lon }: { lat: number; lon: number }) {
  return orientationFor({ lat: lat - AIM_OFFSET.lat, lon: lon + AIM_OFFSET.lon });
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
  const quality = createQualityGovernor({
    initial: initialPixelRatio({
      devicePixelRatio: window.devicePixelRatio,
      isCoarsePointer: window.matchMedia('(pointer: coarse)').matches,
    }),
  });
  renderer.setPixelRatio(quality.pixelRatio);

  const canvas = renderer.domElement;
  canvas.style.touchAction = 'none';
  canvas.style.opacity = '0';
  canvas.style.transition = prefersReducedMotion ? 'none' : `opacity ${INTRO_DURATION}ms ease-out`;

  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 5000);
  const scene = new THREE.Scene();

  scene.add(new THREE.AmbientLight(0xCCCCCC, 1));
  const directionalLight = new THREE.DirectionalLight(0xFFFFFF, 3);
  directionalLight.position.set(0, 0, 1);
  camera.add(directionalLight);
  scene.add(camera);

  const countriesData = Object.entries(countriesJSON).map(([code, { geo }]) => ({ ...geo, properties: { code } }));

  const globe = new ThreeGlobe({ animateIn: false })
    .polygonsTransitionDuration(0)
    .polygonsData(countriesData)
    .globeMaterial(new THREE.MeshStandardMaterial({ color: colors.globe }))
    .atmosphereAltitude(0.2)
    .atmosphereColor(colors.atmosphere)
    .polygonCapColor(() => colors.country)
    .polygonSideColor(() => colors.countrySide)
    .polygonStrokeColor(() => colors.countryStroke);
  scene.add(globe);

  const orientation = { ...RESTING_ORIENTATION };
  const velocity = { x: 0, y: 0 };
  let targetCoordinates: { lat: number; lon: number } | null = null;
  let isIdleRotating = true;
  let drag: { pointerId: number; lastX: number; lastY: number; lastTime: number } | null = null;
  let radiusPx = 1;

  let rootElement: HTMLElement | null = null;
  let focusRect: Rect | null = null;
  let introStartedAt: number | null = null;

  function applyFraming() {
    if (!rootElement)
      return;
    const viewport = { width: rootElement.clientWidth, height: rootElement.clientHeight };
    if (viewport.width === 0 || viewport.height === 0)
      return;

    renderer.setSize(viewport.width, viewport.height, false);
    camera.aspect = viewport.width / viewport.height;

    const framing = computeFraming({
      viewport,
      focus: focusRect ?? { x: 0, y: 0, ...viewport },
      fovDeg: FOV,
      radius: GLOBE_RADIUS,
    });
    radiusPx = framing.radiusPx;
    camera.position.set(0, 0, framing.distance);
    camera.lookAt(0, 0, 0);
    camera.setViewOffset(viewport.width, viewport.height, framing.viewOffsetX, framing.viewOffsetY, viewport.width, viewport.height);
    camera.updateProjectionMatrix();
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
      const target = aimedOrientationFor(targetCoordinates);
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
      renderer.setPixelRatio(lowered);
      applyFraming();
    }

    updateIntro(now);
    updateOrientation(Math.min(frameMs, 100) / 1000);
    globe.rotation.set(orientation.x, orientation.y, 0);

    renderer.render(scene, camera);
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0)
      return;
    canvas.setPointerCapture(event.pointerId);
    drag = { pointerId: event.pointerId, lastX: event.clientX, lastY: event.clientY, lastTime: event.timeStamp };
    velocity.x = 0;
    velocity.y = 0;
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
    drag = null;
    canvas.style.cursor = 'grab';
  }

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  const resizeObserver = new ResizeObserver(applyFraming);

  function mount(element: HTMLElement) {
    rootElement = element;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    rootElement.appendChild(canvas);
    resizeObserver.observe(rootElement);
    applyFraming();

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
    renderer.dispose();
  }

  function setFocus(rect: Rect | null) {
    focusRect = rect;
    applyFraming();
  }

  function selectCountryCode(code: string | null) {
    globe.polygonCapColor((feature: any) => feature.properties.code === code ? colors.countrySelected : colors.country);

    const country: Country | undefined = code ? countriesJSON[code as keyof typeof countriesJSON] : undefined;
    targetCoordinates = country?.coordinates ?? null;
  }

  function setIdleRotation(enabled: boolean) {
    isIdleRotating = enabled;
  }

  return {
    mount,
    unmount,
    setFocus,
    selectCountryCode,
    setIdleRotation,
  };
}
