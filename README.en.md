# GATES STUDIO

[简体中文](README.md) · [繁體中文](README.zh-Hant.md) · **English**

[Open editor](https://vincentli24.github.io/gates-studio/) · [Download offline](https://github.com/vincentli24/gates-studio/releases/latest/download/GatesStudio.html) · [Suggest a gate](https://github.com/vincentli24/gates-studio/issues/new?template=gate.yml) · [Report an issue](https://github.com/vincentli24/gates-studio/issues/new?template=correction.md)

| Hong Kong · 33 | Beijing Capital · E06 | Tokyo Haneda · 72 |
|---|---|---|
| ![Balloon pillar](docs/HKG.jpg) | ![T3 triple display](docs/PEK.jpg) | ![T2 international](docs/HND.jpg) |

Create a gate display for a trip, edit the flight details and save a PNG. The editor includes 81 display variants plus a travel poster mode. Use the screen at its native aspect ratio or frame it against a charcoal terminal study or solid color. Choose White ink or Black ink for an overlay with adjustable opacity at the bottom of the original image. Both [Classic and Route](docs/watermarks.jpg) support ink overlays and black or white footers. Add margins to preserve the original dimensions with a footer. You can edit the route, flight details and credit.

Each new visit opens a matching display and terminal at one of 34 airports, chosen at random. Choose **Switch template** or press T to search by airport, terminal or flight number. Select a preview to start editing. **Shuffle** picks a different airport or airline from all 81 designs. With session storage enabled, reloading the same tab restores your edited display details and framing.

Choose **Photo cover** and pick a local photo. Start with **Blend**, **Window** or **Strip**. Tap, drag or pinch in the preview. Use the tabs to select overlapping layers. Hide, fade or reorder the photo, terminal model, display, title and flight details independently. You can edit the title and flight details directly on the cover. Your photo stays on your device. Reselect it after reloading.

Switch between 3:4, 2:3, 9:16, 4:5, 1:1 and 16:9 below the preview. Use the arrow keys for precise positioning or hold Shift to move 10 pixels at a time. **Terminal overlay** starts at 82%. Raise it to reveal more of the roof. The default export is an 1800 × 2400 PNG. Footer watermarks preserve the selected cover ratio by default.

Open **Frame and background** and choose **Add airport scene** or a custom aspect ratio. Pick a terminal and camera from [51 architectural studies at 34 airports](docs/airport-models.md). Airport templates select a matching scene by default. The interiors are stylized and individual gates may vary. The home page follows the applied terminal and camera. For standalone screens and solid backgrounds it shows the departure concourse. See [gate photo notes](docs/airport-marks.md) for airport logo placement.

Search for ORD, DFW, ATL or SEA to find the paired United, American, Delta or Alaska screens. Select the airport code under the airline name to preview a framed display. Apply the frame to include the terminal in your export. Beijing Capital T3 uses the C pier for its single screen. The triple screen follows the C or E gate prefix.

Choose **Apron side** under **Background**. Try the Hong Kong T1 pillar in a 3:4 frame. At Chengdu Tianfu, drag the horizontal display up to leave space for the aircraft and boarding bridge. [Apron model notes](docs/airport-models.md#窗外机坪)

**Wireframe** shows the edges of the terminal mesh at 60% strength by default. Set it to 0% for a plain clay render. Apply the setting to update both the header and the exported image.

Use **Depth of field** in an airport scene to soften the terminal with distance while keeping the display sharp. It starts off. Try 40% for a subtle effect.

Drag the preview to position the display on a terminal or solid background. The display snaps to the center and thirds on each axis. Toggle **Snap** for free movement or choose **Center** to recenter it. Reduce **Display size** for more room. With the preview focused, use the arrow keys to move one output pixel at a time or hold Shift for ten. Choose **Apply** to keep the layout. Guides stay out of the PNG.

Use the header menu to choose Simplified Chinese, Traditional Chinese or English. Universal displays and posters have their own language settings, including two bilingual combinations. Airport-specific designs retain local signage.

[Contributing](CONTRIBUTING.md) · [Credits and licensing](NOTICE.md)

Run these commands from the repository root with Python 3.9 or newer.

```sh
python3 pack.py GatesStudio.html
python3 tests/check.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Visit <http://127.0.0.1:8000/> or open the self-contained GatesStudio.html directly. Serve just the dist directory to host the app. Photos and edits stay in your browser. This is an unofficial illustration tool with manual sample data.

To contribute a reference, open a Gate reference issue. State the departure airport, terminal, gate, date, languages and boarding phase. Share a sanitized public link only. A flight going to an airport does not establish the location of the display. Never commit traveler photos, private messages, proprietary logos or boarding passes.

For a new template, study [LAX](airports/LAX/), add an airport.json and a draw.js under airports/IATA, regenerate thumbnails and run the [browser tests](docs/templates.md). The default build uses names and codes. The site builds with `python3 pack.py GatesStudio.html --marks` to fetch and verify airline artwork using curl. The marks identify airlines and remain the property of their respective owners. Source control contains references and checksums only.
