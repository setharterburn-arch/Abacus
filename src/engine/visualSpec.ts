export type VisualSpec =
  | { kind: 'count'; n: number; shape: 'circle' | 'square' | 'star' }
  | { kind: 'tenframe'; n: number }
  | { kind: 'baseten'; hundreds?: number; tens: number; ones: number }
  | { kind: 'shape'; name: string }
  | { kind: 'clock'; hour: number; minute: number }
  | { kind: 'coins'; coins: Array<'penny' | 'nickel' | 'dime' | 'quarter'> }
  | { kind: 'numberline'; min: number; max: number; mark: number }
  | { kind: 'bars'; labels: string[]; values: number[] }
  | { kind: 'pictograph'; label: string; count: number }
  | { kind: 'fraction'; n: number; d: number }
  | { kind: 'array'; rows: number; cols: number }
  | { kind: 'coordinate'; x: number; y: number; max?: number }
  | { kind: 'angle'; deg: number }
  | { kind: 'compare'; left: number; right: number };

/** Captions describe the figure only. They must not state the answer. */
export function visualCaption(spec: VisualSpec): string {
  switch (spec.kind) {
    case 'count':
      return 'Objects to count';
    case 'tenframe':
      return 'Ten frame';
    case 'baseten':
      return 'Base-ten blocks';
    case 'shape':
      return 'Shape';
    case 'clock':
      return 'Clock';
    case 'coins':
      return 'Coins';
    case 'numberline':
      return 'Number line';
    case 'bars':
      return 'Bar graph';
    case 'pictograph':
      return 'Picture graph';
    case 'fraction':
      return 'Fraction model';
    case 'array':
      return 'Array';
    case 'coordinate':
      return 'Coordinate plane';
    case 'angle':
      return 'Angle';
    case 'compare':
      return 'Two groups to compare';
  }
}
