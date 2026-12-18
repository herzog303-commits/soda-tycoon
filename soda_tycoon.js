// ====================================================
// 🥤 SODA TYCOON v1.3 — Sierra Adventure Game Style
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

// ── EGA COLOR PALETTE ────────────────────────────────
var C_BLACK  = "#000000";
var C_BLUE   = "#0000AA";
var C_CYAN   = "#00AAAA";
var C_RED    = "#AA0000";
var C_GREEN  = "#00AA00";
var C_LGRAY  = "#AAAAAA";
var C_DGRAY  = "#555555";
var C_BBLUE  = "#5555FF";
var C_BCYAN  = "#55FFFF";
var C_BRED   = "#FF5555";
var C_BGREEN = "#55FF55";
var C_BYELLOW= "#FFFF55";
var C_WHITE  = "#FFFFFF";
var C_BROWN  = "#AA5500";
var C_TAN    = "#DDBB77";
var C_SKY    = "#4466BB";
var C_GRASS  = "#44AA22";
var C_DIRT   = "#885522";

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
var INV_PRICES = [0.50, 0.30, 0.20, 1.00, 1.20, 1.10, 1.10, 0.80, 1.50];
var INV_UNLOCK = [0, 0, 0, 0, 0, 1, 1, 2, 2]; // min bldLevel to unlock

// ── MARKET PRICES (fluctuate) ────────────────────────
var mktPrices = [0.50, 0.30, 0.20, 1.00, 1.20, 1.10, 1.10, 0.80, 1.50];

// ── RECIPES ──────────────────────────────────────────
// Ingredient amounts per can: [cw, su, ca, cs, ds, ci, os, lj, ss]
var R_NAMES  = ["Classic Cola","Diet Cola","Citrus Spark","Sunset Orange","Strawberry Lmn"];
var R_EMOJI  = ["🥤","🫧","🍋","🍊","🍓"];
var R_TIER   = ["Tier 1","Tier 1","Tier 1.5","Tier 1.5","Tier 2"];
var R_UNLOCK = [0, 0, 1, 1, 2]; // bldLevel required
var R_AMTS   = [
  [1,1,1,1,0,0,0,0,0], // Classic Cola
  [1,0,1,1,1,0,0,0,0], // Diet Cola
  [1,1,1,0,0,1,0,0,0], // Citrus Spark
  [1,2,1,0,0,0,1,0,0], // Sunset Orange
  [1,1,1,0,0,0,0,2,1]  // Strawberry Lemonade
];
var R_PRICES = [2.50, 3.00, 3.50, 4.00, 6.00]; // suggested sell prices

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
var S_COSTS = [500, 150, 300, 400];
var S_DESC  = [
  "Unlocks advanced research",
  "Faster production (-8f per worker hired)",
  "Lv1: Auto-reorder  |  Lv2: Uses market deals  |  Lv3: +15% discount",
  "Faster auto-sales (-8f per rep hired)"
];

// ── BUILDINGS ─────────────────────────────────────────
var bldLevel  = 0;
var BLD_NAMES = ["Backyard Stand","Garage","Local Workshop","Local Bottling Plant","Mega Factory"];
var BLD_COSTS = [0, 500, 2000, 8000, 25000];
var eqLevel   = 0;   // carbonation machine level 0-3
var EQ_COSTS  = [0, 1000, 3000, 8000];
var whLevel   = 0;   // warehouse level 0-3
var WH_COSTS  = [0, 800, 2500, 7000];

