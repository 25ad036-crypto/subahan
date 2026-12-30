// Saved data (stays in this browser only)
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
const $ = s => document.querySelector(s);

// [name, minutes, type, icon, guidance steps]
const acts = [
  ['Quick Demo Breathing', 1, 'Breathing', '🌬️', ['Breathe in slowly', 'Hold gently', 'Breathe out']],
  ['Box Breathing', 3, 'Breathing', '🔲', ['Inhale for 4', 'Hold for 4', 'Exhale for 4', 'Hold for 4']],
  ['Neck and Shoulder Stretch', 2, 'Stretching', '🧘', ['Tilt your head toward each shoulder', 'Lower your chin, then lift', 'Roll shoulders backward', 'Shrug, hold and relax']],
  ['Eye Rest', 2, 'Resting', '👁️', ['Look 20 feet away', 'Blink slowly', 'Close your eyes']],
  ['Quiet Rest', 5, 'Resting', '🌙', ['Sit comfortably and rest']],
  ['Deep Belly Breathing', 2, 'Breathing', '🎈', ['Breathe into your belly', 'Hold gently', 'Breathe out slowly']],
  ['Wrist and Finger Stretch', 1, 'Stretching', '✋', ['Circle your wrists gently', 'Spread and close your fingers']],
  ['Standing Back Stretch', 2, 'Stretching', '🙆', ['Stand up and reach high', 'Lean gently to each side']],
  ['Water Break', 1, 'Resting', '💧', ['Get some water', 'Sip slowly and relax']],
  ['Short Walk', 3, 'Stretching', '🚶', ['Walk around at an easy pace', 'Relax your shoulders as you walk']]
];
let user = load('user', null), filter = 'All', cur = acts[0];
let total = 60, left = 60, tick = null, page = '';
const key = () => 'history_' + (user?.email || 'guest');
const history_ = () => load(key(), []);
const day = t => new Date(t).toDateString();
const mins = list => list.reduce((s, x) => s + x.min, 0);
const clock = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

function theme() {
  const t = load('theme', 'System');
  document.documentElement.classList.toggle('dark', t === 'Dark' || (t === 'System' && matchMedia('(prefers-color-scheme: dark)').matches));
}
matchMedia('(prefers-color-scheme: dark)').onchange = theme;

// Bottom bar icons
const icons = {
  Activities: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 20c3-6 6-8 10-10"/>',
  Timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  History: '<path d="M4 12a8 8 0 1 0 3-6M4 3v4h4M12 8v5l3 1"/>',
  Profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>'
};

function go(p) {
  page = p; $('#view').innerHTML = pages[p](); window.scrollTo(0, 0);
  $('#nav').innerHTML = ['splash', 'login', 'register'].includes(p) ? '' :
    ['Activities', 'Timer', 'History', 'Profile'].map(n =>
      `<button class="${p === n.toLowerCase() ? 'on' : ''}" onclick="go('${n.toLowerCase()}')"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[n]}</svg>${n}</button>`).join('');
  $('#nav').style.display = $('#nav').innerHTML ? 'flex' : 'none';
  if (p === 'timer') paint();
  if (p === 'activities') $('#hello').textContent = greet() + ', ' + myName() + ' 👋';
  if (p === 'profile') { $('#name').textContent = myName(); $('#mail').textContent = user?.email || 'Register to save your name'; showPhoto(); fillProfile(); }
}

const field = (id, label, type = 'text') => `<input id="${id}" type="${type}" placeholder="${label}" aria-label="${label}">`;
const logo = '<div class="center"><img src="logo.png" alt="" width="96"><h2>Mindful Break Companion</h2><p>Pause. Breathe. Study better.</p></div>';

