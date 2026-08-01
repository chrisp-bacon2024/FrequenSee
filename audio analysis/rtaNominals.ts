/**
 * IEC 61260 nominal center frequencies and band edges for standard RTA bandwidths.
 */

export type IecBand = {
    center: number;
    lower: number;
    upper: number;
};

/** R40 preferred numbers (Hz) — used for 1/6-octave labeling. */
export const R40_NOMINALS: readonly number[] = [
    10, 11.2, 12.5, 14, 16, 18, 20, 22.4, 25, 28, 31.5, 35.5, 40, 45, 50, 56, 63, 71, 80, 90,
    100, 112, 125, 140, 160, 180, 200, 224, 250, 280, 315, 355, 400, 450, 500, 560, 630, 710, 800, 900,
    1000, 1120, 1250, 1400, 1600, 1800, 2000, 2240, 2500, 2800, 3150, 3550, 4000, 4500, 5000, 5600, 6300, 7100,
    8000, 9000, 10000, 11200, 12500, 14000, 16000, 18000, 20000,
];

/** IEC Annex E — 1/1-octave nominal centers (Hz). */
export const NOMINAL_1_OCTAVE: readonly number[] = [
    16, 31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000,
];

/** IEC Annex E — 1/3-octave nominal centers (Hz). */
export const NOMINAL_1_THIRD_OCTAVE: readonly number[] = [
    12.5, 16, 20, 25, 31.5, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000,
    1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500, 16000, 20000,
];

/** IEC 61260 1/3-octave band center and edge frequencies (Hz), 20 Hz–20 kHz. */
export const BANDS_1_THIRD_OCTAVE: readonly IecBand[] = [
    { center: 20, lower: 17.8, upper: 22.4 },
    { center: 25, lower: 22.4, upper: 28.2 },
    { center: 31.5, lower: 28.2, upper: 35.5 },
    { center: 40, lower: 35.5, upper: 44.7 },
    { center: 50, lower: 44.7, upper: 56.2 },
    { center: 63, lower: 56.2, upper: 70.8 },
    { center: 80, lower: 70.8, upper: 89.1 },
    { center: 100, lower: 89.1, upper: 112 },
    { center: 125, lower: 112, upper: 141 },
    { center: 160, lower: 141, upper: 178 },
    { center: 200, lower: 178, upper: 224 },
    { center: 250, lower: 224, upper: 282 },
    { center: 315, lower: 282, upper: 355 },
    { center: 400, lower: 355, upper: 447 },
    { center: 500, lower: 447, upper: 562 },
    { center: 630, lower: 562, upper: 708 },
    { center: 800, lower: 708, upper: 891 },
    { center: 1000, lower: 891, upper: 1122 },
    { center: 1250, lower: 1122, upper: 1413 },
    { center: 1600, lower: 1413, upper: 1778 },
    { center: 2000, lower: 1778, upper: 2239 },
    { center: 2500, lower: 2239, upper: 2818 },
    { center: 3150, lower: 2818, upper: 3548 },
    { center: 4000, lower: 3548, upper: 4467 },
    { center: 5000, lower: 4467, upper: 5623 },
    { center: 6300, lower: 5623, upper: 7079 },
    { center: 8000, lower: 7079, upper: 8913 },
    { center: 10000, lower: 8913, upper: 11220 },
    { center: 12500, lower: 11220, upper: 14130 },
    { center: 16000, lower: 14130, upper: 17780 },
    { center: 20000, lower: 17780, upper: 22390 },
];

/** IEC 61260 1/1-octave band center and edge frequencies (Hz). */
export const BANDS_1_OCTAVE: readonly IecBand[] = [
    { center: 16, lower: 11.2, upper: 22.4 },
    { center: 31.5, lower: 22.4, upper: 44.7 },
    { center: 63, lower: 44.7, upper: 89.1 },
    { center: 125, lower: 89.1, upper: 178 },
    { center: 250, lower: 178, upper: 355 },
    { center: 500, lower: 355, upper: 708 },
    { center: 1000, lower: 708, upper: 1410 },
    { center: 2000, lower: 1410, upper: 2820 },
    { center: 4000, lower: 2820, upper: 5640 },
    { center: 8000, lower: 5640, upper: 11300 },
    { center: 16000, lower: 11300, upper: 22600 },
];

