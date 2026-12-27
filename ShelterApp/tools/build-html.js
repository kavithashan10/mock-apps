// Turns app/original.html (the v1 single-file app) into app/index.html with the v2 design.
// All app logic (the inline script) is kept unchanged.
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'..','app');
let s=fs.readFileSync(path.join(dir,'original.html'),'utf8');
const rep=(a,b)=>{const ok=a instanceof RegExp?a.test(s):s.includes(a);if(!ok)throw new Error('missing: '+a);s=s.replace(a,b)};
// 1. head: drop wrapper style + Google Fonts, embedded icons -> files, new stylesheet
rep(/<style>:root\{color-scheme:light;[\s\S]*?<\/style>/,'');
rep(/<link rel="icon"[^>]*>/,'<link rel="icon" type="image/png" href="favicon.png">');
rep(/<link rel="apple-touch-icon"[^>]*>/,'');
rep(/<link rel="stylesheet" href="https:\/\/fonts.googleapis.com[^>]*>/,'<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="polish.css">');
rep(/<style>\n\/\* Layout: a centred home card[\s\S]*?<\/style>/,'');
rep(/<img class="logo" src="data:[^"]*"/,'<img class="logo" src="logo.png"');
rep('<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>','<script src="vendor/qrcode.min.js"></script>');
// 2. splash + app bar before <main>
rep('<main class="wrap">',`<div class="splash" id="splash" aria-hidden="true"><div><img src="logo.png" alt=""><h2>No One Should Be Without Shelter</h2><p>Find shelter · Give help · Keep hope</p></div></div>
<header class="appbar">
  <a class="brandlink" href="#home" aria-label="Home"><img class="mark" src="logo.png" alt=""><span class="name">No One Should Be Without Shelter<small>by Knowledge Knights</small></span></a>
  <span class="sp"></span>
  <a class="sosbtn" href="#need">SOS · Get help now</a>
</header>
<main class="wrap">`);
// 3. group the two "20 more tools" tiles
rep('<a class="bigopt" href="#more">','<div class="homeopts"><a class="bigopt" href="#more">');
rep(/(<a class="bigopt" href="#more2">[\s\S]*?<\/a>)/,'$1</div>');
// 3b. "Why shelter matters" (from the Leadathon deck "No Body Without Shelter")
rep('<div class="sos">',`<section class="why" aria-labelledby="whyT">
    <div class="whyhead"><span class="eyebrow">A public health principle</span><h3 id="whyT">A home is where health begins</h3>
    <p class="note">With a safe, stable place to live, people can keep their medicine, food, work and family close. Without it, small illnesses become emergencies.</p></div>
    <div class="whystats">
      <div><span class="q" data-count="2.8">2.8</span><b>billion</b><small>people face some form of housing inadequacy</small></div>
      <div><span class="q" data-count="1">1</span><b>billion</b><small>live in informal settlements and slums</small></div>
      <div><span class="q" data-count="300">300</span><b>million</b><small>people are homeless worldwide</small></div>
    </div>
    <ol class="whysteps">
      <li><b>Keep people safe tonight</b><span>Emergency beds protect life and health right away.</span></li>
      <li><b>Connect the next step</b><span>Link shelter to healthcare, benefits and trusted support.</span></li>
      <li><b>Build permanent housing</b><span>Stable, affordable homes end the cycle.</span></li>
    </ol>
    <p class="src">Source: UN-Habitat estimates, as cited in “No Body Without Shelter”, Leadathon.</p>
  </section>
  <div class="sos">`);
// 4. enhancement layer (interactivity) after the main script
rep(/<\/body>\s*<\/html>\s*$/i,'<script src="enhance.js"></script>\n</body></html>');
fs.writeFileSync(path.join(dir,'index.html'),s);
console.log('index.html written',s.length,'bytes');
