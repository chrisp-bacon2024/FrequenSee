/**
 * Canvas waterfall spectrogram from RTA band frames over time.
 *
 * @module spectrogramChart
 */

import type { Weighting } from "../audio analysis/dsp";
import {
    filterAxisTicksForWidth,
    formatFrequencyAxis,
    RTA_AXIS_MAX_HZ,
    RTA_AXIS_MIN_HZ,
    rtaAxisTickFrequencies,
    rtaLogFrequencyScaleY,
} from "./rtaAxis";
import { ink, insetInk, SPECTROGRAM_STYLE } from "./ink";

const DB_MIN = -100;
const DB_MAX = 0;

export type SpectrogramDataSource = {
    getFrameCount(): number;
    bandFrequencies: readonly number[];
    getLevelDbfs(frameIndex: number, bandIndex: number, weighting: Weighting): number;
};

export type SpectrogramChartOptions = {
    title: string;
    weighting: Weighting;
    bandwidth: number;
    playheadSec: number;
    durationSec: number;
};

function levelToRgb(levelDb: number, freqNorm: number): [number, number, number] {
    const t = Math.max(0, Math.min(1, (levelDb - DB_MIN) / (DB_MAX - DB_MIN)));
    const hue = 210 - freqNorm * 50;
    // Dark plot: louder is brighter. Light plot: louder is deeper, from a
    // pale tint near silence to a strong colour at full scale.
    const sat = SPECTROGRAM_STYLE === "dark" ? 75 : 80;
    const light = SPECTROGRAM_STYLE === "dark" ? 12 + t * 46 : 96 - t * 60;
    const h = (hue / 360) * 6;
    const c = (1 - Math.abs(2 * (light / 100) - 1)) * (sat / 100);
    const x = c * (1 - Math.abs((h % 2) - 1));
    const m = light / 100 - c / 2;

    let r = 0;
    let g = 0;
    let b = 0;
    if (h < 1) {
        r = c;
        g = x;
    } else if (h < 2) {
        r = x;
        g = c;
    } else if (h < 3) {
        g = c;
        b = x;
    } else if (h < 4) {
        g = x;
        b = c;
    } else if (h < 5) {
        r = x;
        b = c;
    } else {
        r = c;
        b = x;
    }

    return [
        Math.round((r + m) * 255),
        Math.round((g + m) * 255),
        Math.round((b + m) * 255),
    ];
}

export class SpectrogramChart {
    constructor(private canvas: HTMLCanvasElement) {}

    draw(source: SpectrogramDataSource, options: SpectrogramChartOptions): void {
        const ctx = this.canvas.getContext("2d");
        const frameCount = source.getFrameCount();
        const bandFrequencies = source.bandFrequencies;
        if (!ctx || frameCount === 0 || bandFrequencies.length === 0) return;

        const dpr = window.devicePixelRatio || 1;
        const cssWidth = this.canvas.clientWidth || this.canvas.width;
        const cssHeight = this.canvas.clientHeight || this.canvas.height;

        this.canvas.width = Math.floor(cssWidth * dpr);
        this.canvas.height = Math.floor(cssHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const width = cssWidth;
        const height = cssHeight;
        const pad = { top: 36, right: 24, bottom: 64, left: 56 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;
        const plotBottom = pad.top + plotH;
        const logMin = Math.log10(RTA_AXIS_MIN_HZ);
        const logMax = Math.log10(RTA_AXIS_MAX_HZ);

        const yForFreq = (freq: number) => rtaLogFrequencyScaleY(freq, pad.top, plotH);

        const numBands = bandFrequencies.length;
        const bandBounds: { yTop: number; yBottom: number; freqNorm: number }[] = [];
        for (let i = 0; i < numBands; i++) {
            const freq = bandFrequencies[i];
            const yCenter = yForFreq(freq);
            const yTop =
                i < numBands - 1
                    ? (yCenter + yForFreq(bandFrequencies[i + 1])) / 2
                    : pad.top;
            const yBottom =
                i > 0 ? (yCenter + yForFreq(bandFrequencies[i - 1])) / 2 : plotBottom;
            const freqNorm = (Math.log10(freq) - logMin) / (logMax - logMin);
            bandBounds.push({ yTop, yBottom, freqNorm });
        }

        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = ink.surface;
        ctx.fillRect(0, 0, width, height);
        // The plot area: a dark inset or the page's white (SPECTROGRAM_STYLE).
        ctx.fillStyle = insetInk.background;
        ctx.fillRect(pad.left, pad.top, plotW, plotBottom - pad.top);

        const colW = Math.max(1, plotW / frameCount);

        for (let f = 0; f < frameCount; f++) {
            const x = pad.left + (f / frameCount) * plotW;

            for (let b = 0; b < numBands; b++) {
                const level = source.getLevelDbfs(f, b, options.weighting);
                if (!Number.isFinite(level) || level <= DB_MIN) continue;

                const clamped = Math.min(DB_MAX, Math.max(DB_MIN, level));
                const { yTop, yBottom, freqNorm } = bandBounds[b];
                const [r, g, bColor] = levelToRgb(clamped, freqNorm);

                ctx.fillStyle = `rgb(${r}, ${g}, ${bColor})`;
                ctx.fillRect(x, yTop, colW + 0.5, Math.max(1, yBottom - yTop));
            }
        }

        ctx.fillStyle = ink.title;
        ctx.font = ink.titleFont();
        ctx.textAlign = "left";
        ctx.fillText(options.title, pad.left, 24);

        ctx.fillStyle = ink.label;
        ctx.font = ink.labelFont();
        ctx.fillText(
            `${options.weighting}-weighted dBFS · ${options.durationSec.toFixed(2)} s`,
            pad.left,
            height - 6
        );

        ctx.strokeStyle = insetInk.grid;
        ctx.lineWidth = 1;

        const yScaleForFilter = (freq: number) => yForFreq(freq);
        const yTicks = filterAxisTicksForWidth(
            rtaAxisTickFrequencies(options.bandwidth),
            yScaleForFilter,
            28
        );

        for (const freq of yTicks) {
            const y = yForFreq(freq);
            ctx.beginPath();
            ctx.moveTo(pad.left, y);
            ctx.lineTo(width - pad.right, y);
            ctx.stroke();

            ctx.fillStyle = ink.label;
            ctx.textAlign = "right";
            ctx.fillText(formatFrequencyAxis(freq), pad.left - 8, y + 4);
        }

        const xTicks = 5;
        for (let i = 0; i <= xTicks; i++) {
            const timeSec = (options.durationSec * i) / xTicks;
            const x = pad.left + (timeSec / options.durationSec) * plotW;
            ctx.beginPath();
            ctx.moveTo(x, pad.top);
            ctx.lineTo(x, plotBottom);
            ctx.stroke();

            ctx.fillStyle = ink.label;
            ctx.textAlign = "center";
            ctx.fillText(timeSec.toFixed(1), x, plotBottom + 18);
        }

        ctx.fillStyle = ink.label;
        ctx.textAlign = "center";
        ctx.fillText("Time (s)", pad.left + plotW / 2, height - pad.bottom + 36);

        ctx.save();
        ctx.translate(12, pad.top + plotH / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText("Frequency (Hz)", 0, 0);
        ctx.restore();

        if (options.durationSec > 0 && options.playheadSec >= 0) {
            const playX = pad.left + (options.playheadSec / options.durationSec) * plotW;
            ctx.strokeStyle = insetInk.playhead;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(playX, pad.top);
            ctx.lineTo(playX, plotBottom);
            ctx.stroke();
        }
    }
}
