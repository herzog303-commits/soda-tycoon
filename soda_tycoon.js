// ====================================================
// 🥤 SODA TYCOON v1.11
//    Code.org Game Lab
// ====================================================
// HOW TO USE:
//   1. Go to studio.code.org → open a Game Lab project
//   2. Delete existing code, paste this whole file, hit RUN
//
// TESTING TIP:
//   Change TIMER_15 from 27000 to 300 (10 sec) for fast
//   allowance & rare-drop testing during development.
// ====================================================

// ── INIT FLAG ────────────────────────────────────────
var initialized = false;
var gFrame  = 0;
var gScreen = "TITLE";

// ── CHEAT CODE ────────────────────────────────────────
// Type "showmemoney" during gameplay for $100,000
var cheatBuffer = "";
var CHEAT_CODE  = "showmemoney";

// ── COLOR PALETTE ────────────────────────────────────
// (the names are from the old EGA palette; the colours are now softer)
var FONT_BODY  = "Nunito";      // everyday words
var FONT_TITLE = "Lilita One";  // big chunky headings
var C_BLACK  = "#0f1522";
var C_BLUE   = "#2f7bff";
var C_CYAN   = "#14a6c9";
var C_RED    = "#e53935";
var C_GREEN  = "#22b455";
var C_LGRAY  = "#c1c8d4";
var C_DGRAY  = "#4a5468";
var C_BBLUE  = "#6ea4ff";
var C_BCYAN  = "#5fd4ff";
var C_BRED   = "#ff6b5e";
var C_BGREEN = "#4fd97b";
var C_BYELLOW= "#ffc02e";
var C_WHITE  = "#FFFFFF";
var C_BROWN  = "#b0672a";
var C_TAN    = "#DDBB77";
var C_SKY    = "#4466BB";
var C_GRASS  = "#57c26a";
var C_DIRT   = "#9a6a3f";

// ── ECONOMY ──────────────────────────────────────────
var cash        = 500;
var sodaCans    = 0;
var sodaPrice   = 2.50;
var dailyProfit = 0;
var salesCount  = 0;

// ── INVENTORY ────────────────────────────────────────
// cw=Carb.Water  su=Sugar  ca=Alum.Cans
// cs=ColaSyrup   ds=DietSweetener
// ci=CitrusSyrup os=OrangeSyrup
// lj=LemonJuice  ss=Straw.Syrup
var inv = {cw:20, su:20, ca:20, cs:10, ds:0, ci:0, os:0, lj:0, ss:0};

var INV_KEYS   = ["cw","su","ca","cs","ds","ci","os","lj","ss"];
var INV_NAMES  = ["Carb. Water","Sugar","Alum. Cans","Cola Syrup",
                  "Diet Sweet.","Citrus Syrup","Orange Syrup",
                  "Lemon Juice","Straw. Syrup"];
var INV_PRICES = [0.25, 0.15, 0.10, 0.50, 0.60, 0.55, 0.55, 0.40, 0.75];
var INV_UNLOCK = [0, 0, 0, 0, 0, 1, 1, 2, 2]; // min bldLevel to unlock

// ── MARKET PRICES (fluctuate) ────────────────────────
var mktPrices = [0.25, 0.15, 0.10, 0.50, 0.60, 0.55, 0.55, 0.40, 0.75];

// ── RECIPES ──────────────────────────────────────────
// Ingredient amounts per can: [cw, su, ca, cs, ds, ci, os, lj, ss]
var R_NAMES  = ["Classic Cola","Diet Cola","Citrus Spark","Sunset Orange","Strawberry Lmn",
                "Cola Twist","Fruit Punch"];
var R_EMOJI  = ["🥤","🫧","🍋","🍊","🍓","🌀","🍹"];
var R_TIER   = ["Tier 1","Tier 1","Tier 1.5","Tier 1.5","Tier 2","Tier 3","Tier 4"];
var R_UNLOCK = [0, 0, 1, 1, 2, 3, 4]; // bldLevel required
var R_AMTS   = [
  [1,1,1,1,0,0,0,0,0], // Classic Cola
  [1,0,1,1,1,0,0,0,0], // Diet Cola
  [1,1,1,0,0,1,0,0,0], // Citrus Spark
  [1,2,1,0,0,0,1,0,0], // Sunset Orange
  [1,1,1,0,0,0,0,2,1], // Strawberry Lemonade
  [1,1,1,1,0,1,0,0,0], // Cola Twist   (Bottling Plant)
  [1,2,1,0,0,1,1,1,1]  // Fruit Punch  (Mega Factory)
];
var R_PRICES = [2.50, 3.00, 3.50, 4.00, 6.00, 7.00, 12.00]; // normal sell prices
var PRICE_MAX_X = 3;   // the price can go up to 3 times the normal price

var flavor = 0; // active recipe index (0-4)

// ── RARE INGREDIENTS ─────────────────────────────────
var rare     = [0,0,0,0];
var rareName = ["Glow Berry","Ghost Pepper","Meteorite Dust","Golden Nectar"];
var rareVal  = [500, 600, 1000, 750];

// ── STAFF ─────────────────────────────────────────────
var staff   = {sc:0, wo:0, mg:0, sr:0};
var S_KEYS  = ["sc","wo","mg","sr"];
var S_NAMES = ["Scientist","Factory Worker","Manager","Sales Rep"];
var S_EMOJI = ["🔬","⚙️","📋","💼"];
var S_COSTS = [250, 100, 150, 200];
var S_DESC  = [
  "Better recipes: +5 satisfaction each (max 4)",
  "Each worker makes cans faster",
  "Auto-reorders. 2nd: market deals. 3rd: 15% off",
  "Each rep sells cans faster"
];

// ── BUILDINGS ─────────────────────────────────────────
var bldLevel  = 0;
var BLD_NAMES = ["Backyard Stand","Garage","Local Workshop","Local Bottling Plant","Mega Factory"];
var BLD_COSTS = [0, 300, 900, 2500, 6000];
var eqLevel   = 0;   // carbonation machine level 0-3
var EQ_COSTS  = [0, 400, 1000, 2500];
var whLevel   = 0;   // warehouse level 0-3
var WH_COSTS  = [0, 250, 700, 1800];

// ── TIMERS ─────────────────────────────────────────────
var TIMER_15     = 27000; // ← Set to 300 for fast testing!
var tAllowance    = TIMER_15;
// Rare drop: random 2-7 min window, then 3 min cooldown before next window
var RARE_COOLDOWN = 1800;  // 1 min at 30fps
var RARE_WIN_MIN  = 1800;  // 1 min at 30fps
var RARE_WIN_MAX  = 5400;  // 3 min at 30fps
var rarePhase     = 1;     // 1=counting down to drop, 0=cooldown
var tRare         = 0;     // set in initGame
var PROD_BASE    = 60;    // frames per can before any upgrades
var PROD_PER_EQ  = 12;    // frames each carbonation level takes off
var PROD_PER_WO  = 5;     // frames each factory worker takes off
var SALE_PER_REP = 4;     // frames each sales rep takes off
var prodInterval = PROD_BASE;   // frames between each can produced
var tProd        = 0;
var saleInterval = 45;    // frames between each auto-sale
var tSale        = 0;
var tMarket      = 0;
var MARKET_IVRL  = 900;   // market fluctuates every ~30 sec
var mktCampaign  = 0;     // 0=none 1=social 2=tv
var tMktCampaign = 0;
var custSat      = 50;    // 0-100

// ── ULTRA EVENT ───────────────────────────────────────
var eventActive = false;
var tEvent      = 0;
var EVENT_DUR   = 3600; // 2 min @ 30fps

// ── SURPRISE EVENTS ───────────────────────────────────
// 0=none  1=heat wave  2=rival price cut  3=supplier sale
var miniEvent = 0;
var tMini     = 0;      // frames left in the current surprise
var tNextMini = 300;    // frames until the next surprise (first one after 10s)
var MINI_DUR  = 450;    // a surprise lasts 15 seconds
var MINI_GAP_MIN = 600;  // 20 sec
var MINI_GAP_MAX = 1200; // 40 sec

// ── GOALS ─────────────────────────────────────────────
// kind: sold=cans sold, earned=money earned from soda, mg=managers,
//       staff=people hired, bld=building level, eq=carbonation level, sat=satisfaction,
//       served=customers you clicked, streak=your best serving streak
var GOALS = [
  {text:"Click 3 customers to serve them", kind:"served", n:3,    reward:20},
  {text:"Sell 15 cans",              kind:"sold",   n:15,    reward:30},
  {text:"Get a streak of 5",         kind:"streak", n:5,     reward:40},
  {text:"Hire a Manager",            kind:"mg",     n:1,     reward:60},
  {text:"Sell 60 cans",              kind:"sold",   n:60,    reward:100},
  {text:"Earn $300 from soda",       kind:"earned", n:300,   reward:120},
  {text:"Upgrade to the Garage",     kind:"bld",    n:1,     reward:200},
  {text:"Get a streak of 15",        kind:"streak", n:15,    reward:150},
  {text:"Hire 3 staff",              kind:"staff",  n:3,     reward:150},
  {text:"Upgrade the Carbonation",   kind:"eq",     n:1,     reward:300},
  {text:"Serve 50 customers yourself", kind:"served", n:50,  reward:300},
  {text:"Sell 300 cans",             kind:"sold",   n:300,   reward:400},
  {text:"Build the Local Workshop",  kind:"bld",    n:2,     reward:600},
  {text:"Get a streak of 30",        kind:"streak", n:30,    reward:500},
  {text:"Earn $2500 from soda",      kind:"earned", n:2500,  reward:1000},
  {text:"Build the Bottling Plant",  kind:"bld",    n:3,     reward:2000},
  {text:"Reach 80% satisfaction",    kind:"sat",    n:80,    reward:2000},
  {text:"Sell 1500 cans",            kind:"sold",   n:1500,  reward:2500},
  {text:"Build the Mega Factory",    kind:"bld",    n:4,     reward:5000},
  {text:"Earn $20000 from soda",     kind:"earned", n:20000, reward:10000}
];
var goalIdx     = 0;   // which goal you are on
// ── WINNING ───────────────────────────────────────────
// You win by building the Mega Factory. The game times how long it took
// and remembers your best time, even after NEW GAME.
var BEST_KEY      = "soda-tycoon-best-v1";
var playFrames    = 0;      // frames played in this game (30 a second)
var won           = false;  // has this game been won yet?
var winFrames     = 0;      // playFrames at the moment of winning
var bestWinFrames = 0;      // fastest win ever (0 = never won)
var newBest       = false;  // was this win a new best time?
var CONFETTI      = 70;
var cfX = [], cfY = [], cfV = [], cfC = [];
var CF_COLS = ["#ff4d6d", "#ffc02e", "#2f7bff", "#22b455", "#8e4dff", "#19c3d6"];

var totalSold   = 0;   // cans sold in the whole game
var totalEarned = 0;   // money earned from soda in the whole game

// ── SERVING CUSTOMERS YOURSELF ────────────────────────
// Click a customer walking up to the stand to hand them a soda right away.
var SERVE_BONUS  = 1.5;   // a hand-served can pays this many times the price
var STREAK_BONUS = 0.1;   // each serve in a row adds this much more (up to 10 in a row)
var STREAK_TIME  = 120;   // frames you have to serve the next one (4 seconds)
var VIP_BONUS    = 5;     // a gold VIP customer pays this many times more
var VIP_CHANCE   = 10;    // 1 customer in this many is a VIP
var handServed = 0;       // customers you served yourself
var streak     = 0;       // serves in a row right now
var bestStreak = 0;
var tStreak    = 0;       // frames left to keep the streak going
// little floating words like "+$3.75"
var popX = [], popY = [], popT = [], popTxt = [], popCol = [];

// ── RESTOCK BUTTON ────────────────────────────────────
var RESTOCK_CANS = 20;  // RESTOCK buys enough ingredients for this many cans

// ── SAVING (web page only; Code.org has no storage) ───
var SAVE_KEY   = "soda-tycoon-save-v1";
var saveExists = false;

// ── NOTIFICATIONS ─────────────────────────────────────
var notifMsg = "";
var tNotif   = 0;

// ── UI STATE ──────────────────────────────────────────
var buyQty   = 10;
var fuseSel1 = -1;
var fuseSel2 = -1;
// Squish frames for 6 nav buttons [Store,Backpack,Buy,Trade,Hire,Upgrade]
var squish   = [0,0,0,0,0,0];

// ── FIZZ BUBBLE SYSTEM ────────────────────────────────
var NUM_BUBBLES  = 20;
var bX = [], bY = [], bR = [], bSpd = [];
var bubblyFactor = 1.0;

// ── TITLE SCREEN ──────────────────────────────────────
var TAGLINES = [
  "It's a FIZZ-tastic business opportunity!",
  "Pop your way to the TOP!",
  "Where there's a FIZZ, there's a way.",
  "Making money never tasted so REFRESHING.",
  "A-SODA-lutely the most profitable game in town!",
  "May cause excessive WEALTH and soda breath.",
  "Your SODA-stounding fortune awaits, young tycoon.",
  "Don't just dream of riches. CARBONATE them.",
  "SUIT up, Tycoon. Soda waits for no one.",
  "The BUBBLY road to success starts here.",
  "It's not just soda. It's your DESTINY.",
  "Turn sugar water into COLD HARD CASH!",
  "You've got the FIZZ-ness savvy. Prove it.",
  "Side effects of playing: extreme profitability.",
  "One small can for man. One giant FORTUNE."
];
var selectedTagline = "";
var NUM_TC = 5;               // bouncing cans on title
var tcX = [], tcY = [], tcVX = [], tcVY = [];
var tcColors = ["#CC0000","#0000AA","#00AA00","#AA5500","#660066"];
var NUM_TB = 14;              // large title bubbles
var tbX = [], tbY = [], tbR = [], tbSpd = [];

// ── DAY / NIGHT CYCLE ─────────────────────────────────
var NUM_STARS = 28;
var starX = [], starY = []; // initialized in initGame

