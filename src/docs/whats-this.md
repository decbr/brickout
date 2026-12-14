# what's this?

Have you ever heard of unbeatable? It's a story-rhythm game from december 2025, it's my favourite game of all time. 
Come chapter two there is this notoriously difficult adaptation of the classic atari game, breakout. It's difficult 
because the paddle moves slow, the ball bounces like a bitch, and the ball cannot bounce off of the top.

This site is absolutely easier than the original. You get an achievement for completing the minigame in unbeatable. 
Almost nobody has this achievement; including me...

I made this because I was so mad that I couldn't complete the original, I had to put my mind to something else, yet
something still relevent. I have since completed it. I hope you enjoy. 

![achievement.png](../../public/achievement.png)

## How to play

Move the paddle with the arrow keys, or A and D. Press space or click the game to start, and again to go another round.

Every brick you break is a point, and there are 35 of them. Same as the original, the ball won't bounce off the top. 
Break a way through the bricks and it flies straight out: **YOU BROKE OUT.**, game over. Miss it with the paddle and 
it's **GAME OVER.** too.

To win, break every single brick. The moment the last one goes, you've won.

The bounce has nothing to do with how the ball comes in. It's all about where it lands on the paddle. The middle sends 
it straight up, and the further out it lands, the harder it goes that way, up to 60° off the very edge. The ball never 
speeds up or slows down, so it's all aim.

Steam user _yagmi_ speaks on this possibly better than I could in 
[his steam guide](https://steamcommunity.com/sharedfiles/filedetails/?id=3831555463).

Log in with Discord to get on the leaderboards. Win and you're on the winners board for good, with the date you
first did it. Everyone else is on the losers board, with their best score. 
If you score before logging in, it gets saved once you do.

## How it was made

No silly frameworks or anything like that, this is a [mother fucking website](http://motherfuckingwebsite.com/) gosh 
darn it. The whole thing runs in a html `<canvas>` element, and the scores database is just regular plain old mysql.
I considered doing it in javascript to make it a truely classic web experience, decided against, typescript it is.

Don't ask me which language handles database communication.

## Spectate?

Some leaderboard entries may have a 'Spectate' button to the left of the score. Due to the way your score is 
authenticated as legitimate, your moves and the order in which you made them are sent to the server and checked.

So... there's nothing to stop you from storing these moves and playing them back at a later date!

Unfortunately, due to this feature being thought of later on, only runs from after **11th Dec '26** have this feature.
Hence why only some runs may display a spectate button.

![teams.png](/teams.png)