const pages = {
  splash: () => `<div class="splash"><span class="chip">Student Wellness</span>
    <div class="mid"><div class="tile"><img src="logo.png" alt="" width="80"></div><h1>Mindful Break<br>Companion</h1><p>Pause. Breathe. Study better.</p><div class="dots"><i></i><i></i><i></i></div></div>
    <button class="main wide" onclick="go('login')">Get Started →</button>
    <button class="link" onclick="go('register')">New here? Create an account</button></div>`,
  login: () => logo + field('email', 'Email', 'email') + field('pass', 'Password', 'password') +
    `<p class="err" id="err"></p><button class="main wide" onclick="login()">Login</button>
     ` + field('gname', 'Your name (for guest)') + `<button class="wide" onclick="guest()">Continue as Guest</button>
     <button class="wide" onclick="go('register')">Create Account</button>`,
  register: () => logo + field('uname', 'Name') + field('mobile', 'Mobile number (10 digits)', 'tel') + field('email', 'Email', 'email') +
    field('pass', 'Password (6+ characters)', 'password') + field('pass2', 'Confirm password', 'password') +
    `<p class="err" id="err"></p><button class="main wide" onclick="register()">Create Account</button>
     <button class="wide" onclick="go('login')">Back to Login</button>`,
  activities: () => {
    const today = history_().filter(x => day(x.at) === day(Date.now()));
    return `<p id="hello"></p><h1>Time for a short break?</h1><p>Breaks are optional.</p>
    <div class="card hero">Today: ${today.length} completed · ${mins(today)} min</div>` +
    ['All', 'Breathing', 'Stretching', 'Resting'].map(f => `<button class="${f === filter ? 'sel' : ''}" onclick="filter='${f}';go('activities')">${f}</button> `).join('') +
    acts.map((a, i) => filter !== 'All' && a[2] !== filter ? '' :
      `<div class="card row"><span>${a[3]}</span><div><b>${a[0]}</b><br><small>${a[2]} · ${a[1]} min</small></div><button class="main" onclick="pick(${i})">Start</button></div>`).join('') +
    `<button class="wide" onclick="go('eye')">👁️ Eye Check</button>`;
  },
  timer: () => `<div class="card hero center"><h2>${cur[0]}</h2></div><div id="anim"></div><div class="ring" id="ring"></div>
    <h3 class="center" id="step"></h3><p class="center">Move gently. Stop if you feel pain or dizziness.</p>
    <button class="main wide" id="start" onclick="startPause()">Start</button>
    <button class="wide" onclick="stop()">Stop</button>
    <button class="wide" id="done" onclick="complete()">Mark as Complete</button>`,
  history: () => {
    const h = history_();
    const week = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
    const items = week.map(d => h.filter(x => day(x.at) === day(d)));
    const max = Math.max(1, ...items.map(l => l.length));
    const all = items.flat();
    return `<h1>History</h1><div class="card"><b>Last 7 days: ${all.length} breaks · ${mins(all)} min</b><div class="chart">` +
      items.map((l, i) => `<div>${l.length}<i style="height:${l.length / max * 80 + 4}px"></i>${'SMTWTFS'[week[i].getDay()]}</div>`).join('') + '</div></div>' +
      (h.length ? [...h].reverse().map(x => `<div class="card row"><div><b>${x.name}</b><br><small>${new Date(x.at).toLocaleString()}</small></div>${x.min} min</div>`).join('')
        : '<p class="center">No breaks yet. Try the 1-minute breathing.</p>');
  },
  profile: () => {
    const h = history_(), days = new Set(h.map(x => day(x.at)));
    let streak = 0; const d = new Date();
    while (days.has(day(d))) { streak++; d.setDate(d.getDate() - 1); }
    return `<div class="card center"><div class="avatar" id="avatar"></div>
    <label class="upload">📷 Add / Change Photo<input type="file" accept="image/*" hidden onchange="setPhoto(this.files[0])"></label>
    <button class="link" id="remove" onclick="removePhoto()">Remove</button><h2 id="name"></h2><p id="phone"></p><p id="mail"></p></div>
    <div class="card row center"><div><h2>${h.length}</h2>Breaks</div><div><h2>${mins(h)}</h2>Minutes</div><div><h2>${streak}</h2>Day streak</div></div>
    <div class="card"><h3>Edit Profile</h3>` + field('ename', 'Name') + field('emobile', 'Mobile number', 'tel') +
    `<p class="err" id="err"></p><button class="main wide" onclick="saveProfile()">Save</button></div>
    <div class="card"><h3>Appearance</h3>` +
    ['Light', 'Dark', 'System'].map(t => `<button class="${load('theme', 'System') === t ? 'sel' : ''}" onclick="save('theme','${t}');theme();go('profile')">${t}</button> `).join('') +
    `</div><button class="wide" onclick="logout()">${user ? 'Logout' : 'Login or Register'}</button>`;
  },
  eye: () => `<h1>Quick Eye Check</h1><p>Keep the phone at arm's length and wear your glasses if you use them. Cover your right eye first.</p>
    <p><b>This is a simple screen check, not a medical eye test.</b></p><button class="main wide" onclick="eyeStart()">Start</button>`
};