// ── CUSTOMER PARADE ───────────────────────────────────
var NUM_CUSTS = 7;
var cX = [];
var cCol = ["#FF9966","#66BBFF","#AABB44","#FF88BB","#88DDCC"];
var CUST_Y  = 148;
var coinTimer = 0; // frames to show "+$" after a sale
var cDir    = [];  // -1=walking left (in), 1=walking right (out)
var cPause  = [];  // frames paused at window
var cServed = [];  // true once you have served them this visit
var cVip    = [];  // true for a gold VIP customer

// ── SCENE DESCRIPTION ─────────────────────────────────
var sceneDesc = "Just another day at the Backyard Stand...";

// ====================================================
// INITIALIZATION (called once on first frame)
// ====================================================

function initGame() {
  for (var i = 0; i < NUM_BUBBLES; i++) {
    bX.push(randomNumber(90, 390));
    bY.push(randomNumber(30, 210));
    bR.push(randomNumber(2, 5));
    bSpd.push(0.12 + randomNumber(0, 25) / 100.0);
  }
  for (var j = 0; j < NUM_CUSTS; j++) {
    cX.push(120 + j * 45);
    cDir.push(-1); cPause.push(0); cServed.push(false); cVip.push(false);
  }
  // Rare drop: start with a random first window
  tRare = randomNumber(RARE_WIN_MIN, RARE_WIN_MAX);
  rarePhase = 1;

  // Stars scattered across the sky area (right of the stand)
  for (var s = 0; s < NUM_STARS; s++) {
    starX.push(randomNumber(96, 394));
    starY.push(randomNumber(32, 116));
  }
  // Title screen bouncing cans
  for (var tc = 0; tc < NUM_TC; tc++) {
    tcX.push(randomNumber(30, 370));
    tcY.push(randomNumber(30, 370));
    var spd = randomNumber(8, 20) / 10.0;
    tcVX.push(randomNumber(0, 1) === 0 ? spd : -spd);
    tcVY.push(randomNumber(0, 1) === 0 ? spd * 0.8 : -spd * 0.8);
  }
  // Title screen large floating bubbles
  for (var tb = 0; tb < NUM_TB; tb++) {
    tbX.push(randomNumber(10, 390));
    tbY.push(randomNumber(0, 400));
    tbR.push(randomNumber(5, 15));
    tbSpd.push(0.25 + randomNumber(0, 40) / 100.0);
  }
  saveExists = hasSave();
  loadBest();
  // Pick random tagline for this session
  selectedTagline = TAGLINES[randomNumber(0, TAGLINES.length - 1)];
}

// ====================================================
// DAY / NIGHT HELPERS
// ====================================================

// 0 = dawn (start of allowance cycle), 1 = end of night
function getDayTime() {
  return 1.0 - (tAllowance / TIMER_15);
}

// Linear interpolate a single channel (0-255), t clamped 0-1
function lerpCh(a, b, t) {
  if (t < 0) t = 0; if (t > 1) t = 1;
  return Math.floor(a + (b - a) * t);
}

// Returns [r, g, b] sky color for dayTime t
function getSkyRGB(t) {
  var stops = [
    {p:0.00, r:10,  g:5,   b:35},  // pre-dawn deep blue
    {p:0.08, r:220, g:80,  b:20},  // sunrise orange
    {p:0.18, r:68,  g:102, b:187}, // morning blue
    {p:0.55, r:68,  g:102, b:187}, // midday blue (hold)
    {p:0.68, r:220, g:80,  b:20},  // sunset orange
    {p:0.78, r:35,  g:8,   b:65},  // dusk purple
    {p:1.00, r:5,   g:0,   b:18}   // deep night
  ];
  for (var k = 0; k < stops.length - 1; k++) {
    if (t >= stops[k].p && t <= stops[k+1].p) {
      var lt = (t - stops[k].p) / (stops[k+1].p - stops[k].p);
      return [
        lerpCh(stops[k].r, stops[k+1].r, lt),
        lerpCh(stops[k].g, stops[k+1].g, lt),
        lerpCh(stops[k].b, stops[k+1].b, lt)
      ];
    }
  }
  return [5, 0, 18];
}

// Returns [r,g,b] for the counter can based on time of day
function getCanRGB(t) {
  var stops = [
    {p:0.00, r:255, g:170, b:0},   // pre-dawn gold
    {p:0.10, r:220, g:70,  b:10},  // sunrise orange
    {p:0.20, r:200, g:20,  b:20},  // morning classic red
    {p:0.55, r:220, g:40,  b:0},   // midday warm red
    {p:0.68, r:200, g:0,   b:80},  // sunset purple-red
    {p:0.80, r:20,  g:20,  b:180}, // dusk electric blue
    {p:1.00, r:0,   g:30,  b:150}  // deep night blue
  ];
  for (var k = 0; k < stops.length - 1; k++) {
    if (t >= stops[k].p && t <= stops[k+1].p) {
      var lt = (t - stops[k].p) / (stops[k+1].p - stops[k].p);
      return [lerpCh(stops[k].r, stops[k+1].r, lt),
              lerpCh(stops[k].g, stops[k+1].g, lt),
              lerpCh(stops[k].b, stops[k+1].b, lt)];
    }
  }
  return [0, 30, 150];
}

// ====================================================
// UTILITIES
// ====================================================

function fmt(n) {
  if (n < 0) return "-$" + ((-n).toFixed(2));
  return "$" + n.toFixed(2);
}

function showNotif(msg) {
  notifMsg = msg;
  tNotif = 180;
}

// Flat button with Sierra 3D-beveled border
// Pick a font by name. On the web page this uses the fonts the page loads;
// on Code.org an unknown font just falls back to the normal one.
function setFont(name) {
  if (typeof textFont === "function") textFont(name);
}

// One colour channel (0-255) out of a "#RRGGBB" colour: i is 1, 3 or 5
function hexPart(c, i) {
  return parseInt(c.substring(i, i + 2), 16);
}

function isHex(c) {
  return typeof c === "string" && c.charAt(0) === "#" && c.length === 7;
}

// fill() with a darker (k below 1) version of a "#RRGGBB" colour
function fillShade(c, k) {
  if (!isHex(c)) { fill(c); return; }
  fill(Math.floor(hexPart(c, 1) * k), Math.floor(hexPart(c, 3) * k), Math.floor(hexPart(c, 5) * k));
}

// True for pale colours, which need dark words on top
function isLight(c) {
  if (!isHex(c)) return false;
  return (hexPart(c, 1) * 299 + hexPart(c, 3) * 587 + hexPart(c, 5) * 114) / 1000 > 175;
}

// Chunky rounded button with a darker "lip" underneath
function drawBtn(x, y, w, h, label, col) {
  if (col === undefined) col = C_LGRAY;
  var lip = h >= 26 ? 4 : 2;
  var r = Math.min(9, Math.floor(h / 3));
  noStroke();
  fillShade(col, 0.68);
  rect(x, y + lip, w, h, r);
  fill(col);
  rect(x, y, w, h, r);
  fill(isLight(col) ? C_BLACK : C_WHITE);
  textSize(10);
  textAlign(CENTER, CENTER);
  text(label, x+w/2, y+h/2+1);
}

// Large nav button with squish animation
function drawNavBtn(idx, x, y, w, h, label, col) {
  var sf = squish[idx];
  var press = sf > 8 ? 3 : 0;      // pushed down just after a click
  noStroke();
  fillShade(col, 0.68);
  rect(x, y + 4, w, h, 10);
  fill(col);
  rect(x, y + press, w, h, 10);
  // soft shine along the top
  fill(255, 255, 255, 38);
  rect(x + 6, y + press + 4, w - 12, 8, 4);
  fill(C_WHITE);
  setFont(FONT_TITLE);
  textSize(13);
  textAlign(CENTER, CENTER);
  text(label, x+w/2, y+press+h/2+1);
  setFont(FONT_BODY);
}

function wasClicked(x, y, w, h) {
  return mouseWentDown("leftButton") &&
         mouseX >= x && mouseX <= x+w &&
         mouseY >= y && mouseY <= y+h;
}

// Sierra-style dialog box with built-in BACK button in title bar.
// Returns y of inner content start.
function drawDialog(x, y, w, h, title) {
  noStroke();
  // Soft shadow, then the white card
  fill(0, 0, 0, 90); rect(x+3, y+6, w, h, 12);
  fill("#f4f7fc"); rect(x, y, w, h, 12);
  // Title bar (rounded on top, square where it meets the card)
  fill(C_BLUE); rect(x, y, w, 26, 12); rect(x, y+14, w, 12);
  // Back button inside title bar (left side)
  fill(C_WHITE); rect(x+5, y+4, 56, 18, 9);
  fill(C_BLACK); textSize(9); textAlign(CENTER, CENTER);
  text("◄ BACK", x+33, y+13);
  if (wasClicked(x+3, y+3, 60, 20)) {
    gScreen = "MAIN"; fuseSel1 = -1; fuseSel2 = -1;
  }
  // Title text: starts right of the back button
  fill(C_WHITE); setFont(FONT_TITLE); textSize(13); textAlign(LEFT, CENTER);
  text(title, x+70, y+13);
  setFont(FONT_BODY);
  return y + 32; // content start y
}

// Status bar — drawn on every screen, always on top
function drawStatusBar() {
  var cashStr = "💰 " + fmt(cash);
  var canStr  = "CANS: " + Math.floor(sodaCans);
  noStroke();
  fill(C_BLACK); rect(0, 0, 400, 28);
  // Cash and cans sit in white pills
  fill(C_WHITE);
  rect(5, 5, 18 + cashStr.length * 6, 18, 9);
  rect(395 - (14 + canStr.length * 6), 5, 14 + canStr.length * 6, 18, 9);
  textSize(10);
  fill(C_BLACK); textAlign(LEFT, CENTER);
  text(cashStr, 11, 14);
  fill(C_BLUE); textAlign(RIGHT, CENTER);
  text(canStr, 388, 14);
  fill(C_WHITE); setFont(FONT_TITLE); textSize(14); textAlign(CENTER, CENTER);
  text("SODA TYCOON", 200, 14);
  setFont(FONT_BODY);
}

// Back button is now built into drawDialog's title bar.

// ====================================================
// FIZZ BUBBLE SYSTEM
// ====================================================

function updateBubbles() {
  var target = 1.0 + Math.min(3.5, dailyProfit / 6.0);
  if (eventActive) target = 6.0;
  bubblyFactor += (target - bubblyFactor) * 0.03;
  for (var i = 0; i < NUM_BUBBLES; i++) {
    bY[i] -= bSpd[i] * bubblyFactor;
    if (bY[i] < 30) {
      bY[i] = 208;
      bX[i] = randomNumber(90, 370);
    }
  }
}

function drawBubbles() {
  noStroke();
  for (var i = 0; i < NUM_BUBBLES; i++) {
    if (bY[i] < 30 || bY[i] > 210) continue;
    if (eventActive) fill(255, 85, 255, 200); else fill(136, 204, 255, 170);
    ellipse(bX[i], bY[i], bR[i]*2, bR[i]*2);
    fill(C_WHITE);
    ellipse(bX[i]-bR[i]/3, bY[i]-bR[i]/3, bR[i]/2+1, bR[i]/2+1);
  }
}

// ====================================================
// PIXEL ART SCENE (soda stand background)
// ====================================================

// One staff member seen through the stand window.
// job: 0 = factory worker (hard hat), 1 = manager (suit and tie), 2 = scientist (lab coat, goggles)
function drawWindowStaff(fx, job, n) {
  var hair = ["#5a3a1e", "#222222", "#d9a441"][n % 3];
  var skin = ["#ffcc99", "#c98f62", "#f3d2b0"][n % 3];
  noStroke();
  // shoulders
  fill(job === 0 ? "#ff8f1f" : (job === 1 ? "#27375f" : C_WHITE));
  rect(fx-7, 120, 14, 9, 3);
  if (job === 1) {                                   // white shirt and red tie
    fill(C_WHITE); rect(fx-2, 120, 4, 9);
    fill(C_RED);   rect(fx-1, 121, 2, 7);
  }
  if (job === 2) { fill("#c1c8d4"); rect(fx-1, 121, 1, 8); }   // coat opening
  // head
  fill(hair);  ellipse(fx, 108, 14, 11);
  fill(skin);  ellipse(fx, 112, 12, 12);
  fill(C_BLACK); ellipse(fx-2, 111, 2, 2); ellipse(fx+2, 111, 2, 2);
  fill("#b5523b"); ellipse(fx, 115, 4, 2);
  if (job === 0) {                                   // yellow hard hat
    fill(C_BYELLOW); ellipse(fx, 106, 14, 9); rect(fx-8, 106, 16, 3, 1);
  }
  if (job === 2) {                                   // goggles
    fill("#27375f"); rect(fx-6, 109, 12, 4, 2);
    fill(C_BCYAN);   rect(fx-5, 110, 4, 2, 1); rect(fx+1, 110, 4, 2, 1);
  }
}

// A sales rep standing outside in a red cap, waving a sign
function drawSalesRep(x, n) {
  var y = CUST_Y - 8;                                // stands a little behind the customers
  var wave = Math.sin(gFrame * 0.15 + n * 2.1) * 2;
  var skin = ["#e8b58a", "#8d5a3b", "#ffcc99"][n % 3];
  noStroke();
  fill(0, 0, 0, 45); ellipse(x, y+19, 16, 5);
  fill("#3b4660"); rect(x-5, y+9, 4, 9, 1); rect(x+1, y+9, 4, 9, 1);   // legs
  fill(C_BLACK);   rect(x-6, y+17, 5, 2, 1); rect(x+1, y+17, 5, 2, 1); // shoes
  fill(C_RED);     rect(x-6, y-5, 12, 15, 4);                          // red shirt
  fill(C_WHITE);   rect(x-2, y-5, 4, 4, 1);                            // collar
  // arm up, holding the sign on a stick
  fill("#b5352f"); rect(x+5, y-9 + wave/2, 3, 9, 1);
  fill("#8a4a22"); rect(x+6, y-24 + wave, 2, 17);
  fill("#b07d00"); rect(x-1, y-31 + wave, 16, 10, 3);
  fill(C_BYELLOW); rect(x-1, y-32 + wave, 16, 10, 3);
  fill(C_RED); rect(x+5, y-30 + wave, 4, 6, 1);                        // little can on the sign
  fill("#dfe4ec"); rect(x+5, y-31 + wave, 4, 2, 1);
  // head and cap
  fill(skin); ellipse(x, y-11, 13, 12);
  fill(C_RED); rect(x-7, y-19, 14, 5, 2); rect(x+3, y-16, 6, 2, 1);
  fill(C_BLACK); ellipse(x-1, y-11, 2, 2); ellipse(x+3, y-11, 2, 2);
  fill("#b5523b"); ellipse(x+1, y-7, 4, 2);
}

