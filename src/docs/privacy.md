# privacy policy

Last updated: 11 December 2026

Brickout is a small game based on the UNBEATABLE minigame of the same name, found in the rec room in chapter two. No ads, no analytics, no tracking, and nothing is sold. This page says exactly what it does keep, and why.

I'm Dia, from Manchester in the UK. Email [dia@diaduck.xyz](mailto:dia@diaduck.xyz) about anything on this page, including getting your data deleted.

## Just playing

If you only play, Brickout stores nothing about you and sets no cookies. Your score lives in the page and is gone when you close the tab.

The site runs on my own server, hosted by Amazon Web Services (AWS Lightsail). Like any web server, it keeps standard access logs: your IP address, your browser's user agent, which page you asked for and when. They're used only to keep the site running and secure, and are rotated away after about two weeks.

Everything on the page comes from this site. There are no third-party scripts, fonts or images.

## Logging in with Discord

Logging in is optional and only needed to get on the leaderboard. I ask Discord for the `identify` scope only, and from that I store:

- your Discord user ID, so I know it's the same you next time
- your display name (or your username if you haven't set one), updated each time you log in
- your username, updated each time you log in. It's only shown next to your display name when someone else on the leaderboard has the same display name, so you can be told apart
- when you first logged in

I never see your Discord password or email. The access token is used once, on the server, to read your name and ID, and then thrown away.

If you scored before logging in, that score stays in your browser tab until you log in, then it's saved once.

## Scores

While you're logged in, each game you finish with at least one brick broken is saved:

- the score
- whether you won
- whether you played on mobile or desktop
- your moves made and in what order
- time/date played

The leaderboards are public. The winners board shows the display name of every player who has won, and the date each first won. The losers board shows the display name and best score of every player who hasn't won. The game page shows the top 10 of each, and the full leaderboard page shows everyone. Your Discord user ID is never shown to anyone.

Your profile shows when you joined, your average score and your best score, but only to you.

Saved games can be watched back by anyone from the leaderboards, alongside your display name. Your moves are also how the server checks a score is real.

## Cookies

Logging in sets one cookie, `Brickout`. It holds a random session ID, nothing else. On the server, that session remembers which player you are and your display name, and during login a random value that stops anyone else finishing a login in your name.

It's HttpOnly so no script can read it, and it's deleted when you close your browser or log out. It's strictly necessary for logging in to work. It isn't used for tracking, and if you never log in you never get it.

## How long it's kept

Your player record and scores stay until you remove them. Open your profile and press "delete account data" to delete your record and all of your scores straight away. Or email me and I'll do it for you. Always no questions asked and no explanation needed.

## Your rights

Under UK GDPR and the Data Protection Act 2018 you can ask me to show you what I hold about you, correct it, delete it, or stop using it. You can delete everything yourself from your profile, and for anything else, email me.

My lawful basis is consent when you choose to log in, and legitimate interests for the server logs that keep the site online and secure. If you're unhappy with how I've handled your data, you can complain to the [ICO](https://ico.org.uk/make-a-complaint/), though I'd rather you told me first so I can fix it.

## Kids

Brickout isn't aimed at children under 13, and Discord doesn't allow accounts under 13 either. If a child's name is on the leaderboard and you'd like it gone, email me and it's gone.

## Changes

If anything here changes, I'll update this page and the date at the top.
