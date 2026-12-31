// The guide. The Help window shows it, and standalone/build.py turns the same text into README.txt.
// # chapter, ## section, "- **Name**: text" for a control, "1. text" for a step. A line starting with @local or @claude
// only appears in the installable version or on claude.ai.
window.HELP = `
# What this is
Makes full-size pictures for setting up projectors, and guides for the people who make content for them. The four buttons at the top of the page choose what to make:

- **Test pattern**: Grids, color squares, crosshatch and color tests, for one projector or a blend.
- **Content template**: A guide for artists, showing the safe area, the best-view band, and railings, columns and other places to avoid.
- **Place image**: Positions finished artwork on the canvas and crops it to fit the blend exactly.
- **Check photos**: Reads a photo of the wall and tells you how to move each projector.

All four use the same surface, projectors and overlaps. If the test pattern lines up on the wall, templates and images from the same setup land in the same place.

Every picture is an ordinary PNG file, for Watchout, QLab, or anything else that can show a picture.
@local All the work happens on your own computer. The program needs no internet connection and sends nothing anywhere.

## Words used here
- **Surface**: The wall or screen you are projecting on.
- **Canvas**: The whole picture for that surface. With one projector, it is the same size as the projector.
- **Overlap**: The strip that two neighboring projectors both cover.
- **Label**: The block in the middle of a test pattern with the name, size, color bars and logo.

# Quick start
This chapter covers what you need for most jobs, in plain words. Anything not mentioned here can stay as it is. The later chapters explain every setting.

## The basic idea
You describe the wall and the projectors once. The program then makes pictures that fit them exactly. You put those pictures on the projectors, look at the wall, and adjust the projectors until the pattern looks right.

The preview on the left shows the picture. The settings are on the right. Change a setting and the preview changes right away. If you don't like it, press Undo.

## The settings you need
- **Surface**: The name of the wall. It is printed in the picture, so you can tell your files apart.
- **Preset size**: The resolution of one projector. This has to be right, or the lines will look blurry.
- **Projectors across** and **Projectors down**: How many projectors make up the picture. For a single projector, leave both at 1.
- **Overlap in pixels**: How much two neighboring projectors cover the same part of the wall. Only for a blend.
- **Type**: Which pattern to show. Start with Grid.
- **Spacing**: How many squares there are. More squares show finer detail. Fewer are easier to see from far away.
- **Save**: Keeps the setup, so you can open it again later.
- **Download PNG** or **Download all (zip)**: Gives you the files to put on the projectors.

## Test one projector
1. At the top of the page, press Test pattern.
2. Under Surface, type a name for the wall.
3. Under Preset size, pick your projector's resolution. If it isn't listed, type the width and height. If the projector is on its side, press Rotate.
4. Under Pattern, choose Grid.
5. Press Save, then Download PNG.
6. Show that file on the projector at 100%, filling the whole screen.

Then look at the wall:
- **Focus**: The lines and small text should be sharp in the middle and in all four corners.
- **Shape**: The squares should be square and the circles round. If they aren't, adjust the projector's position, lens or keystone.
- **Edges**: You should see the whole border. If part of it is missing, something is cropping or resizing the picture.
- **Direction**: The corner names should be readable and in the right corners. If not, the picture is flipped or rotated.

## Set up a blend
A blend is two or more projectors making one large picture. Neighbors overlap a little, so there is no gap between them.
1. Under Preset size, pick the resolution of one projector, not of the whole picture.
2. Set Projectors across and Projectors down.
3. Type the overlap in pixels. If you know the size of the finished picture instead, change Set up by to Finished canvas size and type that.
4. Press Save, then Download all (zip). The zip has one file for each projector, and one of the whole picture, called Canvas.
5. Put each projector's file on that projector. If your playback software splits the picture for you, give it the Canvas file instead.

Turn off edge blending while you line things up, then look at the overlaps:
- **Lined up**: The red and green lines sit on top of each other and look yellow.
- **Not lined up**: You see separate red and green lines side by side. Move or warp one projector until they meet.

Then turn edge blending on, in the projectors or in the playback software. The overlap should look as bright as the rest of the picture. If you see a bright or dark band, adjust the blending there.

## Make a guide for your artists
1. Open the setup you saved, and press Content template at the top of the page.
2. Under Walls, railings and other areas, add anything that gets in the way, such as a railing or a column. Drag each one into place.
3. Press Save, then Download PNG, and send that file to whoever makes the content.

The picture shows them how large to make the artwork, and which parts of the wall to keep clear. Text, logos and faces belong inside the green dashed line.

## Fit the finished artwork
1. Open the same setup, and press Place image at the top of the page.
2. Press Choose an image and pick the artwork.
3. Drag it to move it, or change Placement. Fill the canvas is usually what you want.
4. Download it the same way as the test pattern. It now fits your wall exactly.

## Keep your work safe
- **Save**: Press it before you close the page. Your saves are listed under the preview.
- **Save as new version**: Use it to try something without losing what you had.
- **Back up all**: Downloads all your saves as one file. Do this before a job, and keep the file somewhere safe. Upload config brings them back.

# The screen
- **Preview**: Shows the picture, shrunk to fit. Very thin lines can look softer here than in the file.
- **Version**: Shows the program's version and date, under the title.
- **Tabs above the preview**: Select the whole canvas or one projector's picture. In Check photos, they also select a photo.
- **Saved patterns**: Lists everything you have saved, under the preview.
- **Settings**: The column on the right, or below on a small screen. Click a heading to open or close it. Settings with no use at the moment are hidden.
- **Resize bars**: The short bars under the preview and beside the settings. Drag one to give a part of the page more room. When the settings are wide enough, they split into two columns. Double-click a bar to go back to the standard size. Your sizes are remembered. Hidden in a narrow window.

## Buttons under the preview
- **Download PNG**: Saves the picture in the preview at full size: the canvas, or the projector whose tab is open.
- **Download inverted**: Saves the same picture with the Inverted setting switched. Test patterns only.
- **Download guides only**: Saves only the template's markings, on a transparent background, to lay over artwork. Content templates only.
- **Download all (zip)**: Saves the canvas, every projector's file and a config file in one zip. Appears with two or more projectors.
- **Download config**: Saves the current settings as a small file for Upload config.
- **Full screen**: Fills the screen with the picture. Press Esc to leave. For exact pixels, the display must run at the picture's resolution.
- **Actual pixels**: Shows the preview at full size, to check detail. Press again to shrink it to fit.
- **Hide preview**: Hides the picture to make room for your saves. Changes no settings.
- **Undo** and **Redo**: Step back and forward through your changes to the settings.
- **Help**: Opens this guide. At the top of the page.
@local - **Install app**: Installs the program as an app. Appears only at a web address, in a browser that can install it.
@local - **Update and reload**: Installs a newer version. Appears when one is ready.

# Saving and organizing
Saves are sorted into folders by three names from the Surface settings: Project or exhibit, then Surface, then Pattern name. Each pattern can have several versions.

- **Save**: Updates the open save. If a name or the kind of picture changed, adds a new save instead. The line next to the buttons says which.
- **Save as new version**: Adds v2, v3 and so on under the same names, and keeps the earlier versions.
- **New**: Resets every setting except the project name. Your saves stay.
- **Upload config**: Adds the saves from config files. You can also drag the files onto the page. A single pattern always becomes a new save. From a bigger file, patterns you already have are skipped.
- **Back up all**: Downloads every save, with logos and placed images, as one config file.
- **v1, v2, v3**: Open that version. Clicking the pattern's name opens the newest one.
- **More**: Shows the actions below for one project, surface or pattern.

## Behind the More button
- **Add surface**: Starts a new surface in that project.
- **Add pattern**: Starts another pattern on that surface, with the same size and projectors.
- **Rename** and **Move or rename**: Change the folder names, for every save inside.
- **Duplicate**: Opens a copy, to change and save under its own name.
- **Download config**: Downloads the saves in that folder as one config file. Unsaved changes are not included.
- **Delete**: Deletes every save in that folder. Delete v2, for example, deletes only that version. Undo is offered for a few seconds.

## Where your saves live
@local Saves are kept inside the browser you are using, on this computer only. Another browser, or another computer, starts empty. Clearing the browser's site data erases them.
@local If you opened the program by double-clicking the HTML file, keep that file in one place with the same name. Some browsers, Firefox among them, may treat a moved or renamed file as a new program with no saves. The old saves come back if you put the file back.
@local Press Back up all before a job, before replacing the program with a newer version, and before clearing the browser. To move to another computer, back up there, then use Upload config here.
@claude Saves are kept with this page in your Claude account, so they follow you to any computer where you sign in. Press Back up all to keep a copy of your own or to move them to the installable version.
A placed image is stored with its save if the file is 32 MB or smaller. For a larger one, only the position is kept, and you choose the file again next time.
@claude A config file holds up to 24 MB of placed images. The page tells you if any were left out.

# Surface settings
These apply to all four kinds of picture.
- **Project or exhibit**: Names the top folder for your saves. Also printed in the label and the template title. Optional.
- **Surface**: Names the wall or screen. Used as the folder inside the project, and as the large name in the picture.
- **Pattern name**: Names the pattern in saves, file names and the label. Left empty, it uses the pattern type, such as Grid.
- **Note**: Adds a line of your own to the test pattern's label, such as throw, lens or location.
- **Preset size**: Sets the width and height to a common projector resolution.
- **Width and height in pixels**: Sets the resolution of one projector, from 64 to 16384. In a blend, this is not the canvas size.
- **Rotate**: Swaps the width and height.

# Projectors and blend
Everything after the first two settings appears only with two or more projectors.

## Layout
- **Projectors across**: Sets how many projectors sit side by side, up to 8.
- **Projectors down**: Sets how many rows of projectors there are, up to 4. Projectors are numbered left to right, starting with the top row. In a blend 3 across and 2 down, the top row is 1, 2, 3 and the bottom row is 4, 5, 6.
- **Set up by**: Selects which size you type. Overlap size: the canvas is worked out from it. Finished canvas size: equal overlaps are worked out from it.
- **Different overlap at each seam**: Gives every overlap its own number. Needs three or more projectors in a row or column.
- **Overlap in pixels**: Sets the width of the strip that two neighbors share, from 0 to just under a full projector.
- **Finished canvas in pixels**: Sets the canvas size you want after cropping. The overlaps change to match it.
- **Crop off the outside edges, in pixels**: Trims the canvas where projectors spill past the surface. Projector files stay full size, with black in the trimmed part. With Finished canvas size, this shrinks the overlaps instead of the canvas.

## Projector marks on test patterns
- **Projector label**: Sets the word before each projector's number, such as VPJ. Used in the picture, the tabs and the file names.
- **Own line color per projector**: Draws each projector's lines in its own color, instead of the Lines color. In an overlap, red and green lines that line up look yellow. Separate red and green lines are out of line.
- **Odd projectors** and **Even projectors**: Set the two colors for projector lines, names and overlap edges. With rows, the colors form a checkerboard, and these labels list the projector numbers instead.
- **Mark the overlaps**: Draws both edges and the middle of each overlap, with its width in pixels.
- **Projector names**: Prints each projector's label and number, such as VPJ 1, in its part of the picture.

## Projector files
- **Projector files show**: Selects what each projector's test pattern file contains. Part of the canvas: its piece of the whole picture, for checking the blend. A pattern of its own: a complete pattern, for focus and geometry.
- **Fade the overlaps**: Darkens the overlaps in the projector files to make soft edges. Leave it off if the projectors or playback software do the blending. Not used with A pattern of its own.
- **Fade gamma**: Sets the curve of Fade the overlaps and of the blend masks. 2.2 suits most projectors. Change it in small steps if the overlap looks too bright or dark.
- **Inverted copies in the zip**: Adds a second set of files with the Inverted setting switched. Test patterns only.
- **Blend masks in the zip**: Adds a black and white mask for each projector, for software that blends from a mask picture. Works with Fade the overlaps on or off.

# Test pattern settings
## Pattern
- **Type**: Selects the pattern. Grid: geometry and focus. Squares: a color and name for every square, to find blend mistakes. 45° hatch: diagonal lines, for small offsets. Color tests: bars, ramps and flat colors.
- **Test**: Selects which color test to show. See The color tests below.
- **Intensity %**: Dims the color test. SMPTE-style bars and Near black and white have fixed levels, so it is hidden for them.
- **Number of steps**: Sets how many grays the Gray steps test shows, from 2 to 64.
- **Field color**: Sets the color of the Solid field test. Intensity % dims it.
- **Hide panel and marks**: Shows a color test with no label, corner names, lines, circles or projector marks. While it is on, most settings under Color and Labels and marks do nothing.
- **Set spacing by**: Selects what the Spacing number means: squares in the height, squares in the width, or the size of one square in pixels.
- **Spacing**: Sets the size of the squares and the distance between diagonal lines. The exact size is shown under it.
- **Direction**: Selects the diagonal line direction: Both ways, Rising right, or Falling right. Applies to 45° hatch and to Crosshatch on top.
- **Square colors**: Selects the colors for Squares: Full mix, Pure RGB and CMY, or Checkerboard, which uses the Background and Text colors.
- **Crosshatch on top**: Adds diagonal lines over the pattern. Direction and Spacing apply to them.
- **Start from**: Selects where the squares are measured from: Center or Top left corner.
- **Line width (px)**: Sets the thickness of grid and diagonal lines. Also thickens the border, circles, center lines and overlap marks. 0 hides the grid lines.
- **Heavy line every**: Draws every so many lines in the Heavy lines color, at the same thickness. 0 turns it off.
- **Don't Press**: We asked nicely. If it's too late, press it again to put the grid back.

## The color tests
- **Color bars**: Shows the eight basic colors, to check that every color arrives and is in the right order.
- **SMPTE-style bars**: Shows the familiar broadcast layout, for a quick look at color and black level. Not a certified signal.
- **Color ramps**: Shows smooth fades from black, to find banding and color shifts.
- **Gray steps**: Shows even steps between black and white, to compare gamma between projectors.
- **Near black and white**: Shows the darkest and brightest few percent, to set brightness and contrast.
- **Contrast checkerboard**: Shows 16 black and white blocks, for contrast readings.
- **Hue and saturation**: Shows every hue, from strong to pale.
- **Solid field**: Shows one flat color, to match brightness and color and to find hot spots.

## Color
- **Inverted**: Swaps light and dark in the background, text, circles and added crosshatch, or in a whole color test. Other lines, the color bars and the panel frame keep their colors.
- **Lines**: Sets the color of grid, 45° hatch and center lines. The swatches are shortcuts. In a blend, Own line color per projector replaces this color, and picking a swatch turns that off.
- **Heavy lines**: Sets the color of the lines picked out by Heavy line every.
- **Background**: Sets the color behind the pattern, the panel and the Classic text plate.
- **Text**: Sets the color of the label's text and the grid's edge labels. Also colors the center lines on Squares and color tests.
- **Circles**: Sets the color of the circles.
- **Border**: Sets the color of the line around the edge of the canvas.
- **Crosshatch on top**: Sets the color of the diagonal lines that Crosshatch on top adds.
- **Panel color 1**: Sets the color of the panel's upper frame and project name. Also colors the Top left and Bottom right corner names.
- **Panel color 2**: Sets the color of the panel's lower frame and the size. Also colors the Top right and Bottom left corner names.

## Labels and marks
- **Style**: Selects the label in the middle. House panel: a framed block. Classic text: large plain text. Off: no label, color bars, gray steps or logo.
- **Name and size text**: Shows the label's text: name, size, shape, number of squares and note.
- **Project name**: Adds the project or exhibit name to that text. Also applies to the title on content templates.
- **Label size %**: Scales the whole label together: text, color bars, gray steps and logo. The label stops growing when it fills the canvas.
- **Text background %**: Sets how solid the plate behind Classic text and its logo is, for busy patterns such as Squares. 0 removes the plate.
- **Panel background %**: Sets how solid the area behind the House panel's text is. At 0, the pattern shows through.
- **Panel frame %**: Sets how solid the House panel's colored frame is.
- **Panel position**: Places the House panel below, on, or above the center of the canvas.
- **Square and step labels**: Shows the numbers and letters along a grid's edges, the name in each square, or the percentages on a color test.
- **Corner names**: Labels the four corners of the canvas, such as Top left, to catch a flipped or rotated picture.
- **Center lines**: Draws one line across and one down through the middle of the canvas.
- **Circles**: Draws circles that fill the shorter side of the canvas. If they look like eggs on the wall, the picture is stretched.
- **Border**: Draws a line around the edge of the canvas, to check that nothing is cut off.
- **Color bars**: Adds a strip of color bars to the label.
- **Color bar size %**: Scales that strip only, in addition to Label size %.
- **Gray steps**: Adds a strip of grays, black to white, to the label.
- **Gray step size %**: Scales that strip only, in addition to Label size %.

## Logo
Used in the label of test patterns and in the title of content templates.
- **Logo**: Selects the logo: House Lumina or LCARS colors, with the name or mark only, one of your own, or none.
- **Logo size %**: Scales the logo only. On test patterns, this is in addition to Label size %.
- **Add a logo**: Adds a PNG, JPEG, WebP or SVG file to the logo list. A PNG with a transparent background looks best.
- **Remove this logo**: Removes the selected logo from the list. Only works on logos you added.

# Content template settings
The canvas size comes from the Surface and Projectors and blend settings.

## Template
- **Safe area**: Draws a green dashed line that text, logos and faces should stay inside. A railing or column along most of one side moves the line in by itself.
- **Safe margins %**: Scales all four safe area margins together. Higher makes the safe area smaller. 0 puts the line on the edge of the canvas.
- **Safe area, pixels in from each edge**: Sets each safe area margin. They start at 6% of the canvas's shorter side. Typing a number sets Safe margins % back to 100.
- **Best-view band**: Marks the strip that most visitors look at.
- **Band direction**: Selects which way the best-view band runs: Side to side, or Top to bottom. Each direction keeps its own margins.
- **Best-view band, pixels in from each edge**: Sets the distance from the edges of the canvas to the band: top and bottom, or left and right when it runs top to bottom.
- **Name and size**: Shows the label in the middle: project, surface, size, version and logo.
- **Label size %**: Scales that whole label, with its text and logo. It stops growing when it fills the safe area.
- **Label background %**: Sets how solid the area behind the label is. Lower it to see the grid and outlines through it. The text and logo stay solid.
- **Center lines and circle**: Draws lines through the middle of the safe area and a circle inside it, for judging proportions.
- **Grid**: Draws a faint grid behind the template. Uses Spacing, Start from and Heavy line every from Test pattern.
- **Shade the overlaps**: Lightens the strips where projectors overlap.
- **Show 4K files**: Outlines how much of the canvas a 3840 × 2160 file covers at 100%. Drag an outline to move it. Hidden if the canvas is no larger than that.
- **Show 1080p files**: Does the same for a 1920 × 1080 file.
- **Add 4K** and **Add 1080p**: Add another outline of that size, up to the number it takes to cover the canvas. With two or more, each gets a number.
- **Remove 4K** and **Remove 1080p**: Remove the outline you dragged last, or else the newest one.
- **Center 4K** and **Center 1080p**: Put all outlines of that size side by side in the middle of the canvas. If they don't fit side by side, they overlap evenly.
- **Title color**: Sets the color of the surface name in the label. With wall sections, the first one uses it.
- **Background**: Sets the color behind the whole template.

Outlines snap to the canvas, to its middle and to each other. The arrow keys move the one you dragged last by 1 pixel, or by 10 with Shift.

## Walls, railings and other areas
Press a button to add an area, then drag it in the preview. Drag an edge or corner to resize it. Edges snap to the canvas, to its middle and to other areas. The arrow keys move the selected area by 1 pixel, or by 10 with Shift.
- **+ Wall section**: Adds a wall with its own title and safe area, for a canvas that covers several walls. Its title gives the pixels to export.
- **+ Background only**: Marks a place where the picture shows but details get lost, such as behind a railing.
- **+ Not seen**: Marks a part of the canvas that visitors can't see.
- **+ Blocked**: Marks a column or bracket where nothing shows.
- **Name of the area**: Sets the area's label in the picture, such as Steel column.
- **Left, Top, Width and Height**: Set the area's exact position and size, in canvas pixels.
- **Remove**: Deletes the area.

# Place image settings
Drag the image in the preview to move it, and scroll over it to resize it. The arrow keys move it by 1 pixel, or by 10 with Shift. The text under the button says what is cropped, what is left empty, and whether the image is being enlarged.
- **Choose an image**: Opens a PNG, JPEG, WebP, GIF, AVIF or SVG file. You can also drop one on the page. A new file of the same shape takes over the old one's position.
- **Placement**: Selects how the image fits the canvas. Fill the canvas: crops what sticks out. Show the whole image: may leave empty strips. Fit inside the safe area: uses the safe area from Content template. By hand: your own size and position.
- **Size %**: Scales the image. At 100, one image pixel covers one canvas pixel. Above 100, the image gets softer.
- **Position of the image, in pixels**: Sets the distance from the canvas's top left corner to the image's top left corner.
- **Empty area color**: Sets the color of any canvas the image doesn't cover.
- **Show template on top (never exported)**: Shows your content template over the image in the preview. Downloads never include it.

In Watchout or QLab, use the canvas file at 100% where you had the test pattern canvas, or put each projector's file on its own output. Files come out as PNG in ordinary sRGB color, with no transparency.

# Check photos
This is experimental. It has been tested on simulated photos, not yet on many real walls. It measures position only, not brightness or color.

## How to do it
1. Set up the blend exactly as it is on the wall, then press Download marker files.
2. Put each projector's own file on that projector. The files are different, so one picture stretched over the whole canvas won't work.
3. Turn edge blending off, but leave keystone, corner pin and warping as they are.
4. Darken the room. Stand where one photo shows the whole picture, and tap a marker on your phone so it sets the exposure.
5. Press Choose photos and pick that photo. Every marker it reads gets a colored outline.
6. Follow the directions, take a new photo and repeat until the overlaps say Lined up.

If one photo can't show everything, take several that share some markers and choose them together. If you photograph projectors one at a time, the camera must not move at all in between, so use a tripod.

## Buttons and settings
- **Download marker files**: Saves one marker picture for each projector.
- **Marker brightness %**: Dims the markers in those files. Lower it if they glow in the photo, then download the files again.
- **Choose photos**: Opens JPEG or PNG photos of the wall. They replace any photos already there. If an iPhone photo won't open, set Camera > Formats to Most Compatible.
- **Try a simulated photo**: Makes a pretend photo with random projector errors, so you can practice without a projector.
- **Clear**: Removes the photos.
- **Line up to**: Selects what the projectors are matched to: one projector that stays put, Share the difference so they all move a little, or Four points on the wall.
- **Four points on the wall**: Lines the canvas up to four spots you pick. Drag the yellow targets in photo 1 to where the canvas corners should land. Also makes the picture level and square to the wall.
- **Only pull inward**: Limits the corner directions to inward moves, for corner pins that can't push past the edge of the image. Makes the whole picture slightly smaller.
- **Apply and shoot again**: Makes a new simulated photo as if you had followed the directions. Simulated photos only.
- **Save directions**: Saves the directions as a text file.

## Reading the directions
- **Overlap of two projectors**: Gives how far apart the two are, at five places along their overlap. On a curved wall, go by these numbers.
- **Overall**: Gives the move, turn and size change that does most of the work, for lens shift, zoom or whole-image controls.
- **Move the corners**: Gives the same correction as corner pin moves. Use this or Overall, not both.

All distances are in the projector's own pixels, and directions are as you see them facing the wall. The pink arrows are drawn longer than real. The label in the photo says by how much.
Photos are not saved. They stay in memory until you clear them or close the page.

# Keyboard
- **Ctrl+S** (Cmd+S on a Mac): Saves.
- **Ctrl+Z** (Cmd+Z): Undoes the last change. Add Shift to redo.
- **Arrow keys**: Move the selected area, file outline or placed image by 1 pixel, or by 10 with Shift. Click the preview first.
- **Esc**: Leaves full screen or closes this guide.

# What's new
The version is under the title at the top of the page, at the top of this guide, and in the config files you save.
@local To see if a copy is current, compare its number with the newest one you were given or with the Claude page. A copy opened by double-clicking never checks for updates. An installed one shows Update and reload when its web address has a newer version, and has a Check for update button in this menu.
@local To update a double-click copy, press Back up all first. Then put the new HTML file in the same folder under the same name, replacing the old one. If your library comes up empty, use Upload config with the backup.
## Version 1.1.6, December 31, 2026
- Content template: Label size % and Label background % for the label in the middle.
- Content template: several 4K and 1080p outlines at once, with buttons to add, remove and center them.
- Content template: Band direction, for a best-view band that runs top to bottom.
## Version 1.1.5, December 31, 2026
- Resize bars: drag the bars under the preview and beside the settings to give either one more room.
- Label size % scales the whole label, in both styles. It was called Text size %.
- Safe margins %: scales all four safe area margins of a content template together.
- Show one 1080p file joins the 4K outline. Drag either one, or put it back with its Center button.
- The names of the 4K and 1080p outlines are always visible.
- A longer Quick start in this guide, and clearer descriptions of every setting.
- This guide's menu highlights the chapter you are reading.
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
  let list = null; const chapters = [];
  for (const l of lines) {
    const m = /^(##?|-|\d+\.) (.+)$/.exec(l), kind = m && (m[1][0] === '#' ? 'h' + (m[1].length + 1) : m[1] === '-' ? 'UL' : 'OL');
    if (!m) { list = null; if (l) text.append(words(document.createElement('p'), l)); continue; }
    if (kind[0] === 'h') { list = null; const h = words(document.createElement(kind), m[2]); text.append(h); if (kind === 'h2') { const b = document.createElement('button'); b.textContent = m[2]; b.onclick = () => { held = h; h.scrollIntoView(); heldAt = text.scrollTop; mark(); }; nav.append(b); chapters.push([h, b]); } continue; }
    if (list?.tagName !== kind) text.append(list = document.createElement(kind)); list.append(words(document.createElement('li'), m[2]));
  }
  // The chapter being read is highlighted in the menu. A clicked chapter keeps it until the text is scrolled, since the
  // last ones are too short to reach the top. Over the last screenful the reading line moves down, so they get their turn.
  let held = null, heldAt = 0, now = null;
  const mark = () => {
    if (held && Math.abs(text.scrollTop - heldAt) > 2) held = null;
    const see = text.clientHeight, left = text.scrollHeight - see - text.scrollTop, y = text.getBoundingClientRect().top + 60 + (see - 60) * Math.max(0, 1 - left / see);
    const on = (held ? chapters.find(([h]) => h === held) : chapters.filter(([h], i) => !i || h.getBoundingClientRect().top <= y).at(-1))[1];
    if (on === now) return; now?.removeAttribute('aria-current'); now = on; on.setAttribute('aria-current', 'true');
    const a = on.getBoundingClientRect(), n = nav.getBoundingClientRect(); // keep it in sight in a menu that scrolls
    if (a.top < n.top) nav.scrollTop -= n.top - a.top + 12; else if (a.bottom > n.bottom) nav.scrollTop += a.bottom - n.bottom + 12;
    if (a.left < n.left) nav.scrollLeft -= n.left - a.left + 12; else if (a.right > n.right) nav.scrollLeft += a.right - n.right + 12;
  };
  text.onscroll = mark; window.addEventListener('resize', () => box.open && mark());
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
  document.getElementById('help').onclick = () => { box.showModal(); text.classList.add('quiet'); text.focus(); mark(); }; // the arrow keys scroll the text right away
  text.onblur = () => text.classList.remove('quiet'); // the focus ring is only for getting there with Tab
}
