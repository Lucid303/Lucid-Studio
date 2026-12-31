LUCID STUDIO v1.35.0

GET THE EXE WITHOUT INSTALLING NODE (GitHub builds it)
1. Make a new GitHub repository (private is fine).
2. Upload everything from this folder (drag the contents in; 100 files per upload is plenty).
3. Check that .github/workflows/build.yml is there. Hidden folders sometimes get skipped:
   if it is missing, click Add file > Create new file, type  .github/workflows/build.yml
   as the name, and paste in the text of build-workflow-copy.yml.
4. Open the Actions tab. The build starts by itself (or click Build Lucid Studio > Run workflow).
5. When it finishes (about 3 minutes), open the run and download "Lucid-Studio-exe" at the bottom. Unzip it to get the exe (named Lucid-Studio-v1.35.0.exe).
Every time you upload a new version, GitHub rebuilds it.

WHAT'S NEW IN 2.2.0
- Ctrl+Alt+N quick capture window (needs the Studio running; restarts the exe once on update).
- [[board links]], search filters, Shift/Alt marquee selection, select-by-type in Ctrl+K.
- 2D Build right-click menu on pieces and walls.
- Sketch: clone stamp, smudge, save selection, merge visible layers.
- Fix: Align / Space evenly now work with mouse-selected cards.

WHAT'S NEW IN 2.1.0
- Undo toast after deleting cards or World entries; World boards get Ctrl+Z / Ctrl+Y.
- Align, space evenly and tidy for selected cards; board templates.
- Ctrl+K reaches Sketch commands, Settings tabs and World entries.
- Sketch: skew a selection, brush presets, one-row ribbon. Tooltips on icon-only buttons.

WHAT'S NEW IN 2.0.0
- Sketch is a full paint program: layers (blend, opacity), bucket fill and gradients, color picker, select + move/copy/cut/paste/resize/rotate, text, shapes, curves, 10 brushes, symmetry, adjustments, canvas resize/crop/rotate/flip, paste or drop in pictures, zoom to 3200%.
- Ctrl+K command palette, Ctrl+/ shortcut sheet, first-run tips, a Saved note after autosave, and a selection bar for several cards.
- Old vector sketches convert to a single layer the first time you open them.

