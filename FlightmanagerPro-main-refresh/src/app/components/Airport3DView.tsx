import { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Sky, Environment } from '@react-three/drei';
import * as THREE from 'three';

interface Airport3DViewProps {
  airportCode: string;
  airportName: string;
  activeFlights?: number;
}

// Компонент анимированного самолета
function AnimatedAircraft({ 
  position, 
  path, 
  speed = 0.01, 
  type = 'landing',
  delay = 0 
}: { 
  position: [number, number, number]; 
  path: THREE.Vector3[]; 
  speed?: number; 
  type?: 'landing' | 'takeoff';
  delay?: number;
}) {
  const meshRef = useRef<THREE.Group>(null);
  const progressRef = useRef(delay);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    progressRef.current += delta * speed;
    const t = (progressRef.current % 1);
    const index = Math.floor(t * (path.length - 1));
    const nextIndex = Math.min(index + 1, path.length - 1);
    const localT = (t * (path.length - 1)) - index;

    const currentPos = path[index];
    const nextPos = path[nextIndex];

    // Интерполяция позиции
    meshRef.current.position.lerpVectors(currentPos, nextPos, localT);

    // Направление движения
    const direction = new THREE.Vector3().subVectors(nextPos, currentPos).normalize();
    const angle = Math.atan2(direction.x, direction.z);
    meshRef.current.rotation.y = angle;

    // Плавный наклон при взлете/посадке
    if (type === 'takeoff') {
      meshRef.current.rotation.x = Math.sin(t * Math.PI) * 0.2;
    } else {
      meshRef.current.rotation.x = -Math.sin(t * Math.PI) * 0.15;
    }
  });

  return (
    <group ref={meshRef} position={position}>
      {/* Фюзеляж */}
      <mesh castShadow>
        <boxGeometry args={[0.8, 0.3, 2.5]} />
        <meshStandardMaterial color="#e8e8e8" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Кокпит */}
      <mesh position={[0, 0.15, 1]} castShadow>
        <boxGeometry args={[0.6, 0.4, 0.8]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Крылья */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, 0]} castShadow>
        <boxGeometry args={[6, 0.1, 1.2]} />
        <meshStandardMaterial color="#d0d0d0" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Хвост вертикальный */}
      <mesh position={[0, 0.5, -1]} rotation={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.1, 1, 0.8]} />
        <meshStandardMaterial color="#0f3460" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* Хвост горизонтальный */}
      <mesh position={[0, 0.3, -1.2]} rotation={[0, 0, 0]} castShadow>
        <boxGeometry args={[2, 0.1, 0.6]} />
        <meshStandardMaterial color="#d0d0d0" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Двигатели */}
      <mesh position={[2, -0.3, 0.5]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 1, 16]} />
        <meshStandardMaterial color="#2a2a3e" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[-2, -0.3, 0.5]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 1, 16]} />
        <meshStandardMaterial color="#2a2a3e" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
}

