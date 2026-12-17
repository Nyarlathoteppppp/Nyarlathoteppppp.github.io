const root = document.documentElement;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const colours = [...document.querySelectorAll('[data-colour]')];
function theme(name) {
  root.dataset.theme = name;
  colours.forEach(button => button.setAttribute('aria-pressed', button.dataset.colour === name));
  document.dispatchEvent(new Event('themechange'));
  try { localStorage.setItem('screen', name); } catch {}
}
colours.forEach(button => button.onclick = () => theme(button.dataset.colour));
try {
  const saved = localStorage.getItem('screen');
  if (saved) theme(saved);
} catch {}

const clock = new Intl.DateTimeFormat('en-GB', { timeZone:'Australia/Melbourne', timeStyle:'medium' });
const time = document.querySelector('time');
function tick() { time.textContent = clock.format(new Date()); }
tick();
setInterval(tick, 1000);

// A 5x7 LED font. Each integer holds one row of five pixels.
const glyphs = {
  B:[30,17,17,30,17,17,30], O:[14,17,17,17,17,17,14],
  W:[17,17,17,21,21,21,10], E:[31,16,16,30,16,16,31],
  N:[17,25,25,21,19,19,17], X:[17,17,10,4,10,17,17],
  U:[17,17,17,17,17,17,14]
};
const title = document.querySelector('h1');
let lit = '', unlit = '';
[...'BOWEN XU'].forEach((letter, i) => {
  if (letter === ' ') return;
  glyphs[letter].forEach((bits,y) => {
    for(let x=0;x<5;x++) {
      const dot = 'M'+ ((i*6+x)*10) +' '+ y*10 +'h9v9h-9Z';
      if (bits & 16>>x) lit += dot;
      else unlit += dot;
    }
  });
});
title.setAttribute('aria-label',title.textContent);
title.innerHTML = '<svg viewBox="0 0 469 69" aria-hidden="true"><path opacity=".08" d="'+unlit+'"/><path d="'+lit+'"/></svg>';
if (!motion.matches) title.firstChild.animate({clipPath:['inset(-20px 100% -20px -20px)','inset(-20px)']},{duration:580,easing:'steps(47)'});

const input = document.querySelector('input');
const log = document.querySelector('#log');
const commands = {
  help: () => 'whoami   about Bowen\nls       list projects\nspin     turn the Triceratops\ntheme    cycle colours or choose amber, green, ice\ntime     Melbourne time\nclear    clear the screen',
  whoami: () => 'Bowen Xu · Master of Information Technology (AI)\nThe University of Melbourne · @Nyarlathoteppppp',
  time: () => 'Melbourne ' + time.textContent,
  ls() {
    const list = document.createElement('div');
    for (const a of document.querySelectorAll('dt a')) list.append(a.cloneNode(true),'  ');
    return list;
  },
  spin() {
    document.dispatchEvent(new Event('spin'));
    document.querySelector('#about').scrollIntoView();
    input.blur();
    return 'Triceratops rotated 90 degrees.';
  },
  theme(name) {
    const names = colours.map(b => b.dataset.colour);
    if (!name) name = names[(names.indexOf(root.dataset.theme)+1)%names.length];
    if (!names.includes(name)) return 'Choose amber, green or ice.';
    theme(name);
    return name;
  },
  clear() { log.replaceChildren(); }
};
const historyLines = [];
let cursor = 0;
function run(line) {
  if (!line) return;
  historyLines.push(line);
  cursor = historyLines.length;
  const [cmd,arg] = line.toLowerCase().split(/\s+/);
  const prompt = document.createElement('div');
  prompt.textContent = 'guest@bowen:~$ ' + line;
  log.append(prompt);
  const output = Object.hasOwn(commands,cmd) ? commands[cmd](arg) : 'Unknown command. Try help.';
  if (output) log.append(output);
  log.scrollTop = log.scrollHeight;
}
input.form.onsubmit = event => {
  event.preventDefault();
  run(input.value.trim());
  input.value = '';
};
document.querySelectorAll('.shortcuts button').forEach(b => b.onclick = () => run(b.textContent));
document.addEventListener('keydown',event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target !== input) {
    if (event.key === '/') {
      event.preventDefault();
      input.focus({preventScroll:true});
      input.scrollIntoView({block:'center'});
    }
    return;
  }
  if (event.key === 'Escape') input.blur();
  if (['ArrowUp','ArrowDown'].includes(event.key)) {
    event.preventDefault();
    cursor = Math.min(historyLines.length,Math.max(0,cursor+(event.key==='ArrowUp'?-1:1)));
    input.value = historyLines[cursor] || '';
  }
});
