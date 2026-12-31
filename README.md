![Inkwing and the silhouette of a climbing aeroplane](public/assets/img/og-image.jpg)

# Inkwing

> **Fly the ink-drawn skies.**

[![Play Inkwing](play-the-game.svg)](https://inkwing.games.trovster.com)
<br>
[Find out more](https://games.trovster.com/inkwing/)

Fly from Alder Field to Highvale Airport and the woodland strip at Pine Hollow. The compass diamond points to the selected airfield. Turn until it sits over the centre pointer. Look for the river, roads and church spires below the clouds.

| Action | Keyboard or mouse | Touch |
| --- | --- | --- |
| Take off | Hold W until the plane lifts | Hold the takeoff button |
| Accelerate or slow down | W or S | + or − |
| Roll | A and D or left and right arrows | Drag the stick sideways |
| Rudder | Q and E | Yaw pedals |
| Flaps | F cycles 0°, 15° and 30° | Tap Flaps |
| Climb or dive | Up and down arrows | Drag the stick vertically |
| Look around | Drag the view and release | Swipe outside the controls |
| Return behind the plane | Click Recenter | Tap Recenter |
| Take a photo without the controls | C or click the camera | Tap the camera |
| Select airfield | Tab or Shift + Tab | Tap the destination arrows |
| Engage or cancel a landing | Space when prompted | Tap the landing button |
| Pause or restart | Esc or R | Pause menu |

The centre instrument shows the artificial horizon. The hatched ground moves below the fixed aircraft symbol as you pitch up and rotates opposite your bank. Use rudder for gentle corrections. Roll and pull up together for tighter turns.

The flaps extend for takeoff and retract as you climb. Selecting a flap setting gives you manual control until assisted landing or reset. Lowering them increases drag and lowers stall speed. You can check all the moving surfaces on the ground.

Release the controls after takeoff to cruise. Slow flight, steep turns and sustained climbs can lead to a stall. Lower the nose, add power and level the wings as speed returns. Keep the wingtips clear of trees. For a manual landing, line up north or south, aim for 55–90 knots, and ease down with the wings level. Take off again to visit the next field.

## Development

Use Node 24 or newer. Run `npm ci`, then `npm run dev`. Add `?touch=1` to preview touch controls on desktop. Run `npm test` for the flight and obstacle tests. Run `npm run build` to type-check and generate the static site in `dist/`. Serve the built site over HTTPS or localhost to enable the offline cache.

See [artwork](docs/artwork.md) for launch images and icon generation.