function drawScene() {
  var t   = getDayTime();
  var sky = getSkyRGB(t);

  // ── Sky ──────────────────────────────────────────────
  if (eventActive) {
    fill(gFrame%20 < 10 ? "#110022" : "#001122");
  } else {
    fill(sky[0], sky[1], sky[2]);
  }
  noStroke(); rect(0, 28, 400, 100);
  // The sky gets lighter toward the horizon
  if (!eventActive) {
    for (var sb = 1; sb <= 5; sb++) {
      fill(Math.min(255, sky[0] + sb * 9), Math.min(255, sky[1] + sb * 9), Math.min(255, sky[2] + sb * 10));
      rect(0, 28 + sb * 16, 400, 100 - sb * 16);
    }
  }

  // ── Stars ────────────────────────────────────────────
  if (!eventActive && t > 0.70) {
    fill(C_WHITE); noStroke();
    for (var i = 0; i < NUM_STARS; i++) {
      if ((gFrame + i * 13) % 9 !== 0) ellipse(starX[i], starY[i], 2, 2);
    }
  }

  // ── Sun ──────────────────────────────────────────────
  if (!eventActive && t < 0.78) {
    var sunT  = Math.min(1.0, t / 0.75);
    var sX    = 25 + sunT * 350;
    var sY    = 118 - 82 * Math.sin(Math.PI * sunT);
    var low   = t < 0.13 || t > 0.62;
    var sSize = low ? 30 : 20;
    var sG    = low ? 90 : 238;
    noStroke();
    fill(255, 210, 90, 45); ellipse(sX, sY, sSize + 40, sSize + 40);   // glow
    fill(255, Math.floor(sG / 2), 0);
    ellipse(sX, sY, sSize + 14, sSize + 14);
    fill(255, sG, low ? 10 : 0); ellipse(sX, sY, sSize, sSize);
    fill(255, 255, 200); ellipse(sX, sY, Math.floor(sSize/2), Math.floor(sSize/2));
  }

  // ── Moon ─────────────────────────────────────────────
  if (!eventActive && t > 0.73) {
    var mT = Math.min(1.0, (t - 0.73) / 0.27);
    var mX = 375 - mT * 350;
    var mY = 118 - 82 * Math.sin(Math.PI * mT);
    fill(150, 150, 128); noStroke(); ellipse(mX, mY, 30, 30);
    fill(228, 226, 198); ellipse(mX, mY, 22, 22);
    var mb = Math.max(0, Math.min(5, Math.floor((mY - 28) / 16)));  // sky band behind the moon
    fill(Math.min(255, sky[0] + mb * 9), Math.min(255, sky[1] + mb * 9), Math.min(255, sky[2] + mb * 10));
    ellipse(mX + 7, mY - 2, 18, 18);
  }

  // ── Clouds ───────────────────────────────────────────
  if (!eventActive && t > 0.10 && t < 0.65) {
    var cd = Math.sin(gFrame * 0.001) * 8;
    fill(237, 237, 255); noStroke();
    ellipse(260+cd, 55, 52, 22); ellipse(278+cd, 47, 34, 22); ellipse(245+cd, 51, 28, 18);
    ellipse(345-cd, 63, 40, 18); ellipse(365-cd, 57, 30, 18);
  }
  if (eventActive) {
    fill(gFrame%10<5 ? "#FF00FF" : "#FFFF00");
    noStroke(); ellipse(374, 50, 26, 26);
  }

  // ── City skyline ─────────────────────────────────────
  var TW_X = [206, 240, 268, 306, 336, 378];
  var TW_W = [30,  24,  34,  26,  38,  22];
  var TW_H = [58,  40,  76,  50,  66,  38];
  var night = t > 0.67;
  noStroke();
  for (var tw = 0; tw < TW_X.length; tw++) {
    var twTop = 128 - TW_H[tw];
    fill("#27375f"); rect(TW_X[tw], twTop, TW_W[tw], TW_H[tw], 2);
    fill("#34497c"); rect(TW_X[tw], twTop, 4, TW_H[tw], 2);          // lit edge
    // windows: some glow at night
    for (var wy = twTop + 6; wy < 120; wy += 9) {
      for (var wx = TW_X[tw] + 7; wx < TW_X[tw] + TW_W[tw] - 5; wx += 7) {
        var lit = night && ((wx * 7 + wy * 13 + tw) % 5 < 3);
        fill(lit ? "#ffd166" : "#3f578f");
        rect(wx, wy, 4, 5);
      }
    }
  }
  // antenna with a blinking light on the tallest tower
  fill("#34497c"); rect(284, 40, 2, 12);
  fill(gFrame % 40 < 20 ? "#ff6b5e" : "#7a2a2a"); ellipse(285, 39, 4, 4);

  // ── Ground ───────────────────────────────────────────
  fill(C_DIRT); noStroke(); rect(0, 128, 400, 82);
  fill("#b07e4f"); rect(0, 158, 400, 18);      // the path the customers walk
  fill("#84572f"); rect(0, 198, 400, 12);      // darker front edge
  fill(C_GRASS); rect(0, 124, 400, 8);
  fill("#8fe39c"); rect(0, 124, 400, 2);

  // ── WAREHOUSE (whLevel 1-3, extends behind stand) ────
  if (whLevel > 0) {
    var whW   = 75 + whLevel * 22; // 97, 119, 141
    var whTop = 106 - whLevel * 8; // 98, 90, 82
    // Body
    fill(0, 0, 0, 40); noStroke(); ellipse(100 + whW/2, 169, whW + 16, 9);   // shadow
    fill("#8d97a8"); rect(100, whTop, whW, 168 - whTop);
    // Corrugation stripes
    fill("#9aa4b5");
    var stripeH = (168 - whTop) / 7.0;
    for (var ws = 0; ws < 7; ws++) {
      if (ws % 2 === 0) rect(100, whTop + ws * stripeH, whW, stripeH * 0.5);
    }
    // Flat roof
    fill("#5d6678"); rect(98, whTop - 5, whW + 4, 7, 2);
    fill("#4a5468"); rect(98, whTop - 8, whW + 4, 4, 2);
    // Loading dock door
    fill("#2b3550"); rect(126, 128, 30, 40, 2);
    fill("#3b4660"); rect(127, 129, 28, 39);
    fill("#2b3550");
    rect(127, 138, 28, 2); rect(127, 148, 28, 2); rect(127, 158, 28, 2);
    // Night light above door
    if (t > 0.70) { fill(255, 220, 100); noStroke(); ellipse(141, 126, 9, 5); }
    // Sign (level 2+)
    if (whLevel >= 2) {
      fill("#FFCC44"); textSize(7); textAlign(CENTER, CENTER);
      text("WAREHOUSE", 100 + whW/2, whTop + 13);
    }
    // Extra window (level 3)
    if (whLevel >= 3) {
      fill(t > 0.65 ? "#FFAA44" : "#88BBEE"); noStroke();
      rect(100 + whW - 33, whTop + 22, 20, 14);
      fill("#774411"); rect(100 + whW - 34, whTop + 21, 22, 2);
    }
  }

  // ── SODA STAND ───────────────────────────────────────
  // Every building level has its own look:
  //   0 Backyard Stand  wooden planks, striped canopy, wooden door
  //   1 Garage          pale siding, red roof, roll-up garage door
  //   2 Local Workshop  tan boards, dark roof with a blue strip, door with a window
  //   3 Bottling Plant  metal panels, blinking neon strip, glass doors
  //   4 Mega Factory    dark steel, gold trim, chasing roof lights
  var isNight  = t > 0.65;
  var techLook = bldLevel >= 3;
  var wallCol  = ["#d9a441", "#cfd6e2", "#c9b28a", "#9fb0c6", "#33415f"][bldLevel];
  var trimCol  = ["#8a4a22", "#5d6678", "#8a4a22", "#56657d", "#c9a227"][bldLevel];  // window and door frames
  noStroke();

  // soft shadow on the ground
  fill(0, 0, 0, 40); ellipse(62, 169, 124, 10);

  // wall, with a shaded side and a darker base
  fill(wallCol); rect(12, 80, 88, 88, 3);
  fillShade(wallCol, 0.9);
  if (techLook) {
    for (var pv = 0; pv < 4; pv++) rect(32 + pv * 20, 80, 1, 88);   // metal panel seams
  } else if (bldLevel === 1) {
    for (var sd = 0; sd < 13; sd++) rect(12, 86 + sd * 6, 88, 1);   // narrow siding
  } else {
    for (var ph = 0; ph < 7; ph++) rect(12, 91 + ph * 11, 88, 1);   // planks
  }
  fillShade(wallCol, 0.8);  rect(90, 80, 10, 88);
  fillShade(wallCol, 0.62); rect(12, 162, 88, 6);

  // ── Door ─────────────────────────────────────────────
  if (techLook) {
    fill(trimCol); rect(97, 108, 22, 60, 2);
    fill(isNight ? "#ffd58a" : "#bfe3ff"); rect(99, 110, 18, 56, 1);   // glass
    fill(trimCol); rect(107, 110, 2, 56);                              // sliding split
    fill(255, 255, 255, 60); rect(101, 112, 3, 50);
  } else if (bldLevel === 1) {
    // roll-up garage door
    fill("#5d6678"); rect(97, 108, 22, 60, 2);
    fill("#e3e8f1"); rect(99, 110, 18, 58, 1);
    fill("#b4bccb");
    for (var gd = 0; gd < 6; gd++) rect(99, 118 + gd * 9, 18, 1);
    fill("#5d6678"); rect(105, 160, 6, 2, 1);                               // handle
  } else {
    fill("#6e3a18"); rect(97, 108, 22, 60, 5);
    fill("#8a4a22"); rect(99, 110, 18, 58, 4);
    if (bldLevel === 2) {
      fill(isNight ? "#ffd58a" : "#bfe3ff"); rect(102, 114, 12, 16, 2);     // door window
      fill("#a35c2e"); rect(102, 138, 12, 24, 2);
    } else {
      fill("#a35c2e"); rect(102, 114, 12, 18, 2); rect(102, 138, 12, 24, 2);  // panels
    }
    fill(C_BYELLOW); ellipse(102, 136, 4, 4);                               // knob
  }

  // ── Window glass ─────────────────────────────────────
  fill(isNight ? "#ffc466" : "#9fd8ff"); rect(22, 90, 50, 38, 2);
  fill(255, 255, 255, 55); rect(27, 93, 7, 32); rect(37, 93, 3, 32);    // shine

  // ── STAFF IN WINDOW ───────────────────────────────────
  // Up to 3 people show in the window, taking turns by job:
  // factory workers, then managers, then scientists.
  var inWindow = [];
  var left = [staff.wo, staff.mg, staff.sc];
  while (inWindow.length < 3 && left[0] + left[1] + left[2] > 0) {
    for (var jb = 0; jb < 3 && inWindow.length < 3; jb++) {
      if (left[jb] > 0) { inWindow.push(jb); left[jb]--; }
    }
  }
  var fXpos = [47, 32, 62];   // centre, left, right
  for (var f = 0; f < inWindow.length; f++) drawWindowStaff(fXpos[f], inWindow[f], f);

  // ── Window frame and counter ─────────────────────────
  fill(trimCol);
  rect(20, 88, 54, 4, 2); rect(20, 88, 4, 42, 2); rect(70, 88, 4, 42, 2);
  fillShade(trimCol, 1.25); rect(16, 127, 62, 6, 2);      // counter top
  fillShade(trimCol, 0.75); rect(18, 133, 58, 3);         // counter shadow

  // ── CAN DISPLAY: more cans as the building grows ─────
  var canC = getCanRGB(t);
  var cans;
  if (bldLevel >= 3) {
    // Pyramid: 3 base + 2 middle + 1 top
    cans = [{x:22,y:115,w:9,h:12},{x:33,y:115,w:9,h:12},{x:44,y:115,w:9,h:12},
            {x:27,y:104,w:9,h:11},{x:38,y:104,w:9,h:11},
            {x:32,y:94, w:9,h:10}];
  } else if (bldLevel === 2) {
    cans = [{x:25,y:110,w:10,h:17},{x:37,y:110,w:10,h:17},{x:49,y:110,w:10,h:17}];
  } else if (bldLevel === 1) {
    cans = [{x:31,y:110,w:10,h:17},{x:45,y:110,w:10,h:17}];
  } else {
    cans = [{x:36,y:110,w:10,h:17}];
  }
  for (var cn = 0; cn < cans.length; cn++) {
    var cp = cans[cn];
    fill(canC[0], canC[1], canC[2]); rect(cp.x, cp.y, cp.w, cp.h, 2);
    fill(C_WHITE); rect(cp.x, cp.y + Math.floor(cp.h * 0.4), cp.w, 3);       // label band
    fill(255, 255, 255, 110); rect(cp.x + 1, cp.y + 1, 2, cp.h - 2);         // shine
    fill("#dfe4ec"); rect(cp.x, cp.y - 1, cp.w, 2, 1);                       // silver top
  }

  // ── Roof ─────────────────────────────────────────────
  if (bldLevel === 0) {
    // striped canopy with a scalloped edge
    fill(C_RED); rect(6, 64, 100, 17, 4);
    fill(C_WHITE);
    for (var st = 0; st < 5; st++) rect(16 + st * 20, 64, 10, 17);
    for (var sc = 0; sc < 10; sc++) {
      fill(sc % 2 === 0 ? C_RED : C_WHITE);
      ellipse(11 + sc * 10, 81, 10, 8);
    }
    fill(0, 0, 0, 30); rect(12, 85, 88, 3);               // canopy shadow on the wall
  } else if (bldLevel === 1) {
    // red garage roof with a white edge
    fill("#c62828"); rect(6, 64, 100, 16, 3);
    fill(C_WHITE); rect(6, 76, 100, 3);
    fill(0, 0, 0, 30); rect(12, 80, 88, 3);
  } else {
    // flat modern roof with a glowing strip
    fill(bldLevel === 4 ? "#1a2238" : "#2b3550"); rect(6, 64, 100, 16, 3);
    if (bldLevel === 4) {
      // a row of gold lights that chase along the roof
      fill("#6b5a1e"); rect(6, 76, 100, 3);
      for (var rl = 0; rl < 10; rl++) {
        fill((rl + Math.floor(gFrame / 6)) % 3 === 0 ? "#fff3b0" : C_BYELLOW);
        ellipse(11 + rl * 10, 77, 4, 4);
      }
    } else {
      fill(bldLevel === 3 ? (gFrame % 40 < 20 ? C_BCYAN : C_BLUE) : C_BLUE);
      rect(6, 76, 100, 3);
    }
    fill(0, 0, 0, 30); rect(12, 80, 88, 3);
  }

  // ── Sign (label upgrades with tier) ──────────────────
  var signLabel = ["SODA STAND", "SODA GARAGE", "SODA WORKS", "BOTTLING CO.", "MEGA FACTORY"][bldLevel];
  if (bldLevel === 4) {
    fill(255, 192, 46, isNight ? 90 : 45); rect(11, 62, 72, 21, 10);       // gold neon glow, always on
    fill(C_BLACK); rect(15, 65, 64, 15, 7);
    fill(C_BYELLOW);
  } else if (bldLevel === 3) {
    if (isNight) { fill(95, 212, 255, 60); rect(12, 63, 70, 19, 9); }      // neon glow
    fill(C_BLACK); rect(15, 65, 64, 15, 7);
    fill(C_BCYAN);
  } else {
    if (isNight) { fill(255, 192, 46, 70); rect(12, 63, 70, 19, 9); }      // warm glow
    fill("#b07d00"); rect(15, 67, 64, 15, 7);
    fill(C_BYELLOW); rect(15, 65, 64, 15, 7);
    fill(C_BLACK);
  }
  setFont(FONT_TITLE); textSize(8); textAlign(CENTER, CENTER);
  text(signLabel, 47, 73);
  setFont(FONT_BODY);

  // ── SALES REPS: up to 3 stand outside waving signs ───
  for (var rp = 0; rp < Math.min(3, staff.sr); rp++) drawSalesRep(158 + rp * 17, rp);

  // ── CARBONATION MACHINE: one more roof tank per level (eqLevel 1-3) ──
  // The tanks stay short so they fit under the goal bar at the top.
  for (var pk = 0; pk < eqLevel; pk++) {
    var pipeX = 92 - pk * 12;
    fill("#56657d"); noStroke(); rect(pipeX, 51, 9, 13, 2);        // tank
    fill("#8fb4d9"); rect(pipeX, 56, 9, 2);                        // ring
    fill("#3b4660"); rect(pipeX - 1, 49, 11, 4, 2);                // cap
    fill(255, 255, 255, 70); rect(pipeX + 1, 53, 2, 10);           // shine
    // one bubble rising from each tank
    var pbProg = (gFrame * 0.5 + pk * 9) % 14;
    fill(136, 204, 255, 200 - pbProg * 12);
    ellipse(pipeX + 4 + Math.sin(gFrame * 0.08 + pk * 2.0) * 2, 48 - pbProg * 0.4, 4, 4);
  }

  drawBubbles();
}

