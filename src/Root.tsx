import React from "react";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";

const FPS = 30;
const DURATION = 150; // 5 seconds
const WIDTH = 1080;
const HEIGHT = 1920;

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const OddsideScene: React.FC = () => {
  const frame = useCurrentFrame();

  const giantOpacity = interpolate(frame, [0, 12, 35], [0, 0.75, 1], clamp);
  const darkness = interpolate(frame, [0, 78, 112, 150], [0, 0, 0.58, 0.82], clamp);
  const giantWave = interpolate(frame, [30, 55, 78, 100], [12, -35, 12, -35], clamp);
  const childWave = interpolate(frame, [0, 12, 24, 36, 48], [15, -45, 15, -45, 15], clamp);
  const shake = interpolate(frame, [110, 113, 117, 121, 125], [0, -9, 8, -5, 0], clamp);

  const caption =
    frame < 38
      ? { start: 0, text: "IN ODDSIDE..." }
      : frame < 96
      ? { start: 38, text: "NEVER WAVE AT THE GIANT." }
      : { start: 96, text: "IT WAVES BACK." };

  const captionPop = spring({
    frame: Math.max(0, frame - caption.start),
    fps: FPS,
    config: { damping: 14, stiffness: 180 },
  });

  const captionOpacity = interpolate(
    frame,
    [caption.start, caption.start + 4, caption.start + 48, caption.start + 56],
    [0, 1, 1, 0],
    clamp,
  );

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        backgroundColor: "#56bdf4",
        transform: `translateX(${shake}px)`,
      }}
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#47b9ff" />
            <stop offset="100%" stopColor="#d5f4ff" />
          </linearGradient>
        </defs>

        {/* Bright toy-town sky and mountains */}
        <rect width={WIDTH} height={HEIGHT} fill="url(#sky)" />
        <circle cx="850" cy="260" r="115" fill="#ffe879" />
        <path d="M0 980 L235 570 L475 980 Z" fill="#f4fcff" />
        <path d="M250 980 L555 500 L850 980 Z" fill="#dff4ff" />
        <path d="M610 980 L895 600 L1160 980 Z" fill="#f3fbff" />
        <path d="M0 1040 L1080 930 L1080 1420 L0 1420 Z" fill="#83c975" />

        {/* Colorful blocky houses */}
        <g stroke="#26364c" strokeWidth="12" strokeLinejoin="round">
          <rect x="35" y="1035" width="270" height="365" fill="#ffd052" />
          <path d="M5 1050 L170 850 L340 1050 Z" fill="#f15a5a" />
          <rect x="75" y="1110" width="70" height="90" fill="#91e4ff" />
          <rect x="195" y="1110" width="70" height="90" fill="#91e4ff" />
          <rect x="125" y="1240" width="85" height="160" fill="#88533d" />

          <rect x="785" y="1010" width="270" height="390" fill="#8bd879" />
          <path d="M755 1025 L920 820 L1090 1025 Z" fill="#b452dc" />
          <rect x="825" y="1090" width="70" height="90" fill="#a3eaff" />
          <rect x="950" y="1090" width="70" height="90" fill="#a3eaff" />
          <rect x="875" y="1240" width="90" height="160" fill="#88533d" />
        </g>

        {/* Town square and road */}
        <rect x="0" y="1370" width="1080" height="550" fill="#e8d2ae" />
        <path d="M365 1370 L715 1370 L1030 1920 L50 1920 Z" fill="#c7b18e" />
        <path d="M520 1430 L560 1430 L580 1530 L500 1530 Z" fill="#fff0cb" />
        <path d="M485 1600 L595 1600 L625 1725 L455 1725 Z" fill="#fff0cb" />

        {/* Original giant clockwork creature */}
        <g opacity={giantOpacity}>
          <g fill="#263247" stroke="#111827" strokeWidth="18" strokeLinejoin="round">
            <path d="M700 610 L780 430 L990 480 L1040 760 L900 880 L720 810 Z" />
            <rect x="760" y="790" width="285" height="405" rx="12" />
            <path d="M810 1160 L785 1370 L870 1370 L900 1170 Z" />
            <path d="M950 1160 L970 1370 L1050 1370 L1025 1150 Z" />
            <path d="M925 650 L1040 675 L1110 735 L1030 765 L920 720 Z" />
          </g>

          {/* Its wing waves back */}
          <g
            transform={`rotate(${giantWave} 785 770)`}
            fill="#41516b"
            stroke="#111827"
            strokeWidth="18"
            strokeLinejoin="round"
          >
            <path d="M805 770 L640 630 L570 475 L640 460 L770 565 L720 420 L795 430 L890 600 L945 495 L1000 535 L930 720 Z" />
          </g>

          <rect
            x="815"
            y="565"
            width="82"
            height="82"
            fill="#ffe744"
            stroke="#111827"
            strokeWidth="16"
          />
          <rect x="839" y="589" width="34" height="36" fill="#ff503f" />
        </g>

        {/* Small blocky child */}
        <g>
          <rect x="280" y="1260" width="78" height="205" fill="#263b69" />
          <rect x="370" y="1260" width="78" height="205" fill="#263b69" />
          <rect x="255" y="1440" width="125" height="64" rx="14" fill="#463d45" />
          <rect x="350" y="1440" width="125" height="64" rx="14" fill="#463d45" />
          <rect x="270" y="1040" width="215" height="255" rx="20" fill="#258be0" />

          {/* Arm waving at the giant */}
          <g transform={`rotate(${childWave} 290 1090)`}>
            <rect x="205" y="1080" width="80" height="230" rx="15" fill="#258be0" />
            <rect x="205" y="1010" width="80" height="90" rx="18" fill="#f2bc96" />
          </g>

          <rect x="455" y="1080" width="80" height="220" rx="15" fill="#258be0" />
          <rect x="290" y="850" width="190" height="205" rx="24" fill="#f2bc96" />
          <path d="M282 915 L282 850 L330 790 L465 820 L495 880 L460 900 L430 860 L350 875 L315 925 Z" fill="#52392e" />
          <rect x="330" y="930" width="24" height="30" fill="#202638" />
          <rect x="415" y="930" width="24" height="30" fill="#202638" />
          <path d="M355 990 Q385 1010 415 988" fill="none" stroke="#8b443f" strokeWidth="10" strokeLinecap="round" />
        </g>
      </svg>

      {/* Dark horror reveal */}
      <AbsoluteFill
        style={{
          backgroundColor: "#080d23",
          opacity: darkness,
          pointerEvents: "none",
        }}
      />

      {/* Series label */}
      <div
        style={{
          position: "absolute",
          top: 55,
          left: 55,
          padding: "14px 24px",
          borderRadius: 18,
          backgroundColor: "rgba(14,20,36,.78)",
          border: "3px solid rgba(255,255,255,.8)",
          color: "#ffe36e",
          fontFamily: "Arial Black, Impact, sans-serif",
          fontSize: 38,
          fontWeight: 900,
          letterSpacing: 4,
        }}
      >
        ODDSIDE
      </div>

      {/* Big story captions */}
      <div
        style={{
          position: "absolute",
          top: "69%",
          left: "5%",
          right: "5%",
          textAlign: "center",
          color: "white",
          fontFamily: "Arial Black, Impact, sans-serif",
          fontSize: caption.text.length > 20 ? 62 : 78,
          fontWeight: 900,
          lineHeight: 1.12,
          opacity: captionOpacity,
          transform: `scale(${interpolate(captionPop, [0, 1], [0.8, 1])})`,
          WebkitTextStroke: "4px #141625",
          paintOrder: "stroke fill",
          textShadow: "0 8px 0 #141625, 0 12px 25px rgba(0,0,0,.8)",
        }}
      >
        {caption.text}
      </div>

      {/* Progress bar */}
      <div
        style={{
          position: "absolute",
          bottom: 42,
          left: 55,
          right: 55,
          height: 10,
          borderRadius: 20,
          backgroundColor: "rgba(255,255,255,.4)",
        }}
      >
        <div
          style={{
            width: `${interpolate(frame, [0, DURATION - 1], [0, 100], clamp)}%`,
            height: "100%",
            borderRadius: 20,
            backgroundColor: "#ffe36e",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="OddsideGiantHook"
    component={OddsideScene}
    durationInFrames={DURATION}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
    
