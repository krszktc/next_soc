# Info

Demo for double instance socket serve with cron executor, for next.js.\
The example made base of simple dice game. 

Betting `OVER` mean values: 4,5,6 \
Betting `UNDER` mean values: 1,2,3

The application use browser storage so you need different profiles to login as other users and not overwrite the auth token.

# Running

- run `npm install`
- run `npm soc:dev`

# Configuration

Set up `game.db.json` to have expected state for the game run. \
Mocked users: `mimi`, `bob`, `oli`, `ala`.

# Usage

- go to http://localhost:3000
- login as mocked user
- choose game to play
- make bets

Notifications are displayed in browser console.
