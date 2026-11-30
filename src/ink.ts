/**
 * Colours and type for text and lines drawn on the canvases, read from the
 * christophermpalmer.com theme (linked in index.html), so the charts match
 * the page around them and follow theme updates. The fallbacks are the
 * theme's current values, used if the stylesheet hasn't loaded.
 *
 * The data colours (traces, RTA bars, spectrogram) are this app's own and
 * stay in the chart files. The spectrogram's plot area is a dark inset, so it
 * has its own ink below.
 */

const cache: Record<string, string> = {};

function token(name: string, fallback: string): string {
    if (!(name in cache)) {
        const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        cache[name] = value || fallback;
    }
    return cache[name];
}

export const ink = {
    /** Canvas background (the page surface). */
    get surface(): string {
        return token("--color-surface", "#ffffff");
    },
    /** Chart titles. */
    get title(): string {
        return token("--color-heading", "#284a63");
    },
    /** Axis labels and tick values. */
    get label(): string {
        return token("--color-text-secondary", "#64748b");
    },
    /** Gridlines. */
    get grid(): string {
        return token("--color-rule", "#e2e8f0");
    },
    /** Playhead: the current position, in the theme's emphasis colour. */
    get playhead(): string {
        return token("--color-navy", "#284a63");
    },
    /** Canvas fonts, in the theme's serif. */
    titleFont(): string {
        return `700 15px ${token("--font-serif", '"Times New Roman", Times, serif')}`;
    },
    labelFont(): string {
        return `12px ${token("--font-serif", '"Times New Roman", Times, serif')}`;
    },
};

/** The spectrogram's dark plot area: an inset display inside the light chart. */
export const insetInk = {
    background: "#111827",
    grid: "rgba(255, 255, 255, 0.10)",
    playhead: "#f8fafc",
};
