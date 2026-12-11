<?php
require __DIR__ . '/../public/api/includes/replay.php';

$games = json_decode(file_get_contents($argv[1]), true);
$mismatches = 0;
foreach ($games as $number => $game) {
    $result = replay($game['inputs']);
    if ($result !== ['score' => $game['score'], 'won' => $game['won']]) {
        $mismatches++;
        echo "game $number: browser {$game['score']}" . ($game['won'] ? ' won' : '') . ', server ' . json_encode($result) . "\n";
    }
}
assert(replay('') === null);
assert(replay('LLX') === null);
assert(replay($games[0]['inputs'] . '.') === null);
assert(replay(substr($games[0]['inputs'], 0, -1)) === null);
echo count($games) . " games, $mismatches mismatches\n";
exit($mismatches === 0 ? 0 : 1);
