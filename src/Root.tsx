import React from "react";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";

const FPS = 30;
const DURATION = 3600; // 120 seconds at 30 fps
const WIDTH = 1080;
const HEIGHT = 1920;
const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
type Vec3 = [number, number, number];

const Part: React.FC<{
  position: Vec3;
  size: Vec3;
  color: string;
  rotation?: Vec3;
  opacity?: number;
}> = ({ position, size, color, rotation = [0, 0, 0], opacity = 1 }) => (
  <mesh position={position} rotation={rotation} castShadow receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={0.86} transparent={opacity < 1} opacity={opacity} />
  </mesh>
);

const Round: React.FC<{
  position: Vec3;
  size: Vec3;
  color: string;
  segments?: number;
}> = ({ position, size, color, segments = 12 }) => (
  <mesh position={position} scale={size} castShadow receiveShadow>
    <sphereGeometry args={[1, segments, Math.max(6, Math.floor(segments * 0.65))]} />
    <meshStandardMaterial color={color} roughness={0.7} />
  </mesh>
);

const House: React.FC<{ x: number; z: number; wall: string; roof: string }> = ({ x, z, wall, roof }) => (
  <group position={[x, 0, z]}>
    <Part position={[0, 0.95, 0]} size={[2.1, 1.9, 1.9]} color={wall} />
    <mesh position={[0, 2.08, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[1.62, 1.28, 4]} />
      <meshStandardMaterial color={roof} roughness={0.92} />
    </mesh>
    <Part position={[-0.55, 1.05, 0.98]} size={[0.48, 0.55, 0.07]} color="#a6eaff" />
    <Part position={[0.55, 1.05, 0.98]} size={[0.48, 0.55, 0.07]} color="#a6eaff" />
    <Part position={[0, 0.48, 0.99]} size={[0.48, 0.94, 0.08]} color="#81513d" />
    <Part position={[0, 1.05, 1.03]} size={[0.045, 0.55, 0.04]} color="#fff2c7" />
  </group>
);

const Pine: React.FC<{ x: number; z: number; scale?: number }> = ({ x, z, scale = 1 }) => (
  <group position={[x, 0, z]} scale={scale}>
    <mesh position={[0, 0.48, 0]} castShadow>
      <cylinderGeometry args={[0.18, 0.25, 0.95, 7]} />
      <meshStandardMaterial color="#76503b" roughness={1} />
    </mesh>
    <mesh position={[0, 1.25, 0]} castShadow>
      <coneGeometry args={[0.78, 1.45, 7]} />
      <meshStandardMaterial color="#167958" roughness={1} />
    </mesh>
    <mesh position={[0, 1.9, 0]} castShadow>
      <coneGeometry args={[0.52, 1.05, 7]} />
      <meshStandardMaterial color="#218c63" roughness={1} />
    </mesh>
    <mesh position={[0, 2.37, 0]} castShadow>
      <coneGeometry args={[0.29, 0.72, 7]} />
      <meshStandardMaterial color="#f4fbff" roughness={1} />
    </mesh>
  </group>
);

const Avatar: React.FC<{ frame: number }> = ({ frame }) => {
  const wave = interpolate(frame, [0, 420, 760, 1080, 1520], [0, 0, -1.9, -0.25, -1.4], clamp);
  const walk = interpolate(frame, [0, 700, 1500, 2050, 2700, 3150, 3600], [0, 0, 0.6, 1.2, 0.25, 0, 0], clamp);
  const nervous = Math.sin(frame / 5) * 0.035;
  return (
    <group position={[-2.05 + walk, 0, 1.15]}>
      {/* square legs and shoes */}
      <Part position={[-0.28, 0.19, 0]} size={[0.43, 0.34, 0.55]} color="#382f38" />
      <Part position={[0.28, 0.19, 0]} size={[0.43, 0.34, 0.55]} color="#382f38" />
      <Part position={[-0.28, 0.67, 0]} size={[0.35, 0.72, 0.38]} color="#30456e" />
      <Part position={[0.28, 0.67, 0]} size={[0.35, 0.72, 0.38]} color="#30456e" />
      {/* flat patterned pajamas */}
      <Part position={[0, 1.52 + nervous, 0]} size={[0.97, 1.02, 0.58]} color="#e86a8a" />
      <Part position={[0, 1.7 + nervous, 0.3]} size={[0.94, 0.13, 0.035]} color="#fff0ce" />
      <Part position={[0, 1.37 + nervous, 0.3]} size={[0.94, 0.13, 0.035]} color="#fff0ce" />
      {/* non-waving arm */}
      <Part position={[0.68, 1.42, 0]} size={[0.3, 0.82, 0.32]} color="#e86a8a" />
      <Part position={[0.68, 0.98, 0]} size={[0.3, 0.27, 0.31]} color="#efb993" />
      {/* waving block arm */}
      <group position={[-0.56, 1.9, 0]} rotation={[0, 0, wave]}>
        <Part position={[0, -0.42, 0]} size={[0.3, 0.82, 0.32]} color="#e86a8a" />
        <Round position={[0, -0.87, 0]} size={[0.18, 0.18, 0.18]} color="#efb993" />
      </group>
      {/* rounded head and smoother sculpted hair */}
      <Round position={[0, 2.43 + nervous, 0.02]} size={[0.49, 0.55, 0.43]} color="#efb993" segments={16} />
      <Round position={[0, 2.77 + nervous, -0.05]} size={[0.53, 0.3, 0.45]} color="#543a2d" segments={16} />
      <Round position={[-0.34, 2.56 + nervous, -0.03]} size={[0.18, 0.38, 0.39]} color="#543a2d" segments={12} />
      {/* simple drawn-on face */}
      <Part position={[-0.17, 2.48 + nervous, 0.42]} size={[0.065, 0.085, 0.025]} color="#252b37" />
      <Part position={[0.17, 2.48 + nervous, 0.42]} size={[0.065, 0.085, 0.025]} color="#252b37" />
      <Part position={[0, 2.28 + nervous, 0.43]} size={[0.18, 0.04, 0.025]} color="#a64c58" />
    </group>
  );
};

const Puppy: React.FC<{ frame: number }> = ({ frame }) => {
  const hop = frame < 3000 ? Math.abs(Math.sin(frame / 27)) * 0.1 : 0;
  const tailWag = Math.sin(frame / 8) * 0.42;
  const run = interpolate(frame, [0, 720, 1250, 1780, 2350, 2900, 3300, 3600], [0, 0, 0.65, 1.35, 1.35, 0.2, 0, 0], clamp);
  return (
    <group position={[-0.93 + run, hop, 1.2]}>
      {/* rounded body, legs, floppy ears, muzzle and collar */}
      <Round position={[0, 0.55, 0]} size={[0.7, 0.43, 0.43]} color="#e8bd83" segments={16} />
      <Round position={[0.43, 0.86, 0.1]} size={[0.43, 0.42, 0.4]} color="#f0d4a4" segments={16} />
      <Round position={[0.57, 0.77, 0.43]} size={[0.23, 0.18, 0.18]} color="#fff0d1" segments={12} />
      <Round position={[0.73, 0.8, 0.51]} size={[0.08, 0.07, 0.07]} color="#202632" />
      <Round position={[0.51, 0.95, 0.49]} size={[0.055, 0.065, 0.045]} color="#202632" />
      <Round position={[0.8, 0.7, 0.12]} size={[0.15, 0.3, 0.13]} color="#a8794f" segments={12} />
      <Round position={[0.25, 0.8, 0.12]} size={[0.15, 0.3, 0.13]} color="#a8794f" segments={12} />
      <Part position={[0.42, 0.53, 0.04]} size={[0.67, 0.13, 0.48]} color="#3fb8d0" />
      <Round position={[-0.63, 0.79, 0]} size={[0.38, 0.12, 0.13]} color="#e8bd83" />
      <Part position={[-0.86, 0.8, 0]} size={[0.18, 0.1, 0.12]} color="#e8bd83" rotation={[0, 0, tailWag]} />
      <Round position={[0.19, 0.2, 0.1]} size={[0.14, 0.2, 0.15]} color="#d9aa72" />
      <Round position={[0.66, 0.2, 0.1]} size={[0.14, 0.2, 0.15]} color="#d9aa72" />
    </group>
  );
};

const SkeletonConductor: React.FC<{ frame: number }> = ({ frame }) => {
  const reveal = interpolate(frame, [980, 1320, 1660, 2680, 3100, 3300], [0, 0.45, 1, 1, 0.4, 0], clamp);
  const batonAngle = interpolate(frame, [1500, 1900, 2260, 2520, 2800], [-0.5, 0.65, -0.25, 1.0, -0.5], clamp);
  return (
    <group position={[1.55, 0, -5.0]} scale={[reveal, reveal, reveal]}>
      {/* black conductor coat */}
      <Part position={[0, 3.7, 0]} size={[1.65, 2.8, 0.82]} color="#171d2a" />
      <Part position={[0, 2.0, 0]} size={[1.1, 1.1, 0.8]} color="#111722" />
      <Part position={[0, 3.72, 0.44]} size={[0.34, 1.85, 0.06]} color="#eee6d2" />
      <Part position={[0, 4.25, 0.5]} size={[0.13, 0.13, 0.08]} color="#dcb24a" />
      <Part position={[0, 3.82, 0.5]} size={[0.13, 0.13, 0.08]} color="#dcb24a" />
      <Part position={[0, 3.39, 0.5]} size={[0.13, 0.13, 0.08]} color="#dcb24a" />
      {/* rounded skull and dark eye sockets */}
      <Round position={[0, 5.55, 0.02]} size={[0.86, 0.84, 0.74]} color="#e8e3d8" segments={16} />
      <Round position={[-0.3, 5.62, 0.66]} size={[0.19, 0.24, 0.08]} color="#151925" />
      <Round position={[0.3, 5.62, 0.66]} size={[0.19, 0.24, 0.08]} color="#151925" />
      <Part position={[0, 5.25, 0.71]} size={[0.34, 0.07, 0.05]} color="#1a1e27" />
      <Part position={[-0.18, 5.03, 0.68]} size={[0.08, 0.19, 0.06]} color="#fffaf0" />
      <Part position={[0, 5.03, 0.68]} size={[0.08, 0.19, 0.06]} color="#fffaf0" />
      <Part position={[0.18, 5.03, 0.68]} size={[0.08, 0.19, 0.06]} color="#fffaf0" />
      {/* tall conductor hat */}
      <mesh position={[0, 6.38, 0]} castShadow>
        <cylinderGeometry args={[0.72, 0.82, 0.18, 12]} />
        <meshStandardMaterial color="#111722" roughness={0.8} />
      </mesh>
      <mesh position={[0, 6.75, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.6, 0.65, 10]} />
        <meshStandardMaterial color="#171d2a" roughness={0.8} />
      </mesh>
      <Part position={[0, 6.46, 0.44]} size={[0.95, 0.14, 0.08]} color="#cf3348" />
      {/* bone arms and raised conductor baton */}
      <Part position={[-1.05, 4.35, 0]} size={[0.28, 1.65, 0.3]} color="#e8e3d8" rotation={[0, 0, 0.22]} />
      <group position={[0.88, 4.85, 0]} rotation={[0, 0, batonAngle]}>
        <Part position={[0, -0.65, 0]} size={[0.28, 1.3, 0.3]} color="#e8e3d8" />
        <mesh position={[0, -1.56, 0]} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 1.15, 8]} />
          <meshStandardMaterial color="#d9b65a" metalness={0.45} roughness={0.4} />
        </mesh>
        <Round position={[0, -2.12, 0]} size={[0.1, 0.1, 0.1]} color="#ffda5a" />
      </group>
    </group>
  );
};

