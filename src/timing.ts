export const secondsLeft = (end: number, now: number) => Math.max(0, Math.ceil((end - now) / 1000));

export const sectionBufferSeconds = (skill: string) => skill === 'r' || skill === 'w' ? 120 : 0;

export const sectionEndTime = (sec: { k: string; min: number }, now: number) =>
  sec.min ? now + sec.min * 60000 + sectionBufferSeconds(sec.k) * 1000 : 0;

export const displayedSectionLeft = (end: number, skill: string, now: number) =>
  Math.max(0, secondsLeft(end, now) - sectionBufferSeconds(skill));
