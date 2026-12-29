import { Users, UserPlus, BookMarked, Star } from "lucide-react";
import type { Profile } from "../lib/github";
export const themes = [
  ["Violet", "#100e20", "#974aff", "#ecafff"],
  ["Ocean", "#041928", "#008cff", "#64faff"],
  ["Sunset", "#271022", "#fb447b", "#ffbc60"],
  ["Forest", "#061f1c", "#00a478", "#88ffb5"],
  ["Mono", "#121317", "#888995", "#ffffff"],
  ["Pearl", "#f5f5ff", "#9584fe", "#652dd7"],
];
export function Mark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.23c-3.34.72-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49.99.11-.77.42-1.3.76-1.6-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.82 1.1.82 2.22v3.3c0 .32.21.69.83.58A12 12 0 0 0 12 .5Z" />
    </svg>
  );
}
const palette: Record<string, string> = {
  TypeScript: "#479dff",
  JavaScript: "#f6dc4a",
  Python: "#53cdb7",
  Go: "#21cde4",
  CSS: "#bd83ff",
  HTML: "#ff7047",
  Rust: "#fe9975",
};
function fit(value: string, width: number, size: number) {
  let total = 0,
    result = "";
  for (const char of value) {
    total +=
      size *
      (/[^\x00-\xff]|[WM@%]/.test(char)
        ? 1
        : /[ .iljtI]/.test(char)
          ? 0.3
          : 0.62);
    if (total > width - size) return result + "…";
    result += char;
  }
  return result;
}
export function Card({
  p,
  index,
  demo,
}: {
  p: Profile;
  index: number;
  demo: boolean;
}) {
  const [theme, bg, color, highlight] = themes[index],
    light = theme === "Pearl",
    ink = light ? "#161333" : "#fff",
    muted = light ? "#504c68" : "#ccc9df";
  const stats = [p.followers, p.following, p.repos, p.stars];
  const langs = p.languages.slice(0, 4);
  const total = p.languages.reduce((sum, l) => sum + l.count, 0);
  const other = total - langs.reduce((sum, l) => sum + l.count, 0);
  if (other) langs.push({ name: "Other", count: other });
  const colors = langs.map(({ name }, i) =>
    Object.hasOwn(palette, name)
      ? palette[name]
      : ["#fe8686", "#89bdff", "#77dcb5", "#bc88ff", "#9594ac"][i],
  );
  return (
    <svg
      viewBox="0 0 760 420"
      width="760"
      height="420"
      xmlns="http://www.w3.org/2000/svg"
      fontFamily="Arial, sans-serif"
      fill={ink}
      role="img"
      aria-label={p.name + " GitHub developer card"}
    >
      <defs>
        <radialGradient id="glow">
          <stop stopColor={color} stopOpacity=".58" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wave">
          <stop stopColor={color} stopOpacity="0" />
          <stop offset=".47" stopColor={color} />
          <stop offset=".79" stopColor={highlight} />
          <stop offset="1" stopColor={color} />
        </linearGradient>
        <clipPath id="avatar">
          <circle cx="89" cy="87" r="48" />
        </clipPath>
        <clipPath id="bar">
          <rect x="40" y="338" width="680" height="9" rx="4.5" />
        </clipPath>
      </defs>
      <rect width="760" height="420" fill={bg} />
      <ellipse cx="690" cy="110" rx="343" ry="203" fill="url(#glow)" />
      <g transform="translate(75 9) scale(.91 .66)">
        {Array.from({ length: 54 }, (_, i) => (
          <path
            key={i}
            d={`M350 ${100 + i * 1.9} C480 ${-36 + i * 5},515 ${294 - i * 1.8},640 ${116 - i * 1.6} S800 ${54 + i * 5},840 80`}
            fill="none"
            stroke="url(#wave)"
            strokeWidth=".86"
            opacity={0.34 + i * 0.01}
          />
        ))}
      </g>
      <circle
        cx="89"
        cy="87"
        r="51"
        stroke={highlight}
        strokeWidth="2"
        fill={bg}
      />
      <g clipPath="url(#avatar)">
        {demo ? (
          <g transform="translate(41 39)">
            <rect width="96" height="96" fill="#c2afff" />
            <path fill="#362270" d="M10 99Q13 73 47 71T87 99" />
            <path fill="#ffbc92" d="M38 60H57V79Q48 89 38 79Z" />
            <rect x="23" y="20" width="50" height="51" rx="20" fill="#ffcb9e" />
            <path
              fill="#221934"
              d="M21 50Q6 25 22 18Q23 6 40 10Q48 0 60 10Q82 9 75 46L64 28Q47 40 29 32Z"
            />
            <g stroke="#221934" strokeWidth="3" fill="none">
              <circle cx="36" cy="46" r="10" />
              <circle cx="60" cy="46" r="10" />
              <path d="M46 46H50M43 60Q48 65 54 60" />
            </g>
            <circle cx="36" cy="46" r="2" fill="#221934" />
            <circle cx="60" cy="46" r="2" fill="#221934" />
          </g>
        ) : p.avatar ? (
          <image
            href={p.avatar}
            x="41"
            y="39"
            width="96"
            height="96"
            preserveAspectRatio="xMidYMid slice"
          />
        ) : (
          <>
            <circle cx="89" cy="87" r="48" fill={color} />
            <text x="89" y="102" fontSize="44" textAnchor="middle">
              {p.login[0].toUpperCase()}
            </text>
          </>
        )}
      </g>
      <text x="164" y="83" fontSize="34" fontWeight="700">
        {fit(p.name, 340, 34)}
      </text>
      <text x="164" y="114" fontSize="19" fill={highlight}>
        @{fit(p.login, 326, 19)}
      </text>
      <g transform="translate(681 91) scale(1.54)" color={ink}>
        <Mark />
      </g>
      <text x="40" y="177" fontSize="19" fill={muted}>
        {fit(p.bio, 680, 19)}
      </text>
      <path
        d="M40 204H720M40 306H720M205 230V280M380 230V280M555 230V280"
        stroke={ink}
        opacity=".15"
      />
      {stats.map((n, i) => {
        const Icon = [Users, UserPlus, BookMarked, Star][i];
        return (
          <g key={i} transform={`translate(${[40, 233, 408, 583][i]} 0)`}>
            <Icon y={228} size={21} color={highlight} />
            <text x="30" y="245" fill={muted} fontSize="17">
              {["Followers", "Following", "Public repos", "Total stars"][i]}
            </text>
            <text y="282" fontSize="29" fontWeight="bold">
              {n > 9999999
                ? new Intl.NumberFormat("en", { notation: "compact" }).format(n)
                : n.toLocaleString("en-US")}
            </text>
          </g>
        );
      })}
      {!total && (
        <text x="40" y="365" fill={muted} fontSize="18">
          No language data available
        </text>
      )}
      {langs.map((l, i) => {
        const x =
          40 +
          (680 * langs.slice(0, i).reduce((s, a) => s + a.count, 0)) / total;
        const space = 680 / langs.length;
        return (
          <g key={i}>
            <title>{`${l.name} · ${l.count} repositories`}</title>
            <rect
              clipPath="url(#bar)"
              x={x}
              y="338"
              width={(680 * l.count) / total}
              height="9"
              fill={colors[i]}
              stroke={bg}
              strokeWidth="1"
            />
            <circle cx={45 + i * space} cy="376" r="6" fill={colors[i]} />
            <text x={59 + i * space} y="382" fontSize="17" fill={muted}>
              {fit(l.name, space - 16, 17)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