// ====================================================
// CUSTOMER PARADE
// ====================================================

function updateCusts() {
  // Cheaper soda and happier customers mean a faster-moving line
  var speed = 1.0 + 0.8 * (1 - Math.min(1, priceRatio() / 2));
  if (mktCampaign > 0) speed += 0.4;
  if (miniEvent === 1) speed += 0.6;       // heat wave
  if (eventActive) speed *= 2.5;
  speed *= (0.4 + custSat/100.0);

  for (var i = 0; i < NUM_CUSTS; i++) {
    if (cPause[i] > 0) {
      // Standing at the window: count down buy time
      cPause[i]--;
      if (cPause[i] === 0) cDir[i] = 1; // bought, now heading back out
    } else {
      cX[i] += cDir[i] * speed;
      if (cDir[i] === -1 && cX[i] < 112) {
        // Reached the window: stop to buy
        cX[i] = 112;
        cPause[i] = randomNumber(20, 45);
      }
      if (cDir[i] === 1 && cX[i] > 418) {
        // Back off-screen: come in again from the right as a new customer
        cX[i] = 418 + randomNumber(0, 55);
        cDir[i] = -1;
        cServed[i] = false;
        cVip[i] = randomNumber(1, VIP_CHANCE) === 1;
      }
    }
  }
  if (coinTimer > 0) coinTimer--;

  // Streak timer and floating words
  if (tStreak > 0) { tStreak--; if (tStreak === 0) streak = 0; }
  for (var p = popT.length - 1; p >= 0; p--) {
    popT[p]--; popY[p] -= 0.8;
    if (popT[p] <= 0) {
      popX.splice(p, 1); popY.splice(p, 1); popT.splice(p, 1); popTxt.splice(p, 1); popCol.splice(p, 1);
    }
  }
}

function addPop(x, y, words, col) {
  popX.push(x); popY.push(y); popT.push(36); popTxt.push(words); popCol.push(col);
}

// Called from the main screen: did the player click a customer who is on the way in?
function checkCustomerClicks() {
  for (var i = 0; i < NUM_CUSTS; i++) {
    var cx = cX[i];
    if (cx < 100 || cx > 400 || cServed[i] || cDir[i] === 1) continue;
    if (wasClicked(cx - 12, CUST_Y - 24, 24, 46)) { serveCustomer(i); return; }
  }
}

function serveCustomer(i) {
  var cx = cX[i];
  if (priceRatio() > 1.3) { addPop(cx, CUST_Y - 30, "Too pricey!", C_BRED); return; }
  if (sodaCans <= 0)      { addPop(cx, CUST_Y - 30, "No soda yet!", C_BRED); return; }

  streak = tStreak > 0 ? streak + 1 : 1;
  tStreak = STREAK_TIME;
  if (streak > bestStreak) bestStreak = streak;

  var mult = SERVE_BONUS + Math.min(streak - 1, 10) * STREAK_BONUS;
  if (cVip[i]) mult = mult * VIP_BONUS;
  if (eventActive) mult = mult * 5;
  var pay = Math.round(sodaPrice * mult * 100) / 100;

  sodaCans--; cash += pay; dailyProfit += pay;
  totalSold++; totalEarned += pay; handServed++;
  custSat = Math.min(100, custSat + 0.5);     // service with a smile
  addPop(cx, CUST_Y - 30, (cVip[i] ? "VIP! +" : "+") + fmt(pay), cVip[i] ? C_BYELLOW : C_BGREEN);

  cServed[i] = true; cVip[i] = false;
  cPause[i] = 0; cDir[i] = 1;                 // off they go, soda in hand
}

// "STREAK x4" with a shrinking timer bar, top right of the scene
function drawStreak() {
  if (tStreak <= 0 || streak < 2) return;
  noStroke();
  fill(15, 21, 34, 200); rect(286, 50, 108, 26, 10);
  fill(C_BYELLOW); setFont(FONT_TITLE); textSize(13); textAlign(CENTER, CENTER);
  text("🔥 STREAK x" + streak, 340, 61);
  setFont(FONT_BODY);
  fill(C_RED); rect(294, 70, 92 * tStreak / STREAK_TIME, 3, 1);
}

// How each of the 5 customers looks
var cSkin = ["#ffcc99", "#c98f62", "#f3d2b0", "#8d5a3b", "#e8b58a"];
var cHair = ["#5a3a1e", "#222222", "#d9a441", "#111111", "#a8421f"];

function drawCusts() {
  var angry = priceRatio() > 1.3;
  var mood = "😊";
  if (angry) mood = "😠";
  else if (sodaCans === 0) mood = "⏳";
  var canC = getCanRGB(getDayTime());

  noStroke();
  for (var i = 0; i < NUM_CUSTS; i++) {
    var cx = cX[i];
    if (cx < 90 || cx > 405) continue;

    var walking = cPause[i] <= 0;
    var step = walking ? Math.sin(gFrame * 0.35 + i * 1.7) : 0;   // -1 to 1 as the legs swing
    var bob  = walking ? -Math.abs(step) : 0;                      // a little bounce
    var dir  = cDir[i];                                            // -1 walking in, 1 walking out
    var shirt = cCol[i % 5];
    var hy = CUST_Y - 12 + bob;                                    // middle of the head

    // A gold glow marks a VIP who has not been served yet
    var vip = cVip[i] && !cServed[i] && dir === -1;
    if (vip) { fill(255, 192, 46, 70 + 40 * Math.sin(gFrame * 0.3)); ellipse(cx, CUST_Y, 32, 52); }

    // Shadow on the ground
    fill(0, 0, 0, 45); ellipse(cx, CUST_Y+19, 17, 5);

    // Legs and shoes
    fill("#3b4660");
    rect(cx-5 + step*2, CUST_Y+9, 4, 8, 1); rect(cx+1 - step*2, CUST_Y+9, 4, 8, 1);
    fill(C_BLACK);
    rect(cx-5 + step*2 + (dir > 0 ? 0 : -1), CUST_Y+16, 5, 2, 1);
    rect(cx+1 - step*2 + (dir > 0 ? 0 : -1), CUST_Y+16, 5, 2, 1);

    // Back arm, body, front arm
    fillShade(shirt, 0.8);
    rect(cx-8, CUST_Y-3+bob + step*1.5, 3, 9, 1);
    fill(shirt); rect(cx-6, CUST_Y-5+bob, 12, 15, 4);
    fillShade(shirt, 0.8);
    rect(cx+5, CUST_Y-3+bob - step*1.5, 3, 9, 1);

    // Walking away with a soda in hand
    if (dir === 1) {
      fill(canC[0], canC[1], canC[2]); rect(cx+6, CUST_Y+3+bob - step*1.5, 4, 6, 1);
      fill("#dfe4ec"); rect(cx+6, CUST_Y+2+bob - step*1.5, 4, 2, 1);
    }

    // Hair, then the face over it (3 hair styles)
    fill(cHair[i % 5]);
    ellipse(cx - dir, hy - 2, 15, 13);
    if (i % 3 === 1) { rect(cx-8, hy-2, 3, 10, 1); rect(cx+5, hy-2, 3, 10, 1); }   // long hair
    fill(cSkin[i % 5]); ellipse(cx, hy + 1, 13, 12);
    if (i % 3 === 2) {                                                              // cap
      fill(shirt); rect(cx-7, hy-8, 14, 5, 2);
      rect(dir > 0 ? cx+3 : cx-9, hy-5, 6, 2, 1);
    }

    if (vip) {                                                                      // crown
      fill(C_BYELLOW); rect(cx-5, hy-10, 10, 3, 1);
      ellipse(cx-4, hy-11, 3, 4); ellipse(cx, hy-12, 3, 5); ellipse(cx+4, hy-11, 3, 4);
    }

    // Face looks the way the customer is walking
    fill(C_BLACK); ellipse(cx-2+dir, hy, 2, 2); ellipse(cx+2+dir, hy, 2, 2);
    if (angry) {
      rect(cx-4+dir, hy-3, 3, 1); rect(cx+1+dir, hy-3, 3, 1);   // eyebrows
      fill("#7a2a2a"); rect(cx-2+dir, hy+4, 4, 1);               // flat mouth
    } else {
      fill("#b5523b"); ellipse(cx+dir, hy+4, 4, 2);              // smile
    }

    // Mood bubble: only while approaching or buying, not while leaving
    if (cx > 90 && cx < 132 && (dir === -1 || cPause[i] > 0)) {
      fill(C_WHITE); rect(cx+5, CUST_Y-32, 24, 17, 7);
      ellipse(cx+9, CUST_Y-14, 4, 4); ellipse(cx+6, CUST_Y-10, 2, 2);   // bubble dots
      fill(C_BLACK); textSize(9); textAlign(CENTER, CENTER);
      text(mood, cx+17, CUST_Y-23);
    }
  }

  // Floating words from serving customers yourself
  setFont(FONT_TITLE); textSize(12); textAlign(CENTER, CENTER);
  for (var p = 0; p < popT.length; p++) {
    fill(C_BLACK); text(popTxt[p], popX[p] + 1, popY[p] + 1);
    fill(popCol[p]); text(popTxt[p], popX[p], popY[p]);
  }
  setFont(FONT_BODY);

  // "+$" coin pop after a sale
  if (coinTimer > 0) {
    var coinY = CUST_Y - 26 - (12 - coinTimer) * 2;
    fill(C_BYELLOW); stroke(C_BLACK); strokeWeight(1);
    textSize(12); textAlign(CENTER, CENTER);
    text("+$" + sodaPrice.toFixed(2), 112, coinY);
    noStroke();
  }
}

// ====================================================
// DESCRIPTION BAR
// ====================================================

// Name of the first ingredient the active flavor has run out of, or "" if none
function missingIngredient() {
  var amts = R_AMTS[flavor];
  for (var i = 0; i < INV_KEYS.length; i++) {
    if (inv[INV_KEYS[i]] < amts[i]) return INV_NAMES[i];
  }
  return "";
}

// Frames between sales: each sales rep takes off 8. A heat wave halves it.
function saleSpeed() {
  var s = Math.max(12, saleInterval - staff.sr * SALE_PER_REP);
  if (miniEvent === 1) s = Math.floor(s / 2);
  return s;
}

// 1 = selling at the normal price, 2 = twice the normal price
function priceRatio() {
  return sodaPrice / R_PRICES[flavor];
}

// Where satisfaction is heading: cheap soda, scientists and ads push it up,
// expensive soda pushes it down
function satTarget() {
  var t = 50 + (1 - priceRatio()) * 80 + staff.sc * 5;
  if (mktCampaign === 1) t += 10;
  if (mktCampaign === 2) t += 25;
  return Math.max(5, Math.min(100, t));
}

// Ingredients cost half during a supplier sale
function priceMult() {
  return miniEvent === 3 ? 0.5 : 1;
}

// Cost to top up for RESTOCK_CANS cans of the active flavor.
// restock(true) also puts the ingredients in the backpack.
function restock(apply) {
  var amts = R_AMTS[flavor];
  var maxStor = 100 + whLevel * 150;
  var cost = 0;
  for (var i = 0; i < INV_KEYS.length; i++) {
    var k = INV_KEYS[i];
    var need = Math.min(amts[i] * RESTOCK_CANS, maxStor) - inv[k];
    if (need > 0) {
      cost += need * INV_PRICES[i] * priceMult();
      if (apply) inv[k] += need;
    }
  }
  return Math.round(cost * 100) / 100;
}

