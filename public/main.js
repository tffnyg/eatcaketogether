// EAT CAKE TOGETHER 
// Connections Lab Final Project 
// Tiffany S. 

const socket = io({ transports: ['websocket'] }); // sockets connection

// ---------------------------------------------------------------------------
// THREE JS Setup 
// ---------------------------------------------------------------------------
import * as THREE from 'three';

//add Controls (Camera)
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// SETUP 1. Grab your container
const container = document.getElementById('ThreeJSCanvas');

// SETUP 2. Scene (leave scene.background null so it stays transparent)
const scene = new THREE.Scene();

// SETUP 3. Camera
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(4.5, 2, 2);
camera.lookAt(0, 0.4, 0);

// SETUP 4. Transparent Renderer
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

//Camera Controls, credit: GEMINI⭐
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.4, 0); // Orbit around the center of the cake
controls.enableDamping = true;   // Smooth, weighted inertia when dragging
controls.enablePan = false;      // Keeps the plate centered on screen
controls.minDistance = 2.5;      // Prevent zooming inside the cake
controls.maxDistance = 8.5;      // Prevent zooming too far away
controls.maxPolarAngle = Math.PI / 2 - 0.05; // Stop camera from going under the table

// SETUP 5. Warm Cafe Lighting - GEMINI⭐
const hemiLight = new THREE.HemisphereLight(0xFFF8E7, 0xEAD6C3, 1.65);
scene.add(hemiLight);

// Main overhead cafe lamp at a slight angle
const dirLight = new THREE.DirectionalLight(0xFFE6C2, 1.15);
dirLight.position.set(1.8, 9, 2.2); // High overhead (Y=9), slight angle on X and Z
scene.add(dirLight);

// Soft fill light from the opposite side so orbiting behind the cake isn't dark
const fillLight = new THREE.DirectionalLight(0xFFF4E4, 0.7);
fillLight.position.set(-3.5, 2.5, -3);
scene.add(fillLight);

// ---------------------------------------------------------------------------
// CAKE FLAVOURS OBJECT
// ---------------------------------------------------------------------------
const cakeFLAVOURS = {
  strawberry: {
    sponge: 0xE6D39A,
    cream: 0xE0A8A8,
    frosting: 0xFCFBF7,
    berry: 0xD93848,
    plateRim: 0x6E4229,
    hasDollop: true,
    hasBerry: true,
  },

  chocolate: {
    sponge: 0x573027,
    cream: 0x9E7955,
    frosting: 0x9E7955,
    plateRim: 0x114180,
    hasDollop: true,
    hasBerry: false,
  },

  pistachio: {
    sponge: 0xE8F8B0,
    cream: 0x8F2150,
    frosting: 0xF7DCE7,
    berry: 0x991828,
    plateRim: 0x3D5233,
    hasDollop: false,
    hasBerry: true,
  }
}

// ---------------------------------------------------------------------------
// PLATE + CRUMBS 
// ----- GEMINI⭐ updated the plate code in full
// ---------------------------------------------------------------------------
const plateColor = 0xE0DCC8;
const plateRimColor = cakeFLAVOURS.strawberry.plateRim;

const plateMat = new THREE.MeshStandardMaterial({ color: plateColor, roughness: 0.5 });
const outerRimMat = new THREE.MeshStandardMaterial({ color: plateRimColor, roughness: 0.45 });

// 2D cross-section spun 360° around the Y-axis
const platePoints = [
  new THREE.Vector2(0.00, 0.00), // Center bottom
  new THREE.Vector2(1.45, 0.00), // Outer bottom foot
  new THREE.Vector2(1.95, 0.09), // Outer sloped rim edge
  new THREE.Vector2(1.88, 0.10), // Outer rounded rim lip
  new THREE.Vector2(1.46, 0.045), // Base of outer rim slope
  new THREE.Vector2(1.40, 0.065), // Inner rim ridge peak
  new THREE.Vector2(1.34, 0.03),  // Inner sunken well edge
  new THREE.Vector2(0.00, 0.03)   // Center of sunken well floor
];

