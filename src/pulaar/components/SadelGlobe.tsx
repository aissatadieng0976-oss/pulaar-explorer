import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { MapPin, Play } from 'lucide-react';
import earthAsset from '@/assets/earth-atmosphere.jpg.asset.json';

export function SadelGlobe({ onVisit }: { onVisit: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let disposed = false;
    let cleanup = () => {};
    void import('three').then(THREE => {
      if (disposed) return;
      try {
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        node.appendChild(renderer.domElement);
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        const group = new THREE.Group(); scene.add(group);
        const texture = new THREE.TextureLoader().load(earthAsset.url);
        texture.colorSpace = THREE.SRGBColorSpace;
        const geometry = new THREE.SphereGeometry(1, 64, 48);
        const material = new THREE.MeshPhongMaterial({ map: texture });
        group.add(new THREE.Mesh(geometry, material));
        const theme = getComputedStyle(node);
        const gold = theme.getPropertyValue('--sadel-marker').trim();
        const lat = 15.65 * Math.PI / 180, lon = -13.25 * Math.PI / 180;
        const point = new THREE.Vector3(Math.cos(lat)*Math.cos(lon), Math.sin(lat), -Math.cos(lat)*Math.sin(lon));
        const markerGeometry = new THREE.SphereGeometry(0.035, 16, 16);
        const markerMaterial = new THREE.MeshBasicMaterial({ color: gold });
        const marker = new THREE.Mesh(markerGeometry, markerMaterial);
        marker.position.copy(point.clone().multiplyScalar(1.035)); group.add(marker);
        camera.position.copy(point.clone().multiplyScalar(3.65)); camera.lookAt(0,0,0);
        scene.add(new THREE.AmbientLight(0xffffff, 2.4));
        const sun = new THREE.DirectionalLight(0xffffff, 2.5); sun.position.set(4,2,5); scene.add(sun);
        const resize = () => { const width=node.clientWidth; const height=node.clientHeight; renderer.setSize(width,height); camera.aspect=width/height;camera.updateProjectionMatrix(); };
        const observer = new ResizeObserver(resize); observer.observe(node); resize();
        let dragging=false,lastX=0; let angle=0;
        const down=(e:PointerEvent)=>{dragging=true;lastX=e.clientX;node.setPointerCapture(e.pointerId);};
        const move=(e:PointerEvent)=>{if(dragging){angle+=(e.clientX-lastX)*0.005;lastX=e.clientX;}};
        const up=()=>{dragging=false;};
        node.addEventListener('pointerdown',down);node.addEventListener('pointermove',move);node.addEventListener('pointerup',up);
        const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
        const start=performance.now();
        renderer.setAnimationLoop(()=>{const t=(performance.now()-start)/1000;group.rotation.y=angle+(reduce?0:Math.sin(t*0.18)*0.09);marker.scale.setScalar(reduce?1:1+Math.sin(t*2)*0.12);renderer.render(scene,camera);});
        cleanup=()=>{renderer.setAnimationLoop(null);observer.disconnect();node.removeEventListener('pointerdown',down);node.removeEventListener('pointermove',move);node.removeEventListener('pointerup',up);geometry.dispose();material.dispose();markerGeometry.dispose();markerMaterial.dispose();texture.dispose();renderer.dispose();renderer.domElement.remove();};
      } catch { setError(true); }
    }).catch(()=>setError(true));
    return ()=>{disposed=true;cleanup();};
  }, []);
  return <section className="sadel-globe relative">
    <div ref={host} className="sadel-globe-canvas" role="img" aria-label="Globe terrestre 3D, repère régional de Sadel — Matam, Fuuta Tooro" />
    {error && <p className="text-center text-muted-foreground">Globe 3D indisponible sur cet appareil.</p>}
    <div className="absolute bottom-3 inset-x-3 flex justify-center">
      <Button className="sadel-action h-auto min-h-11 whitespace-normal" onClick={onVisit}><MapPin /><span>Sadel — Matam, Fuuta Tooro</span><Play /></Button>
    </div>
  </section>;
}