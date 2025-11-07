// globe.tsx
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import type { WorkPoint } from "../data/workLocations";
import * as seoulGeo from "/src/assets/geo/seoul.json";

interface Props {
    locations: WorkPoint[];
    selectedId?: string;
    onSelect: (id: string) => void;
}

export default function KoreaGlobe({ locations, selectedId, onSelect }: Props) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current) return;

        const scene = new THREE.Scene();

        const width = containerRef.current.clientWidth || 400;
        const height = containerRef.current.clientHeight || 400;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        containerRef.current.appendChild(renderer.domElement);

        const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);

        camera.position.z = 3;
        camera.position.set(-0.4,0.6, 4);
        camera.lookAt(-0.4,0.6, 4);

        // 서울 중심 좌표 (위도, 경도)
        const centerLat = 37.5665;
        const centerLng = 126.9780;

// 그 좌표를 구면 좌표로 변환
        const target = latLngToSphere(centerLat, centerLng, 1.0);

// 카메라 설정
        camera.position.set(target.x * 2, target.y * 2, target.z * 2);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.1;

        controls.target.copy(latLngToSphere(centerLat, centerLng, 1.0));
        controls.update();

        // 구체 (대한민국 모양으로 텍스처 처리하거나 wireframe 처리 가능)

        const radius = 1;
        // const sphere = new THREE.Mesh(
        //     new THREE.SphereGeometry(radius, 64, 64),
        //     new THREE.MeshBasicMaterial({ color: 0x111111, wireframe: true })
        // );
        // scene.add(sphere);


        // GeoJSON 데이터를 기반으로 polygon vertex를 구면으로 투영하여 mesh 생성
        const group = new THREE.Group();
        seoulGeo.features.forEach((feature: any) => {
            const coords = feature.geometry.coordinates;
            const type = feature.geometry.type;

            if (type === "Polygon") {
                coords.forEach((ring: [number, number][]) => group.add(polygonToMesh(ring, radius)));
            } else if (type === "MultiPolygon") {
                coords.forEach((polygon: any[][]) => {
                    polygon.forEach((ring: [number, number][]) => group.add(polygonToMesh(ring, radius)));
                });
            }
        });
        console.log("%c 3 --> Line: 84||GlobeScene.tsx\n group: ","color:#ff0;", group);
        scene.add(group);



// === Polygon을 구체 표면 위에 투영 ===
        function polygonToMesh(ring, radius) {
            const shape = new THREE.Shape();
            ring.forEach(([lon, lat], i) => {
                const phi = (90 - lat) * (Math.PI / 180);
                const theta = (lon + 180) * (Math.PI / 180);

                const x = radius * Math.sin(phi) * Math.cos(theta);
                const y = radius * Math.cos(phi);
                const z = radius * Math.sin(phi) * Math.sin(theta);

                if (i === 0) shape.moveTo(x, z);
                else shape.lineTo(x, z);
            });

            const geometry = new THREE.ExtrudeGeometry(shape, {
                depth: 0.002,
                bevelEnabled: false,
            });

            const material = new THREE.MeshBasicMaterial({
                color: 0x00ffcc,
                transparent: true,
                opacity: 0.8,
            });

            const mesh = new THREE.Mesh(geometry, material);
            mesh.rotation.x = -Math.PI / 2;
            return mesh;
        }


        // 서울 GeoJSON 경계선 그리기
        // seoulGeo.features.forEach((feature: any) => {
        //     const coords = feature.geometry.coordinates;
        //     coords.forEach((polygon: any[][]) => {
        //         polygon.forEach((ring: [number, number][]) => {
        //             const points: THREE.Vector3[] = ring.map(([lng, lat]: [number, number]) =>
        //                 latLngToSphere(lat, lng)
        //             );
        //             const geometry = new THREE.BufferGeometry().setFromPoints(points);
        //             const line = new THREE.Line(
        //                 geometry,
        //                 new THREE.LineBasicMaterial({ color: 0x00aaff })
        //             );
        //             scene.add(line);
        //         });
        //     });
        // });

        // 마커 추가
        // locations.forEach((loc) => {
        //     const marker = new THREE.Mesh(
        //         new THREE.SphereGeometry(0.02, 8, 8),
        //         new THREE.MeshBasicMaterial({
        //             color: loc.id === selectedId ? 0xff3366 : 0xffcc00,
        //         })
        //     );
        //     marker.position.copy(latLngToSphere(loc.lat, loc.lng));
        //     marker.userData = { id: loc.id };
        //     scene.add(marker);
        // });

        // 클릭 이벤트 처리
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();

        const onClick = (event: MouseEvent) => {
            const bounds = renderer.domElement.getBoundingClientRect();
            mouse.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
            mouse.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;

            raycaster.setFromCamera(mouse, camera);
            const intersects = raycaster.intersectObjects(scene.children);
            for (const hit of intersects) {
                if (hit.object.userData?.id) {
                    onSelect(hit.object.userData.id);
                    break;
                }
            }
        };
        renderer.domElement.addEventListener("click", onClick);

        // 렌더링 루프
        const animate = () => {
            requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        return () => {
            renderer.domElement.removeEventListener("click", onClick);
            containerRef.current?.removeChild(renderer.domElement);
        };
    }, [locations, selectedId]);

    return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
}

function latLngToSphere(lat: number, lng: number, radius = 1) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    const x = -radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.sin(theta);
    return new THREE.Vector3(x, y, z);
}