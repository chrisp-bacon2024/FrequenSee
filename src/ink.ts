/**
 * Colours and type for text and lines drawn on the canvases, read from the
 * christophermpalmer.com theme (linked in index.html), so the charts match
 * the page around them and follow theme updates. The fallbacks are the
 * theme's light values, used if the stylesheet hasn't loaded.
 *
 * The site has a light and a dark mode. The theme switches its colours by
 * itself; canvases have to be redrawn, so charts call onThemeChange() and
 * redraw, and pick their own data colours with isDark().
 */

const cache: Record<string, string> = {};

function token(name: string, fallback: string): string {
    if (!(name in cache)) {
        const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        cache[name] = value || fallback;
    }
    return cache[name];
}

const deviceDark = window.matchMedia("(prefers-color-scheme: dark)");

/**
 * True in dark mode: the visitor chose it with the site header's toggle
 * (data-theme="dark" on <html>), or hasn't chosen and their device is dark.
 */
export function isDark(): boolean {
    const chosen = document.documentElement.getAttribute("data-theme");
    return chosen ? chosen === "dark" : deviceDark.matches;
}

/** Calls back after the page switches between light and dark. */
export function onThemeChange(callback: () => void): void {
    const changed = () => {
        for (const name of Object.keys(cache)) delete cache[name];
        callback();
    };
    deviceDark.addEventListener("change", changed);
    new MutationObserver(changed).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
    });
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
        return token("--color-data-main", "#284a63");
    },
    /** Canvas fonts, in the theme's serif. */
    titleFont(): string {
        return `700 15px ${token("--font-serif", '"Times New Roman", Times, serif')}`;
    },
    labelFont(): string {
        return `12px ${token("--font-serif", '"Times New Roman", Times, serif')}`;
    },
};

/**
 * The spectrogram's colour scale follows the mode:
 *   dark   quiet bands fade into the dark and loud ones glow, as on a
 *          hardware analyser;
 *   light  quiet bands are pale and loud ones deep.
 */
export function spectrogramStyle(): "dark" | "light" {
    return isDark() ? "dark" : "light";
}

/** The spectrogram's plot area: the page surface, with the chart's grid. */
export const insetInk = {
    get background(): string {
        return ink.surface;
    },
    get grid(): string {
        return isDark() ? "rgba(255, 255, 255, 0.10)" : ink.grid;
    },
    get playhead(): string {
        return isDark() ? "#f8fafc" : ink.playhead;
    },
};
