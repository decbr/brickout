export function clamp(value: number, lowest: number, highest: number) {
    return Math.min(Math.max(value, lowest), highest);
}