const plateGeo = new THREE.LatheGeometry(platePoints, 64);
const plateMesh = new THREE.Mesh(plateGeo, plateMat);

// Dark outer rim ring hugging the outer lip (radius 1.915, height 0.095)
const outerRimGeo = new THREE.TorusGeometry(1.915, 0.02, 16, 64);
const outerRimMesh = new THREE.Mesh(outerRimGeo, outerRimMat);
outerRimMesh.rotation.x = Math.PI / 2;
outerRimMesh.position.y = 0.095;

// --- render plate onto scene
let plateGroup = new THREE.Group();
plateGroup.add(plateMesh);
plateGroup.add(outerRimMesh); // GEMINI⭐ added outerRim (coloured)


// CRUMBS ***
const crumbGeo = new THREE.DodecahedronGeometry(0.03, 0);
let crumbColour = cakeFLAVOURS.strawberry.sponge;
const crumbMat = new THREE.MeshStandardMaterial({ color: crumbColour, roughness: 0.9 });
let crumbs = [];

const NumofCrumbs = Math.floor(Math.random() * 7) + 4;
console.log(NumofCrumbs);

for (let i = 0; i < NumofCrumbs; i++) {
  const crumb = new THREE.Mesh(crumbGeo, crumbMat);
  const x = (Math.random() - 0.5) * 0.85;
  const z = (Math.random() - 0.5) * 1.1 + 0.125;
  crumb.position.set(x, 0.045, z);

  plateGroup.add(crumb);
  crumbs.push(crumb);
  crumb.visible = false; //boolean toogle crumbs visibility 
}

scene.add(plateGroup);



// ---------------------------------------------------------------------------
// CAKE BASE
// ---------------------------------------------------------------------------
function createCakeLayer(zFront, zBack, xLeftFront, xRightFront, xLeftBack, xRightBack, height, material) {

  // 1. Draw the 4 corners of the flat wedge, GEMINI⭐
  const shape = new THREE.Shape();
  shape.moveTo(xLeftFront, -zFront);
  shape.lineTo(xRightFront, -zFront);
  shape.lineTo(xRightBack, -zBack);
  shape.lineTo(xLeftBack, -zBack);
  shape.closePath();

  // 2. Give the flat shape 3D thickness (height), GEMINI⭐
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false
  });

  // 3. Lay it flat on the table (by default extrusions stand up like a wall), GEMINI⭐
  geometry.rotateX(-Math.PI / 2);

  // 4. Combine shape + material into a Mesh (just like your plate!), GEMINI⭐
  return new THREE.Mesh(geometry, material);
}

//change cake layer colours
let spongeColour = 0xF5D59C;
let creamColour = 0xFFFDF8;
let frostingColour = 0xF28B9C;

function createBitePair(zFront, zBack, xLeftFront, xRightFront, xLeftBack, xRightBack) {
  // Bottom layer (0.03 -> 0.33)
  const bottomSponge = createCakeLayer(zFront, zBack, xLeftFront, xRightFront, xLeftBack, xRightBack, 0.30, spongeMat);
  bottomSponge.position.y = 0.03;
  const filling = createCakeLayer(zFront, zBack, xLeftFront, xRightFront, xLeftBack, xRightBack, 0.09, creamMat);
  filling.position.y = 0.33;
  const bottomChunk = new THREE.Group();
  bottomChunk.add(bottomSponge, filling);

  // Top layer (0.42 -> 0.72 -> 0.83)
  const topSponge = createCakeLayer(zFront, zBack, xLeftFront, xRightFront, xLeftBack, xRightBack, 0.30, spongeMat);
  topSponge.position.y = 0.42;
  const frosting = createCakeLayer(zFront, zBack, xLeftFront, xRightFront, xLeftBack, xRightBack, 0.11, frostingMat);
  frosting.position.y = 0.72;
  const topChunk = new THREE.Group();
  topChunk.add(topSponge, frosting);

  return { topChunk, bottomChunk };
}

