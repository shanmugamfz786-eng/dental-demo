export interface FdiTooth {
  number: string;
  quadrant: 1 | 2 | 3 | 4;
  name: string;
}

const TOOTH_NAMES: Record<string, string> = {
  "1": "Central Incisor",
  "2": "Lateral Incisor",
  "3": "Canine",
  "4": "First Premolar",
  "5": "Second Premolar",
  "6": "First Molar",
  "7": "Second Molar",
  "8": "Third Molar",
};

const QUADRANT_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: "Upper Right",
  2: "Upper Left",
  3: "Lower Left",
  4: "Lower Right",
};

function makeTooth(quadrant: 1 | 2 | 3 | 4, position: number): FdiTooth {
  const num = `${quadrant}${position}`;
  return {
    number: num,
    quadrant,
    name: `${QUADRANT_LABELS[quadrant]} ${TOOTH_NAMES[String(position)]}`,
  };
}

export const UPPER_RIGHT_TEETH: FdiTooth[] = [8, 7, 6, 5, 4, 3, 2, 1].map((p) =>
  makeTooth(1, p)
);
export const UPPER_LEFT_TEETH: FdiTooth[] = [1, 2, 3, 4, 5, 6, 7, 8].map((p) =>
  makeTooth(2, p)
);
export const LOWER_RIGHT_TEETH: FdiTooth[] = [8, 7, 6, 5, 4, 3, 2, 1].map((p) =>
  makeTooth(4, p)
);
export const LOWER_LEFT_TEETH: FdiTooth[] = [1, 2, 3, 4, 5, 6, 7, 8].map((p) =>
  makeTooth(3, p)
);

export const ALL_FDI_TEETH: FdiTooth[] = [
  ...UPPER_RIGHT_TEETH,
  ...UPPER_LEFT_TEETH,
  ...LOWER_RIGHT_TEETH,
  ...LOWER_LEFT_TEETH,
];

export function getFdiToothName(toothNumber: string): string {
  const match = ALL_FDI_TEETH.find((t) => t.number === toothNumber);
  return match ? match.name : `Tooth ${toothNumber}`;
}
