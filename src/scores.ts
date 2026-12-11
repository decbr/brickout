interface LeaderboardEntry {
    name: string;
    best: number;
    replay: number | null;
    mine: boolean;
}

interface Winner {
    name: string;
    first_won: string;
    replay: number | null;
    mine: boolean;
}

export interface Replay {
    name: string;
    score: number;
    inputs: string;
}

interface LeaderboardResponse {
    name: string | null;
    average: number | null;
    scores: LeaderboardEntry[];
    winners: Winner[];
}

interface ErrorResponse {
    error: string;
}

const scoresUrl = '/api/scores.php';
const loginUrl = '/api/login.php';
const logoutUrl = '/api/logout.php';
const pollIntervalInMilliseconds = 5000;
const leaderboardDownMessage = 'leaderboard isnt working right now';

const playerElement = document.querySelector<HTMLParagraphElement>('#player')!;
const winnersElement = document.querySelector<HTMLOListElement>('#winners')!;
const losersElement = document.querySelector<HTMLOListElement>('#losers')!;

let playerName: string | null = null;
let averageScore: number | null = null;
let unsavedScore = 0;
let unsavedWin = false;
let unsavedInputs = '';
let unsavedMobile = false;
let watchReplay: (replay: Replay) => void = () => {};
let isPlaying: () => boolean = () => false;

async function requestLeaderboard(options?: RequestInit): Promise<LeaderboardResponse | ErrorResponse> {
    const response = await fetch(scoresUrl, { credentials: 'same-origin', ...options });
    return response.json();
}

function createLink(text: string, href: string, opensInNewTab: boolean) {
    const link = document.createElement('a');
    link.textContent = text;
    link.href = href;
    if (opensInNewTab) {
        link.target = '_blank';
        link.rel = 'noopener';
    }
    return link;
}

function showPlayer() {
    if (playerName === null) {
        const reason = unsavedWin ? ' to save your win'
            : unsavedScore > 0 ? ` to save your score of ${unsavedScore}`
            : ' to get on the leaderboard';
        playerElement.replaceChildren(createLink('sign in with discord', loginUrl, true), reason);
    } else {
        const average = averageScore === null ? '' : ` - average score ${averageScore.toFixed(2)}`;
        playerElement.replaceChildren(`playing as ${playerName}${average}`, document.createElement('br'), createLink('log out', logoutUrl, false));
    }
}

async function spectate(replayId: number) {
    if (isPlaying()) return;
    try {
        const result: Replay | ErrorResponse = await (await fetch(`${scoresUrl}?replay=${replayId}`, { credentials: 'same-origin' })).json();
        if ('error' in result || isPlaying()) return;
        watchReplay(result);
    } catch {
        // the leaderboard poll already shows when the server is down.
    }
}

function createSpectateButton(replayId: number) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'small spectate';
    button.textContent = 'spectate';
    button.disabled = isPlaying();
    button.addEventListener('click', () => {
        button.blur();
        spectate(replayId);
    });
    return button;
}

function createRow(name: string, detail?: string, replayId?: number | null, mine = false) {
    const row = document.createElement('li');
    row.textContent = name;
    if (mine) row.className = 'mine';
    if (detail !== undefined) {
        const detailElement = document.createElement('span');
        if (replayId !== undefined && replayId !== null) detailElement.append(createSpectateButton(replayId), ' ');
        detailElement.append(detail);
        row.append(detailElement);
    }
    return row;
}

function createMessageRow(message: string) {
    const row = createRow(message);
    row.className = 'message';
    return row;
}

function showRows(list: HTMLOListElement, rows: HTMLLIElement[], emptyMessage: string) {
    list.replaceChildren(...(rows.length > 0 ? rows : [createMessageRow(emptyMessage)]));
}

function showLeaderboardsDown() {
    winnersElement.replaceChildren(createMessageRow(leaderboardDownMessage));
    losersElement.replaceChildren(createMessageRow(leaderboardDownMessage));
}

function showLeaderboard(leaderboard: LeaderboardResponse) {
    playerName = leaderboard.name;
    averageScore = leaderboard.average;
    showRows(winnersElement, leaderboard.winners.map((winner) => createRow(winner.name, winner.first_won, winner.replay, winner.mine)), 'nobody has won yet');
    showRows(losersElement, leaderboard.scores.map((entry) => createRow(entry.name, String(entry.best), entry.replay, entry.mine)), 'no scores yet');
    showPlayer();
}

function keepUnsaved(score: number, won: boolean, inputs: string, mobile: boolean) {
    if (score > unsavedScore || (won && !unsavedWin)) {
        unsavedScore = score;
        unsavedWin = won;
        unsavedInputs = inputs;
        unsavedMobile = mobile;
    }
    showPlayer();
}

export async function submitScore(score: number, won: boolean, inputs: string, mobile: boolean) {
    if (playerName === null) return keepUnsaved(score, won, inputs, mobile);

    try {
        const result = await requestLeaderboard({ method: 'POST', body: new URLSearchParams({ inputs, mobile: mobile ? '1' : '0' }) });
        if ('error' in result) return keepUnsaved(score, won, inputs, mobile);
        showLeaderboard(result);
    } catch {
        keepUnsaved(score, won, inputs, mobile);
    }
}

async function saveUnsavedScoreOnceLoggedIn() {
    if (playerName === null || unsavedScore === 0) return;
    const score = unsavedScore;
    const won = unsavedWin;
    const inputs = unsavedInputs;
    const mobile = unsavedMobile;
    unsavedScore = 0;
    unsavedWin = false;
    unsavedInputs = '';
    unsavedMobile = false;
    await submitScore(score, won, inputs, mobile);
}

async function refreshLeaderboard() {
    try {
        const result = await requestLeaderboard();
        if ('error' in result) return showLeaderboardsDown();
        showLeaderboard(result);
        await saveUnsavedScoreOnceLoggedIn();
    } catch {
        showLeaderboardsDown();
    }
}

export function startLeaderboard(onSpectate: (replay: Replay) => void, isPlayingNow: () => boolean) {
    watchReplay = onSpectate;
    isPlaying = isPlayingNow;
    refreshLeaderboard();
    setInterval(refreshLeaderboard, pollIntervalInMilliseconds);
}
