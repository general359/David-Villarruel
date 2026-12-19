import { useState } from 'react';
import { getSortedContent } from '../data/getSortedContent';
import type { SpiralBlockId } from '../data/sortedContent';
import { useLanguage } from '../lib/i18n';

type SelectedZoneId = 'launchpad' | SpiralBlockId | 'horizon';

interface RingSpec {
  id: SpiralBlockId;
  radius: number;
  labelX: number;
  labelY: number;
  nameEn: string;
  nameEs: string;
  labelWidth: number;
}

const BLOCK_RINGS: RingSpec[] = [
  { id: 'identity', radius: 66, labelX: 240, labelY: 164, nameEn: 'IDENTITY', nameEs: 'IDENTIDAD', labelWidth: 96 },
  { id: 'curate', radius: 104, labelX: 240, labelY: 126, nameEn: 'CURATE', nameEs: 'EXPERIENCIA', labelWidth: 104 },
  { id: 'cashflow', radius: 142, labelX: 240, labelY: 88, nameEn: 'CASHFLOW', nameEs: 'FLUJO CAJA', labelWidth: 104 },
  { id: 'ownership', radius: 180, labelX: 240, labelY: 50, nameEn: 'OWNERSHIP', nameEs: 'PROPIEDAD', labelWidth: 104 },
];