// ── TIMERS ─────────────────────────────────────────────
var TIMER_15     = 27000; // ← Set to 300 for fast testing!
var tAllowance    = TIMER_15;
// Rare drop: random 2-7 min window, then 3 min cooldown before next window
var RARE_COOLDOWN = 5400;  // 3 min at 30fps
var RARE_WIN_MIN  = 3600;  // 2 min at 30fps
var RARE_WIN_MAX  = 12600; // 7 min at 30fps
var rarePhase     = 1;     // 1=counting down to drop, 0=cooldown
var tRare         = 0;     // set in initGame
var prodInterval = 120;   // frames between each can produced
var tProd        = 0;
var saleInterval = 90;    // frames between each auto-sale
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
var NUM_CUSTS = 5;
var cX = [];
var cCol = ["#FF9966","#66BBFF","#AABB44","#FF88BB","#88DDCC"];
var CUST_Y  = 148;
var coinTimer = 0; // frames to show "+$" after a sale
var cDir   = [-1, -1, -1, -1, -1]; // -1=walking left (in), 1=walking right (out)
var cPause = [0,  0,  0,  0,  0];  // frames paused at window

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
    cX.push(105 + j * 60);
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
function drawBtn(x, y, w, h, label, col) {
  if (col === undefined) col = C_LGRAY;
  // Drop shadow
  fill(C_DGRAY);
  noStroke();
  rect(x+2, y+2, w, h);
  // Face
  fill(col);
  rect(x, y, w, h);
  // Light edge top-left
  stroke(C_WHITE);
  strokeWeight(1);
  line(x, y+h-1, x, y);
  line(x, y, x+w-1, y);
  // Dark edge bottom-right
  stroke(C_BLACK);
  line(x+w, y, x+w, y+h);
  line(x, y+h, x+w, y+h);
  noStroke();
  // Label
  fill(C_WHITE);
  textSize(10);
  textAlign(CENTER, CENTER);
  text(label, x+w/2, y+h/2+1);
}

// Large nav button with squish animation
function drawNavBtn(idx, x, y, w, h, label, col) {
  var sf = squish[idx];
  var ax = x, ay = y, aw = w, ah = h;
  if (sf > 8)     { ax+=3; ay+=3; aw-=6; ah-=6; }
  else if (sf > 0){ ax-=2; ay-=2; aw+=4; ah+=4; }
  // Shadow
  fill(C_BLACK);
  noStroke();
  rect(ax+4, ay+4, aw, ah);
  // Face
  fill(col);
  rect(ax, ay, aw, ah, 3);
  // 3D edges
  stroke(C_WHITE);
  strokeWeight(2);
  line(ax, ay+ah, ax, ay); line(ax, ay, ax+aw, ay);
  stroke(C_DGRAY);
  strokeWeight(1);
  line(ax+aw, ay+1, ax+aw, ay+ah); line(ax+1, ay+ah, ax+aw, ay+ah);
  noStroke();
  // Label
  fill(C_WHITE);
  textSize(11);
  textAlign(CENTER, CENTER);
  text(label, ax+aw/2, ay+ah/2+1);
}

function wasClicked(x, y, w, h) {
  return mouseWentDown("leftButton") &&
         mouseX >= x && mouseX <= x+w &&
         mouseY >= y && mouseY <= y+h;
}

// Sierra-style dialog box with built-in BACK button in title bar.
// Returns y of inner content start.
function drawDialog(x, y, w, h, title) {
  // Shadow
  fill(C_BLACK); noStroke(); rect(x+5, y+5, w, h);
  // Box body
  fill(C_LGRAY); rect(x, y, w, h);
  // Title bar
  fill(C_BLUE); rect(x, y, w, 24);
  // Back button inside title bar (left side)
  fill(C_DGRAY); noStroke(); rect(x+3, y+3, 58, 18, 2);
  stroke(C_WHITE); strokeWeight(1);
  line(x+3, y+21, x+3, y+3); line(x+3, y+3, x+61, y+3);
  stroke("#333333"); strokeWeight(1);
  line(x+61, y+3, x+61, y+21); line(x+3, y+21, x+61, y+21);
  noStroke();
  fill(C_WHITE); textSize(9); textAlign(CENTER, CENTER);
  text("◄ BACK", x+32, y+12);
  if (wasClicked(x+3, y+3, 58, 18)) {
    gScreen = "MAIN"; fuseSel1 = -1; fuseSel2 = -1;
  }
  // Title text — starts right of the back button
  fill(C_WHITE); textSize(11); textAlign(LEFT, CENTER);
  text(title, x+70, y+12);
  // Inner content area
  fill("#DDDDDD"); rect(x+4, y+27, w-8, h-31);
  return y + 32; // content start y
}

