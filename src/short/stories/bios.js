import { KEANU_REEVES } from './keanu-reeves.js';
import { ROBERT_DOWNEY_JR } from './robert-downey-jr.js';
import { JIM_CARREY } from './jim-carrey.js';
import { SYLVESTER_STALLONE } from './sylvester-stallone.js';
import { DWAYNE_JOHNSON } from './dwayne-johnson.js';
import { TINA_TURNER } from './tina-turner.js';
import { RAY_CHARLES } from './ray-charles.js';
import { JACKIE_CHAN } from './jackie-chan.js';
import { MIKE_TYSON } from './mike-tyson.js';
import { BETHANY_HAMILTON } from './bethany-hamilton.js';
import { WILMA_RUDOLPH } from './wilma-rudolph.js';
import { CHARLIE_CHAPLIN } from './charlie-chaplin.js';
import { WALT_DISNEY } from './walt-disney.js';
import { COLONEL_SANDERS } from './colonel-sanders.js';

export const BIOS = Object.fromEntries([
  KEANU_REEVES, ROBERT_DOWNEY_JR, JIM_CARREY, SYLVESTER_STALLONE, DWAYNE_JOHNSON, TINA_TURNER, RAY_CHARLES,
  JACKIE_CHAN, MIKE_TYSON, BETHANY_HAMILTON, WILMA_RUDOLPH, CHARLIE_CHAPLIN, WALT_DISNEY, COLONEL_SANDERS,
].map((c) => [c.id, c]));
