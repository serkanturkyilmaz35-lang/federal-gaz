/** Pure-SVG crane load: caged pallet of six gas cylinders on a spreader bar. No images, a few KB. */
const GAS = [
    { c: "#aeb6bb", d: "#6f787d", t: "N₂" },
    { c: "#3a78c2", d: "#1f4a80", t: "O₂" },
    { c: "#38966a", d: "#1d6342", t: "Ar" },
    { c: "#c0392f", d: "#7d211a", t: "CO₂" },
    { c: "#3b3b3d", d: "#1a1a1b", t: "C₂H₂" },
    { c: "#dfe3e5", d: "#98a0a4", t: "He" },
];

export default function GasPallet({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 440 400" className={className} role="img" aria-label="Federal Gaz">
            <defs>
                {GAS.map((g, i) => (
                    <linearGradient key={i} id={`gp-c${i}`} x1="0" x2="1">
                        <stop offset="0" stopColor={g.d} />
                        <stop offset=".28" stopColor={g.c} />
                        <stop offset=".42" stopColor="#fff" stopOpacity=".85" />
                        <stop offset=".55" stopColor={g.c} />
                        <stop offset="1" stopColor={g.d} />
                    </linearGradient>
                ))}
                <linearGradient id="gp-brass" x1="0" x2="1"><stop offset="0" stopColor="#8a6414" /><stop offset=".45" stopColor="#f3cf6b" /><stop offset="1" stopColor="#8a6414" /></linearGradient>
                <linearGradient id="gp-steel" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d6dadd" /><stop offset=".5" stopColor="#8e969b" /><stop offset="1" stopColor="#555c61" /></linearGradient>
                <linearGradient id="gp-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d3a468" /><stop offset="1" stopColor="#8a5f33" /></linearGradient>
                <linearGradient id="gp-strap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d3453a" /><stop offset="1" stopColor="#8f221b" /></linearGradient>
                <pattern id="gp-chain" width="10" height="10" patternUnits="userSpaceOnUse"><ellipse cx="5" cy="5" rx="3.4" ry="4.4" fill="none" stroke="#7b8388" strokeWidth="2.2" /></pattern>
            </defs>

            {/* shackle + chains to spreader bar */}
            <circle cx="220" cy="18" r="13" fill="none" stroke="url(#gp-steel)" strokeWidth="7" />
            <rect x="212" y="30" width="16" height="22" rx="4" fill="url(#gp-steel)" />
            <path d="M220 52 L74 104 M220 52 L366 104" stroke="#7b8388" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 7" fill="none" />
            <path d="M220 52 L74 104 M220 52 L366 104" stroke="#9aa2a7" strokeWidth="2" fill="none" />
            <rect x="56" y="100" width="328" height="14" rx="7" fill="url(#gp-steel)" />
            {[78, 150, 290, 362].map((x) => <path key={x} d={`M${x} 114 V150`} stroke="#7b8388" strokeWidth="3" />)}

            {/* steel cage */}
            <rect x="40" y="148" width="360" height="188" rx="6" fill="none" stroke="#454b50" strokeWidth="5" />
            <path d="M40 186H400M40 300H400" stroke="#454b50" strokeWidth="3" opacity=".7" />
            {[40, 160, 280, 400].map((x) => <path key={x} d={`M${x} 148V336`} stroke="#454b50" strokeWidth="4" />)}

            {/* cylinders */}
            {GAS.map((g, i) => {
                const x = 56 + i * 55;
                const cx = x + 22;
                return (
                    <g key={i}>
                        {/* valve */}
                        <rect x={cx - 5} y="150" width="10" height="14" rx="2" fill="url(#gp-brass)" />
                        <rect x={cx - 11} y="160" width="22" height="12" rx="3" fill="url(#gp-brass)" />
                        <rect x={cx + 9} y="162" width="12" height="5" rx="2" fill="url(#gp-brass)" />
                        <ellipse cx={cx} cy="150" rx="13" ry="3.4" fill="#2b2f33" />
                        <rect x={cx - 9} y="170" width="18" height="7" rx="2" fill="url(#gp-steel)" />
                        {/* body */}
                        <path d={`M${x} 206 Q${x} 177 ${cx} 177 Q${x + 44} 177 ${x + 44} 206 V334 H${x} Z`} fill={`url(#gp-c${i})`} />
                        {/* label */}
                        <rect x={x} y="226" width="44" height="40" fill="#fff" opacity=".92" />
                        <rect x={x} y="226" width="44" height="4" fill={g.d} />
                        <text x={cx} y="254" textAnchor="middle" fontFamily="var(--font-anton), Impact, sans-serif" fontSize="16" fill="#292828">{g.t}</text>
                        {/* base ring */}
                        <rect x={x} y="322" width="44" height="12" fill="#000" opacity=".22" />
                    </g>
                );
            })}

            {/* brand strap */}
            <rect x="40" y="286" width="360" height="28" fill="url(#gp-strap)" />
            <rect x="40" y="286" width="360" height="3" fill="#f4b834" />
            <text x="220" y="307" textAnchor="middle" fontFamily="var(--font-anton), Impact, sans-serif" fontSize="21" letterSpacing="4" fill="#fff">FEDERAL GAZ</text>

            {/* pallet */}
            <rect x="28" y="336" width="384" height="14" rx="2" fill="url(#gp-wood)" />
            <rect x="46" y="350" width="52" height="16" fill="#76512b" /><rect x="194" y="350" width="52" height="16" fill="#76512b" /><rect x="342" y="350" width="52" height="16" fill="#76512b" />
            <rect x="28" y="366" width="384" height="12" rx="2" fill="url(#gp-wood)" />
            <path d="M120 336v42M268 336v42" stroke="#5e3f20" strokeWidth="1.5" opacity=".6" />
        </svg>
    );
}