// Garnish toggles & berry color (easy to swap per cake flavor!), GEMINI⭐
let hasDollop = true;
let hasBerry = true;
let berryColour = 0xD93848;

const berryMat = new THREE.MeshStandardMaterial({ color: berryColour, roughness: 0.45 });

const spongeMat = new THREE.MeshStandardMaterial({ color: spongeColour, roughness: 0.8 });
const creamMat = new THREE.MeshStandardMaterial({ color: creamColour, roughness: 0.75 });
const frostingMat = new THREE.MeshStandardMaterial({ color: frostingColour, roughness: 0.75 });

const cakeGroup = new THREE.Group();
const biteChunks = [];

let dollopMesh;
let berry;

// for loop to create the bite sections, GEMINI⭐ Code but bulit block by block (guided)
for (let i = 0; i < 5; i++) {
  const zFront = 1.1 - i * 0.39;
  const zBack = 1.1 - (i + 1) * 0.39;
  const wFront = i * 0.15;
  const wBack = (i + 1) * 0.15;

  if (i < 4) {
    // Sections 0–3: Full-width bites (-w to +w)
    const { topChunk, bottomChunk } = createBitePair(zFront, zBack, -wFront, wFront, -wBack, wBack);
    biteChunks.push(topChunk, bottomChunk);
    cakeGroup.add(topChunk, bottomChunk);
  } else {
    // Section 4: Split into Left half (-w to 0) and Right half (0 to +w)
    const left = createBitePair(zFront, zBack, -wFront, 0, -wBack, 0);
    const right = createBitePair(zFront, zBack, 0, wFront, 0, wBack);

    // Piped dollop & berry -- biteChunks[8]
    const extrasGroup = new THREE.Group();
    // dollop
    const dollopProfile = [
      new THREE.Vector2(0.00, 0.00),
      new THREE.Vector2(0.20, 0.00),
      new THREE.Vector2(0.22, 0.05),
      new THREE.Vector2(0.18, 0.11),
      new THREE.Vector2(0.09, 0.16),
      new THREE.Vector2(0.02, 0.20),
      new THREE.Vector2(0.00, 0.21)
    ];
    const dollopGeo = new THREE.LatheGeometry(dollopProfile, 32);
    dollopMesh = new THREE.Mesh(dollopGeo, frostingMat);
    dollopMesh.position.set(0, 0.83, -0.48);
    extrasGroup.add(dollopMesh);

    // berry
    berry = new THREE.Mesh(new THREE.SphereGeometry(0.135, 24, 24), berryMat);
    berry.scale.set(1, 1.15, 1);
    const berryY = hasDollop ? 1.07 : 0.94;
    berry.position.set(0, berryY, -0.48);
    extrasGroup.add(berry);


    // Angled back frosting wall split into Left and Right halves
    const backCreamThickness = 0.08;
    const zCreamBack = -0.85 - backCreamThickness;
    const wCreamBack = 0.75 + (backCreamThickness * 0.385);

    const backCreamLeftTop = createCakeLayer(-0.8501, zCreamBack, -0.75, 0, -wCreamBack, 0, 0.4102, frostingMat);
    backCreamLeftTop.position.y = 0.4199;
    left.topChunk.add(backCreamLeftTop);

    const backCreamLeftBottom = createCakeLayer(-0.8501, zCreamBack, -0.75, 0, -wCreamBack, 0, 0.40, frostingMat);
    backCreamLeftBottom.position.y = 0.03;
    left.bottomChunk.add(backCreamLeftBottom);

    const backCreamRightTop = createCakeLayer(-0.8501, zCreamBack, 0, 0.75, 0, wCreamBack, 0.4102, frostingMat);
    backCreamRightTop.position.y = 0.4199;
    right.topChunk.add(backCreamRightTop);

    const backCreamRightBottom = createCakeLayer(-0.8501, zCreamBack, 0, 0.75, 0, wCreamBack, 0.40, frostingMat);
    backCreamRightBottom.position.y = 0.03;
    right.bottomChunk.add(backCreamRightBottom);

    if (hasDollop || hasBerry) {
      biteChunks.push(extrasGroup);
      cakeGroup.add(extrasGroup);
    }

    biteChunks.push(left.topChunk, left.bottomChunk, right.topChunk, right.bottomChunk);
    cakeGroup.add(left.topChunk, left.bottomChunk, right.topChunk, right.bottomChunk);
  }
}
// end for loop for cake layers

