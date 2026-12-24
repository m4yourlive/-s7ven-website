const r=document.documentElement,B=document.getElementById('th'),T=document.getElementById('tl');
function L(){T.textContent=r.dataset.theme==='light'?'LITE':'DARK'}L();
B.onclick=()=>{r.dataset.theme=r.dataset.theme==='dark'?'light':'dark';L();try{localStorage.setItem('s7ven-theme',r.dataset.theme)}catch(e){}};
const M=document.getElementById('mb'),N=document.getElementById('nl');
M.onclick=()=>N.classList.toggle('open');N.onclick=e=>{if(e.target.tagName==='A')N.classList.remove('open')};
const o=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('v');o.unobserve(x.target)}}),{threshold:.08});
document.querySelectorAll('.rv').forEach(e=>o.observe(e));