const RedDoor: React.FC<{ frame: number }> = ({ frame }) => {
  const open = interpolate(frame, [0, 950, 1380, 2140, 2700, 3100, 3300, 3600], [0, 0, 0.5, 1.15, 1.15, 0.6, 0, 0], clamp);
  const mouthReveal = interpolate(frame, [0, 900, 1320, 2360, 2950, 3200], [0, 0, 1, 1, 1, 0], clamp);
  const doorVisibility = interpolate(frame, [0, 3100, 3320, 3600], [1, 1, 0, 0], clamp);
  return (
    <group position={[1.35, 0, -3.35]} scale={[1, doorVisibility, 1]}>
      {/* painted stone arch and wooden trim */}
      <Part position={[0, 3.0, -0.1]} size={[4.25, 6.25, 0.5]} color="#d8c6a7" />
      <Part position={[-1.86, 3.0, 0.2]} size={[0.34, 5.9, 0.34]} color="#84634c" />
      <Part position={[1.86, 3.0, 0.2]} size={[0.34, 5.9, 0.34]} color="#84634c" />
      <Part position={[0, 5.92, 0.2]} size={[4.05, 0.34, 0.34]} color="#84634c" />
      {/* the dark opening */}
      <Part position={[0, 3.0, -0.28]} size={[3.35, 5.65, 0.15]} color="#090b13" />
      {/* hinged festive-red slab; opens as the mouth */}
      <group position={[-1.62, 0, 0.45]} rotation={[0, -open, 0]}>
        <Part position={[1.62, 3.0, 0]} size={[3.25, 5.55, 0.32]} color="#c92e3e" />
        <Part position={[1.62, 3.0, 0.19]} size={[2.92, 5.2, 0.07]} color="#e3444b" />
        {/* wreath */}
        <mesh position={[1.62, 4.32, 0.25]}>
          <torusGeometry args={[0.43, 0.1, 8, 16]} />
          <meshStandardMaterial color="#26764d" roughness={0.9} />
        </mesh>
        <Round position={[1.62, 4.32, 0.29]} size={[0.12, 0.12, 0.08]} color="#e3b748" />
        {/* toothy mouth painted into the door */}
        <Part position={[1.62, 2.68, 0.25]} size={[2.12, 1.15, 0.09]} color="#11111a" opacity={mouthReveal} />
        {[-0.78, -0.39, 0, 0.39, 0.78].map((dx, i) => (
          <mesh key={`top-tooth-${i}`} position={[1.62 + dx, 3.13, 0.33]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.2, 0.42, 3]} />
            <meshStandardMaterial color="#fff5d8" roughness={0.5} transparent opacity={mouthReveal} />
          </mesh>
        ))}
        {[-0.78, -0.39, 0, 0.39, 0.78].map((dx, i) => (
          <mesh key={`bottom-tooth-${i}`} position={[1.62 + dx, 2.23, 0.33]}>
            <coneGeometry args={[0.2, 0.42, 3]} />
            <meshStandardMaterial color="#fff5d8" roughness={0.5} transparent opacity={mouthReveal} />
          </mesh>
        ))}
        <mesh position={[3.0, 2.8, 0.3]}>
          <sphereGeometry args={[0.09, 10, 8]} />
          <meshStandardMaterial color="#ffd44f" emissive="#ff9a1d" emissiveIntensity={0.8} />
        </mesh>
      </group>
    </group>
  );
};