// Status bar — drawn on every screen, always on top
function drawStatusBar() {
  fill(C_BLACK); noStroke(); rect(0, 0, 400, 28);
  fill(C_BYELLOW); textSize(10); textAlign(LEFT, CENTER);
  text("💰 " + fmt(cash), 8, 14);
  fill(C_WHITE); textAlign(CENTER, CENTER);
  text("🥤  S O D A   T Y C O O N", 200, 14);
  fill(C_BCYAN); textAlign(RIGHT, CENTER);
  text("CANS: " + Math.floor(sodaCans), 394, 14);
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
    fill(eventActive ? "#FF55FF" : "#88CCFF");
    ellipse(bX[i], bY[i], bR[i]*2, bR[i]*2);
    fill(C_WHITE);
    ellipse(bX[i]-bR[i]/3, bY[i]-bR[i]/3, bR[i]/2+1, bR[i]/2+1);
  }
}

// ====================================================
// PIXEL ART SCENE (soda stand background)
// ====================================================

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
    fill(255, Math.floor(sG / 2), 0); noStroke();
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
    fill(sky[0], sky[1], sky[2]); ellipse(mX + 7, mY - 2, 18, 18);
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

  // ── Ground ───────────────────────────────────────────
  fill(C_DIRT); noStroke(); rect(0, 128, 400, 82);
  fill(C_GRASS); rect(0, 124, 400, 8);

  // ── Far background buildings ─────────────────────────
  fill("#334488"); noStroke();
  rect(220, 72, 48, 58); rect(280, 62, 38, 68); rect(332, 76, 44, 54);
  fill("#223377"); rect(230, 62, 18, 20); rect(290, 52, 16, 22);
  if (t > 0.67) {
    var litNow = t >= 0.73 || (gFrame % 5 < 4);
    if (litNow) {
      fill(255, 180, 0); noStroke();
      rect(226, 82, 10, 10); rect(240, 82, 10, 10);
      rect(286, 74, 10, 10); rect(302, 74, 10, 10);
      rect(338, 86, 10, 10); rect(354, 86, 10, 10);
    }
  }

  // ── WAREHOUSE (whLevel 1-3, extends behind stand) ────
  if (whLevel > 0) {
    var whW   = 75 + whLevel * 22; // 97, 119, 141
    var whTop = 106 - whLevel * 8; // 98, 90, 82
    // Body
    fill("#888888"); noStroke(); rect(100, whTop, whW, 210 - whTop);
    // Corrugation stripes
    fill("#999999");
    var stripeH = (210 - whTop) / 7.0;
    for (var ws = 0; ws < 7; ws++) {
      if (ws % 2 === 0) rect(100, whTop + ws * stripeH, whW, stripeH * 0.5);
    }
    // Flat roof
    fill("#666666"); rect(98, whTop - 5, whW + 4, 7);
    fill("#555555"); rect(98, whTop - 8, whW + 4, 4);
    // Loading dock door
    fill("#333333"); rect(126, 156, 30, 54);
    fill("#444444"); rect(127, 157, 28, 52);
    fill("#333333");
    rect(140, 157, 2, 52); rect(127, 170, 28, 2);
    rect(127, 184, 28, 2); rect(127, 198, 28, 2);
    // Night light above door
    if (t > 0.70) { fill(255, 220, 100); noStroke(); ellipse(142, 155, 9, 5); }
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

  // ── SODA STAND – wall (colour shifts more industrial) ─
  var wallCol = bldLevel <= 1 ? "#CC9944" :
                bldLevel === 2 ? "#BB9955" :
                bldLevel === 3 ? "#AA9966" : "#999977";
  fill(wallCol); noStroke(); rect(12, 78, 88, 90);
  fill("#AA7722"); rect(90, 78, 10, 90);

  // Roof
  fill("#882200"); rect(8, 68, 96, 16);
  fill("#AA3300"); rect(8, 65, 96, 8);
  // Metal industrial trim at level 3+
  if (bldLevel >= 3) {
    fill("#667788"); rect(8, 65, 96, 3); rect(8, 80, 96, 2);
  }

  // Sign (label upgrades with tier)
  var signLabel = bldLevel === 0 ? "🥤 SODA TYCOON" :
                  bldLevel === 1 ? "🥤 SODA TYCOON" :
                  bldLevel === 2 ? "🥤 SODA WORKS"  :
                  bldLevel === 3 ? "🥤 BOTTLING CO." : "🥤 MEGA FACTORY";
  fill(C_BYELLOW); rect(18, 72, 58, 14);
  fill(C_RED); textSize(7); textAlign(CENTER, CENTER);
  text(signLabel, 47, 79);

  // Awning at level 1+
  if (bldLevel >= 1) {
    fill("#884400"); noStroke(); rect(16, 86, 62, 5);
    fill("#CC6600");
    for (var aw = 0; aw < 7; aw++) rect(16 + aw * 9, 86, 5, 5);
  }

  // ── Window glass ─────────────────────────────────────
  fill(t > 0.65 ? "#FFAA44" : "#88BBEE"); noStroke();
  rect(22, 90, 50, 38);

  // ── STAFF IN WINDOW ───────────────────────────────────
  var totalStaff = staff.sc + staff.wo + staff.mg + staff.sr;
  if (totalStaff > 0) {
    var numFaces = totalStaff >= 8 ? 3 : (totalStaff >= 4 ? 2 : 1);
    // [centre, left, right] — hair colour, shirt colour
    var fHair   = ["#884422", "#DDCC88", "#222222"];
    var fShirt  = ["#CC4422", "#FFFFFF", "#2244AA"];
    var fXpos   = [47, 32, 62];
    noStroke();
    for (var f = 0; f < numFaces; f++) {
      var fx = fXpos[f];
      fill(fHair[f]);  ellipse(fx, 105, 13, 7);          // hair
      fill("#FFCC99"); ellipse(fx, 112, 11, 13);          // face
      fill(C_BLACK);   ellipse(fx-2, 111, 2, 2); ellipse(fx+2, 111, 2, 2); // eyes
      fill(fShirt[f]); rect(fx-6, 122, 12, 6);            // shirt hint
    }
  }

  // ── Window frame (over glass and faces) ──────────────
  fill("#774411"); noStroke();
  rect(22, 90, 50, 4); rect(22, 90, 4, 38); rect(68, 90, 4, 38); rect(22, 124, 50, 4);

  // Counter ledge
  fill("#996633"); rect(18, 128, 58, 7);

  // ── CAN DISPLAY – count grows with building level ─────
  var canC = getCanRGB(t);
  var cans;
  if (bldLevel >= 3) {
    // Pyramid: 3 base + 2 middle + 1 top
    cans = [{x:22,y:115,w:9,h:13},{x:33,y:115,w:9,h:13},{x:44,y:115,w:9,h:13},
            {x:27,y:103,w:9,h:13},{x:38,y:103,w:9,h:13},
            {x:32,y:91, w:9,h:13}];
  } else if (bldLevel === 2) {
    cans = [{x:25,y:111,w:10,h:17},{x:37,y:111,w:10,h:17},{x:49,y:111,w:10,h:17}];
  } else if (bldLevel === 1) {
    cans = [{x:31,y:111,w:10,h:17},{x:45,y:111,w:10,h:17}];
  } else {
    cans = [{x:36,y:110,w:10,h:17}];
  }
  for (var cn = 0; cn < cans.length; cn++) {
    var cp = cans[cn];
    fill(canC[0], canC[1], canC[2]); noStroke(); rect(cp.x, cp.y, cp.w, cp.h, 1);
    fill(C_LGRAY); rect(cp.x - 1, cp.y - 2, cp.w + 2, 3);
    fill(C_WHITE); textSize(5); textAlign(CENTER, CENTER);
    text("CAN", cp.x + cp.w/2, cp.y + cp.h/2 + 1);
  }

  // ── Door ─────────────────────────────────────────────
  fill("#773311"); noStroke(); rect(98, 110, 20, 58);
  fill("#FFDD88"); ellipse(101, 141, 5, 5);

  // ── CARBONATION MACHINE (pipe on roof, eqLevel 1-3) ──
  if (eqLevel > 0) {
    var pipeH    = 16 + eqLevel * 12; // 28, 40, 52
    var pipeTY   = 65 - pipeH;
    var pipeX    = 73;
    // Pipe body
    fill("#556677"); noStroke(); rect(pipeX, pipeTY, 8, pipeH);
    // Rings
    fill("#88AACC");
    for (var pr = 0; pr < eqLevel; pr++) {
      rect(pipeX - 1, pipeTY + 7 + pr * Math.floor(pipeH / (eqLevel + 1)), 10, 3);
    }
    // Cap
    fill("#445566"); rect(pipeX - 2, pipeTY, 12, 5);
    // Bubbles rising from pipe
    fill(88, 188, 230); noStroke();
    for (var pb = 0; pb < eqLevel + 1; pb++) {
      var pbProg = (gFrame * (pb + 1) * 0.7 + pb * 19) % 50;
      var pbY    = pipeTY - pbProg;
      var pbX    = pipeX + 4 + Math.sin(gFrame * 0.04 + pb * 2.0) * 5;
      if (pbProg < 50 && pbY > 30) ellipse(pbX, pbY, 5 + pb * 2, 5 + pb * 2);
    }
  }

  drawBubbles();
}

