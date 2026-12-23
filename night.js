// Sky themes by device time: starry night 7pm-6am, sunrise 6am-11am. Each has its own off button.
(()=>{const root=document.documentElement,mem={};
const off=m=>{try{return localStorage.getItem('fcc-'+m+'-off')==='1'}catch(e){return mem[m]===true}};
const save=(m,v)=>{mem[m]=v;try{localStorage.setItem('fcc-'+m+'-off',v?'1':'0')}catch(e){}};
const mode=()=>{const h=new Date().getHours();return h>=19||h<6?'night':h<11?'morning':null};
const sky=document.createElement('div');sky.className='night-sky';sky.setAttribute('aria-hidden','true');
const rnd=n=>Math.random()*n;
sky.innerHTML='<b class="moon"></b>'+Array.from({length:110},()=>{const s=rnd(1)<.12?3.5:rnd(1.6)+1;return `<i style="left:${rnd(100)}%;top:${rnd(100)}%;width:${s}px;height:${s}px;animation-duration:${2+rnd(4)}s;animation-delay:-${rnd(6)}s"></i>`}).join('')+'<s></s><s></s>';
const dawn=document.createElement('div');dawn.className='morning-sky';dawn.setAttribute('aria-hidden','true');
dawn.innerHTML='<b class="sun"></b><i></i><i></i><i></i><s>︶︶</s><s>︶︶</s><span></span><span></span>';
const btn=document.createElement('button');btn.type='button';btn.className='night-toggle';
const names={night:['moon','night sky'],morning:['sunrise','sunrise']};
function apply(){const m=mode();root.classList.toggle('night',m==='night'&&!off(m));root.classList.toggle('morning',m==='morning'&&!off(m));btn.hidden=!m;if(m){btn.innerHTML=`<x-i n=${names[m][0]}></x-i>${off(m)?'On':'Off'}`;btn.setAttribute('aria-label',`Turn ${off(m)?'on':'off'} ${names[m][1]}`)}}
btn.addEventListener('click',()=>{const m=mode();if(m)save(m,!off(m));apply()});
document.body.append(sky,dawn,btn);apply();setInterval(apply,60000);document.addEventListener('visibilitychange',apply)})();
