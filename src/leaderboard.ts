import './profile.ts';

interface Row {
    name: string;
    mine: boolean;
}

interface LeaderboardEntry extends Row {
    best: number;
}

interface Winner extends Row {
    first_won: string;
}

interface LeaderboardResponse {
    scores: LeaderboardEntry[];
    winners: Winner[];
}

interface ErrorResponse {
    error: string;
}

const allScoresUrl = '/api/scores.php?all=1';
const leaderboardDownMessage = 'leaderboard isnt working right now';

const winnersElement = document.querySelector<HTMLOListElement>('#winners')!;
const losersElement = document.querySelector<HTMLOListElement>('#losers')!;

function createRow(name: string, detail: string, mine: boolean) {
    const row = document.createElement('li');
    row.textContent = name;
    if (mine) row.className = 'mine';
    const detailElement = document.createElement('span');
    detailElement.textContent = detail;
    row.append(detailElement);
    return row;
}

function createMessageRow(message: string) {
    const row = document.createElement('li');
    row.className = 'message';
    row.textContent = message;
    return row;
}

function showRows(list: HTMLOListElement, rows: HTMLLIElement[], emptyMessage: string) {
    list.replaceChildren(...(rows.length > 0 ? rows : [createMessageRow(emptyMessage)]));
}

async function showLeaderboard() {
    try {
        const result: LeaderboardResponse | ErrorResponse = await (await fetch(allScoresUrl, { credentials: 'same-origin' })).json();
        if ('error' in result) throw new Error(result.error);
        showRows(winnersElement, result.winners.map((winner) => createRow(winner.name, winner.first_won, winner.mine)), 'nobody has won yet');
        showRows(losersElement, result.scores.map((entry) => createRow(entry.name, String(entry.best), entry.mine)), 'no scores yet');
    } catch {
        winnersElement.replaceChildren(createMessageRow(leaderboardDownMessage));
        losersElement.replaceChildren(createMessageRow(leaderboardDownMessage));
    }
}

showLeaderboard();