scene.add(cakeGroup); //add cake to scene *** 
// biteChunks[0].visible = false; - test bites


// ---------------------------------------------------------------------------
// EATING/BITE CAKE FUNCTION
// ---------------------------------------------------------------------------
let currentBite = 0;


function syncCakeBite(targetBite) { // sync bite sequence for everyone, adjustment - GEMINI
  currentBite = targetBite;

  for (let i = 0; i < biteChunks.length; i++) {
    biteChunks[i].visible = i >= currentBite;
  }

  const crumbShow = Math.round((currentBite / biteChunks.length) * crumbs.length);
  for (let i = 0; i < crumbs.length; i++) {
    crumbs[i].visible = i < crumbShow;
  }
}

// ---------------------------------------------------------------------------
// Clicking Empty Plate too many times user Punishment -- GEMINI⭐ 
// ---------------------------------------------------------------------------
let emptyPlateClicks = 0;
let plateShakeTime = 0;
const PLATE_SHAKE_DURATION = 0.45; // seconds

// Reset Cake  
function resetCake() {
  currentBite = 0;

  for (let i = 0; i < biteChunks.length; i++) {
    biteChunks[i].visible = true;
  }

  for (let i = 0; i < crumbs.length; i++) {
    crumbs[i].visible = false;
  }

  emptyPlateClicks = 0;
}

// Apply Different Cake Flavours 
function applyCakeFlavor(flavorKey) {
  const flavor = cakeFLAVOURS[flavorKey] || cakeFLAVOURS.strawberry; // strawberry is default

  spongeMat.color.setHex(flavor.sponge);
  crumbMat.color.setHex(flavor.sponge);
  creamMat.color.setHex(flavor.cream);
  frostingMat.color.setHex(flavor.frosting);
  if (flavor.berry) berryMat.color.setHex(flavor.berry);
  outerRimMat.color.setHex(flavor.plateRim);

  if (dollopMesh) dollopMesh.visible = flavor.hasDollop;
  if (berry) {
    berry.visible = flavor.hasBerry;
    berry.position.y = flavor.hasDollop ? 1.07 : 0.94;
  }
}

//applyCakeFlavor('strawberry');
// Test Cake Flavours 

// CAKE BUILD END ------------------------------------------------------------



// ---------------------------------------------------------------------------
// JELLY WOBBLE PHYSICS - GEMINI⭐ 
// ---------------------------------------------------------------------------
let wobblePos = 0;      // Current vertical stretch/squash offset
let wobbleVel = 0;      // Current bounce speed
const stiffness = 220;  // Higher = snappier jiggle
const damping = 16;     // Higher = settles faster