const CameraMove: React.FC<{ frame: number }> = ({ frame }) => {
  const camera = useThree((state) => state.camera);
  const t = interpolate(frame, [0, 1050, 1680, 2350, 2900, 3600], [0, 0.2, 1, 1, 0.35, 0], clamp);
  camera.position.set(0, 7.2 - 2.3 * t, 21 - 3.5 * t);
  camera.lookAt(0, 3.8 + 0.45 * t, 0);
  camera.updateProjectionMatrix();
  return null;
};

const World: React.FC<{ frame: number }> = ({ frame }) => {
  const darkness = interpolate(frame, [0, 1150, 1680, 2780, 3250, 3600], [0, 0, 0.55, 0.68, 0.1, 0], clamp);
  const strings = interpolate(frame, [0, 620, 1040, 2700, 3200, 3600], [0, 0, 1, 1, 0, 0], clamp);
  return (
    <ThreeCanvas
      width={WIDTH}
      height={HEIGHT}
      camera={{ position: [0, 5, 18], fov: 40 }}
      style={{ position: "absolute", inset: 0, backgroundColor: "#54bcf2" }}
    >
      <color attach="background" args={["#54bcf2"]} />
      <fog attach="fog" args={["#b9e4f5", 24, 45]} />
      <ambientLight intensity={0.78} />
      <directionalLight position={[-6, 12, 9]} intensity={2.5} castShadow />
      <pointLight position={[1, 6, -2]} color="#ffe6a1" intensity={18} distance={20} />
      <CameraMove frame={frame} />
      {/* snowy mountain background */}
      <mesh position={[0, 4.7, -12]}>
        <coneGeometry args={[6.4, 8.2, 7]} />
        <meshStandardMaterial color="#6e83a3" roughness={1} />
      </mesh>
      <mesh position={[0, 7.0, -11.8]}>
        <coneGeometry args={[2.2, 2.7, 7]} />
        <meshStandardMaterial color="#f6fbff" roughness={1} />
      </mesh>
      <mesh position={[-6, 3.5, -13]}>
        <coneGeometry args={[4.3, 6.2, 7]} />
        <meshStandardMaterial color="#8ea3bd" roughness={1} />
      </mesh>
      <mesh position={[-6, 5.2, -12.8]}>
        <coneGeometry args={[1.6, 2.2, 7]} />
        <meshStandardMaterial color="#f7fbff" roughness={1} />
      </mesh>
      <mesh position={[6, 3.8, -13]}>
        <coneGeometry args={[4.3, 6.8, 7]} />
        <meshStandardMaterial color="#8299b5" roughness={1} />
      </mesh>
      <mesh position={[6, 5.8, -12.8]}>
        <coneGeometry args={[1.7, 2.4, 7]} />
        <meshStandardMaterial color="#f7fbff" roughness={1} />
      </mesh>
      {/* cobbled town square */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color={frame > 1680 && frame < 3200 ? "#737b79" : "#c8b99e"} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.07, 1.0]}>
        <planeGeometry args={[4.6, 20]} />
        <meshStandardMaterial color="#ded0b7" roughness={1} />
      </mesh>
      {/* colorful European-style houses and snowy pine forest */}
      <House x={-5.3} z={-5.7} wall="#f2c75f" roof="#b74453" />
      <House x={5.4} z={-6.2} wall="#76c6ba" roof="#4b78b8" />
      <House x={-7.2} z={-9} wall="#eb9ab0" roof="#9a5972" />
      <House x={7.25} z={-9.2} wall="#e8e0a0" roof="#b05c3c" />
      <Pine x={-4.2} z={-5.2} scale={1.2} />
      <Pine x={-7.6} z={-5.4} scale={1.45} />
      <Pine x={4.2} z={-5.5} scale={1.25} />
      <Pine x={7.8} z={-5.2} scale={1.5} />
      {/* long red strings pull taut across the sky during the reveal */}
      <Part position={[-2.8, 8.1, -8]} size={[11, 0.035, 0.035]} color="#d92838" rotation={[0, 0, -0.19]} opacity={strings} />
      <Part position={[2.6, 8.8, -8.1]} size={[9, 0.035, 0.035]} color="#e63345" rotation={[0, 0, 0.16]} opacity={strings} />
      <Part position={[0, 9.5, -8.2]} size={[8, 0.035, 0.035]} color="#c81f35" rotation={[0, 0, -0.11]} opacity={strings} />
      <RedDoor frame={frame} />
      <SkeletonConductor frame={frame} />
      <Puppy frame={frame} />
      <Avatar frame={frame} />
      {/* night-shadow arrives over the bright toy town */}
      <mesh position={[0, 4, 12]}>
        <planeGeometry args={[34, 24]} />
        <meshBasicMaterial color="#07101f" transparent opacity={darkness} depthWrite={false} />
      </mesh>
    </ThreeCanvas>
  );
};

