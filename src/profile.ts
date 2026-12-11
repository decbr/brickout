interface BestScore {
    score: number;
    played_on: string;
}

interface Profile {
    name: string | null;
    average: number | null;
    best: BestScore | null;
    joined: string | null;
}

interface ErrorResponse {
    error: string;
}

const scoresUrl = '/api/scores.php';
const loginUrl = '/api/login.php';
const logoutUrl = '/api/logout.php';
const deleteAccountUrl = '/api/delete-account.php';
const serverDownMessage = "couldn't reach the server, try again in a bit";

const profileButton = document.querySelector<HTMLButtonElement>('.profile-toggle')!;
const dialog = document.querySelector<HTMLDialogElement>('#profile')!;

function createButton(text: string, onClick: () => void) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'small';
    button.textContent = text;
    button.addEventListener('click', onClick);
    return button;
}

function createLinkButton(text: string, href: string, opensInNewTab: boolean) {
    const link = document.createElement('a');
    link.className = 'small';
    link.textContent = text;
    link.href = href;
    if (opensInNewTab) {
        link.target = '_blank';
        link.rel = 'noopener';
        link.addEventListener('click', () => dialog.close());
    }
    return link;
}

function createElementWithText<Tag extends keyof HTMLElementTagNameMap>(tag: Tag, text: string) {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
}

function createActions(...actions: HTMLElement[]) {
    const actionsElement = document.createElement('div');
    actionsElement.className = 'actions';
    actionsElement.append(...actions);
    return actionsElement;
}

function closeButton(text = 'close') {
    return createButton(text, () => dialog.close());
}

function showDialog(...children: HTMLElement[]) {
    const content = document.createElement('div');
    content.className = 'popup-content';
    content.append(...children);
    dialog.replaceChildren(content);
    if (!dialog.open) dialog.showModal();
}

function showMessage(message: string) {
    showDialog(createElementWithText('h2', 'profile'), createElementWithText('p', message), createActions(closeButton()));
}

function showSignIn() {
    showDialog(
        createElementWithText('h2', 'sign in with discord?'),
        createElementWithText('p', 'to save your scores and get on the leaderboard.'),
        createActions(createLinkButton('sign in', loginUrl, true), closeButton('not now')),
    );
}

function createStat(label: string, value: string) {
    const row = document.createElement('div');
    row.append(createElementWithText('dt', label), createElementWithText('dd', value));
    return row;
}

function showProfile(name: string, profile: Profile) {
    const stats = document.createElement('dl');
    stats.append(
        createStat('discord name', name),
        createStat('joined', profile.joined ?? 'unknown'),
        createStat('average score', profile.average === null ? 'no games yet' : profile.average.toFixed(2)),
        createStat('best score', profile.best === null ? 'no games yet' : String(profile.best.score)),
        createStat('best score date', profile.best === null ? 'no games yet' : profile.best.played_on),
    );
    showDialog(
        createElementWithText('h2', 'profile'),
        stats,
        createActions(createLinkButton('log out', logoutUrl, false), createButton('delete account data', showDeleteConfirm), closeButton()),
    );
}

function showDeleteConfirm() {
    const deleteButton = createButton('delete everything', deleteAccount);
    deleteButton.classList.add('danger');
    showDialog(
        createElementWithText('h2', 'delete your account data?'),
        createElementWithText('p', "this deletes your name and every game you've saved, for good. it can't be undone."),
        createActions(deleteButton, createButton('keep it', openProfile)),
    );
}

async function deleteAccount() {
    try {
        const response = await fetch(deleteAccountUrl, { method: 'POST', credentials: 'same-origin' });
        const result: { deleted: true } | ErrorResponse = await response.json();
        if ('error' in result) return showMessage(result.error);
        location.reload();
    } catch {
        showMessage(serverDownMessage);
    }
}

async function openProfile() {
    try {
        const result: Profile | ErrorResponse = await (await fetch(scoresUrl, { credentials: 'same-origin' })).json();
        if ('error' in result) return showMessage(result.error);
        if (result.name === null) return showSignIn();
        showProfile(result.name, result);
    } catch {
        showMessage(serverDownMessage);
    }
}

profileButton.addEventListener('click', () => {
    profileButton.blur();
    openProfile();
});
dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
});
