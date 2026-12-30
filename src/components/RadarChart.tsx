import { AREAS } from "@/lib/questions";
import { formatScore } from "@/lib/levels";
import type { AreaScore } from "@/lib/types";

const SIZE = 360;
const CENTER = SIZE / 2;
const RADIUS = 112;

function point(index: number, value: number, max = 5) {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / AREAS.length;
  const radius = (value / max) * RADIUS;
  return {
    x: CENTER + radius * Math.cos(angle),
    y: CENTER + radius * Math.sin(angle),
  };
}

function ringPoints(level: number) {
  return AREAS.map((_, index) => {
    const { x, y } = point(index, level);
    return `${x},${y}`;
  }).join(" ");
}

export function RadarChart({ areas }: { areas: AreaScore[] }) {
  const byId = Object.fromEntries(areas.map((area) => [area.areaId, area]));
  const values = AREAS.map((area) => byId[area.id]?.displayScore ?? 1);
  const polygon = values
    .map((value, index) => {
      const { x, y } = point(index, value);
      return `${x},${y}`;
    })
    .join(" ");

  const description = AREAS.map((area) => {
    const score = byId[area.id];
    return `${area.name}: ${formatScore(score?.displayScore ?? 0)}`;
  }).join(". ");

  return (
    <figure className="radar-wrap">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-labelledby="radar-title radar-desc"
      >
        <title id="radar-title">Maturity by area, scale 1 to 5</title>
        <desc id="radar-desc">{description}</desc>
        {[1, 2, 3, 4, 5].map((level) => (
          <polygon
            key={level}
            points={ringPoints(level)}
            fill="none"
            stroke="var(--slate)"
            strokeOpacity={level === 5 ? 0.9 : 0.55}
          />
        ))}
        {AREAS.map((area, index) => {
          const end = point(index, 5);
          const label = point(index, 6.15);
          return (
            <g key={area.id}>
              <line
                x1={CENTER}
                y1={CENTER}
                x2={end.x}
                y2={end.y}
                stroke="var(--slate)"
                strokeOpacity="0.7"
              />
              <text
                x={label.x}
                y={label.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="var(--ink)"
                fontSize="12"
                fontWeight="700"
              >
                {area.shortName}
              </text>
            </g>
          );
        })}
        <polygon
          points={polygon}
          fill="var(--ink)"
          fillOpacity="0.15"
          stroke="var(--ink)"
          strokeWidth="2"
        />
        {values.map((value, index) => {
          const { x, y } = point(index, value);
          return (
            <circle
              key={AREAS[index].id}
              cx={x}
              cy={y}
              r="4"
              fill="var(--sun)"
              stroke="var(--ink)"
              strokeWidth="1"
            />
          );
        })}
      </svg>
      <figcaption className="muted">
        Radar chart of the six area scores. The same values are listed in the
        cards below.
      </figcaption>
    </figure>
  );
}