/** Standard fractional-octave bandwidths exposed in RTA software (fraction of one octave). */
export const STANDARD_BANDWIDTHS = [1, 1 / 3, 1 / 6, 1 / 12, 1 / 24] as const;

/** Simplified IEC preferred rounding for nominal frequency labels. */
export function formatIecNominal(f: number): number {
    if (f < 100) return parseFloat(f.toPrecision(2));
    if (f < 1000) return parseFloat(f.toPrecision(2));
    return parseFloat(f.toPrecision(3));
}

/** Rounds band-edge frequencies to IEC-style significant figures. */
export function formatIecEdge(f: number): number {
    if (f < 100) return parseFloat(f.toPrecision(3));
    if (f < 1000) return parseFloat(f.toPrecision(3));
    return parseFloat(f.toPrecision(4));
}

export function snapNearestNominal(fc: number, nominals: readonly number[]): number {
    return nominals.reduce((best, nominal) =>
        Math.abs(Math.log10(nominal / fc)) < Math.abs(Math.log10(best / fc)) ? nominal : best
    );
}

/** Bands per octave (e.g. 1/3 → 3). Returns 0 for non-standard bandwidths. */
export function bandsPerOctave(bandwidth: number): number {
    const inverse = 1 / bandwidth;
    for (const standard of STANDARD_BANDWIDTHS) {
        if (Math.abs(inverse - 1 / standard) < 1e-6) return Math.round(inverse);
    }
    return Math.round(inverse);
}

export function iecBandEdges(center: number, bandwidth: number): { lower: number; upper: number } {
    const exp = (3 * bandwidth) / 20;
    return {
        lower: formatIecEdge(center * 10 ** (-exp)),
        upper: formatIecEdge(center * 10 ** (exp)),
    };
}

function buildBandsFromNominals(
    nominals: readonly number[],
    bandwidth: number,
    minHz: number,
    maxHz: number
): IecBand[] {
    return nominals
        .filter((center) => center >= minHz && center <= maxHz)
        .map((center) => ({
            center,
            ...iecBandEdges(center, bandwidth),
        }));
}

export function nominalCenterForBandwidth(fc: number, bandwidth: number): number {
    switch (bandsPerOctave(bandwidth)) {
        case 1:
            return snapNearestNominal(fc, NOMINAL_1_OCTAVE);
        case 3:
            return snapNearestNominal(fc, NOMINAL_1_THIRD_OCTAVE);
        case 6:
            return snapNearestNominal(fc, R40_NOMINALS);
        case 12:
            return parseFloat(fc.toPrecision(3));
        case 24:
            return parseFloat(fc.toPrecision(4));
        default:
            return snapNearestNominal(fc, R40_NOMINALS);
    }
}

/** Standard IEC band definitions for a bandwidth within `[minHz, maxHz]`. */
export function bandDefinitionsForBandwidth(
    bandwidth: number,
    minHz: number,
    maxHz: number
): IecBand[] | null {
    switch (bandsPerOctave(bandwidth)) {
        case 1:
            return BANDS_1_OCTAVE.filter(
                (band) => band.center >= minHz && band.center <= maxHz
            );
        case 3:
            return BANDS_1_THIRD_OCTAVE.filter(
                (band) => band.center >= minHz && band.center <= maxHz
            );
        case 6:
            return buildBandsFromNominals(R40_NOMINALS, bandwidth, minHz, maxHz);
        default:
            return null;
    }
}

/** @deprecated Use {@link bandDefinitionsForBandwidth}. */
export function nominalCentersForBandwidth(
    bandwidth: number,
    minHz: number,
    maxHz: number
): number[] | null {
    const bands = bandDefinitionsForBandwidth(bandwidth, minHz, maxHz);
    return bands?.map((band) => band.center) ?? null;
}