// ====================================================
// CUSTOMER PARADE
// ====================================================

function updateCusts() {
  var speed = 0.4 + (1.2 - Math.min(1.2, sodaPrice/5.0));
  if (mktCampaign > 0) speed += 0.5;
  if (eventActive) speed *= 3.5;
  speed *= (0.4 + custSat/100.0);

  for (var i = 0; i < NUM_CUSTS; i++) {
    if (cPause[i] > 0) {
      // Standing at the window — count down buy time
      cPause[i]--;
      if (cPause[i] === 0) cDir[i] = 1; // bought, now heading back out
    } else {
      cX[i] += cDir[i] * speed;
      if (cDir[i] === -1 && cX[i] < 112) {
        // Reached the window — stop to buy
        cX[i] = 112;
        cPause[i] = randomNumber(20, 45);
      }
      if (cDir[i] === 1 && cX[i] > 418) {
        // Back off-screen — reset and re-enter from the right
        cX[i] = 418 + randomNumber(0, 55);
        cDir[i] = -1;
      }
    }
  }
  if (coinTimer > 0) coinTimer--;
}

function drawCusts() {
  var mood = "😊";
  if (sodaPrice > 5.5) mood = "😠";
  else if (sodaCans === 0) mood = "⏳";

  noStroke();
  for (var i = 0; i < NUM_CUSTS; i++) {
    var cx = cX[i];
    if (cx < 90 || cx > 405) continue;

    // Body
    fill(cCol[i % 5]); rect(cx-5, CUST_Y-4, 10, 14, 2);
    // Head
    fill("#FFCC99"); ellipse(cx, CUST_Y-11, 13, 13);
    // Eyes
    fill(C_BLACK); ellipse(cx-2, CUST_Y-12, 2, 2); ellipse(cx+2, CUST_Y-12, 2, 2);
    // Legs (walking animation)
    var sw = Math.floor(gFrame/5 + i) % 2 === 0 ? 3 : -3;
    fill(cCol[i % 5]);
    rect(cx-4, CUST_Y+10, 4, 8); rect(cx+1, CUST_Y+10, 4, 8);

    // Mood speech bubble — only while approaching or buying, not while leaving
    if (cx > 90 && cx < 132 && (cDir[i] === -1 || cPause[i] > 0)) {
      fill(C_WHITE); noStroke(); rect(cx+4, CUST_Y-27, 24, 17, 3);
      // Bubble tail
      fill(C_WHITE); rect(cx+7, CUST_Y-11, 5, 4);
      fill(C_BLACK); textSize(9); textAlign(CENTER, CENTER);
      text(mood, cx+16, CUST_Y-18);
    }
  }

  // "+$" coin pop after a sale
  if (coinTimer > 0) {
    var coinY = CUST_Y - 20 - (12 - coinTimer) * 2;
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

// Frames between cans: each worker takes off 8.
// (Each carbonation upgrade lowers prodInterval itself by 20.)
function prodSpeed() {
  return Math.max(15, prodInterval - staff.wo * 8);
}

function updateSceneDesc() {
  if (eventActive) { sceneDesc = "SUPERNOVA EVENT! 5x prices, 3x speed — hurry!"; return; }
  var missing = missingIngredient();
  if (missing !== "") { sceneDesc = "Out of " + missing + "! Buy more to keep making soda."; return; }
  if (sodaCans === 0) { sceneDesc = "No cans ready yet. The factory is making more!"; return; }
  if (sodaPrice > 5.5) { sceneDesc = "Prices are too high. Customers are walking away!"; return; }
  if (custSat > 80) { sceneDesc = "Customers love " + R_NAMES[flavor] + "! The line is packed!"; return; }
  if (dailyProfit > 25) { sceneDesc = "Sales are rolling in. Business is booming!"; return; }
  sceneDesc = "Just another day at the " + BLD_NAMES[bldLevel] + ".";
}

function drawDescBar() {
  fill(C_BLACK); noStroke(); rect(0, 210, 400, 30);
  stroke(C_DGRAY); strokeWeight(1);
  line(0, 210, 400, 210); line(0, 240, 400, 240);
  noStroke();
  fill(C_BGREEN); textSize(9); textAlign(LEFT, CENTER);
  text(sceneDesc, 8, 225);
}

// ====================================================
// CORE GAME LOGIC
// ====================================================

function updateGame() {
  gFrame++;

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
  var sSpeed = Math.max(20, saleInterval - staff.sr * 8);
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
  if (sodaCans <= 0) return;
  var mktBonus = mktCampaign===2 ? 1.5 : (mktCampaign===1 ? 1.2 : 1.0);
  var demand = Math.min(0.95, (2.0/sodaPrice) * (custSat/100) * mktBonus);
  if (Math.random() < demand) {
    var price = eventActive ? sodaPrice * 5 : sodaPrice;
    cash += price; dailyProfit += price; sodaCans--;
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
    mktPrices[i] = Math.max(0.05, mktPrices[i] * (1 + delta));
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
  for (var i = 0; i < 4; i++) {
    var k    = INV_KEYS[i];
    var room = maxStor - inv[k];
    if (inv[k] >= threshold || room <= 0) continue;
    var orderAmt = Math.min(10, room);
    // Lv2+: use market price when it's cheaper than store price
    var unitPrice = INV_PRICES[i];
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
  background("#050012");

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
  fill(C_BLACK); textSize(64); textAlign(CENTER, CENTER);
  text("SODA",   202, 118);
  text("TYCOON", 202, 183);
  // Colour pass
  fill(C_BYELLOW);
  text("SODA",   200, 116);
  fill(C_BCYAN);
  text("TYCOON", 200, 181);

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
  fill(C_BLACK); noStroke(); rect(33, 227, 344, 48, 5); // shadow
  fill(C_WHITE); stroke(C_BLUE); strokeWeight(3);
  rect(30, 224, 344, 48, 5);
  noStroke();
  fill(C_BLUE); textSize(10); textAlign(CENTER, CENTER);
  text(selectedTagline, 202, 248);

  // ── Credit line ────────────────────────────────────
  fill(C_DGRAY); textSize(8); textAlign(CENTER, CENTER);
  text("v1.3", 200, 286);

  // ── START button (pulsing) ────────────────────────
  drawBtn(112, 302, 176, 44, "▶   START GAME", pulse ? C_GREEN : "#006600");
  if (wasClicked(112, 302, 176, 44)) gScreen = "MAIN";

  // Prompt text
  fill(pulse ? C_LGRAY : C_DGRAY); textSize(9); textAlign(CENTER, CENTER);
  text("click to begin your fizzy fortune", 200, 362);
}

// ====================================================
// SCREEN: MAIN
// ====================================================

function drawMain() {
  background(C_BLACK);
  drawScene();
  drawCusts();
  drawDescBar();

  // Nav button grid — 3 rows × 2 columns
  var bw = 186, bh = 50;
  var NAV_LABELS = [
    "📊 MANAGE STORE", "🎒 THE BACKPACK",
    "🛒 BUY THINGS",   "🤝 TRADE RESOURCES",
    "💼 HIRE STAFF",   "🚀 UPGRADE BUILDINGS"
  ];
  var NAV_COLORS = [
    C_BLUE,    "#446622",
    "#AA5500", "#550077",
    "#AA2200", "#004488"
  ];
  var xs = [8, 206, 8, 206, 8, 206];
  var ys = [243, 243, 298, 298, 353, 353];
  var screens = ["STORE","BACKPACK","BUY","TRADE","HIRE","UPGRADE"];

  for (var i = 0; i < 6; i++) {
    drawNavBtn(i, xs[i], ys[i], bw, bh, NAV_LABELS[i], NAV_COLORS[i]);
    if (wasClicked(xs[i], ys[i], bw, bh)) {
      squish[i] = 12;
      gScreen = screens[i];
    }
  }

  // Timer info strip (bottom of buttons area)
  fill(C_BLACK); noStroke(); rect(0, 398, 400, 2);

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
  fill(C_BYELLOW); textSize(15); textAlign(CENTER, TOP);
  text(fmt(sodaPrice), 195, cy+1);
  drawBtn(280, cy, 28, 22, "-", C_RED);
  drawBtn(314, cy, 28, 22, "+", C_BGREEN);
  if (wasClicked(280, cy, 28, 22) && sodaPrice > 0.50)
    sodaPrice = Math.round((sodaPrice-0.25)*100)/100;
  if (wasClicked(314, cy, 28, 22))
    sodaPrice = Math.round((sodaPrice+0.25)*100)/100;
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
  for (var r = 0; r < 5; r++) {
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
  fill(C_BBLUE); textSize(9); textAlign(LEFT, TOP);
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
    text("No rare ingredients yet — wait for 15-min drops!", bx, cy);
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
    fill("#CCCCCC"); noStroke(); rect(cx, rowY, cw, ch, 3);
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
  fill(C_BBLUE); textSize(9); textAlign(LEFT, TOP);
  text("💎 RARE CARGO (from 15-min drops):", bx, cy); cy += 16;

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
    fill(unlocked ? "#CCCCCC" : "#BBBBBB"); noStroke(); rect(bx, cy, 350, 30, 3);
    stroke(C_LGRAY); strokeWeight(1); rect(bx, cy, 350, 30, 3); noStroke();

    if (unlocked) {
      var room   = maxStor - inv[INV_KEYS[i]];
      var canBuy = Math.max(0, Math.min(buyQty, room));
      fill(C_BLACK); textSize(9); textAlign(LEFT, TOP);
      text(INV_NAMES[i] + "  (" + inv[INV_KEYS[i]] + " / " + maxStor + ")", bx+4, cy+4);
      fill(C_DGRAY); textSize(8);
      text(fmt(INV_PRICES[i])+" ea  →  "+fmt(INV_PRICES[i]*canBuy)+" total", bx+4, cy+17);
      var bLabel = room <= 0 ? "FULL" : "BUY x" + canBuy;
      var bColor = room <= 0 ? C_BRED : (canBuy < buyQty ? "#AA6600" : C_BLUE);
      drawBtn(bx+262, cy+4, 80, 20, bLabel, bColor);
      if (room > 0 && wasClicked(bx+262, cy+4, 80, 20)) {
        var buyCost = INV_PRICES[i] * canBuy;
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
  text("Prices shift every 30s.  GREEN = below base (buy!).  RED = above base (sell!)", bx, cy+2);
  cy += 18;

  for (var i = 0; i < 4; i++) { // trade first 4 basic ingredients
    var mp = mktPrices[i];
    var ratio = mp / INV_PRICES[i];
    var pc = ratio > 1.1 ? C_BRED : (ratio < 0.9 ? C_BGREEN : C_BLACK);

    fill("#CCCCCC"); noStroke(); rect(bx, cy, 350, 32, 3);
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
      if (inv[INV_KEYS[i]]>=10){inv[INV_KEYS[i]]-=10; cash+=mp*10; showNotif("Sold 10x for "+fmt(mp*10));}
      else showNotif("Need 10+ to sell!");
    }
    cy += 36;
  }

  // Rare cargo sell section
  fill(C_DGRAY); noStroke(); rect(bx, cy, 350, 2); cy += 8;
  fill(C_BBLUE); textSize(9); textAlign(LEFT, TOP);
  text("SELL RARE CARGO:", bx, cy); cy += 14;

  var hasAny = false;
  var rx = bx;
  for (var j = 0; j < 4; j++) {
    if (rare[j] === 0) continue;
    hasAny = true;
    var sn = rareName[j].split(" ")[0];
    drawBtn(rx, cy, 80, 28, sn+"  "+fmt(rareVal[j]), "#440088");
    if (wasClicked(rx, cy, 80, 28)) {
      cash+=rareVal[j]; rare[j]--;
      showNotif("Sold "+rareName[j]+" for "+fmt(rareVal[j])+"!");
    }
    rx += 84;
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
    fill("#CCCCCC"); noStroke(); rect(bx, cy, 350, 72, 4);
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
    drawBtn(bx+252, cy+22, 90, 28, "HIRE  "+fmt(S_COSTS[i]), C_GREEN);
    if (wasClicked(bx+252, cy+22, 90, 28)) {
      if (cash >= S_COSTS[i]){cash-=S_COSTS[i]; staff[S_KEYS[i]]++; showNotif("Hired a "+S_NAMES[i]+"!");}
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
  fill("#CCCCCC"); noStroke(); rect(bx, cy, 350, 58, 4);
  stroke(C_LGRAY); strokeWeight(1); rect(bx, cy, 350, 58, 4); noStroke();
  fill(C_BLUE); rect(bx, cy, 350, 19, 4);
  fill(C_WHITE); textSize(10); textAlign(LEFT, CENTER);
  text(title+": "+levelStr, bx+6, cy+9);

  if (canUpgr) {
    fill(C_BLACK); textSize(9); textAlign(LEFT, TOP);
    text("→ "+nextName, bx+6, cy+23);
    fill(C_DGRAY); textSize(8);
    text(desc, bx+6, cy+36);
    drawBtn(bx+248, cy+16, 95, 28, "UPGRADE "+fmt(cost), C_RED);
    if (wasClicked(bx+248, cy+16, 95, 28)) {
      if (cash >= cost) {
        cash -= cost;
        if (typeStr === "bld") {
          bldLevel++; showNotif("Upgraded to "+BLD_NAMES[bldLevel]+"!");
        } else if (typeStr === "eq") {
          eqLevel++; prodInterval=Math.max(20,prodInterval-20);
          showNotif("Carbonation upgraded to Lv."+eqLevel+"!");
        } else if (typeStr === "wh") {
          whLevel++; showNotif("Warehouse expanded to Lv."+whLevel+"!");
        }
      } else { showNotif("Need "+fmt(cost)+" to upgrade!"); }
    }
  } else {
    fill(C_BGREEN); textSize(9); textAlign(LEFT, TOP);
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
    eqLevel<3, "Level "+(eqLevel+1), "Reduces production time (-20 frames per upgrade)",
    eqLevel<3?EQ_COSTS[eqLevel+1]:0, "eq");
  cy += 4;

  cy = drawUpgrCard(bx, cy, "📦 WAREHOUSE", "Lv."+whLevel,
    whLevel<3, "Level "+(whLevel+1), "Expands Backpack storage capacity (+150 per ingredient)",
    whLevel<3?WH_COSTS[whLevel+1]:0, "wh");
  cy += 8;

  // Live stats
  fill(C_DGRAY); noStroke(); rect(bx, cy, 350, 2); cy += 6;
  var effP = prodSpeed();
  var effS = Math.max(20, saleInterval - staff.sr*8);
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
  // Sierra-style yellow notification bar
  fill(C_BLACK); stroke(C_BYELLOW); strokeWeight(2);
  rect(28, 172, 344, 36, 5); noStroke();
  fill(C_BYELLOW); textSize(10); textAlign(CENTER, CENTER);
  text(notifMsg, 200, 190);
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

  if (eventActive) drawEventOverlay();
}
