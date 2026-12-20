# A350-900

The [illustrative stand layouts](../stands.py) reference the nose of the A350-900. The [bridge](../boarding_bridge.py) connects the fixed pier to door 1L. The model uses a 6.82 m door station and a 5.08 m sill height for one loading condition. See Airbus AC sections 2-7-0 and 2-3-0 in the manual below. These views are artistic studies of the apron and do not describe actual parking positions or operating clearances.

The optional upstream file [a350.blend](https://github.com/Flightradar24/fr24-3d-models/blob/dd53267690c6a4ecbb290a3acf0284333a5d68a9/source/a350/a350.blend) comes from Flightradar24's fr24-3d-models repository. Run `python3 models/fetch.py` to retrieve this file before rendering. It is excluded from this repository. The original is distributed under [GPL version 2](GPL-2.0.txt). SHA-256 is 1357cbf5bc9560f44a81db8038a22a0fb37b62b9d21c5caab1a8dd6793dbec2b.

The scene imports only its geometry at render time, substitutes clay materials, adds landing gear and positions it in a fictional apron. No airline textures are imported. The terminal, viewing angles and gear are artistic approximations. For the dimensional reference see Airbus AC, A350-900, section 2-2-0, [general dimensions](https://www.aircraft.airbus.com/sites/g/files/jlcbta126/files/2023-02/Airbus-Commercial-Aircraft-AC-A350-900-1000.pdf).