// Account (prototype: password is never saved or checked)
const val = id => $('#' + id).value.trim();
const fail = m => $('#err').textContent = m;
const validEmail = e => /^\S+@\S+\.\S+$/.test(e);
function enter(u) { user = u; save('user', u); stop(); go('activities'); }
function register() {
  const name = val('uname'), email = val('email').toLowerCase(), users = load('users', {});
  if (!name) return fail('Enter your name');
  if (!validEmail(email)) return fail('Enter a valid email');
  if (!validMobile(val('mobile'))) return fail('Enter a 10-digit mobile number');
  if ($('#pass').value.length < 6) return fail('Password needs 6 or more characters');
  if ($('#pass').value !== $('#pass2').value) return fail('Passwords do not match');
  if (users[email]) return fail('Account already exists. Please login');
  const mobile = val('mobile');
  users[email] = { name, mobile }; save('users', users); enter({ name, email, mobile });
}
function login() {
  const email = val('email').toLowerCase(), found = load('users', {})[email];
  if (!validEmail(email) || !$('#pass').value) return fail('Enter email and password');
  if (!found) return fail('No account found. Create one first');
  // older accounts saved only the name
  enter(typeof found === 'string' ? { name: found, email, mobile: '' } : { ...found, email });
}
function guest() { save('guestName', val('gname')); enter(null); }
const myName = () => user?.name || load('guestName', '') || 'Student';
function greet() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }
// Welcome screen shown for 2 seconds when the app opens
function welcome() {
  $('#view').innerHTML = logo + '<h1 class="center" id="hi"></h1>';
  $('#hi').textContent = 'Welcome, ' + myName() + '!';
  $('#nav').style.display = 'none';
  setTimeout(() => go('activities'), 2000);
}
function logout() { user = null; save('user', null); stop(); go('login'); }

// Timer
let end = 0, finished = false;
function pick(i) { cur = acts[i]; total = cur[1] * 60; stop(); go('timer'); }
function paint() {
  if (page !== 'timer') return;
  $('#ring').textContent = clock(left);
  $('#ring').style.setProperty('--d', (1 - left / total) * 100 + '%');
  const steps = cur[4], gone = total - left;
  // breathing cues change every 4s; other steps share the time equally
  const n = cur[2] === 'Breathing' ? Math.floor(gone / 4) % steps.length : Math.min(steps.length - 1, Math.floor(gone / total * steps.length));
  $('#step').textContent = finished ? 'Well done! 🎉' : steps[n];
  $('#start').textContent = tick ? 'Pause' : left < total && left > 0 ? 'Resume' : 'Start';
  $('#done').disabled = !finished;
  animate(n);
}
function startPause() {
  if (tick) { clearInterval(tick); tick = null; return paint(); }
  if (finished) { left = total; finished = false; }
  end = Date.now() + left * 1000;
  tick = setInterval(() => {
    left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    if (!left) { clearInterval(tick); tick = null; finished = true; }
    paint();
  }, 250);
  paint();
}
function stop() { clearInterval(tick); tick = null; left = total; finished = false; paint(); }
function complete() {
  if (!finished) return;
  save(key(), [...history_(), { name: cur[0], min: cur[1], at: Date.now() }]);
  stop(); go('history');
}

