// Song search for profiles, using Apple's iTunes Search API (JSONP, as Apple documents for websites).
(()=>{let n=0;
function search(term){return new Promise((ok,fail)=>{const cb='fccSongs'+(++n),s=document.createElement('script');
const done=()=>{clearTimeout(t);s.remove();window[cb]=()=>{}};const t=setTimeout(()=>{done();fail()},8000);
window[cb]=d=>{done();ok(d.results||[])};s.onerror=()=>{done();fail()};
s.src='https://itunes.apple.com/search?media=music&entity=song&limit=6&country=US&term='+encodeURIComponent(term)+'&callback='+cb;document.head.append(s)})}
async function run(form){const q=form.elements.song.value.trim(),out=form.querySelector('.song-results');if(!q){out.textContent='Type a song or artist first.';return}out.textContent='Searching…';
try{const list=await search(q);out.textContent=list.length?'':'No songs found. You can still type it and paste a link.';
for(const r of list){const b=document.createElement('button');b.type='button';b.className='song-hit';const img=document.createElement('img');img.alt='';if(/^https:/.test(r.artworkUrl60))img.src=r.artworkUrl60;const t=document.createElement('span');t.textContent=r.trackName+' – '+r.artistName;b.append(img,t);
b.addEventListener('click',()=>{form.elements.song.value=t.textContent.slice(0,80);const u=String(r.trackViewUrl||'');form.elements.song_url.value=/^https:\/\//.test(u)&&u.length<=300?u:'';out.textContent='Picked ✓ Now tap Save profile.'});out.append(b)}}
catch(e){out.textContent='Search isn’t working right now. You can still paste a link.'}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-songsearch]');if(b)run(b.form)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('#bio-form [name=song]')){e.preventDefault();run(e.target.form)}})})();
