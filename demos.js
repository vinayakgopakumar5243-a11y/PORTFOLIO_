(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(({target,isIntersecting}) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      if (!motion.matches) target.animate?.([{opacity:.65, transform:'translateY(8px)'},{opacity:1, transform:'translateY(0)'}],{duration:310,easing:'ease-out'});
    }));
    document.querySelectorAll('.story,.tile .frame,.case > .pair').forEach(el=>observer.observe(el));
  }

  const farm = document.querySelector('.farm-study');
  if (farm) {
    const toggle = document.querySelector('#phone');
    toggle.hidden=false;
    toggle.onclick=()=>{
      const on=farm.classList.toggle('compact');
      toggle.setAttribute('aria-pressed',String(on));
      toggle.textContent=on?'Use full width':'Preview phone layout';
    };
  }

  const slider=document.querySelector('#finish');
  if (slider) {
    const play=document.querySelector('#play');
    const room=document.querySelector('.room');
    slider.parentElement.hidden=false;
    let frame;
    function update(){
      room.style.setProperty('--reveal',slider.value+'%');
      slider.setAttribute('aria-valuetext',slider.value+'% finished interior');
    }
    function stop(){
      cancelAnimationFrame(frame);
      frame=0;
      play.textContent='Play reveal';
    }
    slider.oninput=()=>{stop();update()};
    play.onclick=()=>{
      if(frame) return stop();
      const start=performance.now();
      play.textContent='Pause';
      function draw(now){
        slider.value=Math.min(100,(now-start)/32);
        update();
        if (+slider.value<100) frame=requestAnimationFrame(draw);
        else stop();
      }
      frame=requestAnimationFrame(draw);
    };
    function preference(){stop();play.hidden=motion.matches}
    preference();
    motion.addEventListener('change',preference);
    update();
  }

  const box=document.querySelector('[data-booking]');
  if(!box) return;
  box.hidden=false;
  document.querySelector(".jump").hidden=false;
  const metro=box.dataset.booking==='metro';
  let step=0, choices={};
  const fields=(label,key,options)=>`<label>${label}<select name="${key}">${options.map(v=>`<option ${choices[key]===v?'selected':''}>${v}</option>`).join('')}</select></label>`;
  function render(focus){
    const trip=choices.route || 'Vanaz → Civil Court';
    const fare=38*Number(choices.people||1);
    const doctor=choices.doctor || 'Dr Meera Shah';
    const slot=[choices.day,choices.time].join(' · ');
    const title=(metro?['Plan your trip','Check your route','Review & pay','Demo ticket ready']:['Choose a doctor','Pick a time','Review your visit','Demo complete'])[step];
    const content=metro?[
      fields('From → To','route',['Vanaz → Civil Court','Civil Court → Vanaz'])+fields('Passengers','people',['1','2','3','4']),
      `<strong>${trip}</strong><div>Platform ${trip.startsWith('Vanaz')?'1':'2'} · Direct train</div><div>Follow the lift signs to the platform.</div><b>Single journey · ₹${fare}</b>`,
      `<strong>${trip}</strong><div>Passengers · ${choices.people}</div><b>Total ₹${fare}</b><div>Simulated payment. No charge.</div>`,
      `<strong>${trip}</strong><div>Passengers · ${choices.people} · ₹${fare}</div><b>Sample only · Invalid for travel</b>`
    ]:[
      fields('Doctor','doctor',['Dr Meera Shah','Dr Arun Roy','Dr Anu Menon'])+ '<div id="specialty" aria-live="polite"></div>'+fields('Visit type','visit',['In clinic','Video call']),
      `<strong>${doctor}</strong>`+fields('Day','day',['Monday','Tuesday','Wednesday'])+fields('Time','time',['9:30 am','11:00 am','3:30 pm']),
      `<strong>${doctor}</strong><div>${choices.visit}</div><b>${slot}</b>`,
      `<strong>${doctor}</strong><div>${choices.visit} · ${slot}</div><b>No real appointment was booked.</b>`
    ];
    const action=(metro?['Find route','Continue to ticket','Simulate payment','Start again']:['See times','Review appointment','Confirm demo visit','Start again'])[step];
    box.innerHTML=`<form class="simulation"><small>${metro?'Pune Metro':'Near Doc'} &nbsp; / &nbsp; Demo 0${step+1} of 04</small><h3 tabindex="-1">${title}</h3>${content[step]}<div class="actions">${step>0 && step<3?'<button type="button">Back</button>':''}<button type="submit">${action}</button></div></form>`;
    const form=box.firstElementChild;
    const doctorField=form.elements.namedItem('doctor');
    if(doctorField){
      const specialty=form.querySelector('#specialty');
      doctorField.setAttribute('aria-describedby','specialty');
      doctorField.onchange=()=>{specialty.textContent=['General medicine','Dermatology','Paediatrics'][doctorField.selectedIndex]};
      doctorField.onchange();
    }
    function move(direction){
      Object.assign(choices,Object.fromEntries(new FormData(form)));
      step=(step+direction)%4;
      if(step===0 && direction===1) choices={};
      render(true);
    }
    form.onsubmit=e=>{e.preventDefault();move(1)};
    const back=form.querySelector('[type=button]');
    if(back) back.onclick=()=>move(-1);
    if(focus){
      form.querySelector('h3').focus({preventScroll:true});
      form.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }
  render(false);
})();