const Caption: React.FC = () => {
  const frame = useCurrentFrame();
  const wordDuration = DURATION / STORY_WORDS.length;
  const index = Math.min(Math.floor(frame / wordDuration), STORY_WORDS.length - 1);
  const wordStart = Math.floor(index * wordDuration);
  const wordEnd = Math.ceil((index + 1) * wordDuration);
  const pop = spring({ frame: frame - wordStart, fps: FPS, config: { damping: 13, stiffness: 220 } });
  const textOpacity = interpolate(frame, [wordStart, wordStart + 2, wordEnd - 2, wordEnd], [0, 1, 1, 0.85], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: "68%",
        left: "7%",
        right: "7%",
        minHeight: 130,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 22,
        backgroundColor: "rgba(9, 14, 24, 0.35)",
        textAlign: "center",
        color: "#fff",
        fontFamily: "Arial Black, Impact, sans-serif",
        fontSize: STORY_WORDS[index].length > 13 ? 68 : 88,
        fontWeight: 900,
        letterSpacing: 2,
        opacity: textOpacity,
        transform: `scale(${interpolate(pop, [0, 1], [0.72, 1])})`,
        WebkitTextStroke: "5px #10131a",
        paintOrder: "stroke fill",
        textShadow: "0 8px 0 #10131a, 0 12px 24px rgba(0,0,0,.75)",
      }}
    >
      {STORY_WORDS[index].toUpperCase()}
    </div>
  );
};

