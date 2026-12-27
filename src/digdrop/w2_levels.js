/* The levels. The board is 360 wide and 640 deep, all dirt to begin with. One thing on each line, later lines cut into earlier ones:
   air | dirt | rock | moss | water | goo  then a shape:  r x y w h   or   e centrex centrey radiusx radiusy   or   p x y x y x y ...
   (water and goo fill only what is already open)   orange x y    tub x y    pipe x y angle    spout x y angle drops [1 = goo] [speed]
   valve colour x y opens every  gate colour x y w h    vent x y w h blows upwards from y
   dig seconds x y x y ... is the answer, used by the hints and by check.js, which must be able to finish every level with three oranges. */
const LEVELS=[
['First Bath',`tip Drag your finger through the dirt
air e 180 95 130 58
water r 40 85 280 80
orange 180 225
orange 180 315
orange 180 405
tub 85 550
pipe 190 520 -90
dig 0 180 140 180 225 180 315 180 405 188 512`],
['Round the Rock',`tip Stone can't be dug. Go round it
air e 105 90 85 55
water r 10 78 190 80
rock p 0 188 130 196 236 204 248 224 230 244 120 252 0 268
rock p 360 322 220 330 132 344 122 362 140 384 250 392 360 412
orange 290 200
orange 200 295
orange 65 355
tub 275 545
pipe 165 555 180
dig 0 125 135 200 170 290 190 292 260 200 295 75 320 65 355 75 430 158 548`],
['Two Puddles',`tip Every drop counts. Use both
air e 80 85 58 48
air e 280 85 58 48
water r 10 60 150 90
water r 210 60 150 90
rock p 180 130 215 260 145 260
rock p 0 300 70 318 118 334 112 358 40 372 0 380
rock p 360 300 290 318 242 334 248 358 320 372 360 380
orange 85 215
orange 275 215
orange 180 370
tub 180 555
pipe 180 468 -90
dig 0 80 125 85 215 125 290 180 370 180 460
dig 0 280 125 275 215 235 290 180 370`],
['The Bowl',`tip Water sits where it lands. Let it out at the bottom
air e 90 75 70 42
air e 280 80 60 40
water r 10 62 160 70
water r 210 70 150 60
rock p 0 330 75 330 160 420 160 470 0 470
rock p 360 330 285 330 200 420 200 470 360 470
air p 95 260 265 260 290 320 200 415 160 415 70 320
orange 90 185
orange 280 185
orange 180 500
tub 85 560
pipe 200 560 -90
dig 0 90 112 90 185 110 260
dig 0 280 115 280 185 250 260
dig 2 180 410 180 500 198 550`],
['Garden Hose',`tip The hose won't wait. Dig first
rock p 0 24 110 30 126 48 118 66 0 66
rock p 0 98 118 98 128 114 100 140 0 152
air r 0 66 175 32
spout 8 80 0 260
air p 175 60 330 90 345 220 300 240 270 130 175 110
rock p 360 252 240 262 206 278 214 300 290 312 360 330
orange 312 215
orange 175 290
orange 80 400
tub 275 540
pipe 160 545 180
dig 0 310 225 190 250 172 295 80 350 80 400 85 480 152 540`],
['Stepping Stones',`tip Aim for the pipe, not the caves
air e 180 80 140 45
water r 30 66 300 70
rock e 100 200 48 26
rock e 262 210 48 26
rock e 180 300 60 26
air e 60 390 45 38
rock p 5 385 25 432 95 432 115 385 118 448 2 448
rock e 270 390 50 22
orange 180 205
orange 292 300
orange 175 385
tub 275 550
pipe 160 560 180
dig 0 180 118 180 205 235 262 292 300 225 350 175 385 150 470 152 552`],
['The Long Way',`tip Down, across, and down again
air e 80 70 66 40
water r 10 56 150 70
air e 235 62 90 34
water r 140 52 200 60
rock p 0 128 200 132 278 140 284 154 200 164 0 166
rock p 360 236 160 242 82 250 76 264 160 274 360 276
rock p 0 346 200 352 278 360 284 374 200 384 0 386
rock p 360 450 160 454 82 464 76 478 160 486 360 490
orange 180 200
orange 175 310
orange 180 415
tub 280 560
pipe 165 565 180
dig 0 100 95 235 90 315 120 315 175 180 200 40 222 38 290 175 310 320 335 318 395 180 415 40 435 40 520 158 560`],
['Thirsty Moss',`tip Moss drinks water and grows. Keep away from it
air e 180 80 130 50
water r 30 66 300 80
air e 95 250 60 46
moss e 95 250 40 30
air e 280 360 56 44
moss e 280 360 36 28
rock p 160 172 186 176 198 214 190 246 164 250 150 210
orange 270 215
orange 210 290
orange 120 375
tub 275 555
pipe 160 555 180
dig 0 235 120 270 215 210 290 130 330 120 375 110 480 152 548`],
['Moss Alley',`tip A quick, narrow path loses the fewest drops
air e 180 70 150 44
water r 20 56 320 70
rock p 0 128 120 134 144 146 136 162 0 172
rock p 360 128 240 134 216 146 224 162 360 172
air r 30 185 60 150
moss r 38 195 40 130
air r 270 185 60 150
moss r 280 195 40 130
rock e 180 270 30 60
orange 180 185
orange 125 290
orange 235 290
tub 180 555
pipe 180 468 -90
dig 0 180 105 180 185 130 230 125 290 150 370 180 460
dig 0 180 185 230 230 235 290 210 370 180 460`],
['Goo Next Door',`tip Goo spoils water. Leave it be
air e 95 80 80 50
water r 10 62 170 80
air e 280 80 62 48
goo r 215 70 140 70
rock r 183 20 16 150
orange 80 190
orange 180 280
orange 285 380
tub 85 555
pipe 205 555 0
rock p 360 236 262 242 232 256 244 274 300 282 360 292
dig 0 95 122 80 190 110 250 180 280 200 340 285 380 280 460 213 548`],
['Weedkiller',`tip Goo eats moss. Send it in first, then the water
air e 280 72 68 48
goo r 205 55 150 70
air e 90 75 76 46
water r 10 58 170 70
rock p 0 270 130 270 155 300 155 370 0 370
rock p 360 270 230 270 205 300 205 370 360 370
air r 158 266 44 108
moss r 158 296 44 60
air p 0 500 70 500 90 540 90 640 0 640
rock p 78 492 112 520 112 640 100 640 100 550
orange 90 200
orange 145 240
orange 186 450
tub 275 555
pipe 160 560 180
dig 0 280 112 270 190 205 262
dig 0 178 372 172 405 120 450 45 510
dig 9 186 372 188 405 186 450 178 500 153 552
dig 9.5 90 112 90 200 145 240 172 262`],
['Crossed Paths',`tip Keep the two streams apart
air e 85 75 70 44
water r 10 60 150 70
air e 275 75 70 44
goo r 200 74 150 50
rock p 180 0 188 0 188 250 172 250 172 0
air e 270 300 70 40
rock p 190 290 210 350 330 350 355 290 360 370 185 370
orange 85 200
orange 120 330
orange 175 430
tub 285 555
pipe 170 560 180
dig 0 85 112 85 200 100 270 120 330 175 430 155 500 162 552`],
['Turn the Tap',`tip Water on the tap opens the gate of the same colour
air e 90 75 76 46
water r 10 58 170 70
air e 285 75 60 44
water r 220 62 130 60
rock r 215 122 150 18
gate red 262 118 46 24
rock r 215 60 12 80
valve red 70 260
orange 180 200
orange 285 230
orange 180 390
tub 280 555
pipe 165 560 180
dig 0 90 115 75 190 70 260 110 330 180 390 150 480 158 552
dig 0 90 150 180 200 100 300
dig 1 285 135 285 230 240 330 180 390`],
['Two Taps',`tip Red first. Then blue
air e 180 70 150 42
water r 20 56 320 70
rock r 0 180 150 20
rock r 210 180 150 20
rock r 146 180 14 110
rock r 200 180 14 110
air r 160 180 40 110
gate red 156 270 48 14
rock r 0 400 150 20
rock r 210 400 150 20
air r 150 396 60 28
gate blue 146 404 68 14
valve red 60 150
valve blue 70 340
orange 300 145
orange 110 300
orange 180 370
tub 85 560
pipe 205 555 0
dig 0 100 100 60 150
dig 0 250 100 300 145 215 165 180 175
dig 0 180 108 180 185
dig 1.5 180 285 110 300 70 340
dig 1.5 180 285 180 390
dig 2 70 340 120 375 180 385
dig 2 180 425 200 545`],
['Up We Go',`tip The vent blows water upwards
air e 80 80 66 48
water r 10 60 150 80
rock r 150 0 24 330
air r 174 120 70 340
rock r 246 170 24 330
vent 210 455 62 350
rock r 150 460 120 20
rock r 60 440 100 20
orange 80 230
orange 210 230
orange 305 260
tub 85 560
pipe 215 565 0
dig 0 80 122 80 230 90 380 150 395 195 400
dig 0 225 130 275 140 305 200 305 260 310 420 300 520 225 560`],
['Goo Then Go',`tip Let the goo burn through, then let it drain away
air e 85 70 66 40
water r 10 48 150 72
air e 280 68 66 42
goo r 210 54 145 60
rock p 0 236 40 250 160 284 160 300 0 300
rock p 360 236 320 250 200 284 200 300 360 300
air p 30 205 330 205 330 246 200 278 160 278 30 246
moss r 122 205 40 70
rock r 174 0 14 170
air p 0 500 70 500 90 540 90 640 0 640
rock p 78 492 112 520 112 640 100 640 100 550
orange 85 165
orange 75 222
orange 184 400
tub 275 555
pipe 160 560 180
dig 0 280 106 275 170 250 210
dig 0 176 285 172 330 120 420 45 510
dig 10 186 290 186 330 184 400 178 480 153 552
dig 10.5 85 106 85 165 80 215`],
['Blowhole',`tip Over the top, past the moss
air e 285 80 60 48
water r 220 60 130 80
rock r 192 0 20 300
air r 130 90 62 330
vent 161 415 54 330
rock r 104 160 24 280
rock r 104 420 110 20
air e 285 350 48 40
moss e 285 350 32 26
orange 285 200
orange 161 220
orange 55 230
tub 275 560
pipe 145 560 180
dig 0 285 122 285 200 250 290 215 340 175 385
dig 0 145 105 90 130 55 160 55 230 60 420 80 520 137 555`],
['The Goo Key',`tip Goo turns taps too
air e 280 70 62 40
goo r 215 66 140 45
air e 90 70 76 42
water r 10 54 170 70
rock r 176 0 14 230
rock r 0 125 120 18
rock r 60 125 120 18
air r 66 120 48 26
gate blue 60 125 60 16
valve blue 285 250
air p 230 320 340 320 340 400 230 400
rock p 222 310 230 400 345 400 350 310 360 415 215 415
orange 90 210
orange 60 330
orange 175 420
tub 285 560
pipe 170 565 180
dig 0 280 106 285 250 285 330
dig 0 90 100 90 122
dig 0 90 145 90 210 65 270 60 330 110 380 175 420 150 500 162 558`],
['The Works',`tip One thing at a time
air e 85 70 70 42
water r 10 56 150 66
air e 280 70 64 42
goo r 214 70 140 45
rock r 174 0 14 280
air r 250 180 60 90
moss r 250 190 60 60
rock r 200 170 50 110
rock r 310 170 60 110
valve red 280 330
air p 210 380 340 380 340 440 210 440
rock p 200 370 210 440 345 440 350 370 360 455 196 455
rock r 0 240 60 20
rock r 116 240 64 20
gate red 56 240 64 18
orange 85 165
orange 88 330
orange 165 470
tub 275 565
pipe 155 580 180
dig 0 280 108 280 185
dig 0 280 265 280 330 278 390
dig 0 85 108 85 165 88 235
dig 0 88 262 88 330 110 410 165 470 140 530 148 572`],
['The Grand Bath',`tip Everything Barnaby has learned
air e 75 65 62 40
water r 10 50 130 64
air e 285 65 62 40
goo r 220 62 130 45
spout 180 20 90 90 0 60
rock r 142 40 14 190
rock r 206 40 14 190
air r 156 0 50 150
rock r 0 230 40 20
rock r 84 230 72 20
rock r 206 230 160 20
gate blue 38 230 48 18
valve blue 181 190
air r 250 150 70 60
moss r 256 154 58 50
orange 62 175
orange 62 310
orange 180 300
rock r 230 250 20 150
air r 254 260 90 120
rock r 230 384 130 18
tub 275 545
pipe 160 565 180
dig 0 181 145 181 190 181 300 160 380
dig 1 75 100 62 175 62 225
dig 1 62 255 62 310 100 380 160 380 140 470 152 558`]];
