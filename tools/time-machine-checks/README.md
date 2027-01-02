# Checks for a Time Machine era

Run in Claude's workspace (needs Chrome and Python Playwright). A pretend database is used, never the live one.

- `python3 check.py greeks`: every room both ways round, 2,250 random floors, relics and quiz. `bad` should be empty.
- `python3 sim.py romans,greeks`: an automated player against each boss, making more and more mistakes.
- `python3 shot.py greeks`: pictures of every room, the enemies and the boss, saved in /tmp/t (make that folder first).
- `python3 app.py greeks`: the whole app, from the era list to the boss's prize and the museum. Add '[390,844]' for a phone.

A new era needs a line in the `file` lists in check.py and shot.py, and its boss moments in `BOSS` in shot.py.
