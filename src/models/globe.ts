import anime from 'animejs';
import * as THREE from 'three';
import ThreeGlobe from 'three-globe';
import countriesJSON from '../../export/countries.json';
import { Country } from '~/types';

const DEFAULT_COUNTRY_COLOR = 'rgba(82, 120, 255, 0.2)';
const SELECTED_COUNTRY_COLOR = 'rgba(255, 0, 0, 1)';

export function createGlobe() {
  let rootElement: HTMLElement | null = null;

  // Setup renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3));

  // Setup camera
  const camera = new THREE.PerspectiveCamera(65, 800 / 500, 0.1, 1000);
  camera.position.z = 200;

  // Setup scene
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xCCCCCC, 1));
  scene.add(new THREE.DirectionalLight(0xFFFFFF, 0.6));

  const countriesData = Object.entries(countriesJSON).map(([code, { geo }]) => ({ ...geo, properties: { code } }));

  const Globe = new ThreeGlobe({ animateIn: true })
    .polygonsData(countriesData)
    .globeImageUrl('//unpkg.com/three-globe/example/img/earth-dark.jpg')
    .polygonCapColor(() => DEFAULT_COUNTRY_COLOR)
    .polygonSideColor(() => 'rgba(240, 143, 53, 0.3)')
    .polygonStrokeColor(() => '#fff');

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

  rotateEarth({ lat: 46.23, lon: 2.20 });

  let rafHandle: number | null = null;
  function tick() {
    rafHandle = requestAnimationFrame(tick);

    renderer.render(scene, camera);
  }
  tick();

  function onResize() {
    if (rootElement === null) {
      return;
    }

    const { clientWidth, clientHeight } = rootElement;
    renderer.setSize(clientWidth, clientHeight);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  }

  const countryCodes: { selected: string | null; previouslySelected: string | null } = {
    selected: null,
    previouslySelected: null
  }

  function selectCountryCode(code: string | null) {
    countryCodes.previouslySelected = countryCodes.selected;
    countryCodes.selected = code;

    const animatedObject = {
      selected: DEFAULT_COUNTRY_COLOR,
      previouslySelected: SELECTED_COUNTRY_COLOR,
    };

    anime({
      targets: animatedObject,
      selected: SELECTED_COUNTRY_COLOR,
      previouslySelected: DEFAULT_COUNTRY_COLOR,
      easing: 'easeInOutQuad',
      duration: 1000,
      update: () => {
        Globe.polygonCapColor((feature: any) => {
          if (feature.properties.code === countryCodes.selected)
            return animatedObject.selected;

          if (feature.properties.code === countryCodes.previouslySelected)
            return animatedObject.previouslySelected;

          return DEFAULT_COUNTRY_COLOR;
        });
      },
    });

    if (countryCodes.selected) {
      const selectedCountry: Country | null = countriesJSON[countryCodes.selected as keyof typeof countriesJSON];
      if (!selectedCountry) {
        return;
      }


      rotateEarth({ lat: selectedCountry.coordinates.lat, lon: selectedCountry.coordinates.lon });
    }
  }

  function mount(element: HTMLElement) {
    rootElement = element;
    rootElement.appendChild(renderer.domElement);

    window.addEventListener('resize', onResize, { passive: true });

    onResize();
  }

  function unmount() {
    if (rafHandle !== null){
      cancelAnimationFrame(rafHandle);
    }

    window.removeEventListener('resize', onResize);
  }

  return {
    mount,
    unmount,
    selectCountryCode
  }
}
