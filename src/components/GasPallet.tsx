/** Pure-SVG crane load: a pallet of gas cylinders on slings (no images, ~3 KB). */
const CYL = ["#9aa3a8", "#2f6db5", "#2e8b57", "#b13329", "#2b2b2b", "#d8dcde"];

export default function GasPallet({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 400 330" className={className} role="img" aria-label="Federal Gaz">
            <defs>
                <linearGradient id="gp-shine" x1="0" x2="1">
                    <stop offset="0" stopColor="#000" stopOpacity=".28" />
                    <stop offset=".35" stopColor="#fff" stopOpacity=".35" />
                    <stop offset=".6" stopColor="#fff" stopOpacity="0" />
                    <stop offset="1" stopColor="#000" stopOpacity=".3" />
                </linearGradient>
                <linearGradient id="gp-wood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#c99a62" /><stop offset="1" stopColor="#8f6537" />
                </linearGradient>
            </defs>
            {/* cable + hook + slings */}
            <line x1="200" y1="0" x2="200" y2="58" stroke="#6d7479" strokeWidth="4" />
            <rect x="190" y="52" width="20" height="16" rx="4" fill="#3d4246" />
            <path d="M200 68v10" stroke="#3d4246" strokeWidth="6" strokeLinecap="round" />
            <path d="M200 78 L58 168 M200 78 L342 168" stroke="#8a9196" strokeWidth="3" fill="none" />
            {/* cylinders */}
            {CYL.map((c, i) => {
                const x = 46 + i * 52;
                return (
                    <g key={i}>
                        <rect x={x + 14} y="150" width="12" height="14" rx="2" fill="#e0b13a" />
                        <rect x={x + 8} y="146" width="24" height="8" rx="3" fill="#caa02f" />
                        <path d={`M${x} 190 Q${x} 160 ${x + 20} 160 Q${x + 40} 160 ${x + 40} 190 V272 H${x} Z`} fill={c} />
                        <path d={`M${x} 190 Q${x} 160 ${x + 20} 160 Q${x + 40} 160 ${x + 40} 190 V272 H${x} Z`} fill="url(#gp-shine)" />
                        <rect x={x} y="206" width="40" height="5" fill="#000" opacity=".18" />
                    </g>
                );
            })}
            {/* strap with brand */}
            <rect x="38" y="228" width="324" height="30" fill="#b13329" />
            <rect x="38" y="228" width="324" height="3" fill="#f4b834" />
            <text x="200" y="250" textAnchor="middle" fontFamily="var(--font-anton), Impact, sans-serif" fontSize="22" letterSpacing="3" fill="#fff">FEDERAL GAZ</text>
            {/* pallet */}
            <rect x="30" y="272" width="340" height="14" fill="url(#gp-wood)" />
            <rect x="46" y="286" width="44" height="14" fill="#7a5530" /><rect x="178" y="286" width="44" height="14" fill="#7a5530" /><rect x="310" y="286" width="44" height="14" fill="#7a5530" />
            <rect x="30" y="300" width="340" height="12" fill="url(#gp-wood)" />
        </svg>
    );
}
