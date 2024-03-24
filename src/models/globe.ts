import anime from 'animejs';
import * as THREE from 'three';
import ThreeGlobe from 'three-globe';
import countriesJSON from '~/assets/countries.json';
import type { Country } from '~/types';

const colors = {
  globe: '#48228f',
  atmosphere: '#bca5e6',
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

  const directionalLight = new THREE.DirectionalLight(0xFFFFFF, 1.2);
  directionalLight.position.set(0, 0, 100);
  directionalLight.lookAt(0, 0, 0);
  scene.add(directionalLight);

  const countriesData = Object.entries(countriesJSON).map(([code, { geo }]) => ({ ...geo, properties: { code } }));

  const globeMaterial = new THREE.MeshStandardMaterial({ color: colors.globe });
  const Globe = new ThreeGlobe({ animateIn: false })
    .polygonsTransitionDuration(0)
    .polygonsData(countriesData)
    .globeMaterial(globeMaterial)
    .atmosphereAltitude(0.3);

  Globe.atmosphereColor(colors.atmosphere)
    .polygonCapColor(() => colors.country)
    .polygonSideColor(() => colors.countrySide)
    .polygonStrokeColor(() => colors.countryStroke);

  scene.add(Globe);

  function rotateEarth({ lat, lon }: { lat: number; lon: number }) {
    anime({
      easing: 'easeInOutQuad',
      targets: Globe.rotation,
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

    anime({
      targets: scene.scale,
      x: 1,
      y: 1,
      z: 1,
      easing: 'easeInOutQuad',
    });

    anime({
      targets: Globe.rotation,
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

  const countryCodes: { selected: string | null; previouslySelected: string | null } = {
    selected: null,
    previouslySelected: null,
  };

  function selectCountryCode(code: string | null) {
    countryCodes.previouslySelected = countryCodes.selected;
    countryCodes.selected = code;

    const animatedObject = {
      selected: colors.country,
      previouslySelected: colors.countrySelected,
    };

    anime({
      targets: animatedObject,
      selected: colors.countrySelected,
      previouslySelected: colors.country,
      easing: 'easeInOutQuad',
      duration: 1000,
      update: () => {
        Globe.polygonCapColor((feature: any) => {
          if (feature.properties.code === countryCodes.selected)
            return animatedObject.selected;

          if (feature.properties.code === countryCodes.previouslySelected)
            return animatedObject.previouslySelected;

          return colors.country;
        });
      },
    });

    if (countryCodes.selected) {
      const selectedCountry: Country | null = countriesJSON[countryCodes.selected as keyof typeof countriesJSON];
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
