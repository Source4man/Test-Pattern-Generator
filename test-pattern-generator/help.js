// The guide. The Help window shows it, and standalone/build.py turns the same text into README.txt.
// # chapter, ## section, "- **Name**: text" for a control, "1. text" for a step. A line starting with @local or @claude
// only appears in the installable version or on claude.ai.
window.HELP = `
# What this is
The Test Pattern Generator makes full-size pictures for setting up projectors, and for the people who make content for them. It covers four jobs, one for each button at the top of the page:

- **Test pattern**: grids, color squares, crosshatch and color tests, for one projector or a blend of several.
- **Content template**: a guide for artists, showing the safe area, the best-view band, and railings, columns and other places to avoid.
- **Place image**: puts a finished picture on the canvas and crops it to fit the blend exactly.
- **Check photos**: reads a photo of the wall and tells you how to move each projector.

All four share the same surface, projectors and overlaps. If the test pattern lines up on the wall, templates and images made from the same setup will land in the same place.

Everything comes out as ordinary PNG files, so it works with Watchout, QLab, or anything else that can show a picture.
@local All the work happens on your own computer. The program needs no internet connection and sends nothing anywhere.

# Quick start
## One projector
1. Under Surface, type a project and a surface name.
2. Pick the projector's resolution under Preset size, or type the width and height. Use Rotate for portrait.
3. Choose a pattern type and adjust it.
4. Press Save, then Download PNG.

## A blend
1. Set the resolution of one projector under Surface.
2. Under Projectors and blend, set how many projectors go across and down.
3. Set the overlap in pixels, or switch Set up by to Finished canvas size and type the size you need.
4. Look through the tabs above the preview: Canvas is the whole picture, and the others are each projector's part.
5. Press Save, then Download all (zip) for one file per projector.

## Then the content
1. With the same setup open, press Content template. Add railings, columns and hidden areas, then save and send the PNG to whoever makes the content.
2. When the artwork comes back, press Place image, choose the file, and download the cropped result.

# The screen
- **Preview**: the picture you are making. It is shrunk to fit, so very thin lines can look softer than they really are.
- **Version**: the number and date under the title. See What's new, near the end of this guide.
- **Tabs above the preview**: with more than one projector, choose between the whole canvas and each projector's picture. Photos appear here too in Check photos.
- **Saved patterns**: your library, under the preview.
- **Settings**: the column on the right, or under the preview on a small screen. Click a heading to open or close it. Settings that don't apply are hidden.

## Buttons under the preview
- **Download PNG**: saves what the preview is showing, at full size: the canvas, or the projector whose tab is open.
- **Download inverted**: the same picture with light and dark swapped. Test patterns only. Color bars and logos keep their colors.
- **Download guides only**: the template's markings on a see-through background, to lay over artwork in Photoshop or After Effects. Content templates only.
- **Download all (zip)**: one zip with the canvas, a file for each projector, and a config file. Appears when there is more than one projector.
- **Download config**: saves the settings on screen as a small file you can upload again later, whether or not you have pressed Save.
- **Full screen**: shows the picture full screen. Press Esc to leave. For a true pixel-for-pixel picture, the display has to run at the same resolution as the file.
- **Actual pixels**: shows the preview at its real size so you can scroll around and check fine detail. Press it again to go back.
- **Hide preview**: puts the picture away, so your saves get the whole side of the window. Everything else still works. Press Show preview to bring it back.
- **Undo** and **Redo**: step back and forward through your changes.
- **Help**: opens this guide. It is at the top of the page.
@local - **Install app**: appears only when the program is opened from a web address, in a browser that can install it.
@local - **Update and reload**: appears when a newer version is ready.

# Saving and organizing
Saves are kept in folders: Project or exhibit, then Surface, then Pattern, then versions. The three names come from the Surface settings.

- **Save**: updates the save you have open. If you changed the project, surface or pattern name, or switched to another kind of pattern, it adds a new save instead and leaves the old one alone. The line next to the buttons says which it will do.
- **Save as new version**: keeps the old one and adds v2, v3 and so on under the same name.
- **New**: starts over with standard settings, keeping the project name.
- **Upload config**: adds the saves from one or more config files. You can also drag the files onto the page. A file with one pattern always becomes a new save. Patterns in a bigger file are skipped if they are already here.
- **Back up all**: one config file with everything in the library, including logos and placed images.
- **v1, v2, v3**: open that version. Clicking a pattern's name opens the newest one.
- **More**: shows the actions for a project, a surface or a pattern.

## Behind the More button
- **Add surface**: starts a new surface in that project.
- **Add pattern**: starts another pattern on that surface, with the same size and projectors.
- **Rename** and **Move or rename**: change the names. This moves every save inside.
- **Duplicate**: opens a copy to change and save under its own name.
- **Download config**: the saves in that folder, in one file. Only saved work is included.
- **Delete**: removes the saves. A message offers Undo for a few seconds. When there are several versions, Delete v2 (or whichever is open) removes just that one.

## Where your saves live
@local Saves are kept inside the browser you are using, on this computer only. Another browser, or another computer, starts empty. Clearing the browser's site data erases them.
@local If you opened the program by double-clicking the HTML file, keep that file in one place with the same name. Some browsers, Firefox among them, may treat a moved or renamed file as a new program with an empty library. The old saves come back if you put the file back.
@local Press Back up all before a job, before replacing the program with a newer version, and before clearing the browser. To move to another computer, back up there, then use Upload config here.
@claude Saves are kept with this page in your Claude account, so they follow you to any computer where you sign in. Press Back up all to keep a copy of your own or to move them to the installable version.
A placed image is stored with its save if the file is 32 MB or smaller. For a larger one, only the position is kept, and you choose the file again next time.
@claude A config file holds up to 24 MB of placed images. The page tells you if any were left out.

# Surface settings
- **Project or exhibit**: the top folder name. Optional.
- **Surface**: the wall or screen. It also appears in the picture.
- **Pattern name**: optional. Left empty, the pattern is called after its type.
- **Note**: a line of your own, such as throw, lens or location. Shown on test patterns.
- **Preset size**: common projector resolutions.
- **Width and height in pixels**: any size from 64 to 16384. With several projectors, this is the size of each one, not of the canvas.
- **Rotate**: swaps width and height.

# Projectors and blend
- **Projectors across** and **Projectors down**: up to 8 by 4. They are numbered from the top left, row by row.
- **Set up by**: Overlap size lets you type the overlap and works out the canvas. Finished canvas size lets you type the canvas and works out the overlap.
- **Different overlap at each seam**: gives every seam its own number. Needs three or more in a row.
- **Overlap in pixels**: how much neighbors share, from 0 to just under a full projector.
- **Finished canvas in pixels**: the size you want in the end.
- **Crop off the outside edges, in pixels**: trims the canvas where the projectors spill past the surface. The projector files stay full size, with black in the trimmed part.
- **Projector label**: the word before each number, such as VPJ.
- **Own line color per projector**: draws each projector's lines in its own color. Where two overlap and line up, red and green lines add up to yellow. Separate red and green lines mean they are out of line.
- **Odd projectors** and **Even projectors**: those two colors. When projectors are stacked in rows, the colors alternate like a checkerboard so neighbors never match, and these list the projector numbers instead if that isn't odd and even.
- **Mark the overlaps**: shows the edges, the middle and the width of each overlap.
- **Projector names**: shows VPJ 1, VPJ 2 and so on in the picture.
- **Projector files show**: Part of the canvas gives each projector its piece of the whole picture, for checking the blend. A pattern of its own gives each one a complete pattern, for focus and geometry before you blend.
- **Fade the overlaps**: builds the soft edges into the projector files. Leave it off if the projectors or the playback software do the blending, or it gets applied twice.
- **Fade gamma**: the shape of that fade. 2.2 suits most projectors. If the overlap looks too bright or too dark, change it in small steps.
- **Inverted copies in the zip**: adds a light and dark swapped version of every file.
- **Blend masks in the zip**: adds a black and white mask for each projector, for software that takes a mask picture.

# Test pattern settings
## Pattern
- **Type**: Grid is for geometry and focus. Squares gives every square its own color and name, which shows blend mistakes quickly. 45° hatch shows small offsets that straight lines can hide. Color tests fill the picture with bars, ramps and fields.
- **Test**: which color test to show. The list is below.
- **Intensity %**: the brightness of the color test.
- **Number of steps**: how many gray steps to show.
- **Field color**: the color of the solid field.
- **Hide panel and marks**: shows the color test alone, with no name, logo or lines.
- **Set spacing by**: count the squares down, count them across, or give the size in pixels.
- **Spacing**: that number. The line under it gives the exact size and how many whole squares fit.
- **Direction**: which way the diagonal lines run: Both ways, Rising right, or Falling right.
- **Square colors**: Full mix, Pure RGB and CMY, or Checkerboard.
- **Crosshatch on top**: adds diagonal lines over the pattern.
- **Start from**: measures the squares from the center or from the top left corner.
- **Line width (px)**: how thick the lines are. 0 hides the grid lines.
- **Heavy line every**: draws every so many lines in the heavy line color. 0 turns this off.
- **Don't Press**: we asked nicely. If it's too late, press it again to put the grid back.

## The color tests
- **Color bars**: the eight basic colors, to check that every color arrives and is in the right order.
- **SMPTE-style bars**: the familiar broadcast layout, for a quick look at color and black level. It is not a certified signal.
- **Color ramps**: smooth fades from black, to find banding and color shifts.
- **Gray steps**: even steps from black to white, to compare gamma between projectors.
- **Near black and white**: the darkest and brightest few percent, to set brightness and contrast.
- **Contrast checkerboard**: 16 black and white blocks, for contrast readings.
- **Hue and saturation**: every hue, from strong to pale.
- **Solid field**: one flat color, for matching brightness and color and for finding hot spots.

## Color
- **Inverted**: swaps light and dark.
- **Lines**: the main line color. The small swatches are shortcuts. In a blend, picking a swatch turns off Own line color per projector.
- **Heavy lines**, **Background**, **Text**, **Circles** and **Border**: the color of each of those parts.
- **Crosshatch on top**: the color of the added diagonal lines.
- **Panel color 1** and **Panel color 2**: the two colors of the House panel and the corner names.

## Labels and marks
- **Style**: House panel is the framed block. Classic text is large plain text in the middle. Off shows neither, and no logo or bars, which leaves the pattern with its corner names, circles and other marks.
- **Name and size text**: shows the surface name, size, shape and number of squares.
- **Project name**: adds the project to that text. The pattern name and version are always part of it.
- **Text size %**: the size of the panel or text.
- **Text background %**: puts a plate in the background color behind the Classic text and its logo, for busy patterns such as Color squares. 0 turns it off.
- **Panel background %**: how solid the panel's background is. At 0 the grid shows straight through.
- **Panel frame %**: how solid the colored frame is.
- **Panel position**: below, on, or above the center.
- **Square and step labels**: the letters and numbers along the edges, in the squares, or on the steps.
- **Corner names**: Top left, Top right and so on, to catch a flipped or rotated picture.
- **Center lines**, **Circles** and **Border**: turn each of these on or off. A circle that looks like an egg means the picture is stretched.
- **Color bars** and **Color bar size %**: a strip of color bars inside the pattern.
- **Gray steps** and **Gray step size %**: a strip of grays inside the pattern.

## Logo
Used on test patterns and templates.
- **Logo**: House Lumina or LCARS colors, with the name or mark only, your own logo, or none.
- **Logo size %**: how large it is.
- **Add a logo**: uses a PNG, JPEG, WebP or SVG file. A PNG with a see-through background looks best.
- **Remove this logo**: takes one of your own logos off the list.

# Content template settings
The canvas and its size come from your surface and blend.

## Template
- **Safe area**: the green dashed line. Text, logos and faces should stay inside it. A railing or column that runs along most of one side pushes it back by itself.
- **Safe area, pixels in from each edge**: the margins.
- **Best-view band**: the strip most visitors look at.
- **Best-view band, pixels in from each edge**: where it starts and ends.
- **Name and size**: the title in the middle.
- **Center lines and circle**: for judging the middle and the proportions.
- **Grid**: the same squares as your test pattern.
- **Shade the overlaps**: shows where projectors overlap.
- **Show one 4K file**: outlines how much a 3840 × 2160 file covers at full size. For canvases larger than that.
- **Title color** and **Background**: the template's colors.

## Walls, railings and other areas
Press a button to add an area, then drag it in the preview. Drag an edge or corner to resize it. Edges snap to the canvas, to its middle and to other areas. The arrow keys move the selected area by 1 pixel, or by 10 with Shift.
- **+ Wall section**: a wall with its own title and safe area, for a canvas that covers several walls. It shows which pixels to export.
- **+ Background only**: a place where the picture shows but details get lost, such as behind a railing.
- **+ Not seen**: part of the canvas visitors can't see.
- **+ Blocked**: a column or bracket where nothing shows.
- **Name of the area**: the label in the picture, such as Steel column.
- **Left, Top, Width and Height**: the exact position in pixels.
- **Remove**: deletes the area.

# Place image settings
Drag the picture in the preview to move it, and scroll over it to resize it. The arrow keys move it by 1 pixel, or by 10 with Shift. The text under the button says what is cropped, what is left empty, and whether the picture is being enlarged.
- **Choose an image**: a PNG, JPEG, WebP, GIF, AVIF or SVG file. You can also drop one on the page. After that the button says Choose another image. A new file of the same shape takes over the old one's position.
- **Placement**: Fill the canvas covers everything and crops the rest. Show the whole image crops nothing and may leave empty strips. Fit inside the safe area uses your template's safe area. By hand is what you get when you change the size or position yourself.
- **Size %**: 100 means one image pixel for each canvas pixel. Above 100, the picture gets softer.
- **Position of the image, in pixels**: how far its top left corner is from the canvas's top left corner.
- **Empty area color**: what shows where the picture doesn't reach.
- **Show template on top (never exported)**: lays your template over the preview while you work. Downloads never include it.

In Watchout or QLab, use the canvas file at 100% where you had the test pattern canvas, or put each projector's file on its own output. Files come out as PNG in ordinary sRGB color, with no transparency.

# Check photos
This is experimental. It has been tested on simulated photos, not yet on many real walls. It measures position only, not brightness or color.

## How to do it
1. Set up the blend exactly as it is on the wall, then press Download marker files.
2. Put each projector's own file on that projector. The files are different, so one picture stretched over the whole canvas won't work.
3. Turn edge blending off, but leave keystone, corner pin and warping as they are.
4. Darken the room. Stand where one photo shows the whole picture, and tap a marker on your phone so it sets the exposure.
5. Choose the photo here. Every marker it reads gets a colored outline.
6. Follow the directions, take a new photo and repeat until the overlaps say Lined up.

If one photo can't show everything, take several that share some markers and choose them together. If you photograph projectors one at a time, the camera must not move at all in between, so use a tripod.

## Buttons and settings
- **Download marker files**: one picture for each projector.
- **Marker brightness %**: lower it if the markers glow or look washed out in the photo.
- **Choose photos**: JPEG or PNG. New photos replace the old ones. If an iPhone photo won't open, set Camera > Formats to Most Compatible.
- **Try a simulated photo**: makes a photo with random errors, so you can practice without a projector.
- **Clear**: removes the photos.
- **Line up to**: one projector that stays put, Share the difference so they all move a little, or Four points on the wall.
- **Four points on the wall**: drag the yellow targets in photo 1 to where the canvas corners should land. This also makes the picture level and square to the wall.
- **Only pull inward**: for corner pins that can't push past the edge of the image. The whole picture gets slightly smaller.
- **Apply and shoot again**: for simulated photos only. Shows what following the directions would do.
- **Save directions**: the directions as a text file.

## Reading the directions
- **Overlap of two projectors**: how far apart they are at five places along the overlap. On a curved wall, go by these numbers.
- **Overall**: the move, turn and size change that does most of the work, for lens shift, zoom or whole-image controls.
- **Move the corners**: the same correction as a corner pin. Use this or Overall, not both.

All distances are in the projector's own pixels, and directions are as you see them facing the wall. The pink arrows are drawn longer than real. The label in the photo says by how much.
Photos are not saved. They stay in memory until you clear them or close the page.

# Keyboard
- **Ctrl+S** (Cmd+S on a Mac): save.
- **Ctrl+Z** (Cmd+Z): undo. Add Shift to redo.
- **Arrow keys**: move the selected area or the placed image by 1 pixel, or by 10 with Shift. Click the preview first.
- **Esc**: leave full screen or close this guide.

# What's new
The version is under the title at the top of the page, at the top of this guide, and in the config files you save.
@local To see if a copy is current, compare its number with the newest one you were given or with the Claude page. A copy opened by double-clicking never checks for updates. An installed one shows Update and reload when its web address has a newer version, and has a Check for update button in this menu.
@local To update a double-click copy, press Back up all first. Then put the new HTML file in the same folder under the same name, replacing the old one. If your library comes up empty, use Upload config with the backup.
## Version 1.1.4, December 31, 2026
@local - Check for update: a button at the bottom of this menu.
@local - Updating no longer loses changes you haven't saved.
- Classic text shows the pattern name and version.
- Style has a third choice, Off, for a pattern with no label or logo.
- Hide preview: gives your saves the whole side of the window.
- The projector color labels now say which projectors get which color.
- The title is spelled Test Pattern Generator.
## Version 1.1.3, December 30, 2026
- Text background %: a plate behind the Classic text, for busy patterns.
- Classic text uses the same font as the House panel.
- The logo under Classic text stays clear of the labels along the bottom edge.
- Shorter install steps in this guide.
- One switch you shouldn't press.
## Version 1.1.2, December 30, 2026
- Steps in this guide for installing the app on a Mac or Windows computer.
## Version 1.1.1, December 30, 2026
- A test of the update button. Nothing else changed.
## Version 1.1, December 25, 2026
- This guide, under Help and as README.txt.
- The version number under the title.
- The LCARS House Lumina mark as the icon.
## Version 1.0, December 25, 2026
- First version that runs without Claude: test patterns, blends, content templates, placed images and photo checks. Config files carry placed images.

# If something goes wrong
- **Lines look uneven in the preview**: that comes from shrinking the picture. Press Actual pixels or open the downloaded file.
- **Lines look uneven on the wall**: something is resizing the picture. Check that the output resolution matches the file, and that the projector's scaling, overscan and keystone are off.
- **The overlap has a bright or dark band**: check that blending is switched on in only one place, then adjust the gamma.
- **The canvas is too large for one PNG**: browsers have a size limit. The projector files still work.
- **The image is not loaded**: the original wasn't stored with the save. Choose the file again and it goes back to the same place.
- **No markers found**: get closer, hold the camera steady, darken the room and lower the marker brightness.
- **Markers from a different setup**: the size, number of projectors, overlap or crop changed after you made the marker files. Make new ones.
@local - **My saves are gone**: check that you are in the same browser and opened the same file from the same place. If the browser's data was cleared, upload your last backup.
@local - **A download doesn't appear**: look in the browser's downloads list. Some browsers ask for permission the first time.
@local
@local # Installing it as an app
@local You don't have to install anything. Double-clicking the HTML file is enough, and it works offline.
@local To get it as an app with its own icon and window, open its web address and follow the steps for your computer. House Lumina's copy is at https://source4man.github.io/Test-Pattern-Generator/test-pattern-generator/
@local After it has loaded once, it also opens without internet. Try that with Wi-Fi off before you rely on it at a job.
@local ## On a Mac
@local 1. Open the address in Safari. This needs macOS Sonoma or newer.
@local 2. Choose **File > Add to Dock**, then **Add**.
@local
@local Chrome and Edge on a Mac work too: press **Install app** on the page. Firefox on a Mac can use the page but can't install it.
@local ## On Windows
@local 1. Open the address in Edge or Chrome.
@local 2. Press **Install app** on the page. You can then pin it to the taskbar.
@local
@local Firefox 143 or newer can also add it to the taskbar, with the web apps button in its address bar.
@local ## Moving your saves in
@local Each browser and each installed app keeps its own saves, and so does the double-click file.
@local
@local 1. In the old copy, press **Back up all**.
@local 2. In the newly installed app, press **Upload config** and choose that file.
@local
@local ## Getting updates
@local 1. Open Help and press **Check for update** at the bottom of the menu. The app also checks each time it opens.
@local 2. Press **Update and reload** when it appears. Your saves and what you are working on stay where they are.
@local
@local # Credits
@local Made for House Lumina. The fonts are Antonio and Inter, both under the SIL Open Font License.
`.trim();
{
  const here = window.localImage ? '@local' : '@claude';
  const lines = window.HELP.split('\n').filter(l => l[0] !== '@' || l.startsWith(here)).map(l => l.replace(/^@\w+ ?/, ''));
  const box = document.createElement('dialog'), nav = document.createElement('nav'), text = document.createElement('div'); box.id = 'guide'; box.setAttribute('aria-label', 'Guide'); text.className = 'text'; text.tabIndex = 0;
  const words = (e, s) => { s.split('**').forEach((t, i) => t && e.append(i % 2 ? Object.assign(document.createElement('b'), { textContent: t }) : t)); return e; };
  let list = null;
  for (const l of lines) {
    const m = /^(##?|-|\d+\.) (.+)$/.exec(l), kind = m && (m[1][0] === '#' ? 'h' + (m[1].length + 1) : m[1] === '-' ? 'UL' : 'OL');
    if (!m) { list = null; if (l) text.append(words(document.createElement('p'), l)); continue; }
    if (kind[0] === 'h') { list = null; const h = words(document.createElement(kind), m[2]); text.append(h); if (kind === 'h2') { const b = document.createElement('button'); b.textContent = m[2]; b.onclick = () => h.scrollIntoView(); nav.append(b); } continue; }
    if (list?.tagName !== kind) text.append(list = document.createElement(kind)); list.append(words(document.createElement('li'), m[2]));
  }
  if (window.checkUpdate) {
    const b = document.createElement('button'), ask = 'Check for update'; b.id = 'checkup'; b.textContent = ask; b.setAttribute('aria-live', 'polite'); nav.append(b);
    let go = null, busy = false, back = 0;
    b.onclick = async () => {
      if (go) { b.textContent = 'Updating...'; return go(); }
      if (busy) return; busy = true; clearTimeout(back); b.textContent = 'Checking...';
      try { if (!navigator.onLine) throw 0; go = await window.checkUpdate(); b.textContent = go ? 'Update and reload' : 'You have the newest'; }
      catch { b.textContent = navigator.onLine ? "Couldn't check. Try again" : 'No internet'; }
      b.classList.toggle('go', !!go); busy = false; if (!go) back = setTimeout(() => b.textContent = ask, 5000);
    };
  }
  const shut = document.createElement('button'); shut.textContent = 'Close'; shut.className = 'go'; shut.onclick = () => box.close();
  const top = document.createElement('header'), title = document.createElement('h1'); title.textContent = 'Guide'; top.append(title, Object.assign(document.createElement('small'), { textContent: document.getElementById('ver').textContent }), shut); box.append(top, nav, text); document.body.append(box);
  box.onclick = e => { if (e.target === box) box.close(); };
  document.getElementById('help').onclick = () => { box.showModal(); text.focus(); };
}
