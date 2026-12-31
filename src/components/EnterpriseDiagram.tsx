const FLOW = [
  { title: "Person", detail: "" },
  { title: "Sign-in & roles", detail: "Entra ID" },
  { title: "Assessment app", detail: "" },
  { title: "Human approval", detail: "Logic Apps or Functions" },
  { title: "Saved record & audit trail", detail: "Azure SQL or Postgres" },
];

const SUPPORT = [
  { title: "No stored passwords", detail: "Managed Identity + Key Vault" },
  { title: "AI help, optional", detail: "Azure OpenAI or Foundry" },
  { title: "Logging", detail: "Monitor + Application Insights" },
];

const TITLE = "Generic enterprise flow for the AI maturity assessment";
const DESCRIPTION =
  "A person signs in, the assessment app uses managed services, and a person approves the result. Dashed lines join the app to stored passwords, optional AI help, and logging.";

function FlowBox({
  x,
  y,
  width,
  height,
  title,
  detail,
  titleLines,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  detail: string;
  titleLines?: string[];
}) {
  const lines = titleLines ?? [title];
  const block = lines.length + (detail ? 1 : 0);
  const startY = y + height / 2 - ((block - 1) * 18) / 2 + 5;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill="#FFFFFF" stroke="#0F1B2D" strokeWidth="1.5" />
      <rect x={x} y={y} width={width} height="3" fill="#F5B700" />
      {lines.map((line, index) => (
        <text
          key={line}
          x={x + width / 2}
          y={startY + index * 18}
          textAnchor="middle"
          fill="#0F1B2D"
          fontSize="15"
          fontWeight="700"
        >
          {line}
        </text>
      ))}
      {detail ? (
        <text
          x={x + width / 2}
          y={startY + lines.length * 18}
          textAnchor="middle"
          fill="#5D6574"
          fontSize="13"
        >
          {detail}
        </text>
      ) : null}
    </g>
  );
}

function SupportBus({
  appX,
  appBottom,
  busY,
  drops,
}: {
  appX: number;
  appBottom: number;
  busY: number;
  drops: { x: number; y: number }[];
}) {
  const left = Math.min(...drops.map((drop) => drop.x));
  const right = Math.max(...drops.map((drop) => drop.x));
  return (
    <g fill="none" stroke="#6B7280" strokeWidth="2" strokeDasharray="6 5">
      <line x1={appX} y1={appBottom} x2={appX} y2={busY} />
      <line x1={left} y1={busY} x2={right} y2={busY} />
      {drops.map((drop) => (
        <line key={drop.x} x1={drop.x} y1={busY} x2={drop.x} y2={drop.y} />
      ))}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const horizontal = y1 === y2;
  const tip = horizontal
    ? `${x2},${y2} ${x2 - 8},${y2 - 5} ${x2 - 8},${y2 + 5}`
    : `${x2},${y2} ${x2 - 5},${y2 - 8} ${x2 + 5},${y2 - 8}`;
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={horizontal ? x2 - 8 : x2}
        y2={horizontal ? y2 : y2 - 8}
        stroke="#0F1B2D"
        strokeWidth="2"
      />
      <polygon points={tip} fill="#0F1B2D" />
    </g>
  );
}

export function EnterpriseDiagram() {
  const wideBoxes = FLOW.map((step, index) => ({
    ...step,
    x: 16 + index * 216,
    y: 20,
    width: 188,
    height: 88,
  }));
  const app = wideBoxes[2];
  const supportWide = SUPPORT.map((step, index) => ({
    ...step,
    x: 70 + index * 340,
    y: 258,
    width: 280,
    height: 78,
  }));

  const narrowBoxes = FLOW.map((step, index) => ({
    ...step,
    x: 36,
    y: 16 + index * 108,
    width: 288,
    height: 72,
  }));
  const narrowApp = narrowBoxes[2];
  const supportNarrow = SUPPORT.map((step, index) => ({
    ...step,
    x: 36,
    y: 580 + index * 100,
    width: 288,
    height: 72,
  }));

  return (
    <figure className="enterprise-figure">
      <svg
        className="enterprise-diagram-wide"
        viewBox="0 0 1100 360"
        role="img"
        aria-labelledby="enterprise-diagram-title enterprise-diagram-desc"
      >
        <title id="enterprise-diagram-title">{TITLE}</title>
        <desc id="enterprise-diagram-desc">{DESCRIPTION}</desc>
        {wideBoxes.map((box, index) => (
          <g key={box.title}>
            <FlowBox
              {...box}
              titleLines={
                box.title === "Saved record & audit trail"
                  ? ["Saved record", "& audit trail"]
                  : undefined
              }
            />
            {index < wideBoxes.length - 1 ? (
              <Arrow
                x1={box.x + box.width}
                y1={box.y + box.height / 2}
                x2={wideBoxes[index + 1].x}
                y2={box.y + box.height / 2}
              />
            ) : null}
          </g>
        ))}
        <SupportBus
          appX={app.x + app.width / 2}
          appBottom={app.y + app.height}
          busY={188}
          drops={supportWide.map((box) => ({ x: box.x + box.width / 2, y: box.y }))}
        />
        {supportWide.map((box) => (
          <FlowBox key={box.title} {...box} />
        ))}
      </svg>

      <svg
        className="enterprise-diagram-narrow"
        viewBox="0 0 360 900"
        role="img"
        aria-labelledby="enterprise-diagram-title-narrow enterprise-diagram-desc-narrow"
      >
        <title id="enterprise-diagram-title-narrow">{TITLE}</title>
        <desc id="enterprise-diagram-desc-narrow">{DESCRIPTION}</desc>
        {narrowBoxes.map((box, index) => (
          <g key={box.title}>
            <FlowBox {...box} />
            {index < narrowBoxes.length - 1 ? (
              <Arrow
                x1={box.x + box.width / 2}
                y1={box.y + box.height}
                x2={box.x + box.width / 2}
                y2={narrowBoxes[index + 1].y}
              />
            ) : null}
          </g>
        ))}
        <polyline
          points={`${narrowApp.x},${narrowApp.y + narrowApp.height / 2} 16,${narrowApp.y + narrowApp.height / 2} 16,${supportNarrow[0].y - 18} ${supportNarrow[0].x + supportNarrow[0].width / 2},${supportNarrow[0].y - 18}`}
          fill="none"
          stroke="#6B7280"
          strokeWidth="2"
          strokeDasharray="6 5"
        />
        {supportNarrow.map((box, index) => (
          <g key={box.title}>
            <line
              x1={box.x + box.width / 2}
              y1={index === 0 ? box.y - 18 : supportNarrow[index - 1].y + supportNarrow[index - 1].height}
              x2={box.x + box.width / 2}
              y2={box.y}
              stroke="#6B7280"
              strokeWidth="2"
              strokeDasharray="6 5"
            />
            <FlowBox {...box} />
          </g>
        ))}
      </svg>

      <figcaption className="muted">
        A person signs in, the app uses managed services, and a person approves the result. Logging
        records what happened.
      </figcaption>
    </figure>
  );
}
