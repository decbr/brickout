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

export function listenForTouchButtons(buttons: Iterable<HTMLButtonElement>, onPress: () => void) {
    for (const button of buttons) {
        const key = button.dataset.key!;
        const release = () => {
            heldKeys.delete(key);
            button.classList.remove('held');
        };
        button.addEventListener('pointerdown', (event) => {
            button.setPointerCapture(event.pointerId);
            heldKeys.add(key);
            onPress();
            button.classList.add('held');
        });
        button.addEventListener('pointerup', release);
        button.addEventListener('pointercancel', release);
        button.addEventListener('lostpointercapture', release);
        button.addEventListener('contextmenu', (event) => event.preventDefault());
    }
}

function isAnyHeld(keys: string[]) {
    return keys.some((key) => heldKeys.has(key));
}

export function heldDirection(): Direction {
    if (isAnyHeld(leftKeys) === isAnyHeld(rightKeys)) return 0;
    return isAnyHeld(leftKeys) ? -1 : 1;
}
