function mountCalendar(root, request, options) {
  const panel = root.querySelector('[data-days]');
  const slotList = root.querySelector('[data-slots]');
  const note = root.querySelector('[data-calendar-note]');
  const label = root.querySelector('[data-month]');
  const previous = root.querySelector('[data-prev-month]');
  const next = root.querySelector('[data-next-month]');
  const publish = root.parentElement.querySelector('[data-publish-slot]');
  const current = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Dublin',dateStyle:'short'}).format(new Date());
  let month = current.slice(0,7);
  let date = '';
  let selected = '';
  let loaded = {slots:[],appointments:[]};
  let revision = 0;
  let changing = false;
  const owner = Boolean(options.key);
  const pretty = (date, format) => new Intl.DateTimeFormat('en-IE',{...format,timeZone:'UTC'}).format(new Date(date+'T00:00Z'));

  function add(parent,tag,text,className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    parent.append(element);
    return element;
  }

  function button(parent,text,className,action) {
    const element = add(parent,'button',text,className);
    element.type = 'button';
    element.addEventListener('click',action);
    return element;
  }

  function dayEntries(day) {
    return loaded.slots.filter(slot=>slot.starts_at.startsWith(day));
  }

  function scheduled(day) {
    return (loaded.appointments || []).filter(slot=>slot.starts_at.slice(0,10)<=day &&
      (slot.ends_at.slice(0,10)>day || (slot.ends_at.startsWith(day) && !slot.ends_at.endsWith('T00:00'))));
  }

  function draw() {
    label.textContent = pretty(month+'-01',{month:'long',year:'numeric'});
    previous.disabled = !owner && month<=current.slice(0,7);
    panel.replaceChildren();
    slotList.replaceChildren();
    for (const name of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']) add(panel,'span',name,'calendar-weekday');
    const [year,index] = month.split('-').map(Number);
    const first = new Date(Date.UTC(year,index-1,1));
    const days = new Date(Date.UTC(year,index,0)).getUTCDate();
    for (let gap=0;gap<(first.getUTCDay()+6)%7;gap++) add(panel,'span','');
    for (let i=1;i<=days;i++) {
      const day = month+'-'+String(i).padStart(2,'0');
      const available = dayEntries(day).length;
      const appointments = scheduled(day).length;
      const item = button(panel,String(i),'calendar-day',()=>{
        date = day;
        if (!owner && !selected.startsWith(day)) clearSelection();
        if (publish) for (const input of publish.querySelectorAll('input')) input.value = day+'T'+(input.value.slice(11)||(input.name==='start'?'09:00':'10:00'));
        draw();
        panel.querySelector('[aria-pressed=true]')?.focus();
      });
      item.setAttribute('aria-label',pretty(day,{weekday:'long',day:'numeric',month:'long'})+
        (available ? ', '+available+' published times' : '')+(appointments ? ', '+appointments+' confirmed' : ''));
      item.setAttribute('aria-pressed',String(day===date));
      if (day===current) item.setAttribute('aria-current','date');
      item.disabled = !owner && !available;
      if (available || appointments) add(item,'span','','calendar-dot').setAttribute('aria-hidden','true');
    }
    if (!date) return;
    add(slotList,'h4',pretty(date,{weekday:'long',month:'long',day:'numeric'}));
    for (const appointment of scheduled(date)) {
      add(slotList,'p',appointment.name+' · '+appointment.starts_at.replace('T',' ')+
        ' to '+appointment.ends_at.replace('T',' '),'calendar-confirmed');
    }
    for (const slot of dayEntries(date)) {
      const time = slot.starts_at.slice(11)+'–'+slot.ends_at.slice(11);
      if (owner) {
        const row = add(slotList,'div','','calendar-slot-row');
        add(row,'span',time+' · Published');
        button(row,'Remove','calendar-chip',async()=>{
          if (changing || !confirm('Remove this time from the public calendar? Existing requests will remain.')) return;
          changing = true;
          try {
            await request('owner/slots',{action:'remove',start:slot.starts_at},options.key());
            await refresh();
          } catch (failure) { note.textContent = failure.message; }
          finally { changing = false; }
        }).setAttribute('aria-label','Remove '+time);
      } else {
        const chip = button(slotList,time,'calendar-chip',()=>{
          selected = slot.starts_at;
          options.onSelect(slot);
          for (const item of slotList.querySelectorAll('button')) item.setAttribute('aria-pressed',String(item===chip));
          note.textContent = 'Selected '+pretty(date,{weekday:'short',day:'numeric',month:'short'})+' at '+slot.starts_at.slice(11)+' (Dublin time).';
        });
        chip.setAttribute('aria-pressed',String(selected===slot.starts_at));
      }
    }
    if (!dayEntries(date).length && !scheduled(date).length) add(slotList,'p','No slots on this day.');
  }

  async function refresh() {
    const attempt = ++revision;
    note.textContent = 'Loading calendar…';
    loaded = {slots:[],appointments:[]};
    draw();
    try {
      const result = await request(owner?'owner/calendar':'availability',{month},options.key?.());
      if (attempt!==revision) return;
      loaded = result;
      draw();
      note.textContent = owner ? 'Select a day to view or publish slots.' :
        loaded.slots.length ? 'Select a marked day to see its times.' : 'No times published this month. Try another month or check back later.';
    } catch (failure) {
      if (attempt===revision) note.textContent = failure.message;
    }
  }

  function clearSelection() {
    selected = '';
    options.onSelect?.(null);
    draw();
  }

  function move(delta) {
    const [year,index] = month.split('-').map(Number);
    month = new Date(Date.UTC(year,index-1+delta,1)).toISOString().slice(0,7);
    date = '';
    clearSelection();
    void refresh();
  }
  previous.addEventListener('click',()=>move(-1));
  next.addEventListener('click',()=>move(1));
  publish?.addEventListener('submit',async event=>{
    event.preventDefault();
    if (changing) return;
    changing = true;
    const submit = publish.querySelector('button');
    submit.disabled = true;
    try {
      const data = Object.fromEntries(new FormData(publish));
      await request('owner/slots',{...data,action:'publish'},options.key());
      date = data.start.slice(0,10);
      month = date.slice(0,7);
      await refresh();
    } catch (failure) { note.textContent = failure.message; }
    finally { changing = false; submit.disabled = false; }
  });
  void refresh();
  return {clearSelection,refresh};
}

