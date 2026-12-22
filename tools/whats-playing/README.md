# Sounds for What's Playing?

The clips in `assets/whats-playing/` and `src/whats-playing/bank.ts` come from these scripts. You only need them to add or change sounds; the game and `npm run check` don't use them.

## Sources
- [VCSL](https://github.com/sgossner/VCSL) and [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE): public domain (CC0).
- [Philharmonia Orchestra samples](https://github.com/skratchdot/philharmonia-samples) (a mirror of the orchestra's own library): free to use in your own work, commercial included, but not to be sold or handed out "as is" as samples. That is why the raw recordings stay out of this repo.
- `sources.json` lists the exact recordings per instrument.

## Rebuild
Needs Python 3 with numpy, and ffmpeg. Put the three libraries in one folder as `phil/`, `vsco/` and `vcsl/`, then run here:

    SAMPLES=/path/to/libraries python3 scan.py   # reads every recording's pitch and length
    python3 bank.py                              # picks the three closest recordings per group and note
    python3 render.py                            # writes clips/ and bank.json
    python3 write_bank.py                        # writes src/whats-playing/bank.ts

Then copy `clips/*.mp3` over `assets/whats-playing/` and run `npm run check`.

- `instruments.py`: which recordings belong to which instrument.
- `bank.py`, list `G`: the groups of three lookalikes and their notes. Append new groups at the end; changing the order changes which puzzle each day gets, and the test snapshot will say so.
- Each mp3 is the bare middle, 0.25 s of silence, then the full note. `<group>-p<k>.mp3` is that instrument's last clue.
- `gap` is the tone difference in dB from a middle to its nearest lookalike. Two notes of the same instrument usually differ by 4 to 9.
