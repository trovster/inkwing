# Inkwing artwork

The wordmark and aircraft silhouette are SVG drawings in `brand/`. Run `npm run artwork` with rsvg-convert and ImageMagick installed to regenerate the logo, app icons and 1200 × 630 social card. Run `npm run startup` with Python 3 and Pillow to generate iOS launch images before the production build. CI generates the launch images and Git ignores them.

The scenery is procedural. The plane and town buildings use 3D meshes with ink strokes. Canvas textures supply the mountains, trees, clouds and ground. The materials map pencil shading onto the local geometry so it travels with each surface. A WebGL pass reinforces silhouettes. The instruments use separate canvas drawings with hatched rims and a moving pitch ladder.