// Eye check: 6 levels for each eye
let level, eye, score, dir;
const arrows = [['➡️', 0], ['⬇️', 90], ['⬅️', 180], ['⬆️', 270]];
function eyeStart() { level = 0; eye = 0; score = [0, 0]; eyeShow(); }
function eyeShow() {
  dir = Math.floor(Math.random() * 4) * 90;
  $('#view').innerHTML = `<p class="center">${eye ? 'Right' : 'Left'} eye (cover the other) · Level ${level + 1} of 6</p>
  <div class="card center" style="height:180px;display:grid;place-items:center"><b style="font-size:${96 - level * 16}px;transform:rotate(${dir}deg)">E</b></div>
  <p class="center">Which way do the lines of the E point?</p><div class="row">` +
  arrows.map(a => `<button onclick="answer(${a[1]})">${a[0]}</button>`).join('') + '</div>';
}
function answer(a) {
  if (a === dir) score[eye]++;
  if (++level === 6) { level = 0; eye++; }
  if (eye < 2) return eyeShow();
  $('#view').innerHTML = `<h1>Result</h1><div class="card">Left eye: ${score[0]}/6<br>Right eye: ${score[1]}/6</div>
  <p>This is not a diagnosis. If anything looks blurry, please see an eye doctor.</p>
  <button class="wide" onclick="eyeStart()">Try Again</button><button class="main wide" onclick="pick(3)">Start Eye Relax Break</button>`;
}

// Profile photo: kept only in this browser, one per account
const photoKey = () => 'photo_' + (user?.email || 'guest');
function showPhoto() {
  const src = load(photoKey(), null), box = $('#avatar');
  box.textContent = src ? '' : myName()[0].toUpperCase();
  box.style.backgroundImage = src ? `url(${src})` : '';
  $('#remove').hidden = !src;
}
// Crop to a small square so it fits in browser storage
function setPhoto(file) {
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'), side = Math.min(img.width, img.height);
    c.width = c.height = 256;
    c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
    save(photoKey(), c.toDataURL('image/jpeg', 0.85));
    URL.revokeObjectURL(img.src);
    if (page === 'profile') showPhoto();
  };
  img.onerror = () => { $('#mail').textContent = 'Could not open that photo. Try a JPG or PNG.'; };
  img.src = URL.createObjectURL(file);
}
function removePhoto() { try { localStorage.removeItem(photoKey()) } catch {} showPhoto(); }

// Human videos: videos/1.mp4 ... videos/10.mp4. If a file is missing, the animation stays.
function showVideo(box, i) {
  let v = box.querySelector('video');
  if (!v) {
    v = document.createElement('video');
    v.src = `videos/${i + 1}.mp4`; v.loop = true; v.playsInline = true; v.hidden = true;
    v.onloadeddata = () => { v.hidden = false; box.querySelector('svg').style.display = 'none'; };
    box.append(v);
  }
  if (tick && v.paused) v.play().catch(() => {});
  if (!tick && !v.paused) v.pause();
}

// Edit name and mobile number
const validMobile = m => /^[6-9]\d{9}$/.test(m);
const myMobile = () => user ? user.mobile || '' : load('guestMobile', '');
function fillProfile() {
  $('#ename').value = user?.name || load('guestName', '');
  $('#emobile').value = myMobile();
  $('#phone').textContent = myMobile() ? '📱 ' + myMobile() : '';
}
function saveProfile() {
  const name = val('ename'), mobile = val('emobile');
  if (!name) return fail('Enter your name');
  if (mobile && !validMobile(mobile)) return fail('Enter a 10-digit mobile number');
  if (user) {
    user = { ...user, name, mobile }; save('user', user);
    const users = load('users', {}); users[user.email] = { name, mobile }; save('users', users);
  } else { save('guestName', name); save('guestMobile', mobile); }
  go('profile'); fail('Saved ✅');
}