// True when hiring one more of this kind of staff would change nothing
// True when the player can pay for at least one upgrade right now
function canAffordUpgrade() {
  if (bldLevel < 4 && cash >= BLD_COSTS[bldLevel+1]) return true;
  if (eqLevel < 3 && cash >= EQ_COSTS[eqLevel+1]) return true;
  if (whLevel < 3 && cash >= WH_COSTS[whLevel+1]) return true;
  return false;
}

// True when the player can pay for at least one hire right now
function canAffordHire() {
  for (var i = 0; i < S_COSTS.length; i++) {
    if (!hireMaxed(i) && cash >= S_COSTS[i]) return true;
  }
  return false;
}

// A small bouncing gold "!" on a menu button: something is ready to buy
function drawReadyBadge(x, y) {
  var by = y + Math.sin(gFrame / 5) * 2;
  noStroke();
  fill(C_BYELLOW); ellipse(x, by, 18, 18);
  fill(C_BLACK); setFont(FONT_TITLE); textSize(13); textAlign(CENTER, CENTER);
  text("!", x, by + 1);
  setFont(FONT_BODY);
}

function hireMaxed(i) {
  if (i === 0) return staff.sc >= 4;
  if (i === 1) return prodInterval - staff.wo * PROD_PER_WO <= 15;
  if (i === 2) return staff.mg >= 3;
  return saleInterval - staff.sr * SALE_PER_REP <= 12;
}

// ── goals ──
function goalValue(g) {
  if (g.kind === "sold")   return totalSold;
  if (g.kind === "earned") return Math.floor(totalEarned);
  if (g.kind === "mg")     return staff.mg;
  if (g.kind === "staff")  return staff.sc + staff.wo + staff.mg + staff.sr;
  if (g.kind === "bld")    return bldLevel;
  if (g.kind === "eq")     return eqLevel;
  if (g.kind === "sat")    return Math.floor(custSat);
  if (g.kind === "served") return handServed;
  if (g.kind === "streak") return bestStreak;
  return 0;
}

function updateGoals() {
  if (goalIdx >= GOALS.length) return;
  var g = GOALS[goalIdx];
  if (goalValue(g) >= g.n) {
    cash += g.reward;
    goalIdx++;
    showNotif("GOAL DONE: " + g.text + "!  +" + fmt(g.reward));
  }
}

// ── surprise events ──
function startMiniEvent() {
  var pick = randomNumber(1, 5);
  tNextMini = randomNumber(MINI_GAP_MIN, MINI_GAP_MAX);
  if (pick === 1) {
    miniEvent = 1; tMini = MINI_DUR;
    showNotif("HEAT WAVE! Twice the customers for 15 seconds!");
  } else if (pick === 2) {
    miniEvent = 2; tMini = MINI_DUR;
    showNotif("A rival cut prices! Pricey soda sells half as fast.");
  } else if (pick === 3) {
    miniEvent = 3; tMini = MINI_DUR;
    showNotif("SUPPLIER SALE! Ingredients half price for 15 seconds!");
  } else if (pick === 4) {
    var n = Math.min(sodaCans, 8);
    if (n > 0) {
      var busCash = n * sodaPrice;
      sodaCans -= n; cash += busCash; dailyProfit += busCash;
      totalSold += n; totalEarned += busCash;
      showNotif("A school bus stopped! Sold " + n + " cans at once: +" + fmt(busCash));
    } else {
      custSat = Math.max(5, custSat - 5);
      showNotif("A school bus stopped, but you had no soda!");
    }
  } else {
    var tip = 10 + bldLevel * 15;
    cash += tip;
    showNotif("A happy customer left a tip! +" + fmt(tip));
  }
}

function updateMiniEvents() {
  if (eventActive) return;            // no surprises during a SUPERNOVA
  if (miniEvent === 0) {
    tNextMini--;
    if (tNextMini <= 0) startMiniEvent();
  } else {
    tMini--;
    if (tMini <= 0) miniEvent = 0;
  }
}

// ── saving ──
function canSave() {
  return typeof localStorage !== "undefined" && typeof JSON !== "undefined";
}

function hasSave() {
  if (!canSave()) return false;
  try { return localStorage.getItem(SAVE_KEY) !== null; } catch (e) { return false; }
}

function saveGame() {
  if (!canSave()) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      cash: cash, sodaCans: sodaCans, sodaPrice: sodaPrice, inv: inv, flavor: flavor,
      rare: rare, staff: staff, bldLevel: bldLevel, eqLevel: eqLevel, whLevel: whLevel,
      prodInterval: prodInterval, custSat: custSat, mktPrices: mktPrices,
      goalIdx: goalIdx, totalSold: totalSold, totalEarned: totalEarned,
      handServed: handServed, bestStreak: bestStreak,
      playFrames: playFrames, won: won, winFrames: winFrames
    }));
    saveExists = true;
  } catch (e) { /* storage full or blocked: play on without saving */ }
}

function num(v, fallback) {
  return typeof v === "number" && v === v ? v : fallback;
}

function loadGame() {
  if (!canSave()) return;
  try {
    var d = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!d) return;
    cash = num(d.cash, cash); sodaCans = num(d.sodaCans, 0);
    bldLevel = Math.max(0, Math.min(4, num(d.bldLevel, 0)));
    eqLevel  = Math.max(0, Math.min(3, num(d.eqLevel, 0)));
    whLevel  = Math.max(0, Math.min(3, num(d.whLevel, 0)));
    prodInterval = PROD_BASE - eqLevel * PROD_PER_EQ;
    custSat = Math.max(5, Math.min(100, num(d.custSat, 50)));
    flavor = num(d.flavor, 0);
    if (flavor < 0 || flavor >= R_NAMES.length || bldLevel < R_UNLOCK[flavor]) flavor = 0;
    sodaPrice = num(d.sodaPrice, R_PRICES[flavor]);
    var i;
    for (i = 0; i < INV_KEYS.length; i++) {
      if (d.inv) inv[INV_KEYS[i]] = num(d.inv[INV_KEYS[i]], 0);
      if (d.mktPrices) mktPrices[i] = num(d.mktPrices[i], INV_PRICES[i]);
    }
    for (i = 0; i < 4; i++) {
      if (d.rare) rare[i] = num(d.rare[i], 0);
      if (d.staff) staff[S_KEYS[i]] = num(d.staff[S_KEYS[i]], 0);
    }
    goalIdx = num(d.goalIdx, 0);
    totalSold = num(d.totalSold, 0); totalEarned = num(d.totalEarned, 0);
    handServed = num(d.handServed, 0); bestStreak = num(d.bestStreak, 0);
    // A save from before the game had timing: count it as already won, so no made-up time shows
    won = d.won === true || (bldLevel >= 4 && typeof d.playFrames !== "number");
    playFrames = num(d.playFrames, 0); winFrames = num(d.winFrames, 0);
  } catch (e) { /* a broken save: start fresh */ }
}

// Start over: wipe the save and put everything back to the beginning
function newGame() {
  if (canSave()) { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } }
  saveExists = false;
  cash = 500; sodaCans = 0; sodaPrice = 2.50; dailyProfit = 0; salesCount = 0;
  inv = {cw:20, su:20, ca:20, cs:10, ds:0, ci:0, os:0, lj:0, ss:0};
  flavor = 0; rare = [0,0,0,0]; staff = {sc:0, wo:0, mg:0, sr:0};
  bldLevel = 0; eqLevel = 0; whLevel = 0; prodInterval = PROD_BASE; custSat = 50;
  for (var i = 0; i < INV_PRICES.length; i++) mktPrices[i] = INV_PRICES[i];
  mktCampaign = 0; tMktCampaign = 0; eventActive = false;
  miniEvent = 0; tNextMini = 300; tAllowance = TIMER_15;
  goalIdx = 0; totalSold = 0; totalEarned = 0;
  handServed = 0; streak = 0; bestStreak = 0; tStreak = 0;
  playFrames = 0; won = false; winFrames = 0; newBest = false;
}

// ── winning ──
// Frames as a clock, like 7:05
function clockText(frames) {
  var secs = Math.floor(frames / 30);
  var m = Math.floor(secs / 60);
  var sLeft = secs % 60;
  return m + ":" + (sLeft < 10 ? "0" : "") + sLeft;
}

function loadBest() {
  if (!canSave()) return;
  try { bestWinFrames = num(parseInt(localStorage.getItem(BEST_KEY), 10), 0); }
  catch (e) { bestWinFrames = 0; }
}

// Called once, the moment the Mega Factory is built
function winGame() {
  won = true;
  winFrames = playFrames;
  newBest = bestWinFrames === 0 || winFrames < bestWinFrames;
  if (newBest) {
    bestWinFrames = winFrames;
    if (canSave()) { try { localStorage.setItem(BEST_KEY, "" + bestWinFrames); } catch (e) { /* ignore */ } }
  }
  for (var i = 0; i < CONFETTI; i++) {
    cfX[i] = randomNumber(0, 400); cfY[i] = randomNumber(-400, 0);
    cfV[i] = randomNumber(2, 5);   cfC[i] = randomNumber(0, CF_COLS.length - 1);
  }
  saveGame();
  gScreen = "WIN";
}

function drawConfetti() {
  noStroke();
  for (var i = 0; i < CONFETTI; i++) {
    cfY[i] += cfV[i];
    cfX[i] += Math.sin((gFrame + i * 9) / 8) * 1.5;
    if (cfY[i] > 404) { cfY[i] = -6; cfX[i] = randomNumber(0, 400); }
    fill(CF_COLS[cfC[i]]);
    if (i % 2 === 0) rect(cfX[i], cfY[i], 6, 4, 1);
    else rect(cfX[i], cfY[i], 4, 7, 1);
  }
}

function drawWinRow(y, label, value) {
  fill("#eef3fb"); noStroke(); rect(48, y, 304, 20, 6);
  fill(C_BLACK); textSize(10); textAlign(LEFT, CENTER);  text(label, 58, y + 10);
  textAlign(RIGHT, CENTER); text(value, 342, y + 10);
}

function drawWin() {
  background(C_BLACK);
  drawScene(); drawStatusBar();

  // Results card
  noStroke();
  fill("#b07d00"); rect(30, 126, 340, 262, 16);
  fill(C_WHITE);   rect(30, 122, 340, 262, 16);
  fill(C_BYELLOW); rect(30, 122, 340, 44, 16);
  fill(C_BLACK); setFont(FONT_TITLE); textSize(18); textAlign(CENTER, CENTER);
  text("🏆 YOU'RE A SODA TYCOON! 🏆", 200, 145);

  fill(C_BLUE); textSize(26);
  text(clockText(winFrames), 200, 190);
  setFont(FONT_BODY);
  fill(C_DGRAY); textSize(9);
  text("your time from backyard stand to Mega Factory", 200, 174);
  if (newBest) {
    fill(gFrame % 20 < 10 ? C_RED : "#ff8f1f"); textSize(11);
    text("★ NEW BEST TIME! ★", 200, 211);
  } else {
    fill(C_DGRAY); textSize(10);
    text("Best time: " + clockText(bestWinFrames) + "  — can you beat it?", 200, 211);
  }

  drawWinRow(224, "Cans sold", "" + totalSold);
  drawWinRow(247, "Customers you served yourself", "" + handServed);
  drawWinRow(270, "Best streak", "" + bestStreak);
  drawWinRow(293, "Money earned from soda", fmt(totalEarned));

  drawBtn(46, 328, 150, 36, "KEEP PLAYING", C_GREEN);
  drawBtn(204, 328, 150, 36, "RACE AGAIN", C_BLUE);
  drawConfetti();
  if (wasClicked(46, 328, 150, 36)) { gScreen = "MAIN"; }
  else if (wasClicked(204, 328, 150, 36)) { newGame(); gScreen = "MAIN"; }
}

// Frames between cans: each worker takes some off.
// (Each carbonation upgrade lowers prodInterval itself.)
function prodSpeed() {
  return Math.max(15, prodInterval - staff.wo * PROD_PER_WO);
}

function updateSceneDesc() {
  if (eventActive) { sceneDesc = "SUPERNOVA EVENT! 5x prices, 3x speed — hurry!"; return; }
  var missing = missingIngredient();
  if (missing !== "") { sceneDesc = "Out of " + missing + "! Press RESTOCK."; return; }
  var secs = Math.ceil(tMini / 30);
  if (miniEvent === 1) { sceneDesc = "HEAT WAVE! Twice the customers for " + secs + "s"; return; }
  if (miniEvent === 2) { sceneDesc = "Rival price cut! Pricey soda sells slow for " + secs + "s"; return; }
  if (miniEvent === 3) { sceneDesc = "SUPPLIER SALE! Half-price ingredients for " + secs + "s"; return; }
  if (sodaCans === 0) { sceneDesc = "No cans ready yet. The factory is making more!"; return; }
  if (priceRatio() > 1.3) { sceneDesc = "Prices are too high. Customers are walking away!"; return; }
  if (custSat > 80) { sceneDesc = "Customers love " + R_NAMES[flavor] + "! The line is packed!"; return; }
  if (dailyProfit > 25) { sceneDesc = "Sales are rolling in. Business is booming!"; return; }
  if (handServed < 5) { sceneDesc = "TIP: Click customers to serve them for bonus cash!"; return; }
  sceneDesc = "Just another day at the " + BLD_NAMES[bldLevel] + ".";
}

function drawDescBar() {
  fill(C_BLACK); noStroke(); rect(0, 210, 400, 30);
  fill(C_BGREEN); textSize(9); textAlign(LEFT, CENTER);
  text(sceneDesc, 8, 225);
}

// ====================================================
// CORE GAME LOGIC
// ====================================================