WHAT'S NEW IN 1.41.0
- The + menu is grouped into sections with icons and a search box.
- Sketch, Map, Row, Timeline and Pinterest import were rebuilt (see the in-app What's new list).

WHAT'S NEW IN 1.40.0
- 3D Build > Import takes a floor plan .dxf (Space Planner, one file per floor, or a plain line drawing) and builds it in 3D straight away, as ordinary editable parts in folders. No linked 2D plan needed. You can also drop the file onto the 3D view.

WHAT'S NEW IN 1.39.0
- Settings > Help: Report a problem (saves a report file to send me) and Version history.
- Version history for each board (right-click a board tab). Keeps the newest 40 versions per board on this computer. You can restore, or open an old version as a copy.
- Floors and ceilings follow the walls in linked 3D builds. Floor plan menu > "Floors and ceilings from the walls" turns it off.
- Doors and windows in 3D: select one and set Open, Hinge and Swings to.
- Export as readable document (web page or Markdown) from the board tab menu or + > Export.
- Claude connector has six more tools. Save the extension file again from Settings > Claude and install it to get them.

WHAT'S NEW IN 1.38.1
3D builds no longer make separate "Wall top" parts: the walls are simply the right height to cover the floor and ceiling edges (existing builds update when they sync with their plan).

WHAT'S NEW IN 1.38.0
- Speed and size pass (see the in-app What's new). minify.js runs only on the GitHub build (CI) and shrinks the code in the build folder; the repository keeps readable source. Run 'node minify.js --force' only on a throwaway copy.

WHAT'S NEW IN 1.37.2
- Small updates reload the window in place when only renderer/ files changed (lightinstall.installBundle returns onlyRenderer, compared by sha256 against the running files). Otherwise restartApp as before. The old code folder in use is kept until the next start; boot.js prunes stale folders.

WHAT'S NEW IN 1.37.1
- Linked 3D builds add a 'Wall top' strip over every wall (0.2 m between storeys, 0.1 m on the top storey) to cover the slab edges. Skipped for raised walls or walls with a custom height.

WHAT'S NEW IN 1.37.0
- 3D Collisions toggle (toolbar button or C). Saved per 3D build (env.collide). A part can opt out with p.nocol. Typing numbers in Properties is not blocked.

WHAT'S NEW IN 1.36.2
- Space Planner imports: door and window shapes now build doors/windows in the linked 3D build (before, they were empty gaps).

WHAT'S NEW IN 1.36.1
- The + menu now has World.

WHAT'S NEW IN 1.36.0
- Small updates. package.json "lucidShell" says which Electron/builder generation this exe is. Each release also carries
  Lucid-Studio-code-v<ver>-s<shell>.bundle (about 1 MB). If the shell number matches, the Update button downloads only that,
  checks it, and restarts. Raise lucidShell whenever boot.js, the Electron version or the builder config changes; then only the
  full exe is offered. Only one code folder is ever kept (userData/code).
- Claude connector. Settings > Claude turns on a local-only server (127.0.0.1, secret token). The extension file
  mcp/Lucid-Studio-Claude.mcpb (rebuild with: node mcp/pack.js) installs into Claude Desktop with a double-click.

WHAT'S NEW IN 1.35.0
- 3D Build Explorer folders; imported 2D plans are sorted into folders.
- Library search bar; right-click or double-click empty space opens the + menu.

WHAT'S NEW IN 1.34.0
- Ctrl+Alt+V: clipboard list of everything you copied (saved with the studio).
- Undo and redo keep working after you switch boards.
- World boards: undo/redo, zoom, copy/paste, right-click add menu, World filter.

WHAT'S NEW IN 1.33.0
- Copy, cut and paste between boards of the same type (boards, 2D Build, 3D Build). 2D Build gets copy, cut and paste.

WHAT'S NEW IN 1.32.1
- Hold Alt while flying the 3D camera to move slowly (Ctrl is still fast).

WHAT'S NEW IN 1.32.0
- New Human part for judging sizes, with height presets.

WHAT'S NEW IN 1.31.2
- Explorer: Shift-click selects a whole range.

WHAT'S NEW IN 1.31.1
- Scale steps by the same amount as the Move step.

WHAT'S NEW IN 1.31.0
- Every toolbar button has a name. Part and Material menus have pictures.
- 3D Build: baseplate height, spawn where the camera points, distance ruler (also in 2D Build), Import next to Export.
- Explorer right-click: Hide group / Show group, eye on group rows.
- Imported models are saved to the Toolbox; Save piece keeps meshes and textures.
- Texture offset, repeat and rotation.
- Wedge fixed.
- Autosaves for 7 days (Settings > Autosaves) and crash safety.

WHAT'S NEW IN 1.30.0
- Imported models keep their textures (glb files). Textures are stored once per build and shared.
- 3D Build undo has no step limit (it only trims the oldest steps if the history gets enormous).
- All remaining measurements follow Metric/Imperial: image scale prompts, room area on the plan, tooltips.

WHAT'S NEW IN 1.29.0
- Taskbar icon: new app id, old pins rewritten, window icon set directly, Windows icon cache refreshed. If the old picture still shows, unpin once and pin again.
- Settings > Appearance > Measurements: metric or imperial for all 2D and 3D measurements.
- Right-click menu in the 3D Explorer and 3D view.
- Floor planner is now 2D Build; 3D is now 3D Build.
- Top bar: no slash; Settings is an icon beside minimize, maximize, close.
- New thin scroll bars. Negate icon redrawn with a red dashed circle.
- Fixed: undo of deleting one piece of a multi-part item restores it in the plan.

WHAT'S NEW IN 1.28.0
- 3D from a floor plan: the one big floor under everything is gone; every room now gets its own floor and ceiling (listed under Floors and Ceilings, recolorable in 3D)
- Your changes in 3D win: parts you delete (a floor, a ceiling, a door handle, one piece of a multi-part item) stay deleted when the plan rebuilds, and undo brings them back
- Plan doors and windows are no longer empty gaps: they get a built-in door (jambs, panels, handle) or window (frame, bars, glass), or your own piece from the Toolbox if you saved one named Door or Window
- Settings > Updates: Save and check now asks "Download now?" when a newer version exists
- 3D: new Import button (and drag a file onto the viewer) for .glb, .gltf, .obj, .stl and .ply models; big models are simplified to about 40,000 triangles so they save

WHAT'S NEW IN 1.27.0
- Settings > Appearance: one "How the Sidebar is shown" choice (Show icons, Hide completely, Auto hide) that applies to both sides
- 3D toolbar fits on one row: Move and Rotate step boxes lose their words, Color is a normal button whose icon and text take the chosen color, and when the window is narrow the buttons shrink to icons
- 2D toolbar gets the same treatment (step boxes without words, one row, Colors button takes the color of the selected piece)
- Right-click a piece in the 2D plan to hide it from the 2D plan (it stays in 3D) or hide it from 3D (it stays in the plan); right-click a part in 3D to hide it from or keep it out of the 2D plan, or show it again; the 2D right-click menu also lists hidden pieces so you can bring them back

WHAT'S NEW IN 1.26.3
- 3D import from a floor plan: a piece with only one part (a monitor, a keyboard, a lone wall or floor) is no longer wrapped in a group; groups stay for things made of several parts

WHAT'S NEW IN 1.26.2
- The right-hand Details panel is gone unless something is in it: it appears for entries and other panels, and hides again when they close
- 3D: Explorer and Properties appear when you select a part and hide when nothing is selected; the new Panels button (next to Part) pins them open

WHAT'S NEW IN 1.26.1
- 3D right-drag: camera now turns while the mouse is locked (it was reading the button state, which is empty under mouse lock)
- Taskbar and Start menu icon: the icon is copied to a plain .ico per version, used by the window, and an existing taskbar pin is rewritten to point at the new exe and icon
- Controls: Delete keys are white (white text on a red key; the label turns white on dark profiles)
- Speed: saving no longer rewrites the whole studio on every drag step; it writes once things settle (and when you switch away or close)
- Speed: leaked 3D listeners fixed, 3D memory freed when leaving the tab, 3D draws at up to 1.5x pixel density, connector lines redraw once per frame, fewer background timers and observers

WHAT'S NEW IN 1.26.0
- Right-click menus no longer show doubled separator lines
- Library: Worlds filter removed
- Library: Ctrl+right-click boards, plans, 3D builds and folders to multi-select; then right-click for one menu to move, recolor icons, duplicate, export or delete them all at once
- Settings > Appearance: radios and checkboxes line up, Color profiles shown once
- Settings > Controls: Delete keys show in red
- Image, MP3 and MP4 editors removed (Painting card kept)
- New Timeline row style (+ menu, between Row and Painting): selected cards are placed on a real timeline in order; drag left or right to reorder; right-click for Reverse / Take off
- Board tools removed (auto-arrange, templates, old timeline with the When field, trim and blueprint editing)

WHAT'S NEW IN 1.25.0
- 2D planner: Select, Move, Scale, Rotate and World tools with step boxes (Move steps in metres, Rotate steps in degrees)
- 2D planner: Rooms panel to name, resize, move, recolor, add, duplicate and delete rooms (including the rooms a Space Planner file brings in); walls, doors, windows and furniture can follow the room
- 3D: Stairs tool (drag from the bottom step to the top step; works in linked floor plans too)
- 3D: Shift-click selects only that one part, Ctrl-click selects or deselects the whole group
- 3D: right-drag now locks the mouse to the viewer so you can keep turning without leaving the window
- 3D: new look for the Move and Rotate step boxes
- New Export button on boards and worlds (web page, PNG, PDF, SVG, draw.io, text outline, Lucid board file) and Import a board file
- Settings > Backup: Export everything and Import everything (all boards, saved furniture, profiles, layout, shortcut changes, GitHub repository, backup drive)
- Settings: the Versions tab is gone (all versions are in Updates)
- Logo files rebuilt at every icon size for the exe, taskbar, Start menu and File Explorer

WHAT'S NEW IN 1.24.7
- Logo: every line and every gap is now exactly the same size

WHAT'S NEW IN 1.24.6
- Logo: softer corner rounding, and the bottom stripe now sits at the bottom of the circle with a fully rounded bottom

WHAT'S NEW IN 1.24.5
- Logo: only the sharp corners of the bottom stripes are rounded

WHAT'S NEW IN 1.24.4
- Logo: slightly rounded corners on the bottom stripes

WHAT'S NEW IN 1.24.3
- Logo: the center is now a half-circle arch like the others

WHAT'S NEW IN 1.24.2
- New logo: three arches and three stripes, all lines the same thickness

WHAT'S NEW IN 1.24.1
- Taskbar pin fix: pinning the running window now relaunches the real Lucid Studio.exe (not a temporary copy), so the pin keeps working after an update
- Each GitHub release now also has a fixed-name Lucid-Studio.exe; save it over the old one and any pin or shortcut to it keeps working

WHAT'S NEW IN 1.24.0
- Stairs button next to Window; the + button, Help, Roof and the Group / Save piece / Colors buttons are gone from the 2D planner
- Import button (image, Space Planner, DXF) and Export button (CAD .dxf, SVG, PNG, JPEG, WebP) in the 2D planner
- Furniture opens a picture gallery; your saved pieces live there too. 3D: Toolbox (the same gallery, with pictures) and Save piece
- 3D: Wall, Door and Window tools that draw like the 2D planner (doors show brown, windows white and see-through); toolbar starts Select, Move, Scale, Rotate, World; copy / cut / paste buttons removed
- 3D export: GLB (opens in Blender), OBJ, STL, PLY, DXF, PNG, JPEG, WebP
- Ctrl-click multi-selects and deselects in boards and the 2D planner
- Hidden floors can no longer be selected; vertical wall and floor moves survive 2D to 3D and back
- Right-drag in the 3D view no longer traps the mouse; no stray blue dot when you hold the mouse on a board
- Settings > Updates lists all versions; Start menu shortcut and taskbar identity fixed (unpin and re-pin the taskbar once)

WHAT'S NEW IN 1.23.0
- Floor plan: new Floors panel (like layers in Ibis Paint): show/hide, rename, fade, re-order, duplicate and delete floors. Every visible floor is drawn, so a see-through upper floor shows the one below
- Floor plan: imported walls, doors, windows and stairs (polygon shapes) can now be selected, moved, band-selected and deleted; doors and windows win over the wall under them
- 3D build: Move and Rotate increments are now two number boxes (metres, degrees); the toolbar wraps so nothing hides under the Details panel
- 3D build: Locked parts can be selected but not changed in any way (move, rotate, scale, colour, delete, group, union...)
- 3D build: moving any part of a window (glass, top, sill) now saves to the floor plan
- Split view: the boards in the split are pinned at the top of the Library; click Exit (or any other board) to leave, click the group to come back to the same boards

WHAT'S NEW IN 1.22.0
- 3D build: Scale tool works like Roblox Studio (drag one face and only that side grows; hold Ctrl for both sides)
- 3D build: holding right mouse, Ctrl flies faster, Shift goes down, Space goes up
- 3D build: bigger, clearer open/close arrows in the Explorer
- 3D build and floor plans: Export as CAD file (.dxf)
- Floor plans: Rename floor button
- Connectors: 8 attach points per card (every side and every corner); the arrows beside a selected card are gone (use the right-click and + menus)
- Split button removed from the top bar (still in the right-click menu of a board)
- Search bars centred on the screen
- Right-click Duplicate now behaves like Ctrl+D
- Settings > Controls: every shortcut can be changed, with a search box (key:d, "Copy")

WHAT'S NEW IN 1.21.0
- Ctrl+V pastes cards where they were copied from; Ctrl+Shift+V pastes at the mouse. Ctrl+D duplicates in place; Ctrl+Shift+D duplicates at the mouse.
- To-do lists are one editable area like a Google Doc: select and copy several lines, paste several lines at once.
- Right-clicking a misspelled word shows spelling suggestions (desktop app); anywhere else still opens the card menu.
- Phone view and Shrink stored images are removed.

WHAT'S NEW IN 1.20.0
- Popups (names, confirmations, messages) are now windows inside the app, not separate OS windows. Delete buttons and text are red.
- Connectors work like draw.io: spawn one from the + menu or the arrows around a selected card, drag its blue ends onto the x connection points, rounded elbow corners, a floating toolbar (line type, dash, arrowheads, corners, color, text, more).
- Text style (font, size, color, bold, italic, underline, alignment) for every card; rectangles can be square or rounded.
- Right-click a board > Split view: choose any layout and the spot for that board.
- Folder is in the + menu. Row replaces Swim lane. Delete is always last in menus. Rotate 90 and board layers are gone (floor plans keep floors).
- Settings: fixed layout, color profiles inside Appearance, Other tools inside Backup, no instruction text; entry types and tags are edited from an entry.
- 2D planner drag-select takes walls and furniture it touches; 3D F also scrolls the Explorer; sent-to-back cards stay back; Pinterest boards keep their real names; to-do items wrap.

WHAT'S NEW IN 1.19.0
- Icon toolbars for the floor plan and the 3D build (hover for the name; Ctrl+1-4 tools, Ctrl+Alt+G/I/N/U union, intersect, negate, separate, Ctrl+L lock, Ctrl+X cut).
- 3D camera: hold right mouse and drag to look around, W A S D Q E to fly, middle mouse to pan, scroll to zoom, F to focus.
- New Corner wedge part; Properties has collapsible Data / Transform / Appearance / Behavior sections.

WHAT'S NEW IN 1.18.0
- Split views: click Split in the top bar and pick a layout (2, 3 or 4 panes, e.g. three columns, two on top + one strip below, one strip on top + two below). Every pane can show any board, plan, world or 3D build. Drag the dividers to resize, pick the board from each pane's list or drag one from the Library.
- The floor plan no longer has its own 3D viewer (use a 3D build tab). Edits in a linked 3D build change the floor plan and edits in the floor plan change the 3D build.

BACKUP DRIVE
Click "Backup drive" and pick a folder on your flash drive. Every change is copied there.

GOOGLE (needed for doc sync and for importing private Google files)
One-time setup, about 10 minutes:
1. Go to console.cloud.google.com and create a project.
2. APIs & Services > Library: enable "Google Docs API" and "Google Drive API".
3. APIs & Services > OAuth consent screen: choose External, fill in a name and your email, add yourself as a Test user.
4. Credentials > Create credentials > OAuth client ID > type "Desktop app". Copy the client ID and client secret.
5. In Lucid Studio, on a board, click "Connect Google", paste the two values, and approve in your browser.
   (Google may warn the app is unverified. That is normal for your own test app: Advanced > Continue.)

DOC SYNC
On any note card click "Link doc" and paste a Google Doc link. The note and the doc then stay in sync (checked every 15 seconds).
- Use a doc made just for that note. Sync is plain text only. Writing a note change back REPLACES the doc's contents, so formatting, tables and images in the doc are lost.
- If you change both sides within the same 15 seconds, the doc's version wins.

IF GITHUB SAYS "No files were found with the provided path"
Your repository still has an OLD .github/workflows/build.yml (hidden folders are skipped when you drag files in).
Fix: on GitHub open .github/workflows/build.yml, click the pencil icon, replace everything with the text of build-workflow-copy.yml, and commit.
(Version 1.6.1 also makes the build leave a copy named Lucid-Studio.exe, so even the old file finds something.)

UPDATE CHECK (v1.15.1)
The GitHub build now also publishes a Release (tag v<version>) with the exe attached. In the app, click More > Check for updates / set update repository, type your GitHub repo as owner/name (it must be public to be checked), and the app will show an "Update available" button when a newer release exists.

3D BUILD TAB (v1.15.1)
+ > 3D build makes a Roblox Studio style tab: add Block, Ball, Cylinder, Wedge and Cone parts; Move, Scale and Rotate tools with handles; Explorer and Properties panels; materials, colors, transparency; Group; Union, Negate, Intersect; snapping; undo and redo; export OBJ, STL or a picture. Floor plan > Link to ... fills the tab from a floor plan and keeps it in sync. It uses three.js (MIT licence, in renderer/vendor). There is no scripting.

LAYOUT (v1.16.0)
Top bar: search (Ctrl+Shift+F), a red "No backup" pill only when no backup drive is connected, and Settings.
Left panel = Library (all boards, plans, worlds and 3D builds, with kind filters). Right panel = Details (inspector, entry and timeline panels).
Minimize either panel with the arrow just under the top bar (Ctrl+B left, Ctrl+Shift+B right).
Settings > Appearance: choose "show icons" or "hide completely" for minimized panels, and turn on auto-hide for either panel (it slides in when you move the mouse to that edge).

ONE-CLICK UPDATE (v1.16.2)
When "Update available" shows in the top bar, click it. The app downloads the newest exe from your GitHub Release, closes, swaps itself for the new file (same file name and folder as before, so desktop, taskbar and Start menu shortcuts keep working) and starts again. The file name keeps the version you first installed; the real version is shown in Settings > Updates. Your boards are stored separately and are kept. Needs the built exe, a public repo and a finished Release; otherwise it opens the download page.
