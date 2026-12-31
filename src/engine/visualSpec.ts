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
