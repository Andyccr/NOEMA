import type { Philosopher } from '../data/philosophers';
import { AXES, type Profile } from './types';

export const vectorOf = (p: Philosopher): number[] => AXES.map((a) => p.positions[a]?.value ?? 0);
export const vectorFrom = (p: Profile): number[] => AXES.map((a) => p[a]);