function updateGame() {
  gFrame++;
  if (!won) {
    playFrames++;
    if (bldLevel >= 4) winGame();
  }

  // Button squish countdown
  for (var i = 0; i < 6; i++) { if (squish[i] > 0) squish[i]--; }

  // Loyalty Allowance
  tAllowance--;
  if (tAllowance <= 0) {
    tAllowance = TIMER_15; cash += 100;
    showNotif("Loyalty Allowance Distributed! +$100");
  }

  // Rare Cargo Drop — random 2-7 min window, then 3 min cooldown
  tRare--;
  if (tRare <= 0) {
    if (rarePhase === 1) {
      // Window expired: deliver the drop, start cooldown
      var idx = randomNumber(0, 3);
      rare[idx]++;
      showNotif("Rare Cargo Drop! " + rareName[idx] + " added to Backpack!");
      rarePhase = 0;
      tRare = RARE_COOLDOWN;
    } else {
      // Cooldown over: pick a new random window
      rarePhase = 1;
      tRare = randomNumber(RARE_WIN_MIN, RARE_WIN_MAX);
    }
  }

  // Production
  var pSpeed = prodSpeed();
  if (eventActive) pSpeed = Math.max(5, Math.floor(pSpeed/3));
  tProd++;
  if (tProd >= pSpeed) { tProd = 0; tryProduce(); }

  // Sales
  var sSpeed = saleSpeed();
  if (eventActive) sSpeed = Math.max(7, Math.floor(sSpeed/3));
  tSale++;
  if (tSale >= sSpeed) { tSale = 0; trySell(); }

  // Market fluctuation
  tMarket++;
  if (tMarket >= MARKET_IVRL) { tMarket = 0; fluctuateMarket(); }

  // Manager auto-reorder (~every 10 sec)
  if (staff.mg > 0 && gFrame % 300 === 0) autoReorder();

  // Marketing duration
  if (tMktCampaign > 0) {
    tMktCampaign--;
    if (tMktCampaign === 0) { mktCampaign = 0; showNotif("Marketing campaign ended."); }
  }

  // Event countdown
  if (eventActive) {
    tEvent--;
    if (tEvent <= 0) { eventActive = false; showNotif("ULTRA EVENT OVER! Great earnings!"); }
  }

  if (tNotif > 0) tNotif--;

  updateMiniEvents();
  updateGoals();
  if (gFrame % 150 === 0) saveGame();   // save every 5 seconds

  // Cheat code: type "showmemoney" for $100,000
  var lastKey = "";
  if (keyWentDown("a")) lastKey="a"; else if (keyWentDown("b")) lastKey="b";
  else if (keyWentDown("c")) lastKey="c"; else if (keyWentDown("d")) lastKey="d";
  else if (keyWentDown("e")) lastKey="e"; else if (keyWentDown("f")) lastKey="f";
  else if (keyWentDown("g")) lastKey="g"; else if (keyWentDown("h")) lastKey="h";
  else if (keyWentDown("i")) lastKey="i"; else if (keyWentDown("j")) lastKey="j";
  else if (keyWentDown("k")) lastKey="k"; else if (keyWentDown("l")) lastKey="l";
  else if (keyWentDown("m")) lastKey="m"; else if (keyWentDown("n")) lastKey="n";
  else if (keyWentDown("o")) lastKey="o"; else if (keyWentDown("p")) lastKey="p";
  else if (keyWentDown("q")) lastKey="q"; else if (keyWentDown("r")) lastKey="r";
  else if (keyWentDown("s")) lastKey="s"; else if (keyWentDown("t")) lastKey="t";
  else if (keyWentDown("u")) lastKey="u"; else if (keyWentDown("v")) lastKey="v";
  else if (keyWentDown("w")) lastKey="w"; else if (keyWentDown("x")) lastKey="x";
  else if (keyWentDown("y")) lastKey="y"; else if (keyWentDown("z")) lastKey="z";
  if (lastKey !== "") {
    cheatBuffer += lastKey;
    if (cheatBuffer.length > CHEAT_CODE.length) {
      cheatBuffer = cheatBuffer.slice(cheatBuffer.length - CHEAT_CODE.length);
    }
    if (cheatBuffer === CHEAT_CODE) {
      cash += 100000;
      cheatBuffer = "";
      showNotif("💰 CHEAT ACTIVATED! +$100,000 — you didn't see this.");
    }
  }
  if (gFrame % 1800 === 0) dailyProfit = 0; // reset daily profit each ~60sec

  updateBubbles();
  updateCusts();
  updateSceneDesc();
}

function tryProduce() {
  var r = flavor;
  if (bldLevel < R_UNLOCK[r]) return;
  var amts = R_AMTS[r];
  for (var i = 0; i < INV_KEYS.length; i++) {
    if (inv[INV_KEYS[i]] < amts[i]) return;
  }
  for (var j = 0; j < INV_KEYS.length; j++) {
    inv[INV_KEYS[j]] -= amts[j];
  }
  sodaCans++;
}

function trySell() {
  // A customer who finds no soda goes away unhappy
  if (sodaCans <= 0) { custSat = Math.max(5, custSat - 0.25); return; }
  var mktBonus = mktCampaign===2 ? 1.5 : (mktCampaign===1 ? 1.2 : 1.0);
  // Twice the normal price means a quarter of the buyers
  var ratio = priceRatio();
  var demand = Math.min(0.95, 1.0 * (custSat/100) * mktBonus / (ratio * ratio));
  if (miniEvent === 2 && ratio > 1) demand = demand * 0.5;   // rival price cut
  if (Math.random() < demand) {
    var price = eventActive ? sodaPrice * 5 : sodaPrice;
    cash += price; dailyProfit += price; sodaCans--;
    totalSold++; totalEarned += price;
    custSat += (satTarget() - custSat) * 0.05;   // drift toward the target
    salesCount++; coinTimer = 12;
    if (eventActive && salesCount % 10 === 0) {
      var bonus = 50 + bldLevel * 25;
      cash += bonus; showNotif("Event Bonus! +" + fmt(bonus));
    }
  }
}

function fluctuateMarket() {
  for (var i = 0; i < INV_KEYS.length; i++) {
    var delta = randomNumber(-20, 20) / 100.0;
    mktPrices[i] = mktPrices[i] * (1 + delta);
    mktPrices[i] = Math.max(INV_PRICES[i] * 0.5, Math.min(INV_PRICES[i] * 1.5, mktPrices[i]));
    mktPrices[i] = Math.round(mktPrices[i] * 100) / 100;
  }
}

function autoReorder() {
  // Don't over-produce: stop ordering ingredients when cans in stock are sufficient
  var canCap = staff.mg >= 2 ? 30 : 10;
  if (sodaCans >= canCap) return;

  var maxStor   = 100 + whLevel * 150;
  // More managers = restock earlier (20% at Lv1, up to 30% at Lv3)
  var threshold = Math.floor(maxStor * (0.15 + staff.mg * 0.05));
  for (var i = 0; i < INV_KEYS.length; i++) {
    if (R_AMTS[flavor][i] === 0) continue;   // only what the active flavor uses
    var k    = INV_KEYS[i];
    var room = maxStor - inv[k];
    if (inv[k] >= threshold || room <= 0) continue;
    var orderAmt = Math.min(10, room);
    // Lv2+: use market price when it's cheaper than store price
    var unitPrice = INV_PRICES[i] * priceMult();
    if (staff.mg >= 2 && mktPrices[i] < unitPrice) unitPrice = mktPrices[i];
    // Lv3+: 15% volume discount on top of best price
    if (staff.mg >= 3) unitPrice = unitPrice * 0.85;
    var rCost = unitPrice * orderAmt;
    if (cash >= rCost) { cash -= rCost; inv[k] += orderAmt; }
  }
}

function doFusion() {
  if (fuseSel1 < 0 || fuseSel2 < 0 || fuseSel1 === fuseSel2) return;
  if (rare[fuseSel1] < 1 || rare[fuseSel2] < 1) {
    showNotif("Need 1 of each selected ingredient!"); return;
  }
  rare[fuseSel1]--; rare[fuseSel2]--;
  eventActive = true; tEvent = EVENT_DUR; salesCount = 0;
  showNotif("SUPERNOVA FUSION! 5x Price + 3x Speed — 2 minutes!");
  fuseSel1 = -1; fuseSel2 = -1;
}

// ====================================================
// SCREEN: TITLE
// ====================================================

function updateTitle() {
  gFrame++;
  for (var tb = 0; tb < NUM_TB; tb++) {
    tbY[tb] -= tbSpd[tb];
    if (tbY[tb] < -tbR[tb]) {
      tbY[tb] = 410;
      tbX[tb] = randomNumber(10, 390);
    }
  }
  for (var tc = 0; tc < NUM_TC; tc++) {
    tcX[tc] += tcVX[tc];
    tcY[tc] += tcVY[tc];
    if (tcX[tc] < 18 || tcX[tc] > 382) tcVX[tc] *= -1;
    if (tcY[tc] < 18 || tcY[tc] > 382) tcVY[tc] *= -1;
  }
}

function drawTitle() {
  background(C_BLACK);

  // ── Starfield ─────────────────────────────────────
  var TSX = [18,52,88,115,148,170,200,238,262,285,315,345,372,390,
             22,48,78,108,132,158,182,218,248,274,308,338,362,394,30,65];
  var TSY = [28,14,42,22,12,38,28,18,44,24,10,32,18,48,58,82,
             54,68,92,78,100,86,72,96,88,76,60,42,110,104];
  fill(C_WHITE); noStroke();
  for (var ts = 0; ts < 30; ts++) {
    if ((gFrame + ts * 7) % 8 !== 0) ellipse(TSX[ts], TSY[ts], 2, 2);
  }

  // ── Large title bubbles floating up ───────────────
  noStroke();
  for (var tb = 0; tb < NUM_TB; tb++) {
    fill(35, 55, 130);
    ellipse(tbX[tb], tbY[tb], tbR[tb] * 2, tbR[tb] * 2);
    fill(90, 120, 200);
    ellipse(tbX[tb] - tbR[tb]/3, tbY[tb] - tbR[tb]/3, tbR[tb]/2 + 1, tbR[tb]/2 + 1);
  }

  // ── Bouncing cans ─────────────────────────────────
  noStroke();
  for (var tc = 0; tc < NUM_TC; tc++) {
    var cx = Math.floor(tcX[tc]);
    var cy = Math.floor(tcY[tc]);
    fill(tcColors[tc]);
    rect(cx - 10, cy - 17, 20, 34, 3);
    fill(C_LGRAY);
    rect(cx - 10, cy - 17, 20, 6, 3); // top
    rect(cx - 10, cy + 12, 20, 5, 3); // bottom
    fill(C_WHITE); textSize(7); textAlign(CENTER, CENTER);
    text("CAN", cx, cy + 1);
  }

  // ── "SODA TYCOON" title (EGA drop-shadow style) ───
  // Shadow pass
  setFont(FONT_TITLE); textSize(66); textAlign(CENTER, CENTER);
  fill("#b07d00"); text("SODA",   200, 121);
  fill("#1a4fb8"); text("TYCOON", 200, 186);
  // Colour pass
  fill(C_BYELLOW);
  text("SODA",   200, 116);
  fill(C_BLUE);
  text("TYCOON", 200, 181);
  setFont(FONT_BODY);

  // ── Decorative bubble row ─────────────────────────
  noStroke();
  var pulse = gFrame % 30 < 15;
  for (var d = 0; d < 13; d++) {
    var dx = 22 + d * 29;
    var dr = d % 3 === 1 ? 7 : 4;
    fill(pulse ? C_BCYAN : C_BBLUE);
    ellipse(dx, 207, dr * 2, dr * 2);
  }

  // ── Tagline Sierra dialog box ──────────────────────
  noStroke();
  fill("#cdd6e4"); rect(28, 229, 344, 46, 14); // lip
  fill(C_WHITE);   rect(28, 224, 344, 46, 14);
  fill(C_BLUE); textSize(10); textAlign(CENTER, CENTER);
  text(selectedTagline, 200, 247);

  // ── Credit line ────────────────────────────────────
  fill(C_DGRAY); textSize(8); textAlign(CENTER, CENTER);
  text("v1.11" + (bestWinFrames > 0 ? "     🏆 Best time " + clockText(bestWinFrames) : ""), 200, 286);

  // ── START button (pulsing) ────────────────────────
  drawBtn(112, 302, 176, 44, saveExists ? "▶   CONTINUE" : "▶   START GAME", pulse ? C_GREEN : "#006600");
  if (wasClicked(112, 302, 176, 44)) {
    if (saveExists) loadGame();
    gScreen = "MAIN";
  }

  if (saveExists) {
    // A saved game was found: offer to start over instead
    drawBtn(150, 356, 100, 22, "NEW GAME", C_DGRAY);
    if (wasClicked(150, 356, 100, 22)) { newGame(); gScreen = "MAIN"; }
  } else {
    fill(pulse ? C_LGRAY : C_DGRAY); textSize(9); textAlign(CENTER, CENTER);
    text("click to begin your fizzy fortune", 200, 362);
  }
}

// ====================================================
// SCREEN: MAIN
// ====================================================

// The current goal, across the top of the scene
function drawGoalStrip() {
  noStroke(); fill(15, 21, 34, 215); rect(4, 31, 392, 16, 8);
  textSize(9);
  if (goalIdx >= GOALS.length) {
    fill(C_BYELLOW); textAlign(CENTER, CENTER);
    text("🏆 ALL GOALS DONE! You are a true SODA TYCOON!", 200, 39);
    return;
  }
  var g = GOALS[goalIdx];
  fill(C_WHITE); textAlign(LEFT, CENTER);
  text("🎯 GOAL: " + g.text + "  (" + Math.min(goalValue(g), g.n) + "/" + g.n + ")", 11, 39);
  fill(C_BYELLOW); textAlign(RIGHT, CENTER);
  text("Reward " + fmt(g.reward), 389, 39);
}

// One click buys what the active flavor needs for RESTOCK_CANS cans
function drawRestockBtn() {
  var cost = restock(false);
  drawBtn(292, 214, 104, 22, cost > 0 ? "RESTOCK " + fmt(cost) : "STOCKED ✓", cost > 0 ? C_BLUE : C_DGRAY);
  if (!wasClicked(292, 214, 104, 22)) return;
  if (cost <= 0) showNotif("You already have enough for " + RESTOCK_CANS + " cans!");
  else if (cash >= cost) {
    cash -= cost; restock(true);
    showNotif("Restocked for " + RESTOCK_CANS + " cans of " + R_NAMES[flavor] + "!");
  } else showNotif("Need " + fmt(cost) + " to restock! Try BUY THINGS for less.");
}

