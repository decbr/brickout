interface LeaderboardEntry {
    name: string;
    best: number;
}

interface LeaderboardResponse {
    name: string | null;
    scores: LeaderboardEntry[];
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
const leaderboardElement = document.querySelector<HTMLOListElement>('#leaderboard')!;

let playerName: string | null = null;
let unsavedScore = 0;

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
        const reason = unsavedScore > 0 ? ` to save your score of ${unsavedScore}` : ' to get on the leaderboard';
        playerElement.replaceChildren(createLink('sign in with discord', loginUrl, true), reason);
    } else {
        playerElement.replaceChildren(`playing as ${playerName} - `, createLink('log out', logoutUrl, false));
    }
}

function createRow(name: string, best?: number) {
    const row = document.createElement('li');
    row.textContent = name;
    if (best !== undefined) {
        const bestElement = document.createElement('span');
        bestElement.textContent = String(best);
        row.append(bestElement);
    }
    return row;
}

function showLeaderboardMessage(message: string) {
    leaderboardElement.replaceChildren(createRow(message));
}

function showLeaderboard(leaderboard: LeaderboardResponse) {
    playerName = leaderboard.name;
    if (leaderboard.scores.length === 0) showLeaderboardMessage('no scores yet');
    else leaderboardElement.replaceChildren(...leaderboard.scores.map((entry) => createRow(entry.name, entry.best)));
    showPlayer();
}

function keepUnsaved(score: number) {
    unsavedScore = Math.max(unsavedScore, score);
    showPlayer();
}

export async function submitScore(score: number) {
    if (playerName === null) return keepUnsaved(score);

    try {
        const result = await requestLeaderboard({ method: 'POST', body: new URLSearchParams({ score: String(score) }) });
        if ('error' in result) return keepUnsaved(score);
        showLeaderboard(result);
    } catch {
        keepUnsaved(score);
    }
}

async function saveUnsavedScoreOnceLoggedIn() {
    if (playerName === null || unsavedScore === 0) return;
    const score = unsavedScore;
    unsavedScore = 0;
    await submitScore(score);
}

async function refreshLeaderboard() {
    try {
        const result = await requestLeaderboard();
        if ('error' in result) return showLeaderboardMessage(leaderboardDownMessage);
        showLeaderboard(result);
        await saveUnsavedScoreOnceLoggedIn();
    } catch {
        showLeaderboardMessage(leaderboardDownMessage);
    }
}

export function startLeaderboard() {
    refreshLeaderboard();
    setInterval(refreshLeaderboard, pollIntervalInMilliseconds);
}
