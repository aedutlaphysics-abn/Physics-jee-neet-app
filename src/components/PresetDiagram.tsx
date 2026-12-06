import type { UnitKey } from '../types/physics';

interface PresetDiagramProps {
  unitKey: UnitKey;
}

interface SvgVectorLabelProps {
  x: number;
  y: number;
  symbol: string;
  subscript?: string;
  fill: string;
  anchor?: 'start' | 'middle' | 'end';
  kind?: 'vec' | 'bar';
  fontSize?: number;
}

function SvgVectorLabel({
  x,
  y,
  symbol,
  subscript,
  fill,
  anchor = 'start',
  kind = 'vec',
  fontSize = 12,
}: SvgVectorLabelProps) {
  const isTall = /^[A-Z0-9bdfhkltΔΘΛΞΠΣΦΨΩ]/.test(symbol);
  const symbolWidth = Math.max(symbol.length * fontSize * 0.62, fontSize * 0.68);
  const startX =
    anchor === 'middle' ? x - symbolWidth / 2 : anchor === 'end' ? x - symbolWidth : x;
  const barY = isTall ? y - fontSize * 0.92 : y - fontSize * 0.72;
  const endX = startX + symbolWidth;

  return (
    <g>
      <text
        x={x}
        y={y}
        textAnchor={anchor}
        fill={fill}
        fontSize={fontSize}
        fontFamily="Red Hat Mono, monospace"
      >
        {symbol}
        {subscript && (
          <tspan dy="3" fontSize={Math.max(fontSize - 3, 8)}>
            {subscript}
          </tspan>
        )}
      </text>
      {kind === 'bar' ? (
        <line
          x1={startX}
          y1={barY}
          x2={endX}
          y2={barY}
          stroke={fill}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      ) : (
        <g>
          <line
            x1={startX}
            y1={barY}
            x2={endX + 1.5}
            y2={barY}
            stroke={fill}
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <polyline
            points={`${endX - 1.5},${barY - 2} ${endX + 2.2},${barY} ${endX - 1.5},${barY + 2}`}
            fill="none"
            stroke={fill}
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </g>
  );
}

export function PresetDiagram({ unitKey }: PresetDiagramProps) {
  if (unitKey === 'rolling') {
    return (
      <svg
        viewBox="0 0 420 194"
        className="w-full h-44"
        role="img"
        aria-label="Free-body diagram of a solid cylinder rolling without slipping down an inclined plane"
      >
        <defs>
          <linearGradient id="diag-heat-roll" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="55%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <marker id="arr-cobalt" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0,0.5 7,3.5 0,6.5" fill="#1D4ED8" />
          </marker>
          <marker id="arr-rose" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0,0.5 7,3.5 0,6.5" fill="#E11D48" />
          </marker>
          <marker id="arr-teal" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0,0.5 7,3.5 0,6.5" fill="#0D9488" />
          </marker>
          <marker id="arr-slate" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0,0.5 7,3.5 0,6.5" fill="#334155" />
          </marker>
        </defs>

        {/* Inclined Plane Wedge */}
        <polygon points="48,166 368,166 48,36" fill="#EBF2FE" stroke="#94A3B8" strokeWidth="1.5" />

        {/* Angle θ */}
        <path d="M 310,166 A 58,58 0 0 1 314,144" fill="none" stroke="#1D4ED8" strokeWidth="1.5" />
        <text x="292" y="158" fill="#1D4ED8" fontSize="12" fontFamily="Red Hat Mono, monospace">
          θ
        </text>

        {/* Solid Cylinder */}
        <circle
          cx="198.4"
          cy="70"
          r="25"
          fill="#FFFFFF"
          stroke="url(#diag-heat-roll)"
          strokeWidth="2.5"
        />
        <circle cx="198.4" cy="70" r="3" fill="#1D4ED8" />

        {/* Radius R */}
        <line
          x1="198.4"
          y1="70"
          x2="179"
          y2="54"
          stroke="#475569"
          strokeWidth="1.2"
          strokeDasharray="3 2"
        />
        <text x="171" y="50" fill="#0F172A" fontSize="11" fontFamily="Red Hat Mono, monospace">
          R
        </text>

        {/* Angular acceleration α */}
        <path
          d="M 209,54 A 18,18 0 0 1 215,76"
          fill="none"
          stroke="#1D4ED8"
          strokeWidth="1.5"
          markerEnd="url(#arr-cobalt)"
        />
        <SvgVectorLabel x={221} y={64} symbol="α" fill="#1D4ED8" fontSize={11} kind="vec" />

        {/* Normal Force N */}
        <line
          x1="198.4"
          y1="70"
          x2="219"
          y2="21"
          stroke="#0D9488"
          strokeWidth="2"
          markerEnd="url(#arr-teal)"
        />
        <SvgVectorLabel x={226} y={27} symbol="N" fill="#0F766E" fontSize={12} kind="vec" />

        {/* Weight Mg */}
        <line
          x1="198.4"
          y1="70"
          x2="198.4"
          y2="146"
          stroke="#334155"
          strokeWidth="2"
          markerEnd="url(#arr-slate)"
        />
        <SvgVectorLabel x={170} y={146} symbol="Mg" fill="#0F172A" fontSize={12} kind="vec" />

        {/* Static Friction f_s */}
        <line
          x1="189"
          y1="93"
          x2="128"
          y2="68"
          stroke="#E11D48"
          strokeWidth="2.2"
          markerEnd="url(#arr-rose)"
        />
        <SvgVectorLabel
          x={104}
          y={66}
          symbol="f"
          subscript="s"
          fill="#E11D48"
          fontSize={12}
          kind="vec"
        />

        {/* Center-of-Mass Acceleration a_cm */}
        <line
          x1="242"
          y1="74"
          x2="306"
          y2="100"
          stroke="#1D4ED8"
          strokeWidth="2.2"
          markerEnd="url(#arr-cobalt)"
        />
        <SvgVectorLabel
          x={278}
          y={79}
          symbol="a"
          subscript="cm"
          fill="#1D4ED8"
          fontSize={12}
          kind="vec"
        />

        {/* Vector Legend */}
        <g fontSize="10" fontFamily="Instrument Sans, sans-serif">
          <circle cx="48" cy="182" r="3" fill="#334155" />
          <text x="55" y="185" fill="#334155">Mg: Gravity</text>
          <circle cx="128" cy="182" r="3" fill="#0D9488" />
          <text x="135" y="185" fill="#0F766E">N: Normal</text>
          <circle cx="204" cy="182" r="3" fill="#E11D48" />
          <text x="211" y="185" fill="#E11D48">
            f<tspan dy="2.5" fontSize="8">s</tspan>
            <tspan dy="-2.5">: Friction</tspan>
          </text>
          <circle cx="288" cy="182" r="3" fill="#1D4ED8" />
          <text x="295" y="185" fill="#1D4ED8">
            a<tspan dy="2.5" fontSize="8">cm</tspan>
            <tspan dy="-2.5">: COM Accel</tspan>
          </text>
        </g>
      </svg>
    );
  }

  if (unitKey === 'carnot') {
    return (
      <svg
        viewBox="0 0 420 194"
        className="w-full h-44"
        role="img"
        aria-label="Carnot heat engine energy transfer diagram"
      >
        <defs>
          <linearGradient id="diag-heat-carnot" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="55%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <marker id="c-arr-cobalt" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0,0.5 7,3.5 0,6.5" fill="#1D4ED8" />
          </marker>
          <marker id="c-arr-teal" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0,0.5 7,3.5 0,6.5" fill="#0D9488" />
          </marker>
        </defs>

        <rect x="86" y="12" width="148" height="32" rx="6" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.5" />
        <text x="160" y="32" textAnchor="middle" fill="#BE123C" fontSize="12" fontFamily="Red Hat Mono, monospace">
          Hot Source  T₁ = 600 K
        </text>

        <line x1="160" y1="44" x2="160" y2="70" stroke="#1D4ED8" strokeWidth="2.2" markerEnd="url(#c-arr-cobalt)" />
        <text x="172" y="62" fill="#1D4ED8" fontSize="11" fontFamily="Red Hat Mono, monospace">
          Q₁ = 800 J
        </text>

        <circle cx="160" cy="96" r="24" fill="#FFFFFF" stroke="url(#diag-heat-carnot)" strokeWidth="2.5" />
        <text x="160" y="100" textAnchor="middle" fill="#0F172A" fontSize="12" fontFamily="Red Hat Mono, monospace">
          η = 50%
        </text>

        <line x1="184" y1="96" x2="264" y2="96" stroke="#1D4ED8" strokeWidth="2.4" markerEnd="url(#c-arr-cobalt)" />
        <text x="274" y="100" fill="#1D4ED8" fontSize="12" fontFamily="Red Hat Mono, monospace">
          W = 400 J (Work)
        </text>

        <line x1="160" y1="120" x2="160" y2="144" stroke="#0D9488" strokeWidth="2.2" markerEnd="url(#c-arr-teal)" />
        <text x="172" y="137" fill="#0F766E" fontSize="11" fontFamily="Red Hat Mono, monospace">
          Q₂ = 400 J
        </text>

        <rect x="86" y="148" width="148" height="32" rx="6" fill="#ECFDF5" stroke="#0D9488" strokeWidth="1.5" />
        <text x="160" y="168" textAnchor="middle" fill="#0F766E" fontSize="12" fontFamily="Red Hat Mono, monospace">
          Cold Sink   T₂ = 300 K
        </text>
      </svg>
    );
  }

  if (unitKey === 'lc') {
    return (
      <svg
        viewBox="0 0 420 194"
        className="w-full h-44"
        role="img"
        aria-label="Ideal LC oscillator circuit with current direction and electric field vector"
      >
        <defs>
          <marker id="lc-arr-teal" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0,0.5 7,3.5 0,6.5" fill="#0D9488" />
          </marker>
          <marker id="lc-arr-cobalt" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <polygon points="0,0.5 6,3 0,5.5" fill="#1D4ED8" />
          </marker>
        </defs>

        <path d="M 118 44 L 302 44 L 302 150 L 118 150 Z" fill="none" stroke="#475569" strokeWidth="2" />

        <line x1="180" y1="44" x2="236" y2="44" stroke="#0D9488" strokeWidth="2.5" markerEnd="url(#lc-arr-teal)" />
        <text x="210" y="30" textAnchor="middle" fill="#0F766E" fontSize="12" fontFamily="Red Hat Mono, monospace">
          I(t)  ·  ω₀ = 5,000 rad/s
        </text>

        <rect x="108" y="64" width="20" height="66" fill="#FFFFFF" />
        <path
          d="M 118 64 C 134 64, 134 80, 118 80 C 134 80, 134 97, 118 97 C 134 97, 134 113, 118 113 C 134 113, 134 130, 118 130"
          fill="none"
          stroke="#1D4ED8"
          strokeWidth="2.5"
        />
        <text x="98" y="94" textAnchor="end" fill="#1D4ED8" fontSize="12" fontFamily="Red Hat Mono, monospace">
          L = 4 mH
        </text>
        <SvgVectorLabel x={72} y={113} symbol="B" fill="#334155" fontSize={11} kind="vec" anchor="end" />
        <text x="98" y="113" textAnchor="end" fill="#475569" fontSize="10" fontFamily="Red Hat Mono, monospace">
          (U<tspan dy="2.5" fontSize="7.5">B</tspan><tspan dy="-2.5">)</tspan>
        </text>

        <rect x="282" y="85" width="40" height="24" fill="#FFFFFF" />
        <line x1="282" y1="86" x2="322" y2="86" stroke="#E11D48" strokeWidth="3" />
        <line x1="282" y1="108" x2="322" y2="108" stroke="#E11D48" strokeWidth="3" />
        <line x1="302" y1="89" x2="302" y2="104" stroke="#1D4ED8" strokeWidth="1.5" markerEnd="url(#lc-arr-cobalt)" />
        <text x="334" y="94" fill="#E11D48" fontSize="12" fontFamily="Red Hat Mono, monospace">
          C = 10 μF
        </text>
        <SvgVectorLabel x={334} y={113} symbol="E" fill="#1D4ED8" fontSize={11} kind="vec" />
        <text x={346} y={113} fill="#475569" fontSize="10" fontFamily="Red Hat Mono, monospace">
          (U<tspan dy="2.5" fontSize="7.5">E</tspan><tspan dy="-2.5">)</tspan>
        </text>

        <text x="210" y="174" textAnchor="middle" fill="#334155" fontSize="11" fontFamily="Red Hat Mono, monospace">
          d²q/dt² + (1/LC)q = 0
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 420 194"
      className="w-full h-44"
      role="img"
      aria-label="Photoelectric effect schematic with incident photon and ejected electron velocity vector"
    >
      <defs>
        <marker id="m-arr-amber" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <polygon points="0,0.5 7,3.5 0,6.5" fill="#D97706" />
        </marker>
        <marker id="m-arr-rose" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <polygon points="0,0.5 7,3.5 0,6.5" fill="#E11D48" />
        </marker>
      </defs>

      <rect x="268" y="24" width="22" height="140" rx="3" fill="#E6EEFA" stroke="#64748B" strokeWidth="1.5" />
      <text x="302" y="88" fill="#0F172A" fontSize="12" fontFamily="Red Hat Mono, monospace">
        Metal Target
      </text>
      <text x="302" y="106" fill="#0F766E" fontSize="12" fontFamily="Red Hat Mono, monospace">
        φ = 2.1 eV
      </text>

      <path
        d="M 54 38 Q 74 26 94 38 T 134 38 T 174 38 T 214 54 L 260 76"
        fill="none"
        stroke="#D97706"
        strokeWidth="2.2"
        markerEnd="url(#m-arr-amber)"
      />
      <text x="64" y="22" fill="#B45309" fontSize="11" fontFamily="Red Hat Mono, monospace">
        Incident Photon  λ = 400 nm (3.1 eV)
      </text>

      <line
        x1="264"
        y1="108"
        x2="112"
        y2="148"
        stroke="#E11D48"
        strokeWidth="2.2"
        strokeDasharray="5 3"
        markerEnd="url(#m-arr-rose)"
      />
      <circle cx="102" cy="150" r="6" fill="#E11D48" />
      <SvgVectorLabel
        x={52}
        y={136}
        symbol="v"
        subscript="max"
        fill="#E11D48"
        fontSize={12}
        kind="vec"
      />
      <text x="86" y="136" fill="#E11D48" fontSize="11" fontFamily="Red Hat Mono, monospace">
        (K<tspan dy="2.5" fontSize="8">max</tspan><tspan dy="-2.5"> = 1.0 eV)</tspan>
      </text>
    </svg>
  );
}
