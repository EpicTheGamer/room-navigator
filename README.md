# Room Navigator

A standalone Chrome extension for finding rooms in a compatible ArcGIS map. It keeps room selection in the operator's hands and does not place or edit GIS features. It is a companion to, not a dependency of, the GIS Mapping Assistant.

- Search room codes or descriptions and jump to a selected room.
- Browse in map-returned order or sort by room name.
- Move the panel or resize it from any corner.
- Refresh automatically when the map exposes its selected floor; use the in-panel fallback when it does not. Fallback lists may be partial.

## Try it with fictional data

Open [demo/index.html](demo/index.html) locally in Chrome. It runs the same panel and search code against a small simulated map without installing the extension or contacting ArcGIS.

## Install locally

In Chrome, open `chrome://extensions/`, turn on Developer mode and **Load unpacked** from this repository's `extension` folder. On a compatible map tab, click Room Navigator from the Extensions menu. See [extension setup and use](extension/README.md) for the filter fallback and [verification](extension/VERIFICATION.txt) for test coverage.

## Privacy and scope

The extension uses `activeTab` and `scripting`, with no persistent host access, analytics, or telemetry. It reads the map through the active page's existing access after a click and keeps results in memory. It does not bundle the ArcGIS SDK or include customer datasets, screenshots, workbooks, or credentials. Compatibility depends on the map exposing the expected ArcGIS view and Units layer. This is not an Esri product.

No open-source license has been assigned.
