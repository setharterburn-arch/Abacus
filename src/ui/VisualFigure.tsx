import type { VisualSpec } from '../engine/visualSpec';
import styles from './visual.module.css';

function labelFor(spec: VisualSpec): string {
  switch (spec.kind) {
    case 'count':
      return `${spec.n} ${spec.shape}s to count`;
    case 'tenframe':
      return `Ten frame showing ${spec.n}`;
    case 'baseten':
      return `Base-ten blocks: ${spec.hundreds ?? 0} hundreds, ${spec.tens} tens, ${spec.ones} ones`;
    case 'shape':
      return `A ${spec.name}`;
    case 'clock':
      return `Clock showing ${spec.hour}:${String(spec.minute).padStart(2, '0')}`;
    case 'coins':
      return `Coins: ${spec.coins.join(', ')}`;
    case 'numberline':
      return `Number line from ${spec.min} to ${spec.max} with a mark at ${spec.mark}`;
    case 'bars':
      return `Bar graph of ${spec.labels.join(', ')}`;
    case 'pictograph':
      return `Picture graph with ${spec.count} ${spec.label}`;
    case 'fraction':
      return `Fraction model showing ${spec.n} of ${spec.d} equal parts`;
    case 'array':
      return `Array with ${spec.rows} rows and ${spec.cols} columns`;
    case 'coordinate':
      return `Coordinate plane with a point at (${spec.x}, ${spec.y})`;
    case 'angle':
      return `Angle measuring ${spec.deg} degrees`;
    case 'compare':
      return `Two groups: ${spec.left} and ${spec.right}`;
  }
}

function CountSvg({ n, shape }: { n: number; shape: 'circle' | 'square' | 'star' }) {
  const cols = Math.min(5, Math.max(1, n));
  return (
    <svg viewBox={`0 0 ${cols * 36} ${Math.ceil(n / cols) * 36}`} className={styles.svg}>
      {Array.from({ length: n }, (_, i) => {
        const x = (i % cols) * 36 + 18;
        const y = Math.floor(i / cols) * 36 + 18;
        if (shape === 'square') return <rect key={i} x={x - 10} y={y - 10} width="20" height="20" rx="3" fill="#b45309" />;
        if (shape === 'star') {
          const pts = Array.from({ length: 5 }, (_, p) => {
            const a = (-90 + p * 72) * Math.PI / 180;
            const b = (-90 + p * 72 + 36) * Math.PI / 180;
            return `${x + Math.cos(a) * 11},${y + Math.sin(a) * 11} ${x + Math.cos(b) * 5},${y + Math.sin(b) * 5}`;
          }).join(' ');
          return <polygon key={i} points={pts} fill="#047857" />;
        }
        return <circle key={i} cx={x} cy={y} r="11" fill="#b45309" />;
      })}
    </svg>
  );
}

function TenFrame({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 220 92" className={styles.svg}>
      {Array.from({ length: 10 }, (_, i) => {
        const x = (i % 5) * 42 + 6;
        const y = Math.floor(i / 5) * 42 + 6;
        return (
          <g key={i}>
            <rect x={x} y={y} width="38" height="38" fill="#fffbeb" stroke="#2b2622" strokeWidth="2" />
            {i < n ? <circle cx={x + 19} cy={y + 19} r="12" fill="#b45309" /> : null}
          </g>
        );
      })}
    </svg>
  );
}

function BaseTen({ hundreds = 0, tens, ones }: { hundreds?: number; tens: number; ones: number }) {
  const width = 40 + hundreds * 46 + tens * 18 + Math.max(ones, 1) * 16;
  return (
    <svg viewBox={`0 0 ${Math.max(width, 180)} 120`} className={styles.svg}>
      {Array.from({ length: hundreds }, (_, i) => (
        <rect key={`h${i}`} x={8 + i * 46} y={16} width="40" height="40" fill="#f3eadb" stroke="#2b2622" />
      ))}
      {Array.from({ length: tens }, (_, i) => (
        <rect key={`t${i}`} x={8 + hundreds * 46 + i * 16} y={16} width="12" height="88" fill="#b45309" stroke="#2b2622" />
      ))}
      {Array.from({ length: ones }, (_, i) => (
        <rect key={`o${i}`} x={16 + hundreds * 46 + tens * 16 + (i % 5) * 16} y={16 + Math.floor(i / 5) * 16} width="12" height="12" fill="#047857" stroke="#2b2622" />
      ))}
    </svg>
  );
}

