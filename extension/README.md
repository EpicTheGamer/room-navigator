# Room Navigator 0.1.1 (preview)

A standalone Chrome extension for a compatible ArcGIS map with a Units layer. It does not place, save, or edit GIS records. It does not connect to the GIS Mapping Assistant. It has no host permissions, sends no telemetry, and runs only after you click its toolbar button. Its map queries use the active page's existing access. Results live in memory.

## Launch
Extract this ZIP into its own folder. Open chrome://extensions, enable Developer mode, and use Load unpacked on the extracted Room Navigator folder (the one with manifest.json). On the ArcGIS map tab, click Room Navigator in Chrome's Extensions menu. Click it again or use the panel's × to close it. There is nothing to paste into the developer console. Drag the header to move it; drag any of its four corners to resize it.

## Use
When the map exposes an unambiguous floor selection or an exact floor filter, the panel requests the floor's room records and refreshes on a floor change. It does not use the current zoom for this path. If the page does not expose that selection, zoom out to the building and type the broad Name contains value into Fallback filter, then Apply. The panel runs the corresponding query without editing the map's own filters. These results are labeled partial. A stale filter already applied in ArcGIS can still affect what is drawn on the map. Auto exits fallback. Search room labels or descriptions. Queries containing a number match room-label components only: 102 can match 102A, but not 101C whose notes mention 102. Word searches still look at descriptions; a single letter matches a letter component of a room label (e.g. A in A102 or 102A). Change order at any time. Click a result or use Enter, Previous, or Next to move the map.

The preview is packaged separately from the working tools. Live portal compatibility is not claimed. Map applications using a different loader, custom floor state, or custom Units fields may require a small adapter.