// Взлетная полоса
function Runway() {
  return (
    <group position={[0, 0.05, 0]}>
      {/* Основная полоса */}
      <mesh receiveShadow>
        <boxGeometry args={[8, 0.1, 50]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.9} />
      </mesh>

      {/* Белые полосы разметки */}
      {Array.from({ length: 20 }).map((_, i) => (
        <mesh key={i} position={[0, 0.11, -20 + i * 2.5]} receiveShadow>
          <boxGeometry args={[1, 0.02, 1.5]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.2} />
        </mesh>
      ))}

      {/* Боковые огни */}
      {Array.from({ length: 25 }).map((_, i) => (
        <group key={`lights-${i}`}>
          <mesh position={[4.5, 0.15, -25 + i * 2]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial 
              color="#00ff88" 
              emissive="#00ff88" 
              emissiveIntensity={2}
            />
          </mesh>
          <mesh position={[-4.5, 0.15, -25 + i * 2]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial 
              color="#00ff88" 
              emissive="#00ff88" 
              emissiveIntensity={2}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Терминал
function Terminal() {
  return (
    <group position={[15, 0, 0]}>
      {/* Основное здание */}
      <mesh position={[0, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[20, 8, 15]} />
        <meshStandardMaterial color="#e0e0e0" metalness={0.3} roughness={0.7} />
      </mesh>

      {/* Крыша */}
      <mesh position={[0, 8.5, 0]} castShadow>
        <boxGeometry args={[22, 1, 17]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.5} roughness={0.5} />
      </mesh>

      {/* Окна */}
      {Array.from({ length: 6 }).map((_, i) => (
        <group key={`windows-${i}`}>
          {Array.from({ length: 4 }).map((_, j) => (
            <mesh 
              key={`window-${i}-${j}`} 
              position={[-9.9, 2 + j * 1.5, -6 + i * 2.5]}
              rotation={[0, Math.PI / 2, 0]}
            >
              <boxGeometry args={[0.1, 1, 1.5]} />
              <meshStandardMaterial 
                color="#4dd4ff" 
                emissive="#4dd4ff" 
                emissiveIntensity={0.3}
                transparent
                opacity={0.6}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Вывеска */}
      <Text
        position={[0, 10, 7.6]}
        fontSize={1.5}
        color="#00d4ff"
        anchorX="center"
        anchorY="middle"
      >
        TERMINAL
      </Text>

      {/* Телескопические трапы */}
      {[-5, 0, 5].map((z, i) => (
        <group key={`gate-${i}`} position={[-10, 1, z]}>
          <mesh castShadow>
            <boxGeometry args={[3, 0.5, 2]} />
            <meshStandardMaterial color="#666666" />
          </mesh>
          <mesh position={[-2, 0.3, 0]} castShadow>
            <boxGeometry args={[2, 0.8, 1.5]} />
            <meshStandardMaterial color="#888888" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Диспетчерская вышка
function ControlTower() {
  return (
    <group position={[-20, 0, -10]}>
      {/* Основание */}
      <mesh position={[0, 3, 0]} castShadow>
        <cylinderGeometry args={[2, 2.5, 6, 8]} />
        <meshStandardMaterial color="#c0c0c0" />
      </mesh>

      {/* Кабина */}
      <mesh position={[0, 8, 0]} castShadow>
        <cylinderGeometry args={[3, 2.5, 4, 8]} />
        <meshStandardMaterial 
          color="#1a1a2e" 
          transparent 
          opacity={0.7}
          metalness={0.5}
        />
      </mesh>

      {/* Антенна */}
      <mesh position={[0, 11, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 4, 8]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={1} />
      </mesh>

      {/* Мигающий маяк */}
      <mesh position={[0, 13, 0]}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial 
          color="#ff0000" 
          emissive="#ff0000" 
          emissiveIntensity={3}
        />
      </mesh>
    </group>
  );
}

// Земля/трава
function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial color="#2d5016" roughness={0.8} />
    </mesh>
  );
}

// Рулежные дорожки
function Taxiways() {
  return (
    <group>
      {/* Горизонтальная рулежка */}
      <mesh position={[0, 0.06, -30]} receiveShadow>
        <boxGeometry args={[40, 0.08, 5]} />
        <meshStandardMaterial color="#4a4a4a" />
      </mesh>

      {/* Вертикальные соединения */}
      <mesh position={[15, 0.06, -15]} receiveShadow>
        <boxGeometry args={[5, 0.08, 30]} />
        <meshStandardMaterial color="#4a4a4a" />
      </mesh>

      <mesh position={[-15, 0.06, -15]} receiveShadow>
        <boxGeometry args={[5, 0.08, 30]} />
        <meshStandardMaterial color="#4a4a4a" />
      </mesh>

      {/* Желтая разметка */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={`taxiway-line-${i}`} position={[-18 + i * 5, 0.13, -30]} receiveShadow>
          <boxGeometry args={[0.3, 0.02, 4]} />
          <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

// Главная 3D сцена
function Scene({ airportCode, activeFlights = 3 }: { airportCode: string; activeFlights?: number }) {
  // Путь для взлета
  const takeoffPath = useMemo(() => [
    new THREE.Vector3(-15, 0.5, 25),
    new THREE.Vector3(-10, 0.5, 15),
    new THREE.Vector3(-5, 1, 5),
    new THREE.Vector3(0, 2, -5),
    new THREE.Vector3(5, 4, -15),
    new THREE.Vector3(10, 8, -25),
    new THREE.Vector3(15, 12, -35),
  ], []);

  // Путь для посадки
  const landingPath = useMemo(() => [
    new THREE.Vector3(15, 12, -35),
    new THREE.Vector3(10, 8, -25),
    new THREE.Vector3(5, 4, -15),
    new THREE.Vector3(0, 2, -5),
    new THREE.Vector3(-5, 1, 5),
    new THREE.Vector3(-10, 0.5, 15),
    new THREE.Vector3(-15, 0.5, 25),
  ], []);

  // Путь патрулирования
  const patrolPath = useMemo(() => [
    new THREE.Vector3(15, 0.8, -30),
    new THREE.Vector3(10, 0.8, -10),
    new THREE.Vector3(15, 0.8, 5),
    new THREE.Vector3(10, 0.8, -10),
  ], []);

  return (
    <>
      {/* Освещение */}
      <ambientLight intensity={0.5} />
      <directionalLight 
        position={[50, 50, 25]} 
        intensity={1.5} 
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
      />
      <pointLight position={[-20, 15, -10]} intensity={1} color="#00d4ff" />

      {/* Небо */}
      <Sky sunPosition={[100, 20, 100]} />
      <Environment preset="sunset" />

      {/* Земля */}
      <Ground />

      {/* Инфраструктура */}
      <Runway />
      <Taxiways />
      <Terminal />
      <ControlTower />

      {/* Самолеты */}
      <AnimatedAircraft 
        position={[-15, 0.5, 25]} 
        path={takeoffPath} 
        speed={0.2}
        type="takeoff"
        delay={0}
      />
      <AnimatedAircraft 
        position={[15, 12, -35]} 
        path={landingPath} 
        speed={0.18}
        type="landing"
        delay={0.5}
      />
      {activeFlights > 2 && (
        <AnimatedAircraft 
          position={[15, 0.8, -30]} 
          path={patrolPath} 
          speed={0.15}
          type="landing"
          delay={0.3}
        />
      )}

      {/* Код аэропорта */}
      <Text
        position={[0, 0.2, 30]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={3}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {airportCode}
      </Text>

      {/* Управление камерой */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={10}
        maxDistance={100}
        maxPolarAngle={Math.PI / 2.2}
        target={[0, 0, 0]}
      />
    </>
  );
}

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-cyan-400 text-lg font-mono animate-pulse">
        Loading 3D Airport...
      </div>
    </div>
  );
}

export function Airport3DView({ airportCode, airportName, activeFlights = 3 }: Airport3DViewProps) {
  return (
    <div className="relative w-full h-[600px] bg-gradient-to-b from-sky-900 to-sky-700 rounded-lg overflow-hidden">
      {/* Инфо панель */}
      <div className="absolute top-4 left-4 z-10 bg-black/70 backdrop-blur-sm px-4 py-3 rounded-lg border border-cyan-500/30">
        <div className="text-cyan-400 text-sm font-mono">
          <div className="text-lg font-bold">{airportCode}</div>
          <div className="text-xs text-gray-400">{airportName}</div>
          <div className="mt-2 text-xs">
            <span className="text-green-400">● </span>
            Active Flights: {activeFlights}
          </div>
        </div>
      </div>

      {/* Легенда управления */}
      <div className="absolute bottom-4 right-4 z-10 bg-black/70 backdrop-blur-sm px-3 py-2 rounded-lg border border-cyan-500/30">
        <div className="text-xs text-gray-300 space-y-1">
          <div>🖱️ Left Click + Drag: Rotate</div>
          <div>🖱️ Right Click + Drag: Pan</div>
          <div>🖱️ Scroll: Zoom</div>
        </div>
      </div>

      {/* Canvas 3D */}
      <Suspense fallback={<LoadingFallback />}>
        <Canvas
          shadows
          camera={{ position: [30, 20, 30], fov: 60 }}
          gl={{ antialias: true, alpha: false }}
        >
          <Scene airportCode={airportCode} activeFlights={activeFlights} />
        </Canvas>
      </Suspense>
    </div>
  );
}
