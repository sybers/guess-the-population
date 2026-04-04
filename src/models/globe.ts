import type { Country } from '~/types';
import { animate } from 'animejs';
import * as THREE from 'three';
import ThreeGlobe from 'three-globe';
import countriesJSON from '~/assets/countries.json';

const colors = {
  globe: '#48228f',
  atmosphere: '#fffc4e',
  country: '#220d47',
  countrySelected: '#fffc4e',
  countryStroke: '#7251af',
  countrySide: '#220d47',
};

export function createGlobe() {
  let rootElement: HTMLElement | null = null;

  // Setup renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3));

  // Setup camera
  const camera = new THREE.PerspectiveCamera(65, 800 / 500, 0.1, 1000);
  camera.position.z = 200;
  camera.position.x = 30;

  // Setup scene
  const scene = new THREE.Scene();

  const ambientLight = new THREE.AmbientLight(0xCCCCCC, 1);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xFFFFFF, 3);
  directionalLight.position.set(0, 0, 100);
  directionalLight.lookAt(0, 0, 0);
  scene.add(directionalLight);

  const countriesData = Object.entries(countriesJSON).map(([code, { geo }]) => ({ ...geo, properties: { code } }));

  const globeMaterial = new THREE.MeshStandardMaterial({ color: colors.globe });
  const Globe = new ThreeGlobe({ animateIn: false })
    .polygonsTransitionDuration(0)
    .polygonsData(countriesData)
    .globeMaterial(globeMaterial)
    .atmosphereAltitude(0.2);

  Globe.atmosphereColor(colors.atmosphere)
    .polygonCapColor(() => colors.country)
    .polygonSideColor(() => colors.countrySide)
    .polygonStrokeColor(() => colors.countryStroke);

  scene.add(Globe);

  function rotateEarth({ lat, lon }: { lat: number; lon: number }) {
    animate(Globe.rotation, {
      easing: 'easeInOutQuad',
      x: THREE.MathUtils.degToRad(lat),
      y: THREE.MathUtils.degToRad(-lon),
      z: 0,
    });
  }

  function animateIn() {
    // set scene scale to 0 initially
    scene.scale.x = 0;
    scene.scale.y = 0;
    scene.scale.z = 0;

    // set initial globe position
    Globe.rotation.x = THREE.MathUtils.degToRad(46.23);
    Globe.rotation.y = THREE.MathUtils.degToRad(-360); // <-- this isn't the initial position, but it's the position we are animating from

    animate(scene.scale, {
      x: 1,
      y: 1,
      z: 1,
      easing: 'easeInOutQuad',
    });

    animate(Globe.rotation, {
      y: THREE.MathUtils.degToRad(-2.20), // <-- this is the final position
      easing: 'easeInOutQuad',
    });
  }

  let rafHandle: number | null = null;
  function tick() {
    rafHandle = requestAnimationFrame(tick);

    renderer.render(scene, camera);
  }
  tick();

  function onResize() {
    if (rootElement === null)
      return;

    const { clientWidth, clientHeight } = rootElement;
    renderer.setSize(clientWidth, clientHeight);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  }

  let selectedCountryCode: string | null = null;

  function selectCountryCode(code: string | null) {
    selectedCountryCode = code;

    Globe.polygonCapColor((feature: any) => {
      if (feature.properties.code === selectedCountryCode)
        return colors.countrySelected;

      return colors.country;
    });

    if (selectedCountryCode) {
      const selectedCountry: Country | null = countriesJSON[selectedCountryCode as keyof typeof countriesJSON];
      if (!selectedCountry)
        return;

      rotateEarth({ lat: selectedCountry.coordinates.lat, lon: selectedCountry.coordinates.lon });
    }
  }

  function mount({ element, animateIn: shouldAnimateIn = true }: { element: HTMLElement; animateIn?: boolean }) {
    rootElement = element;
    rootElement.appendChild(renderer.domElement);

    window.addEventListener('resize', onResize, { passive: true });

    onResize();

    if (shouldAnimateIn)
      animateIn();
  }

  function unmount() {
    if (rafHandle !== null)
      cancelAnimationFrame(rafHandle);

    window.removeEventListener('resize', onResize);
  }

  return {
    mount,
    unmount,
    selectCountryCode,
  };
}
