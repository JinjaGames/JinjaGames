import triad from "./triad.js";
import drop from "./drop.js";
import dama from "./dama.js";
import boxes from "./boxes.js";
import flip from "./flip.js";
import pits from "./pits.js";
import nim from "./nim.js";
import fleet from "./fleet.js";
import five from "./five.js";
import isle from "./isle.js";
import morris from "./morris.js";
import pig from "./pig.js";

export const GAMES = [fleet, drop, triad, dama, boxes, flip, pits, five, isle, nim, morris, pig];
export const byId = (id) => GAMES.find((g) => g.id === id) || null;
