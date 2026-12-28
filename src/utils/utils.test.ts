import { describe, expect, it } from 'vitest';
import { parseStored } from '../hooks/useStoredState';
import { formatTime, secondsLeft } from './timer';

describe('timer', () => {
  it('shows minutes and seconds with two digits', () => {
    expect(formatTime(25 * 60)).toBe('25:00');
    expect(formatTime(61)).toBe('01:01');
    expect(formatTime(0)).toBe('00:00');
  });

  it('follows the clock and never goes below zero', () => {
    expect(secondsLeft(10_000, 0)).toBe(10);
    expect(secondsLeft(10_000, 9_001)).toBe(1);
    expect(secondsLeft(10_000, 60_000)).toBe(0);
  });
});

describe('stored data', () => {
  const isList = (v: unknown): v is number[] => Array.isArray(v);
  it('falls back when nothing usable is stored', () => {
    expect(parseStored(null, [1], isList)).toEqual([1]);
    expect(parseStored('{broken', [1], isList)).toEqual([1]);
    expect(parseStored('{"a":1}', [1], isList)).toEqual([1]);
    expect(parseStored('[2,3]', [1], isList)).toEqual([2, 3]);
  });
});
