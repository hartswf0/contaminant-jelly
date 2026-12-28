# Pelican • Memory Swim

[Swim](./index.html#swim) · [Desk](./index.html#desk) · [Last thought](./index.html#wake) · [Airframe](./index.html#world) · [Ship](./index.html#impact)

Hold in the top half to swim forwards. Steer toward a wall or pull down to reverse. Release to hold the frame. On a keyboard use W A S D or the arrows. Each numbered eye offers a different pigeon’s view of three short films. Tap Enter to fill the frame. Catch or C marks a shot. My film lets you reorder, shorten, lengthen, preview and export up to twelve shots.

The editor renders a silent 480 × 360 movie at 18 fps using local browser resources. Save the result after export. The primary format is WebM. Browsers without WebP encoding use a Motion JPEG MOV. Only the selected film, bird, frame number and shot length are kept in local browser storage. A different browser or origin has a separate reel.

Wake follows the final shot on your reel through the bird's pupil and a blink into an empty office. With no selection, the bird remembers grain. The amber button begins a new shift. Impact follows a separate path into the cargo hold. The sequence contains a flash. WebGL is required for the 3D swim and personalized ending. A still-view fallback retains the first-person footage, movement control and movie editor.

The films are original animated interpretations of Project Pigeon and ORCON. The flight, office and imagined moment of impact are fiction. Jelly Films' Memory Maker inspired movement through film time. The empty office and repeated task take inspiration from The Stanley Parable. No game assets are used.

## Build from this directory

Use Node.js 20+ and run `npm ci`, `npm run build`, then `npm test`. The entry file is self-contained. The first build extracts its embedded WebP contact sheets and stills with restore.mjs. Keep index.html in place. The tests use the motion state and Three.js transforms, a display stub, and the bundled fallback. The editor and video containers were also tested in Chromium.