const OddsideRedDoor: React.FC = () => {
  const frame = useCurrentFrame();
  const shake = interpolate(frame, [2100, 2110, 2120, 2130, 2140], [0, -10, 8, -5, 0], clamp);
  const progress = interpolate(frame, [0, DURATION - 1], [0, 100], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#54bcf2", transform: `translateX(${shake}px)` }}>
      <World frame={frame} />
      <div
        style={{
          position: "absolute",
          top: 46,
          left: 44,
          padding: "12px 22px",
          borderRadius: 18,
          backgroundColor: "rgba(10,14,28,.76)",
          border: "3px solid rgba(255,255,255,.82)",
          color: "#ffe36e",
          fontFamily: "Arial Black, Impact, sans-serif",
          fontSize: 36,
          fontWeight: 900,
          letterSpacing: 4,
        }}
      >
        ODDSIDE
      </div>
      <Caption />
      <div style={{ position: "absolute", bottom: 35, left: 45, right: 45, height: 9, borderRadius: 20, backgroundColor: "rgba(255,255,255,.42)" }}>
        <div style={{ width: `${progress}%`, height: "100%", borderRadius: 20, backgroundColor: "#ffe36e" }} />
      </div>
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="OddsideGiantHook"
    component={OddsideRedDoor}
    durationInFrames={DURATION}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);

const STORY = `Every winter, our town closed every door before sunset. Not because of the snow. Because the red door at the end of the square would open whenever it heard a dog bark. My puppy, Button, had never barked. Until tonight. We were walking past the old stone houses when a bell rang once. Button stopped. A thin red string was tied to his blue collar, stretching up over the rooftops and disappearing into the clouds. Then he barked. The string snapped tight. Across the square, the giant festive door began to swing inward. Its wreath spun like an eye. Its panels split apart, growing rows of white teeth. Something inside tapped a golden baton against the floor. A skeleton conductor stepped into the doorway, taller than the houses, wearing a black coat and a crooked hat. Every time he raised the baton, a red thread pulled one house closer. I grabbed Button and ran. But the skeleton wasn't pulling the houses in. He was holding the door back. Behind him, a huge shadow tugged at all the strings. The conductor looked at me and pointed to the baton. Button understood. He leapt, caught the baton in his teeth, and broke it. The strings fell from the sky. The door snapped shut. The town was silent. At sunrise, the door had vanished. Button was wagging beside me, perfectly normal. Then I noticed his shadow had stayed behind in the snow, still wearing the conductor's hat.`;
const STORY_WORDS = STORY.split(/\s+/);
