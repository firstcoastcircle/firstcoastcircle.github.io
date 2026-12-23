// Tap a profile picture or cover photo to see it full size. Tap again (or press Escape) to close.
(()=>{const SEL='img.profile-avatar,.profile-cover,img.post-media';
const urlOf=el=>{if(el.tagName==='IMG')return el.getAttribute('src');const m=[...(el.style.backgroundImage||'').matchAll(/url\(["']?(.*?)["']?\)/g)].pop();return m&&m[1]};
let box;const close=()=>{box?.remove();box=null;document.documentElement.style.overflow=''};
function open(src,label){close();box=document.createElement('div');box.className='viewer';box.setAttribute('role','dialog');box.setAttribute('aria-label',label);
const img=document.createElement('img');img.src=src;img.alt=label;const x=document.createElement('button');x.type='button';x.textContent='✕';x.setAttribute('aria-label','Close photo');
box.append(img,x);box.addEventListener('click',close);document.body.append(box);document.documentElement.style.overflow='hidden';x.focus()}
document.addEventListener('click',e=>{const el=e.target.closest(SEL);if(!el||el.closest('a,label,button,form'))return;const src=urlOf(el);if(src)open(src,el.classList.contains('post-media')?'Post photo':el.tagName==='IMG'?'Profile photo':'Cover photo')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});addEventListener('hashchange',close)})();