function drawMain() {
  background(C_BLACK);
  drawScene();
  drawCusts();
  drawGoalStrip();
  drawStreak();
  drawDescBar();
  drawRestockBtn();
  checkCustomerClicks();

  // Nav button grid — 3 rows × 2 columns
  var bw = 186, bh = 44;
  var NAV_LABELS = [
    "📊 MANAGE STORE", "🎒 THE BACKPACK",
    "🛒 BUY THINGS",   "🤝 TRADE RESOURCES",
    "💼 HIRE STAFF",   "🚀 UPGRADE BUILDINGS"
  ];
  var NAV_COLORS = [
    C_BLUE,    C_GREEN,
    "#ff8f1f", "#8e4dff",
    C_RED,     C_CYAN
  ];
  var xs = [8, 206, 8, 206, 8, 206];
  var ys = [243, 243, 298, 298, 353, 353];
  var screens = ["STORE","BACKPACK","BUY","TRADE","HIRE","UPGRADE"];

  for (var i = 0; i < 6; i++) {
    drawNavBtn(i, xs[i], ys[i], bw, bh, NAV_LABELS[i], NAV_COLORS[i]);
    if (screens[i] === "UPGRADE" && canAffordUpgrade()) drawReadyBadge(xs[i] + bw - 12, ys[i] + 6);
    if (screens[i] === "HIRE" && canAffordHire()) drawReadyBadge(xs[i] + bw - 12, ys[i] + 6);
    if (wasClicked(xs[i], ys[i], bw, bh)) {
      squish[i] = 12;
      gScreen = screens[i];
    }
  }


  // Event neon border
  if (eventActive) {
    var ep = gFrame % 20 < 10;
    noFill();
    stroke(ep ? "#FF00FF" : "#FFFF00");
    strokeWeight(5);
    rect(3, 3, 394, 394);
    noStroke();
  }

  drawStatusBar();
  drawNotification();
}

// ====================================================
// SCREEN: MANAGE STORE
// ====================================================

function drawStore() {
  background(C_BLACK);
  drawScene(); drawDescBar(); drawStatusBar();

  var cy = drawDialog(10, 28, 380, 366, "📊  MANAGE YOUR STORE");
  var bx = 20;

  // ── Price control ────────────────────────────────
  fill(C_BLACK); textSize(10); textAlign(LEFT, TOP);
  text("RETAIL PRICE:", bx, cy+3);
  fill(C_BLUE); textSize(15); textAlign(CENTER, TOP);
  text(fmt(sodaPrice), 195, cy+1);
  drawBtn(280, cy, 28, 22, "-", C_RED);
  drawBtn(314, cy, 28, 22, "+", C_BGREEN);
  if (wasClicked(280, cy, 28, 22) && sodaPrice > 0.50)
    sodaPrice = Math.round((sodaPrice-0.25)*100)/100;
  if (wasClicked(314, cy, 28, 22)) {
    if (sodaPrice + 0.25 <= R_PRICES[flavor] * PRICE_MAX_X)
      sodaPrice = Math.round((sodaPrice+0.25)*100)/100;
    else showNotif("That is the highest price customers will even look at!");
  }
  cy += 27;

  // ── Stats ────────────────────────────────────────
  fill(C_BLACK); textSize(9); textAlign(LEFT, TOP);
  text("CANS: " + Math.floor(sodaCans) +
       "   SAT: " + Math.floor(custSat) + "%" +
       "   DAILY PROFIT: " + fmt(dailyProfit), bx, cy);
  cy += 13;
  var cs = mktCampaign===0 ? "None" : (mktCampaign===1 ? "Social Hype" : "TV Ad");
  if (tMktCampaign > 0) cs += " (" + Math.floor(tMktCampaign/30) + "s)";
  text("CAMPAIGN: " + cs, bx, cy);
  cy += 14;

  // Divider
  fill(C_DGRAY); noStroke(); rect(bx, cy, 350, 2); cy += 8;

  // ── Active Flavor ────────────────────────────────
  fill(C_BLACK); textSize(9); textAlign(LEFT, TOP);
  text("ACTIVE FLAVOR:", bx, cy); cy += 14;

  var fx = bx;
  for (var r = 0; r < R_NAMES.length; r++) {
    if (bldLevel < R_UNLOCK[r]) continue;
    var fw = 104, fh = 20;
    drawBtn(fx, cy, fw, fh, R_EMOJI[r]+" "+R_NAMES[r], flavor===r ? C_GREEN : C_DGRAY);
    if (wasClicked(fx, cy, fw, fh)) { flavor = r; sodaPrice = R_PRICES[r]; }
    fx += fw + 4;
    if (fx + fw > bx + 352) { fx = bx; cy += fh + 4; }
  }
  cy += 28;

  // Divider
  fill(C_DGRAY); noStroke(); rect(bx, cy, 350, 2); cy += 8;

  // ── Marketing ────────────────────────────────────
  fill(C_BLACK); textSize(9); textAlign(LEFT, TOP);
  text("MARKETING:", bx, cy); cy += 14;

  drawBtn(bx, cy, 134, 22, "Social Hype ($200)", mktCampaign===1 ? "#440044" : C_LGRAY);
  drawBtn(bx+142, cy, 114, 22, "TV Ad ($800)", mktCampaign===2 ? "#440044" : C_LGRAY);
  if (wasClicked(bx, cy, 134, 22) && mktCampaign!==1) {
    if (cash>=200){cash-=200;mktCampaign=1;tMktCampaign=1800;custSat=Math.min(100,custSat+10);showNotif("Social Hype launched! Sat +10%");}
    else showNotif("Need $200 for Social Hype!");
  }
  if (wasClicked(bx+142, cy, 114, 22) && mktCampaign!==2) {
    if (cash>=800){cash-=800;mktCampaign=2;tMktCampaign=3600;custSat=Math.min(100,custSat+25);showNotif("TV Ad launched! Sat +25%");}
    else showNotif("Need $800 for TV Ad!");
  }
  cy += 30;

  // Divider
  fill(C_DGRAY); noStroke(); rect(bx, cy, 350, 2); cy += 8;

  // ── Fusion ───────────────────────────────────────
  fill(C_BLUE); textSize(9); textAlign(LEFT, TOP);
  text("💎 ULTRA-RARE FUSION:", bx, cy); cy += 14;

  var hasAny = false;
  var rx = bx;
  for (var i = 0; i < 4; i++) {
    if (rare[i] > 0) {
      hasAny = true;
      var isSel = (i===fuseSel1 || i===fuseSel2);
      var sn = rareName[i].split(" ")[0];
      drawBtn(rx, cy, 82, 22, sn+" x"+rare[i], isSel ? "#BBAA00" : "#440088");
      if (isSel) { fill(C_BLACK); textSize(8); textAlign(CENTER, TOP); text("✓", rx+76, cy+2); }
      if (wasClicked(rx, cy, 82, 22)) {
        if      (fuseSel1===i) fuseSel1 = -1;
        else if (fuseSel2===i) fuseSel2 = -1;
        else if (fuseSel1===-1) fuseSel1 = i;
        else if (fuseSel2===-1) fuseSel2 = i;
      }
      rx += 86;
    }
  }
  if (!hasAny) {
    fill(C_DGRAY); textSize(9); textAlign(LEFT, TOP);
    text("No rare ingredients yet — drops come every few minutes!", bx, cy);
    cy += 12; text("Fuse 2 rares to trigger the 2-min 5x profit event!", bx, cy);
  } else {
    cy += 28;
    if (fuseSel1>=0 && fuseSel2>=0) {
      drawBtn(bx+80, cy, 120, 28, "⚡ FUSE THEM!", "#FF6600");
      if (wasClicked(bx+80, cy, 120, 28)) doFusion();
      fill(C_DGRAY); textSize(8); textAlign(CENTER, TOP);
      text(rareName[fuseSel1]+" + "+rareName[fuseSel2]+" → SUPERNOVA", 200, cy+32);
    } else {
      fill(C_DGRAY); textSize(9); textAlign(LEFT, TOP);
      text("Select 2 different rare items above to fuse!", bx, cy);
    }
  }

  drawNotification();
}

// ====================================================
// SCREEN: THE BACKPACK
// ====================================================

function drawBackpack() {
  background(C_BLACK);
  drawScene(); drawDescBar(); drawStatusBar();

  var cy = drawDialog(10, 28, 380, 366, "🎒  THE BACKPACK");
  var bx = 20;
  var maxStor = 100 + whLevel * 150;

  fill(C_BLACK); textSize(9); textAlign(LEFT, TOP);
  text("Storage limit: " + maxStor + " per ingredient  (Warehouse Lv." + whLevel + ")", bx, cy+2);
  cy += 18;
  fill(C_DGRAY); noStroke(); rect(bx, cy, 350, 2); cy += 8;

  // 3-column ingredient grid
  var cols = 3;
  var cw = 110, ch = 50;
  var col = 0;
  var rowY = cy;

  for (var i = 0; i < INV_KEYS.length; i++) {
    if (bldLevel < INV_UNLOCK[i]) continue;

    var cx = bx + col * (cw + 5);
    // Card
    fill("#eef3fb"); noStroke(); rect(cx, rowY, cw, ch, 3);
    stroke(C_DGRAY); strokeWeight(1); rect(cx, rowY, cw, ch, 3); noStroke();
    // Name
    fill(C_BLACK); textSize(8); textAlign(LEFT, TOP);
    text(INV_NAMES[i], cx+3, rowY+3);
    // Quantity (large)
    fill(C_BLUE); textSize(14); textAlign(CENTER, TOP);
    text(inv[INV_KEYS[i]], cx+cw/2, rowY+14);
    // Storage bar
    var barW = cw - 8;
    var pct = Math.min(1, inv[INV_KEYS[i]] / maxStor);
    fill(C_LGRAY); noStroke(); rect(cx+4, rowY+36, barW, 8, 2);
    var bc = pct>0.8 ? C_BRED : (pct>0.4 ? "#FFAA00" : C_BGREEN);
    fill(bc); rect(cx+4, rowY+36, Math.max(2, barW*pct), 8, 2);
    fill(C_DGRAY); textSize(7); textAlign(RIGHT, TOP);
    text(inv[INV_KEYS[i]]+"/"+maxStor, cx+cw-3, rowY+36);

    col++;
    if (col >= cols) { col = 0; rowY += ch + 5; }
  }
  if (col > 0) rowY += ch + 5;
  cy = rowY + 4;

  // Rare ingredients section
  fill(C_DGRAY); noStroke(); rect(bx, cy, 350, 2); cy += 8;
  fill(C_BLUE); textSize(9); textAlign(LEFT, TOP);
  text("💎 RARE CARGO (drops every few minutes):", bx, cy); cy += 16;

  var hasRare = false;
  var rx = bx;
  for (var j = 0; j < 4; j++) {
    if (rare[j] === 0) continue;
    hasRare = true;
    fill("#DDDDBB"); noStroke(); rect(rx, cy, 80, 42, 3);
    stroke("#AA8800"); strokeWeight(1); rect(rx, cy, 80, 42, 3); noStroke();
    fill(C_BLACK); textSize(8); textAlign(LEFT, TOP);
    text(rareName[j], rx+3, cy+3);
    fill("#8800AA"); textSize(14); textAlign(CENTER, TOP);
    text("x"+rare[j], rx+40, cy+16);
    fill(C_DGRAY); textSize(7); textAlign(CENTER, TOP);
    text(fmt(rareVal[j])+" ea", rx+40, cy+32);
    rx += 86;
  }
  if (!hasRare) {
    fill(C_DGRAY); textSize(9); textAlign(LEFT, TOP);
    var rareWaitStr = rarePhase === 1
      ? "Next drop in up to " + Math.floor(tRare/30) + "s"
      : "Cooldown: " + Math.floor(tRare/30) + "s, then new window opens";
    text("No rare cargo yet.  " + rareWaitStr + ".", bx, cy+10);
  }

  drawNotification();
}

// ====================================================
// SCREEN: BUY THINGS
// ====================================================

function drawBuy() {
  background(C_BLACK);
  drawScene(); drawDescBar(); drawStatusBar();

  var cy = drawDialog(10, 28, 380, 366, "🛒  BUY THINGS");
  var bx = 20;
  var maxStor = 100 + whLevel * 150;

  // Quantity selector
  fill(C_BLACK); textSize(9); textAlign(LEFT, TOP);
  text("QUANTITY:", bx, cy+4);
  drawBtn(bx+68,  cy, 40, 22, "x1",   buyQty===1   ? C_BGREEN : C_LGRAY);
  drawBtn(bx+112, cy, 44, 22, "x10",  buyQty===10  ? C_BGREEN : C_LGRAY);
  drawBtn(bx+160, cy, 52, 22, "x100", buyQty===100 ? C_BGREEN : C_LGRAY);
  if (wasClicked(bx+68,  cy, 40, 22)) buyQty = 1;
  if (wasClicked(bx+112, cy, 44, 22)) buyQty = 10;
  if (wasClicked(bx+160, cy, 52, 22)) buyQty = 100;
  cy += 28;

  // Ingredient rows
  for (var i = 0; i < INV_KEYS.length; i++) {
    var unlocked = bldLevel >= INV_UNLOCK[i];
    fill(unlocked ? "#eef3fb" : "#e3e8f1"); noStroke(); rect(bx, cy, 350, 30, 3);
    stroke(C_LGRAY); strokeWeight(1); rect(bx, cy, 350, 30, 3); noStroke();

    if (unlocked) {
      var room   = maxStor - inv[INV_KEYS[i]];
      var canBuy = Math.max(0, Math.min(buyQty, room));
      fill(C_BLACK); textSize(9); textAlign(LEFT, TOP);
      text(INV_NAMES[i] + "  (" + inv[INV_KEYS[i]] + " / " + maxStor + ")", bx+4, cy+4);
      fill(C_DGRAY); textSize(8);
      var unitP = INV_PRICES[i] * priceMult();
      text(fmt(unitP)+" ea  →  "+fmt(unitP*canBuy)+" total"+(miniEvent===3 ? "  (SALE!)" : ""), bx+4, cy+17);
      var bLabel = room <= 0 ? "FULL" : "BUY x" + canBuy;
      var bColor = room <= 0 ? C_BRED : (canBuy < buyQty ? "#AA6600" : C_BLUE);
      drawBtn(bx+262, cy+4, 80, 20, bLabel, bColor);
      if (room > 0 && wasClicked(bx+262, cy+4, 80, 20)) {
        var buyCost = unitP * canBuy;
        if (cash >= buyCost) {
          cash -= buyCost; inv[INV_KEYS[i]] += canBuy;
          if (canBuy < buyQty) showNotif("Bought "+canBuy+"x "+INV_NAMES[i]+" (backpack limit!)");
          else showNotif("Bought "+canBuy+"x "+INV_NAMES[i]);
        } else showNotif("Need "+fmt(buyCost)+" — not enough cash!");
      }
    } else {
      fill(C_DGRAY); textSize(9); textAlign(LEFT, TOP);
      text(INV_NAMES[i]+"  —  Unlocks at "+BLD_NAMES[INV_UNLOCK[i]], bx+4, cy+10);
    }
    cy += 34;
  }

  drawNotification();
}

