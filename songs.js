// Song search for profiles. The search itself runs in the Supabase "song-search" function.
(()=>{async function search(term){const r=await window.fccSongSearch(term);if(r.error)throw r.error;return r.data.results||[]}
async function run(form){const q=form.elements.song.value.trim(),out=form.querySelector('.song-results');if(!q){out.textContent='Type a song or artist first.';return}out.textContent='Searching…';
try{const list=await search(q);out.textContent=list.length?'':'No songs found. You can still type it and paste a link.';
for(const r of list){const b=document.createElement('button');b.type='button';b.className='song-hit';const img=document.createElement('img');img.alt='';if(/^https:/.test(r.art))img.src=r.art;const t=document.createElement('span');t.textContent=r.title+' – '+r.artist;b.append(img,t);
b.addEventListener('click',()=>{form.elements.song.value=t.textContent.slice(0,80);const u=String(r.url||'');form.elements.song_url.value=/^https:\/\//.test(u)&&u.length<=300?u:'';out.textContent='Picked ✓ Now tap Save profile.'});out.append(b)}}
catch(e){console.warn(e);out.textContent='Search isn’t working right now. You can still paste a link.'}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-songsearch]');if(b)run(b.form)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('#bio-form [name=song]')){e.preventDefault();run(e.target.form)}})})();
