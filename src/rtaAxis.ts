/**
 * Standard RTA frequency axis ticks (20 Hz–20 kHz log scale).
 */

import { bandDefinitionsForBandwidth } from "../audio analysis/rtaNominals";

export const RTA_AXIS_MIN_HZ = 20;
export const RTA_AXIS_MAX_HZ = 20000;

export function formatFrequencyAxis(freq: number): string {
    if (freq >= 1000) {
        if (freq >= 10000) return `${Math.round(freq / 1000)}k`;
        const k = freq / 1000;
        const text = k.toFixed(2).replace(/\.?0+$/, "");
        return `${text}k`;
    }

    // Trim float32 / geometric-center noise (e.g. 22.399999618530273 → "22.4")
    const rounded = Math.round(freq * 100) / 100;
    return String(rounded);
}

/** All IEC nominal center frequencies for a bandwidth (20 Hz–20 kHz). */
export function rtaAxisTickFrequencies(bandwidth: number): number[] {
    const bands = bandDefinitionsForBandwidth(
        bandwidth,
        RTA_AXIS_MIN_HZ,
        RTA_AXIS_MAX_HZ
    );

    if (bands && bands.length > 0) {
        return bands.map((band) => band.center);
    }

    return defaultAxisTicks();
}

/** Drop tick labels closer than minGapPx apart (always keeps first and last). */
export function filterAxisTicksForWidth(
    ticks: number[],
    xScale: (freq: number) => number,
    minGapPx = 42
): number[] {
    if (ticks.length <= 2) return [...ticks];

    const filtered: number[] = [ticks[0]];

    for (let i = 1; i < ticks.length - 1; i++) {
        const freq = ticks[i];
        if (xScale(freq) - xScale(filtered[filtered.length - 1]) >= minGapPx) {
            filtered.push(freq);
        }
    }

    const last = ticks[ticks.length - 1];
    if (filtered[filtered.length - 1] !== last) {
        if (xScale(last) - xScale(filtered[filtered.length - 1]) < minGapPx) {
            filtered[filtered.length - 1] = last;
        } else {
            filtered.push(last);
        }
    }

    return filtered;
}

function defaultAxisTicks(): number[] {
    return [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
}

export function rtaLogFrequencyScale(
    freq: number,
    plotLeft: number,
    plotWidth: number
): number {
    const logMin = Math.log10(RTA_AXIS_MIN_HZ);
    const logMax = Math.log10(RTA_AXIS_MAX_HZ);
    return plotLeft + ((Math.log10(freq) - logMin) / (logMax - logMin)) * plotWidth;
}

export function rtaLogFrequencyScaleY(
    freq: number,
    plotTop: number,
    plotHeight: number
): number {
    const logMin = Math.log10(RTA_AXIS_MIN_HZ);
    const logMax = Math.log10(RTA_AXIS_MAX_HZ);
    return plotTop + (1 - (Math.log10(freq) - logMin) / (logMax - logMin)) * plotHeight;
}
