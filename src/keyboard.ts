export type Direction = -1 | 0 | 1;

const heldKeys = new Set<string>();
const leftKeys = ['arrowleft', 'a'];
const rightKeys = ['arrowright', 'd'];
const pageScrollingKeys = ['ArrowLeft', 'ArrowRight', ' '];

export function listenForHeldKeys(target: Window) {
    target.addEventListener('keydown', (event) => {
        if (pageScrollingKeys.includes(event.key)) event.preventDefault();
        heldKeys.add(event.key.toLowerCase());
    });
    target.addEventListener('keyup', (event) => heldKeys.delete(event.key.toLowerCase()));
    target.addEventListener('blur', () => heldKeys.clear());
}

function isAnyHeld(keys: string[]) {
    return keys.some((key) => heldKeys.has(key));
}

export function heldDirection(): Direction {
    if (isAnyHeld(leftKeys) === isAnyHeld(rightKeys)) return 0;
    return isAnyHeld(leftKeys) ? -1 : 1;
}