function ShapeSvg({ name }: { name: string }) {
  const common = { fill: '#f3eadb', stroke: '#2b2622', strokeWidth: 3 };
  return (
    <svg viewBox="0 0 160 140" className={styles.svg}>
      {name === 'circle' && <circle cx="80" cy="70" r="48" {...common} />}
      {name === 'square' && <rect x="32" y="22" width="96" height="96" {...common} />}
      {name === 'rectangle' && <rect x="22" y="38" width="116" height="64" {...common} />}
      {name === 'triangle' && <polygon points="80,18 140,118 20,118" {...common} />}
      {name === 'hexagon' && <polygon points="50,22 110,22 140,70 110,118 50,118 20,70" {...common} />}
      {name === 'cube' && (
        <g fill="#f3eadb" stroke="#2b2622" strokeWidth="3">
          <polygon points="40,50 90,30 140,50 90,70" />
          <polygon points="40,50 90,70 90,120 40,100" />
          <polygon points="90,70 140,50 140,100 90,120" />
        </g>
      )}
      {name === 'sphere' && <circle cx="80" cy="70" r="46" fill="#f3eadb" stroke="#2b2622" strokeWidth="3" />}
      {name === 'cone' && <polygon points="80,18 130,118 30,118" fill="#f3eadb" stroke="#2b2622" strokeWidth="3" />}
      {name === 'cylinder' && (
        <g fill="#f3eadb" stroke="#2b2622" strokeWidth="3">
          <ellipse cx="80" cy="36" rx="40" ry="14" />
          <rect x="40" y="36" width="80" height="68" />
          <ellipse cx="80" cy="104" rx="40" ry="14" />
        </g>
      )}
    </svg>
  );
}

function ClockSvg({ hour, minute }: { hour: number; minute: number }) {
  const minAngle = minute * 6 - 90;
  const hourAngle = ((hour % 12) + minute / 60) * 30 - 90;
  const rad = (deg: number) => (deg * Math.PI) / 180;
  return (
    <svg viewBox="0 0 160 160" className={styles.svg}>
      <circle cx="80" cy="80" r="70" fill="#fffbeb" stroke="#2b2622" strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = rad(i * 30 - 90);
        return <text key={i} x={80 + Math.cos(a) * 54} y={84 + Math.sin(a) * 54} textAnchor="middle" fontSize="12">{i === 0 ? 12 : i}</text>;
      })}
      <line x1="80" y1="80" x2={80 + Math.cos(rad(hourAngle)) * 32} y2={80 + Math.sin(rad(hourAngle)) * 32} stroke="#2b2622" strokeWidth="4" />
      <line x1="80" y1="80" x2={80 + Math.cos(rad(minAngle)) * 48} y2={80 + Math.sin(rad(minAngle)) * 48} stroke="#b45309" strokeWidth="3" />
    </svg>
  );
}

function CoinsSvg({ coins }: { coins: Array<'penny' | 'nickel' | 'dime' | 'quarter'> }) {
  const fill: Record<string, string> = { penny: '#b45309', nickel: '#a8a29e', dime: '#d6d3d1', quarter: '#78716c' };
  return (
    <svg viewBox={`0 0 ${Math.max(coins.length * 52, 80)} 64`} className={styles.svg}>
      {coins.map((coin, i) => (
        <g key={`${coin}-${i}`}>
          <circle cx={28 + i * 52} cy="32" r={coin === 'dime' ? 16 : coin === 'nickel' ? 20 : 22} fill={fill[coin]} stroke="#2b2622" />
          <text x={28 + i * 52} y="36" textAnchor="middle" fontSize="9" fill="#fffbeb">{coin[0].toUpperCase()}</text>
        </g>
      ))}
    </svg>
  );
}

function NumberLine({ min, max, mark }: { min: number; max: number; mark: number }) {
  const span = Math.max(1, max - min);
  const x = 16 + ((mark - min) / span) * 248;
  return (
    <svg viewBox="0 0 280 56" className={styles.svg}>
      <line x1="16" y1="28" x2="264" y2="28" stroke="#2b2622" strokeWidth="3" />
      <text x="16" y="50" fontSize="12">{min}</text>
      <text x="250" y="50" fontSize="12">{max}</text>
      <circle cx={x} cy="28" r="7" fill="#b45309" />
    </svg>
  );
}

