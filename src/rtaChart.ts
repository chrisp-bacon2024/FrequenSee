/**
 * Canvas bar chart for RTA spectrum (frequency vs dBFS).
 *
 * @module rtaChart
 */

import type { FrequencyBinData } from "../audio analysis/RTA";
import type { Weighting } from "../audio analysis/dsp";
import {
    filterAxisTicksForWidth,
    formatFrequencyAxis,
    RTA_AXIS_MAX_HZ,
    RTA_AXIS_MIN_HZ,
    rtaLogFrequencyScale,
} from "./rtaAxis";
import { ink, isDark } from "./ink";

const Y_MIN = -100;
const Y_MAX = 0;

export type RtaChartOptions = {
    title: string;
    weighting: Weighting;
    bandwidth: number;
    timeSec: number;
    durationSec: number;
};

function bandLevelDbfs(band: FrequencyBinData, weighting: Weighting): number {
    if (weighting === "A") return band.dbfsA;
    if (weighting === "C") return band.dbfsC;
    return band.dbfs;
}

export class RtaChart {
    constructor(private canvas: HTMLCanvasElement) {}

    draw(frame: FrequencyBinData[], options: RtaChartOptions): void {
        const ctx = this.canvas.getContext("2d");
        if (!ctx || frame.length === 0) return;

        const dpr = window.devicePixelRatio || 1;
        const cssWidth = this.canvas.clientWidth || this.canvas.width;
        const cssHeight = this.canvas.clientHeight || this.canvas.height;

        this.canvas.width = Math.floor(cssWidth * dpr);
        this.canvas.height = Math.floor(cssHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const width = cssWidth;
        const height = cssHeight;
        const useRotatedLabels = frame.length > 12;
        const pad = { top: 36, right: 24, bottom: useRotatedLabels ? 88 : 64, left: 56 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;

        const yMin = Y_MIN;
        const yMax = Y_MAX;

        const xScale = (freq: number) => rtaLogFrequencyScale(freq, pad.left, plotW);
        const yScale = (levelDb: number) =>
            pad.top + (1 - (levelDb - yMin) / (yMax - yMin)) * plotH;

        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = ink.surface;
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = ink.title;
        ctx.font = ink.titleFont();
        ctx.textAlign = "left";
        ctx.fillText(options.title, pad.left, 24);

        ctx.fillStyle = ink.label;
        ctx.font = ink.labelFont();
        // On narrow charts this caption would collide with the axis title;
        // the playback bar and the Weighting menu already show the same.
        if (width >= 520) {
            ctx.fillText(
                `${options.timeSec.toFixed(2)} s / ${options.durationSec.toFixed(2)} s · ${options.weighting}-weighted dBFS`,
                pad.left,
                height - 6
            );
        }

        ctx.strokeStyle = ink.grid;
        ctx.lineWidth = 1;

        const yTicks = 5;
        for (let i = 0; i <= yTicks; i++) {
            const value = yMin + ((yMax - yMin) * i) / yTicks;
            const y = yScale(value);
            ctx.beginPath();
            ctx.moveTo(pad.left, y);
            ctx.lineTo(width - pad.right, y);
            ctx.stroke();

            ctx.fillStyle = ink.label;
            ctx.textAlign = "right";
            ctx.fillText(value.toFixed(0), pad.left - 8, y + 4);
        }

        const bandCenters = frame.map((band) => band.frequency);
        const xTicks = useRotatedLabels
            ? bandCenters
            : filterAxisTicksForWidth(bandCenters, xScale);

        for (const freq of xTicks) {
            const x = xScale(freq);
            ctx.beginPath();
            ctx.moveTo(x, pad.top);
            ctx.lineTo(x, height - pad.bottom);
            ctx.stroke();

            ctx.fillStyle = ink.label;
            ctx.save();
            if (useRotatedLabels) {
                ctx.translate(x, height - pad.bottom + 8);
                ctx.rotate(-Math.PI / 4);
                ctx.textAlign = "right";
                ctx.fillText(formatFrequencyAxis(freq), 0, 0);
            } else {
                ctx.textAlign = "center";
                ctx.fillText(formatFrequencyAxis(freq), x, height - pad.bottom + 16);
            }
            ctx.restore();
        }

        ctx.fillStyle = ink.label;
        ctx.textAlign = "center";
        ctx.fillText(
            "Frequency (Hz)",
            pad.left + plotW / 2,
            height - (useRotatedLabels ? 8 : pad.bottom + 36)
        );

        ctx.save();
        ctx.translate(12, pad.top + plotH / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText("dBFS", 0, 0);
        ctx.restore();

        const plotRight = pad.left + plotW;
        const barGap = 1;

        for (let i = 0; i < frame.length; i++) {
            const band = frame[i];
            const level = bandLevelDbfs(band, options.weighting);
            if (!Number.isFinite(level) || level <= yMin) continue;

            const clampedLevel = Math.min(yMax, Math.max(yMin, level));
            const xCenter = xScale(band.frequency);
            const xLeft =
                i > 0
                    ? (xScale(frame[i - 1].frequency) + xCenter) / 2
                    : pad.left;
            const xRight =
                i < frame.length - 1
                    ? (xCenter + xScale(frame[i + 1].frequency)) / 2
                    : plotRight;

            const barX = xLeft + barGap / 2;
            const barW = Math.max(1, xRight - xLeft - barGap);
            const barH = Math.max(0, yScale(yMin) - yScale(clampedLevel));

            const t =
                (Math.log10(band.frequency) - Math.log10(RTA_AXIS_MIN_HZ)) /
                (Math.log10(RTA_AXIS_MAX_HZ) - Math.log10(RTA_AXIS_MIN_HZ));
            const hue = 210 - t * 50;
            // Deeper on the light page, brighter on the dark one, so the
            // bars stand out in either mode.
            ctx.fillStyle = `hsl(${hue}, 75%, ${isDark() ? 60 : 45}%)`;
            ctx.fillRect(barX, yScale(clampedLevel), barW, barH);
        }
    }
}