export function SpiralCanvasDiagram() {
  const { lang } = useLanguage();
  const isEs = lang === 'es';
  const { spiralBlocks, spiralBricks, spiralCenter, spiralOuter } = getSortedContent(lang);

  const [activeZone, setActiveZone] = useState<SelectedZoneId>('launchpad');

  const selectedBlock = spiralBlocks.find((b) => b.id === activeZone);
  const blockBricks = selectedBlock
    ? spiralBricks.filter((brick) => brick.blockId === selectedBlock.id)
    : [];

  let captionKicker = '';
  let captionBody = '';

  if (activeZone === 'launchpad') {
    captionKicker = `${spiralCenter.name} · ${spiralCenter.price}`;
    captionBody = spiralCenter.summary;
  } else if (activeZone === 'horizon') {
    captionKicker = `${spiralOuter.name} · ${spiralOuter.zoneLabel}`;
    captionBody = spiralOuter.summary;
  } else if (selectedBlock) {
    const brickNames = blockBricks.map((b) => b.title).join(' · ');
    captionKicker = `${selectedBlock.label} — ${brickNames}`;
    captionBody = selectedBlock.summary;
  }

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center">
      {/* Pure Centered 6-Zone Inside-Out Spiral SVG */}
      <svg
        viewBox="0 0 480 464"
        className="w-full max-w-[360px] sm:max-w-[390px] h-auto select-none"
        role="img"
        aria-label={
          isEs
            ? 'Espiral interactiva de 6 zonas: Launchpad, Identidad, Experiencia, Flujo de Caja, Propiedad y Horizonte'
            : 'Interactive Inside-Out Spiral with 6 zones: Launchpad, Identity, Curate, Cashflow, Ownership, and Horizon'
        }
      >
        {/* Zone 6: Outer Ring — Horizon / Horizonte */}
        <g
          onClick={() => setActiveZone('horizon')}
          onMouseEnter={() => setActiveZone('horizon')}
          className="cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label={isEs ? 'Ver Anillo Exterior: Horizonte' : 'Inspect Outer Ring: Horizon'}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveZone('horizon');
            }
          }}
        >
          <circle
            cx="240"
            cy="230"
            r="214"
            fill={activeZone === 'horizon' ? 'rgba(200, 90, 40, 0.06)' : 'transparent'}
            stroke={activeZone === 'horizon' ? '#C85A28' : '#2B2F36'}
            strokeOpacity={activeZone === 'horizon' ? 1 : 0.45}
            strokeWidth={activeZone === 'horizon' ? '2' : '1.15'}
            strokeDasharray="6 4"
          />
          <rect x="184" y="434" width="112" height="19" fill="#F4F1EA" />
          <text
            x="240"
            y="447"
            textAnchor="middle"
            fill={activeZone === 'horizon' ? '#C85A28' : '#5A606B'}
            fontSize="10.5"
            fontWeight="600"
            letterSpacing="0.14em"
            fontFamily="IBM Plex Mono, monospace"
          >
            {isEs ? 'HORIZONTE' : 'HORIZON'}
          </text>
        </g>

        {/* Zones 5 down to 2 (drawn outer-to-inner so inner rings stay clickable on top) */}
        {[...BLOCK_RINGS].reverse().map((ring) => {
          const isSelected = activeZone === ring.id;
          const displayName = isEs ? ring.nameEs : ring.nameEn;

          return (
            <g
              key={ring.id}
              onClick={() => setActiveZone(ring.id)}
              onMouseEnter={() => setActiveZone(ring.id)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={isEs ? `Ver anillo ${displayName}` : `Inspect ${displayName} ring`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveZone(ring.id);
                }
              }}
            >
              <circle
                cx="240"
                cy="230"
                r={ring.radius}
                fill={isSelected ? 'rgba(200, 90, 40, 0.08)' : '#F4F1EA'}
                stroke={isSelected ? '#C85A28' : '#2B2F36'}
                strokeOpacity={isSelected ? 1 : 0.35}
                strokeWidth={isSelected ? 2.2 : 1.15}
              />
              <rect
                x={ring.labelX - ring.labelWidth / 2}
                y={ring.labelY - 10}
                width={ring.labelWidth}
                height="18"
                fill={isSelected ? '#2B2F36' : '#F4F1EA'}
              />
              <text
                x={ring.labelX}
                y={ring.labelY + 2.5}
                textAnchor="middle"
                fill={isSelected ? '#F4F1EA' : '#2B2F36'}
                fontSize="10"
                fontWeight="600"
                letterSpacing="0.12em"
                fontFamily="IBM Plex Mono, monospace"
              >
                {displayName}
              </text>
            </g>
          );
        })}

        {/* Subtle Architectural Inside-Out Spiral Curve */}
        <path
          d="M 240 230
             C 240 198, 286 198, 296 230
             C 308 272, 260 318, 214 316
             C 154 312, 114 252, 122 192
             C 132 118, 204 72, 284 82
             C 374 94, 424 176, 412 268
             C 402 346, 336 408, 256 426"
          fill="none"
          stroke="#2B2F36"
          strokeOpacity="0.18"
          strokeWidth="1.25"
          pointerEvents="none"
        />

        {/* Zone 1: Center — Launchpad */}
        <g
          onClick={() => setActiveZone('launchpad')}
          onMouseEnter={() => setActiveZone('launchpad')}
          className="cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label={isEs ? 'Ver Centro: Launchpad' : 'Inspect Center: Launchpad'}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveZone('launchpad');
            }
          }}
        >
          <circle
            cx="240"
            cy="230"
            r="38"
            fill={activeZone === 'launchpad' ? '#C85A28' : '#2B2F36'}
            stroke="#F4F1EA"
            strokeWidth="3.5"
          />
          <text
            x="240"
            y="227"
            textAnchor="middle"
            fill="#F4F1EA"
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="0.08em"
            fontFamily="IBM Plex Mono, monospace"
          >
            LAUNCHPAD
          </text>
          <text
            x="240"
            y="241"
            textAnchor="middle"
            fill="#E8E3D8"
            fontSize="9.5"
            fontFamily="IBM Plex Mono, monospace"
          >
            $195
          </text>
        </g>
      </svg>

      {/* Quiet Unboxed 2-Line Caption for Hovered / Clicked Ring */}
      <div className="min-h-[56px] mt-3 px-2 text-center flex flex-col items-center justify-center">
        <p className="font-mono text-[11px] text-[#C85A28] tracking-wide">{captionKicker}</p>
        <p className="text-xs sm:text-sm text-[#5A606B] leading-relaxed mt-1 max-w-md">
          {captionBody}
        </p>
      </div>
    </div>
  );
}