function Bars({ labels, values }: { labels: string[]; values: number[] }) {
  const max = Math.max(...values, 1);
  return (
    <svg viewBox="0 0 280 160" className={styles.svg}>
      {values.map((value, i) => {
        const h = (value / max) * 110;
        const x = 24 + i * 60;
        return (
          <g key={labels[i]}>
            <rect x={x} y={130 - h} width="36" height={h} fill="#b45309" />
            <text x={x + 18} y="148" textAnchor="middle" fontSize="11">{labels[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function VisualFigure({ spec }: { spec: VisualSpec }) {
  const label = labelFor(spec);
  return (
    <figure className={styles.figure} aria-label={label}>
      {spec.kind === 'count' && <CountSvg n={spec.n} shape={spec.shape} />}
      {spec.kind === 'tenframe' && <TenFrame n={spec.n} />}
      {spec.kind === 'baseten' && <BaseTen hundreds={spec.hundreds} tens={spec.tens} ones={spec.ones} />}
      {spec.kind === 'shape' && <ShapeSvg name={spec.name} />}
      {spec.kind === 'clock' && <ClockSvg hour={spec.hour} minute={spec.minute} />}
      {spec.kind === 'coins' && <CoinsSvg coins={spec.coins} />}
      {spec.kind === 'numberline' && <NumberLine min={spec.min} max={spec.max} mark={spec.mark} />}
      {spec.kind === 'bars' && <Bars labels={spec.labels} values={spec.values} />}
      {spec.kind === 'pictograph' && <CountSvg n={spec.count} shape="circle" />}
      {spec.kind === 'fraction' && (
        <svg viewBox="0 0 160 160" className={styles.svg}>
          {Array.from({ length: spec.d }, (_, i) => {
            const a0 = (i / spec.d) * Math.PI * 2 - Math.PI / 2;
            const a1 = ((i + 1) / spec.d) * Math.PI * 2 - Math.PI / 2;
            const x0 = 80 + Math.cos(a0) * 60;
            const y0 = 80 + Math.sin(a0) * 60;
            const x1 = 80 + Math.cos(a1) * 60;
            const y1 = 80 + Math.sin(a1) * 60;
            return <path key={i} d={`M80 80 L${x0} ${y0} A60 60 0 0 1 ${x1} ${y1} Z`} fill={i < spec.n ? '#b45309' : '#fffbeb'} stroke="#2b2622" />;
          })}
        </svg>
      )}
      {spec.kind === 'array' && (
        <svg viewBox={`0 0 ${spec.cols * 28 + 8} ${spec.rows * 28 + 8}`} className={styles.svg}>
          {Array.from({ length: spec.rows * spec.cols }, (_, i) => (
            <rect key={i} x={(i % spec.cols) * 28 + 6} y={Math.floor(i / spec.cols) * 28 + 6} width="20" height="20" rx="3" fill="#047857" />
          ))}
        </svg>
      )}
      {spec.kind === 'coordinate' && (
        <svg viewBox="0 0 180 180" className={styles.svg}>
          <line x1="20" y1="160" x2="170" y2="160" stroke="#2b2622" />
          <line x1="20" y1="160" x2="20" y2="10" stroke="#2b2622" />
          <circle cx={20 + spec.x * 16} cy={160 - spec.y * 16} r="5" fill="#b45309" />
        </svg>
      )}
      {spec.kind === 'angle' && (
        <svg viewBox="0 0 180 120" className={styles.svg}>
          <line x1="20" y1="100" x2="160" y2="100" stroke="#2b2622" strokeWidth="3" />
          <line
            x1="20"
            y1="100"
            x2={20 + Math.cos((-spec.deg * Math.PI) / 180) * 110}
            y2={100 + Math.sin((-spec.deg * Math.PI) / 180) * 110}
            stroke="#b45309"
            strokeWidth="3"
          />
        </svg>
      )}
      {spec.kind === 'compare' && (
        <div className={styles.compare}>
          <CountSvg n={spec.left} shape="circle" />
          <CountSvg n={spec.right} shape="square" />
        </div>
      )}
      <figcaption className={styles.caption}>{label}</figcaption>
    </figure>
  );
}
