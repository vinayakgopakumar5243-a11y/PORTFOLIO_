
(()=>{
const home=document.getElementById('homepage'),pages={'project/pune-metro':document.getElementById('pune-metro-page'),'project/montwin':document.getElementById('montwin-page'),'project/jj-interiors':document.getElementById('jj-interiors-page'),'projects':document.getElementById('projects-page'),'about':document.getElementById('about-page'),'project/krisp':document.getElementById('krisp-page')};
function route(){
 const hash=location.hash.slice(1),page=Object.hasOwn(pages,hash)?pages[hash]:null,returning=home.hidden;
 for(const view of Object.values(pages))view.hidden=view!==page;
 home.hidden=Boolean(page);
 if(page){
   document.title=page.querySelector('h1').textContent+' — Vinayak Gopakumar';
   window.scrollTo({top:0,behavior:'instant'});
   page.querySelector('h1').setAttribute('tabindex','-1');
   page.querySelector('h1').focus({preventScroll:true});
 }else{
   document.title='Vinayak Gopakumar — UI/UX & Graphic Designer';
   requestAnimationFrame(()=>{const target=document.getElementById(['work','contact'].includes(hash)?hash:'hero');if(returning||hash){target.tabIndex=-1;target.focus({preventScroll:true})}if(hash==='contact')document.getElementById('contact').scrollIntoView({behavior:returning||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});else if(hash==='work')document.getElementById('work').scrollIntoView({behavior:returning||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});else if(hash==='home')window.scrollTo({top:0,behavior:'instant'});});
 }
}
window.addEventListener('hashchange',route);route();
})();