theme(); user || load('guestName', '') ? welcome() : go('splash');

// Animations: drawn with SVG, moving only while the timer runs
const svg = body => `<svg viewBox="0 0 200 160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4F46E5"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient></defs>
  <circle class="halo" cx="100" cy="80" r="76"/><circle class="halo" cx="100" cy="80" r="58"/>${body}</svg>`;
const person = cls => svg(`<g class="${cls}"><g class="body"><path fill="url(#g)" d="M56 150q0-60 44-60t44 60z"/></g>
  <g class="head"><path class="neck" d="M100 76v16"/><circle class="skin" cx="100" cy="54" r="26"/><path class="hair" d="M73 54q0-32 27-32t27 32q-14-4-20-18-10 16-34 18z"/><path class="face" d="M87 56q4-4 8 0M105 56q4-4 8 0M92 67q8 6 16 0"/></g></g>`);
const figure = (cls, limbs) => svg(`<g class="${cls}"><circle class="skin" cx="100" cy="36" r="16"/><path class="torso" d="M100 62v36"/>${limbs}</g>`);
const drawn = {
  6: () => svg('<path class="wrist skin" d="M80 140v-35l-18-24q-3-12 9-10l14 16V42q6-10 12 0v34V32q6-10 12 0v44V38q6-10 12 0v42V54q6-9 11 0v46q-4 24-18 40z"/>'),
  7: () => figure('sway', '<path class="limb" d="M100 66L76 26M100 66l24-40M100 98l-18 50M100 98l18 50"/>'),
  8: () => svg('<clipPath id="c"><path d="M66 36h68l-9 108H75z"/></clipPath><g clip-path="url(#c)"><rect class="water" x="60" y="60" width="80" height="90"/></g><path class="glass" d="M66 36h68l-9 108H75z"/>'),
  9: () => figure('bob', ['M100 66l-20 30', 'M100 66l20 30', 'M100 98l-16 50', 'M100 98l16 50'].map((d, k) => `<path class="limb swing${k === 1 || k === 2 ? ' back' : ''}" d="${d}"/>`).join(''))
};
const eyes = cls => svg([60, 140].map(x => `<g class="${cls}"><ellipse class="white" cx="${x}" cy="80" rx="32" ry="22"/><circle class="pupil" cx="${x}" cy="80" r="10"/></g>`).join(''));
function animate(n) {
  const box = $('#anim'), i = acts.indexOf(cur);
  const art = [
    () => svg([70, 54, 38].map(r => `<circle class="breathe" cx="100" cy="80" r="${r}"/>`).join('')),
    () => svg('<rect class="line" x="40" y="20" width="120" height="120" rx="8"/><circle class="dot" cx="40" cy="140" r="11"/>'),
    () => person(['tilt', 'nod', 'roll', 'shrug'][n]),
    () => eyes(['far', 'blink', 'shut'][n]),
    () => svg('<path class="moon" d="M110 30a55 55 0 1 0 40 85 45 45 0 0 1-40-85z"/>' +
      [[40, 40], [165, 50], [55, 125], [175, 105]].map((p, k) => `<circle class="star" style="animation-delay:${k * .7}s" cx="${p[0]}" cy="${p[1]}" r="4"/>`).join(''))
  ];
  const id = i + (i === 2 || i === 3 ? '-' + n : '');
  if (box.dataset.id !== id) { box.dataset.id = id; box.innerHTML = art[i] ? art[i]() : i === 5 ? art[0]() : drawn[i](); }
  box.classList.toggle('paused', !tick);
  showVideo(box, i);
}
