# Synforma build notes

Working notes for the Synforma enhancement work (repository `goinghamm9/synforma`). They live here, pushed, because the
machine the work runs on is replaced without warning: on 31 December 2026 a restart destroyed every commit, brief and
script that had not been pushed. Nothing in this folder is product code.

- `designs/`: stage briefs, one per area. A brief is what a builder is handed.
- `review/`: findings and decided rules from review rounds.
- `workflows/`: the orchestration scripts that run builders, examiners, judges and reviewer panels.
- `notes/state.md`: what exists where, what was lost, and what was learned that is written nowhere else.

## Rules for this work, learned the hard way

1. Every commit is pushed when it is made, to a `claude/<topic>` branch of the product repository. A builder pushes its
   own branch after each commit. Work that exists on one disk does not exist.
2. A brief, a finding or a script is written here and pushed before any agent is started on it.
3. At most two workflows run at once. The account's usage window stops everything when it is spent, and a builder cut
   off in mid-task loses what it had in its head.
