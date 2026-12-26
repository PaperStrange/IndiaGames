# A drawing and a voice

Put a picture or a recording made by a person into this folder. The build puts it into `index.html`, and its name says what it does.

1. **Name it** in lower-case letters, digits and dashes.
   - A picture with the name of a texture takes the place of that texture: `mote.png`, `shade.png`, `heart.png`. The names stand in `src/art.js`.
   - A player has one picture for each state: `player.png`, `player-cooling.png` while the dash waits, and `player-dash.png` for a dash with reduced motion. Those of player 2 begin with `player-two`.
   - A recording with the name of a sound takes the place of that sound: `over.mp3`, `smash.mp3`, `pickup.mp3`. The names stand in `src/sounds.js`.
   - A picture with another name is a new texture: `this.add.image(x, y, 'kitchen')` in a scene shows `kitchen.jpg`. A recording with another name is a new sound: `sound: 'hello'` in `src/events.js` plays `hello.mp3`.
2. **Save it** as png, jpg or webp, or as mp3 or wav.
   - One pixel of a picture is one world px, and the world is 1280 x 720. A mote of the sample game is about 30 px wide. A picture of a player has the size of the player's figure in the look (`figure` in the file of the look).
   - Cut the photo of a drawing at the edges of the drawing. Then `ffmpeg -i drawing.jpg -vf "colorkey=white:0.3:0.1,scale=40:-1" mote.png` makes it 40 px wide and takes away the white paper.
   - Paper in a photo is grey when the room has little light, and it stays in the picture then. Write the colour of the paper in the place of `white` and a smaller number after it, for example `colorkey=0xA09A8C:0.2:0.1`.
   - `ffmpeg -i voice.m4a -af silenceremove=start_periods=1:start_threshold=-40dB over.mp3` turns a voice memo into mp3 and takes away the silence before the first word. When the voice is quieter than -40 dB everywhere, the file holds no sound and is smaller than 1 kB. For such a voice, or one far from the microphone, write `-50dB`.
   - The game brings the loudest moment of every recording to the same level, so a quiet voice is heard as well as a loud one. An event of player 2 plays a recording higher than the same event of player 1.
3. **Write its line** in "Credits" of the game's `README.md`, with the name of the file between backticks: what it shows or says, who made it, with what, and the licence they give. The licence stands at the end as `licence: CC BY 4.0`, or in that person's own words after `licence:`. A person is named there as that person agreed. The source archive of the game carries that file.

`npm run check:quick` stops when a file has no line there, when its line names no licence, when its name or its ending is another one, when the browser cannot read a file, when no event plays a recording, when no source file names a picture, and when a picture of a player has another size. `npm run check:look` measures whether a picture stands out from its ground, and `npm run check` whether a recording is louder than the music.