function pokeCake(strength = -2.2) {
  wobbleVel += strength; // Negative pushes the cake down so it rebounds up
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let isHoveringCake = false;

// ---------------------------------------------------------------------------
// AUDIO SFX - GEMINI⭐ 
// ---------------------------------------------------------------------------
const sfxMunch = new Audio('/audio/bite.mp3');
sfxMunch.volume = 0.5;

const sfxPlate = new Audio('/audio/plate-down.mp3');
sfxPlate.volume = 0.5;

const sfxBoing = new Audio('/audio/bwung.wav');
sfxBoing.volume = 0.23;

const sfxPop = new Audio('/audio/pop.mp3');
sfxPop.volume = 0.45;

const burpSound = new Audio('/audio/burp.mp3'); // match your filename/path
burpSound.volume = 0.48;

function playSfx(audioEl) {
  if (isMuted) return;
  const clone = audioEl.cloneNode(); //overlaps bites cleanly
  clone.volume = audioEl.volume;
  clone.play().catch(() => { });
}
// AUDIO SFX END ------------------------------------------------------------


// ---------------------------------------------------------------------------
// CAKE EVENTS
// ---------------------------------------------------------------------------

function checkCakeHit(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  // Only check visible cake chunks
  const hits = raycaster.intersectObjects(cakeGroup.children, true)
    .filter(hit => hit.object.visible && hit.object.parent?.visible !== false);
  return hits.length > 0;
}

function checkPlateHit(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObjects(plateGroup.children, true).length > 0;
}

let lastCursorEmit = 0;
let lastBoingTime = 0; // <-- Move outside pointermove so it remembers the timestamp!
let lastEmitX = -1;
let lastEmitY = -1; //GEMINI

window.addEventListener('pointermove', (e) => {
  const hovering = checkCakeHit(e);
  if (hovering && !isHoveringCake) {
    pokeCake(-0.5); // Subtle jiggle when your cursor brushes the cake

    const boingNow = Date.now(); //sound effect
    if (boingNow - lastBoingTime > 350) {
      lastBoingTime = boingNow;
      playSfx(sfxBoing);
    }
  }
  isHoveringCake = hovering;
  document.body.style.cursor = hovering
    ? "url('/images/fork-cursor.png') 0 0, pointer"
    : "url('/images/fork-cursor.png') 0 0, auto";
  // custom cursor insurance 

  const now = performance.now();
  if (now - lastCursorEmit > 80) { //changed from 40 to 80 to reduce cursor packet rate -GEMINI
    const normX = +(e.clientX / window.innerWidth).toFixed(3);
    const normY = +(e.clientY / window.innerHeight).toFixed(3);

    if (normX !== lastEmitX || normY !== lastEmitY) {
      lastCursorEmit = now;
      lastEmitX = normX;
      lastEmitY = normY;
      socket.volatile.emit('cursorMove', { x: normX, y: normY }); //prevent queueing stale frames - GEMINI
    }
  }
});

let downX = 0;
let downY = 0;

window.addEventListener('pointerdown', (e) => {
  downX = e.clientX;
  downY = e.clientY;

  if (checkCakeHit(e)) {
    pokeCake(-2.0); // Juicy bounce when poked/clicked
  }
});


let biteTimestamps = [];
let slowDownTimer = null;
let SDMessages = ["woah slow down!", "wow, you must really love cake", "yummy things in moderation now"];
let sdIndex = 0;
const slowDownMsg = document.getElementById('slowDownMsg');

window.addEventListener('pointerup', (e) => { // bite progression
  const moveDist = Math.hypot(e.clientX - downX, e.clientY - downY);
  if (e.target !== renderer.domElement) { // prevents bite progression if info menu or other menus are clicked! 
    return;
  };

  if (moveDist < 6 && checkCakeHit(e)) {
    const now = performance.now();

    // Keep only bites that happened within the last 1 second
    biteTimestamps = biteTimestamps.filter((time) => now - time < 1000);
    biteTimestamps.push(now);

    // Show warning on 4th rapid bite
    if (biteTimestamps.length >= 4) {

      if (!slowDownMsg.classList.contains('visible')) { //is there already an active message? 
        slowDownMsg.textContent = SDMessages[sdIndex];
        sdIndex++;
        if (sdIndex >= SDMessages.length) {
          sdIndex = 0;
        }
      }
      slowDownMsg.classList.add('visible');
      clearTimeout(slowDownTimer);
      slowDownTimer = setTimeout(() => {
        slowDownMsg.classList.remove('visible');
      }, 900); //warning message timeout
    }
    socket.emit('takeBite');
  } else if (moveDist < 6 && currentBite >= biteChunks.length && checkPlateHit(e)) {
    emptyPlateClicks++;

    if (emptyPlateClicks >= 2) { //edit number of clicks it takes for burp animation
      plateShakeTime = PLATE_SHAKE_DURATION;
      playSfx(sfxPlate); // uses your existing plate sound + mute check!
      setTimeout(() => playSfx(burpSound), 150);
    }
  }
});

//custom cursor event listeners - GEMINI⭐
window.addEventListener('pointerdown', () => document.body.classList.add('clicking'));
window.addEventListener('pointerup', () => document.body.classList.remove('clicking'));

// SETUP 7. Handle Window Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// SETUP 8. Animation Loop
let lastTime = performance.now();
let lastAzimuth = controls.getAzimuthalAngle();

function animate(now = performance.now()) {
  requestAnimationFrame(animate);
  // testBox.rotation.y += 0.01;

  //-----JELLY PHYSICS ANIMATION, GEMINI⭐ ------
  // Cap dt at 0.05s so switching browser tabs never explodes the spring
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  // Hooke's law spring + damping
  const force = -stiffness * wobblePos - damping * wobbleVel;
  wobbleVel += force * dt;
  wobblePos += wobbleVel * dt;

  // Squash Y, widen X & Z slightly to preserve volume
  const scaleY = 1 + wobblePos;
  const scaleXZ = 1 - wobblePos * 0.45;
  cakeGroup.scale.set(scaleXZ, scaleY, scaleXZ);

  //JELLY PHYSICS ANIMATION - Camera Orbit, GEMINI ⭐
  // Subtle jiggle when orbiting the camera around the plate
  const currentAzimuth = controls.getAzimuthalAngle();
  let deltaAngle = currentAzimuth - lastAzimuth;
  // Handle wrap-around at +PI / -PI so spinning past 180° doesn't cause a sudden spike
  if (deltaAngle > Math.PI) deltaAngle -= Math.PI * 2;
  if (deltaAngle < -Math.PI) deltaAngle += Math.PI * 2;
  lastAzimuth = currentAzimuth;

  const orbitSpeed = Math.abs(deltaAngle) / Math.max(dt, 0.001);
  if (orbitSpeed > 0.15) {
    wobbleVel -= Math.min(orbitSpeed * 0.15, 0.9) * dt * 12;
  }

  //PLATE SHAKE - GEMINI⭐
  if (plateShakeTime > 0) {
    plateShakeTime = Math.max(0, plateShakeTime - dt);
    const progress = plateShakeTime / PLATE_SHAKE_DURATION;
    const wobble = Math.sin(plateShakeTime * 55) * 0.06 * progress;

    plateGroup.rotation.z = wobble;
    plateGroup.rotation.x = wobble * 0.5;
  } else {
    plateGroup.rotation.z = 0;
    plateGroup.rotation.x = 0;
  }

  controls.update();
  renderer.render(scene, camera);
}
animate();
// -------------------------------THREE JS SECTION, END, Guidance Credit: GEMINI⭐--------------------------------
// ---------------------------------------------------------------------------------------------------------------



// ---------------------------------------------------------------------------
// MENU BUTTONS
// ---------------------------------------------------------------------------
document.getElementById('reset').addEventListener('click', () => {
  const activeFlavor = document.querySelector('.flavourBTN.active')?.dataset.flavour || 'strawberry';
  socket.emit('changeFlavour', { flavour: activeFlavor });
});

// GEMINI⭐ Credit - top menu toggle flavours/ guidance for info box 
const cakeTypeBtn = document.getElementById('cakeType');
const flavorOptions = document.getElementById('flavours');

const infoBtn = document.getElementById('info');
const infoContent = document.getElementById('infoBox');
const closeInfoBtn = document.getElementById('closeInfo');

cakeTypeBtn.addEventListener('click', () => {
  flavorOptions.classList.toggle('hidden');
  cakeTypeBtn.classList.toggle('open');
});

infoBtn.addEventListener('click', (e) => { //info button
  e.stopPropagation(); //prevents child elements to trigger
  infoContent.classList.toggle('hidden');
  infoBtn.classList.toggle('open', !infoContent.classList.contains('hidden'));
})

const flavourButtons = document.getElementsByClassName('flavourBTN');

for (let i = 0; i < flavourButtons.length; i++) {
  flavourButtons[i].addEventListener('click', () => {
    socket.emit('changeFlavour', { flavour: flavourButtons[i].dataset.flavour });
  });
}

// Close menu only when clicking outside both the menu and the trigger button
document.addEventListener('click', (event) => {
  if (!flavorOptions.contains(event.target) && !cakeTypeBtn.contains(event.target)) {
    flavorOptions.classList.add('hidden');
    cakeTypeBtn.classList.remove('open');
  }
});

document.addEventListener('click', (event) => {
  if (!infoBtn.contains(event.target) && !infoContent.contains(event.target)) {
    infoContent.classList.add('hidden');
    infoBtn.classList.remove('open');
  }
});

closeInfoBtn.addEventListener('click', () => { // adjusted to just the close button! 
  infoContent.classList.add('hidden');
  infoBtn.classList.remove('open');
})
// MENU BUTTONS ENDS ----------------------------------------------

//highlight the same flavour button for everyone - GEMINI⭐
function highlightFlavourButton(flavorKey) {
  for (let j = 0; j < flavourButtons.length; j++) {
    flavourButtons[j].classList.toggle('active', flavourButtons[j].dataset.flavour === flavorKey);
  }
}

// ---------------------------------------------------------------------------
// SOCKET LISTENERS - GEMINI⭐
// ---------------------------------------------------------------------------
const logContainer = document.getElementById('logContainer');
const eaterCountCont = document.getElementById('eaterCount');
const cursorsLayer = document.getElementById('cursorsLayer');
const remoteCursors = new Map();
const cakesEatenTodayNUM = document.getElementById('cakesTodayCount');
let latestPlayerCount = 0;

// Activity Log + Fading Messages
socket.on('logEntry', (message) => {
  const entry = document.createElement('p');
  entry.className = 'log-entry';
  entry.textContent = message;
  logContainer.appendChild(entry);

  requestAnimationFrame(() => entry.classList.add('fade-out'));
  setTimeout(() => entry.classList.add('fade-out'), 20); // check for entry logs 20ms timeout
  setTimeout(() => entry.remove(), 3500);
});

// --- Active Cake Eater Count + Fork Generator ---------
socket.on('playerCount', (count) => {
  latestPlayerCount = count;
  renderForks(latestPlayerCount);
});

function renderForks(count) {
  let maxForks;
  eaterCountCont.innerHTML = ''; //wipe forks clean 

  //forks shown per window size
  if (window.innerWidth < 600) {
    maxForks = 3; // mobile 
  } else if (window.innerWidth >= 600 && window.innerWidth <= 1000) { //tablet
    maxForks = 9; // tablet, smaller desktop
  } else {
    maxForks = 16; // desktop
  };

  let ForkstoShow = Math.min(count, maxForks);

  for (let i = 0; i < ForkstoShow; i++) {
    const forkI = document.createElement('img');
    forkI.src = '/images/forkICON.png';
    forkI.alt = 'cake eater';
    forkI.classList.add('fork');
    eaterCountCont.appendChild(forkI);
  };

  if (count > maxForks) { //if there is overflow add text - GEMINI⭐
    const extra = count - maxForks;
    const extraBadge = document.createElement('span');

    extraBadge.classList.add('fork-overflow');
    extraBadge.textContent = '+ ' + extra;
    eaterCountCont.appendChild(extraBadge);
  };

}

window.addEventListener('resize', () => renderForks(latestPlayerCount)); // resize forks - GEMINI⭐
// --- Active Cake Eater Count + Fork Generator ENDS ---------

// Initial sync for late joiners
socket.on('initState', ({ currentFlavour, currentBite: serverBite, cakesEatenToday }) => {
  applyCakeFlavor(currentFlavour);
  highlightFlavourButton(currentFlavour);
  syncCakeBite(serverBite);
  cakesEatenTodayNUM.textContent = cakesEatenToday;
});

// Cake Count Update 
socket.on('cakesTodayUpdate', (count) => {
  cakesEatenTodayNUM.textContent = count;
});

// 5. Shared bite progression
socket.on('cakeBitten', ({ currentBite: serverBite }) => {
  syncCakeBite(serverBite);
  pokeCake(-2.0);

  playSfx(sfxMunch); //sound effect
});

// Shared flavor change / reset
socket.on('cakeReset', ({ currentFlavour }) => {
  applyCakeFlavor(currentFlavour);
  highlightFlavourButton(currentFlavour);
  resetCake();
  pokeCake(-1.5);


  playSfx(sfxPlate); // sound effect
  setTimeout(() => playSfx(sfxPop), 120);
});

// Shared remote cursors
socket.on('remoteCursor', ({ id, name, x, y }) => {
  let cursorEl = remoteCursors.get(id);
  if (!cursorEl) {
    cursorEl = document.createElement('div');
    cursorEl.className = 'remote-cursor';
    cursorEl.innerHTML = `<img src="/images/forkICON.png" class="cursor-fork"></img> <span class="cursor-name">${name}</span>`;
    cursorsLayer.appendChild(cursorEl);
    remoteCursors.set(id, cursorEl);
  }
  cursorEl.style.left = `${x * window.innerWidth}px`;
  cursorEl.style.top = `${y * window.innerHeight}px`;
});

socket.on('cursorRemove', (id) => {
  const cursorEl = remoteCursors.get(id);
  if (cursorEl) {
    cursorEl.remove();
    remoteCursors.delete(id);
  }
});

// mute button, GEMINI⭐
const muteBtn = document.getElementById('audio');
const soundOnIcon = document.getElementById('soundOnIcon');
const soundOffIcon = document.getElementById('soundOffIcon');

muteBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  cafeAmbience.muted = isMuted;
  cafeLofi.muted = isMuted;

  soundOnIcon.classList.toggle('hidden', isMuted);
  soundOffIcon.classList.toggle('hidden', !isMuted);
});

// username input card - GEMINI⭐ Guidance 
let EO = document.getElementById("entryOverlay");
let UNI = document.getElementById("UserNameInput");
let SN = document.getElementById("submitName");

// ------------- Audio Variables, GEMINI⭐
const cafeAmbience = new Audio('/audio/cafe_ambiance.mp3');
cafeAmbience.loop = true;
cafeAmbience.volume = 0.09;

const cafeLofi = new Audio('/audio/cafe-lofi.mp3');
cafeLofi.loop = true;
cafeLofi.volume = 0.18;

let isMuted = false;
let hasEnteredTable = false;
// ------------- Audio Varibles END

function joinTable() {
  const playerName = UNI.value.trim() || 'cake lover'; // GEMINI⭐

  if (EO.classList.contains('hidden')) {
    return;
  } //double check before function is re-run

  socket.emit('joinTable', playerName);
  EO.classList.add('hidden');

  hasEnteredTable = true;
  if (!isMuted) {
    cafeAmbience.play().catch(() => { });
    cafeLofi.play().catch(() => { });
  }
}

SN.addEventListener('click', joinTable);

UNI.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    joinTable();
  }
})