// ====================================================
// SCREEN: TRADE RESOURCES
// ====================================================

function drawTrade() {
  background(C_BLACK);
  drawScene(); drawDescBar(); drawStatusBar();

  var cy = drawDialog(10, 28, 380, 366, "🤝  TRADE RESOURCES");
  var bx = 20;
  var maxStor = 100 + whLevel * 150;

  fill(C_DGRAY); textSize(8); textAlign(LEFT, TOP);
  text("Prices shift every 30s.  GREEN = cheap (buy!).  Selling pays 60% of the market price.", bx, cy+2);
  cy += 18;

  for (var i = 0; i < 4; i++) { // trade first 4 basic ingredients
    var mp = mktPrices[i];
    var ratio = mp / INV_PRICES[i];
    var pc = ratio > 1.1 ? C_RED : (ratio < 0.9 ? C_GREEN : C_BLACK);

    fill("#eef3fb"); noStroke(); rect(bx, cy, 350, 32, 3);
    stroke(C_LGRAY); strokeWeight(1); rect(bx, cy, 350, 32, 3); noStroke();

    var tRoom   = maxStor - inv[INV_KEYS[i]];
    var tCan    = Math.max(0, Math.min(10, tRoom));
    fill(C_BLACK); textSize(9); textAlign(LEFT, TOP);
    text(INV_NAMES[i]+":  "+inv[INV_KEYS[i]]+" / "+maxStor, bx+4, cy+4);
    fill(pc); textSize(8);
    text("Market: "+fmt(mp)+"/unit  (base: "+fmt(INV_PRICES[i])+")", bx+4, cy+18);

    var tBtnLabel = tRoom <= 0 ? "FULL" : "BUY " + tCan;
    var tBtnColor = tRoom <= 0 ? C_BRED : C_BLUE;
    drawBtn(bx+232, cy+5, 52, 20, tBtnLabel, tBtnColor);
    drawBtn(bx+288, cy+5, 56, 20, "SELL 10", C_RED);

    if (tRoom > 0 && wasClicked(bx+232, cy+5, 52, 20)) {
      var tCost = mp * tCan;
      if (cash>=tCost) {
        cash-=tCost; inv[INV_KEYS[i]]+=tCan;
        if (tCan < 10) showNotif("Bought "+tCan+"x "+INV_NAMES[i]+" (backpack limit!)");
        else showNotif("Bought 10x "+INV_NAMES[i]+" at "+fmt(mp));
      } else showNotif("Need "+fmt(tCost)+"!");
    }
    if (wasClicked(bx+288, cy+5, 56, 20)) {
      if (inv[INV_KEYS[i]]>=10){inv[INV_KEYS[i]]-=10; cash+=mp*6; showNotif("Sold 10x for "+fmt(mp*6));}
      else showNotif("Need 10+ to sell!");
    }
    cy += 36;
  }

  // Rare cargo sell section
  fill(C_DGRAY); noStroke(); rect(bx, cy, 350, 2); cy += 8;
  fill(C_BLUE); textSize(9); textAlign(LEFT, TOP);
  text("SELL RARE CARGO:", bx, cy); cy += 14;

  var hasAny = false;
  var rx = bx;
  for (var j = 0; j < 4; j++) {
    if (rare[j] === 0) continue;
    hasAny = true;
    var sn = rareName[j].split(" ")[0];
    drawBtn(rx, cy, 84, 28, sn+" $"+rareVal[j], "#440088");
    if (wasClicked(rx, cy, 84, 28)) {
      cash+=rareVal[j]; rare[j]--;
      showNotif("Sold "+rareName[j]+" for "+fmt(rareVal[j])+"!");
    }
    rx += 88;
  }
  if (!hasAny) {
    fill(C_DGRAY); textSize(9); textAlign(LEFT, TOP);
    text("No rare cargo to sell yet.", bx, cy+8);
  }

  drawNotification();
}

// ====================================================
// SCREEN: HIRE STAFF
// ====================================================

function drawHire() {
  background(C_BLACK);
  drawScene(); drawDescBar(); drawStatusBar();

  var cy = drawDialog(10, 28, 380, 366, "💼  HIRE STAFF");
  var bx = 20;

  for (var i = 0; i < 4; i++) {
    // Card
    fill("#eef3fb"); noStroke(); rect(bx, cy, 350, 72, 4);
    stroke(C_LGRAY); strokeWeight(1); rect(bx, cy, 350, 72, 4); noStroke();
    // Card title bar
    fill(C_BLUE); rect(bx, cy, 350, 19, 4);
    fill(C_WHITE); textSize(10); textAlign(LEFT, CENTER);
    text(S_EMOJI[i]+" "+S_NAMES[i]+"  ("+staff[S_KEYS[i]]+" hired)", bx+6, cy+9);
    // Description
    fill(C_BLACK); textSize(9); textAlign(LEFT, TOP);
    text(S_DESC[i], bx+6, cy+24);
    fill(C_DGRAY); textSize(8);
    text("Cost per hire: "+fmt(S_COSTS[i]), bx+6, cy+40);
    // Hire button
    var maxed = hireMaxed(i);
    drawBtn(bx+252, cy+22, 90, 28, maxed ? "MAXED" : "HIRE  "+fmt(S_COSTS[i]), maxed ? C_DGRAY : C_GREEN);
    if (maxed && wasClicked(bx+252, cy+22, 90, 28)) showNotif("More "+S_NAMES[i]+"s would not help right now.");
    if (!maxed && wasClicked(bx+252, cy+22, 90, 28)) {
      if (cash >= S_COSTS[i]) {
        cash -= S_COSTS[i]; staff[S_KEYS[i]]++;
        if (S_KEYS[i] === "sc") {
          // A scientist lifts satisfaction right away, and keeps it 5 higher from then on
          custSat = Math.min(100, custSat + 5);
          showNotif("Hired a Scientist! Satisfaction +5%");
        } else showNotif("Hired a "+S_NAMES[i]+"!");
      }
      else showNotif("Need "+fmt(S_COSTS[i])+" to hire "+S_NAMES[i]);
    }
    cy += 78;
  }

  drawNotification();
}

// ====================================================
// SCREEN: UPGRADE BUILDINGS
// ====================================================

// Draws one upgrade card and handles click; returns new y position
function drawUpgrCard(bx, cy, title, levelStr, canUpgr, nextName, desc, cost, typeStr) {
  fill("#eef3fb"); noStroke(); rect(bx, cy, 350, 58, 4);
  stroke(C_LGRAY); strokeWeight(1); rect(bx, cy, 350, 58, 4); noStroke();
  fill(C_BLUE); rect(bx, cy, 350, 19, 4);
  fill(C_WHITE); textSize(10); textAlign(LEFT, CENTER);
  text(title+": "+levelStr, bx+6, cy+9);

  if (canUpgr) {
    fill(C_BLACK); textSize(9); textAlign(LEFT, TOP);
    text("→ "+nextName, bx+6, cy+23);
    fill(C_DGRAY); textSize(8);
    text(desc, bx+6, cy+36);
    drawBtn(bx+238, cy+24, 106, 26, "UPGRADE $"+cost, C_RED);
    if (wasClicked(bx+238, cy+24, 106, 26)) {
      if (cash >= cost) {
        cash -= cost;
        if (typeStr === "bld") {
          bldLevel++; showNotif("Upgraded to "+BLD_NAMES[bldLevel]+"!");
        } else if (typeStr === "eq") {
          eqLevel++; prodInterval = PROD_BASE - eqLevel * PROD_PER_EQ;
          showNotif("Carbonation upgraded to Lv."+eqLevel+"!");
        } else if (typeStr === "wh") {
          whLevel++; showNotif("Warehouse expanded to Lv."+whLevel+"!");
        }
      } else { showNotif("Need "+fmt(cost)+" to upgrade!"); }
    }
  } else {
    fill(C_GREEN); textSize(9); textAlign(LEFT, TOP);
    text("MAX LEVEL!", bx+6, cy+28);
  }
  return cy + 63;
}

function drawUpgrade() {
  background(C_BLACK);
  drawScene(); drawDescBar(); drawStatusBar();

  var cy = drawDialog(10, 28, 380, 366, "🚀  UPGRADE BUILDINGS");
  var bx = 20;

  cy = drawUpgrCard(bx, cy, "🏭 FACILITY", BLD_NAMES[bldLevel]+" (Lv."+bldLevel+")",
    bldLevel<4, BLD_NAMES[bldLevel<4?bldLevel+1:4], "Unlocks new recipes & higher capacity",
    bldLevel<4?BLD_COSTS[bldLevel+1]:0, "bld");
  cy += 4;

  cy = drawUpgrCard(bx, cy, "⚡ CARBONATION", "Machine Lv."+eqLevel,
    eqLevel<3, "Level "+(eqLevel+1), "Makes every can faster",
    eqLevel<3?EQ_COSTS[eqLevel+1]:0, "eq");
  cy += 4;

  cy = drawUpgrCard(bx, cy, "📦 WAREHOUSE", "Lv."+whLevel,
    whLevel<3, "Level "+(whLevel+1), "Expands Backpack storage capacity (+150 per ingredient)",
    whLevel<3?WH_COSTS[whLevel+1]:0, "wh");
  cy += 8;

  // Live stats
  fill(C_DGRAY); noStroke(); rect(bx, cy, 350, 2); cy += 6;
  var effP = prodSpeed();
  var effS = saleSpeed();
  fill(C_BLACK); textSize(8); textAlign(LEFT, TOP);
  text("Prod: "+effP+"f/can   Sale: "+effS+"f/unit   Workers: "+staff.wo+"   Reps: "+staff.sr, bx, cy);
  cy += 12;
  text("Auto-reorder: "+(staff.mg>0?"ON (Managers: "+staff.mg+")":"OFF — hire a Manager to enable"), bx, cy);

  drawNotification();
}

// ====================================================
// OVERLAYS: EVENT EFFECTS & NOTIFICATION
// ====================================================

function drawEventOverlay() {
  var ep = gFrame % 20 < 10;
  // Pulsing neon border
  noFill();
  stroke(ep ? "#FF00FF" : "#00FFFF"); strokeWeight(6);
  rect(3, 3, 394, 394);
  stroke(ep ? "#FFFF00" : "#FF00FF"); strokeWeight(2);
  rect(8, 8, 384, 384);
  noStroke();

  // Burst bubbles floating up
  for (var i = 0; i < 10; i++) {
    var bx2 = (gFrame*(i+2)*3 + i*40) % 370 + 15;
    var by2 = 400 - (gFrame*(i+1)*2 + i*38) % 400;
    fill(ep ? "#FF55FF" : "#55FFFF");
    ellipse(bx2, by2, 13+i%3*4, 13+i%3*4);
    fill(C_WHITE); ellipse(bx2-3, by2-3, 4, 4);
  }

  // Glowing nav button halos (when on MAIN)
  if (gScreen === "MAIN") {
    var xs = [8,206,8,206,8,206];
    var ys = [243,243,298,298,353,353];
    stroke(ep ? "#FFD700" : "#FF6600"); strokeWeight(3); noFill();
    for (var j = 0; j < 6; j++) rect(xs[j]-2, ys[j]-2, 190, 54, 4);
    noStroke();
  }

  // Event banner
  fill(ep ? "#110000" : "#001100"); noStroke();
  rect(0, 368, 400, 32);
  fill(ep ? C_BYELLOW : "#FF55FF");
  textSize(11); textAlign(CENTER, CENTER);
  text("⚡ SUPERNOVA EVENT!  5x PRICE  3x SPEED  "+Math.floor(tEvent/30)+"s  ⚡", 200, 384);
}

function drawNotification() {
  if (tNotif <= 0) return;
  noStroke();
  if (gScreen !== "MAIN") {
    // On the other screens the banner sits in the title bar, beside BACK,
    // so it never covers a row of buttons
    fill("#b07d00"); rect(78, 33, 308, 20, 10);
    fill(C_BYELLOW); rect(78, 31, 308, 20, 10);
    fill(C_BLACK); textSize(9); textAlign(CENTER, CENTER);
    text(notifMsg, 232, 41);
    return;
  }
  // Main screen: gold banner with a darker lip, over the bottom of the scene
  fill("#b07d00"); rect(28, 176, 344, 34, 12);
  fill(C_BYELLOW); rect(28, 172, 344, 34, 12);
  fill(C_BLACK); textSize(10); textAlign(CENTER, CENTER);
  text(notifMsg, 200, 189);
}

// ====================================================
// MAIN DRAW LOOP
// ====================================================

function draw() {
  if (!initialized) { initialized = true; initGame(); }

  // Title screen runs independently — no game logic
  if (gScreen === "TITLE") { updateTitle(); drawTitle(); return; }

  updateGame();

  if      (gScreen === "MAIN")     drawMain();
  else if (gScreen === "STORE")    drawStore();
  else if (gScreen === "BACKPACK") drawBackpack();
  else if (gScreen === "BUY")      drawBuy();
  else if (gScreen === "TRADE")    drawTrade();
  else if (gScreen === "HIRE")     drawHire();
  else if (gScreen === "UPGRADE")  drawUpgrade();
  else if (gScreen === "WIN")      drawWin();

  if (eventActive) drawEventOverlay();
}
