async function bookingRequest(path, data, key) {
  const headers = {'Content-Type':'application/json'};
  if (key) headers.Authorization = 'Bearer ' + key;
  const response = await fetch('/api/' + path,{method:'POST',headers,body:JSON.stringify(data),cache:'no-store'});
  if (!response.headers.get('Content-Type')?.includes('application/json')) {
    throw new Error('Booking service is temporarily unavailable. Please try again.');
  }
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Booking service is temporarily unavailable.');
  return result;
}

const bookingForm = document.querySelector('[data-booking]');
if (bookingForm) {
  const button = bookingForm.querySelector('button[type=submit]');
  const status = document.querySelector('#form-status');
  const error = document.querySelector('#service-error');
  const firstService = bookingForm.querySelector('[name=service]');
  let requestId;
  const calendar = mountCalendar(bookingForm.querySelector('[data-calendar]'), bookingRequest, {
    onSelect: slot => { bookingForm.elements.preferred_date.value = slot?.starts_at || ''; }
  });
  const selected = new URLSearchParams(location.search).get('service');
  for (const input of bookingForm.querySelectorAll('[name=service]')) {
    if (input.value === selected) input.checked = true;
    input.addEventListener('change', () => {
      if (bookingForm.querySelector('[name=service]:checked')) {
        error.hidden = true;
        firstService.removeAttribute('aria-invalid');
      }
    });
  }
  bookingForm.addEventListener('submit',async event => {
    event.preventDefault();
    const data = new FormData(bookingForm);
    const services = data.getAll('service');
    if (!data.get('preferred_date')) {
      status.textContent = 'Choose a day and time first.';
      bookingForm.querySelector('[data-next-month]').focus();
      return;
    }
    if (!services.length) {
      error.hidden = false;
      firstService.setAttribute('aria-invalid','true');
      firstService.focus();
      return;
    }
    const fields = Object.fromEntries(data);
    delete fields.service;
    button.disabled = true;
    status.textContent = 'Saving your request…';
    try {
      requestId ||= crypto.randomUUID();
      const {id} = await bookingRequest('bookings',{...fields,services,id:requestId});
      status.textContent = 'Your request was received and is awaiting approval. ';
      const link = document.createElement('a');
      link.href = '/booking-status/#' + id;
      link.textContent = 'Save this private status link';
      status.append(link);
      bookingForm.reset();
      calendar.clearSelection();
      requestId = undefined;
    } catch (failure) {
      status.textContent = failure.message;
    } finally {
      button.disabled = false;
    }
  });
}

const statusForm = document.querySelector('[data-booking-status]');
if (statusForm) {
  const reference = statusForm.elements.reference;
  const result = document.querySelector('#booking-result');
  const button = statusForm.querySelector('button');
  reference.value = location.hash.slice(1);
  statusForm.addEventListener('submit',async event => {
    event.preventDefault();
    button.disabled = true;
    result.textContent = 'Checking your request…';
    try {
      const row = await bookingRequest('bookings/status',{id:reference.value});
      const messages = {
        pending:'Your appointment request is awaiting approval.',
        approved:'Approved for ' + formatBookingTime(row.starts_at) + ' to ' + formatBookingTime(row.ends_at) + ' (Europe/Dublin).',
        declined:'This appointment request was declined.',
        cancelled:'This appointment has been cancelled.'
      };
      result.textContent = messages[row.status];
    } catch (failure) {
      result.textContent = failure.message;
    } finally {
      button.disabled = false;
    }
  });
  if (reference.value) statusForm.requestSubmit();
}

function formatBookingTime(value) {
  if (!value) return '';
  const [date,time] = value.split('T');
  return date + ' at ' + time;
}

const ownerForm = document.querySelector('[data-owner-login]');
if (ownerForm) {
  const dashboard = document.querySelector('#owner-dashboard');
  const list = document.querySelector('#owner-list');
  const message = document.querySelector('#owner-message');
  const filter = document.querySelector('#owner-filter');
  const previous = document.querySelector('#owner-prev');
  const next = document.querySelector('#owner-next');
  const controls = [previous,next,filter];
  let key = '';
  let offset = 0;
  let more = false;
  let busy = false;
  let ownerCalendar;

  function node(tag,text,parent) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
  }

  function setBusy(value) {
    busy = value;
    for (const control of controls) control.disabled = value;
    if (!value) {
      previous.disabled = offset === 0;
      next.disabled = !more;
    }
  }

  function render(row) {
    const card = node('article','',list);
    card.className = 'owner-card';
    node('h2',row.name + ' · ' + row.make + ' ' + row.model + ' (' + row.year + ')',card);
    node('p',row.email + ' · ' + row.phone,card);
    node('p',JSON.parse(row.services).join(' · '),card);
    node('p','Requested: ' + (row.preferred_date.includes('T') ? formatBookingTime(row.preferred_date) : row.preferred_date),card);
    if (row.notes) node('p',row.notes,card);
    if (row.starts_at) node('p','Appointment: ' + formatBookingTime(row.starts_at) + ' to ' + formatBookingTime(row.ends_at) + ' (Europe/Dublin)',card);
    if (!['approved','pending'].includes(row.status)) return;
    const actions = node('form','',card);
    actions.className = 'owner-actions';
    if (row.status === 'pending') {
      for (const [name,text] of [['start','Start (Europe/Dublin)'],['end','End (Europe/Dublin)']]) {
        const label = node('label',text,actions);
        const input = node('input','',label);
        input.type = 'datetime-local';
        input.name = name;
        input.required = true;
        input.value = name === 'start' && row.preferred_date.includes('T') ? row.preferred_date :
          name === 'end' && row.preferred_end ? row.preferred_end : '';
      }
    }
    const options = row.status === 'pending' ? [['approve','Approve appointment'],['decline','Decline request']] : [['cancel','Cancel appointment']];
    for (const [value,label] of options) {
      const button = node('button',label,actions);
      button.type = 'submit';
      button.value = value;
      button.className = 'button' + (value === 'approve' ? '' : ' ghost');
      button.formNoValidate = value !== 'approve';
    }
    actions.addEventListener('submit',async event => {
      event.preventDefault();
      if (busy) return;
      const action = event.submitter?.value;
      if (!action) return;
      if (action !== 'approve' && !confirm('Confirm: ' + event.submitter.textContent + '?')) return;
      setBusy(true);
      for (const button of actions.querySelectorAll('button')) button.disabled = true;
      try {
        const data = new FormData(actions);
        await bookingRequest('owner/decision',{id:row.id,action,start:data.get('start'),end:data.get('end')},key);
        await refresh('Booking updated.');
        void ownerCalendar?.refresh();
      } catch (failure) {
        message.textContent = failure.message;
      } finally {
        for (const button of actions.querySelectorAll('button')) button.disabled = false;
        setBusy(false);
      }
    });
  }

  async function refresh(success) {
    setBusy(true);
    message.textContent = 'Loading bookings…';
    try {
      let result = await bookingRequest('owner/list',{status:filter.value,offset},key);
      if (!result.bookings.length && offset) {
        offset = 0;
        result = await bookingRequest('owner/list',{status:filter.value,offset},key);
      }
      more = result.more;
      list.replaceChildren();
      for (const row of result.bookings) render(row);
      dashboard.hidden = false;
      ownerForm.hidden = true;
      message.textContent = success || (result.bookings.length ? 'Showing requests ' + (offset+1) + '–' + (offset+result.bookings.length) + '.' : 'No requests in this view.');
      if (success) message.focus();
    } catch (failure) {
      message.textContent = failure.message;
      if (ownerForm.hidden) list.replaceChildren();
    } finally {
      setBusy(false);
    }
  }

  ownerForm.addEventListener('submit',async event => {
    event.preventDefault();
    if (busy) return;
    key = ownerForm.elements.key.value;
    ownerForm.reset();
    await refresh();
    if (ownerForm.hidden) {
      filter.focus();
      ownerCalendar ||= mountCalendar(dashboard.querySelector('[data-calendar]'),bookingRequest,{key:()=>key});
    }
    else {
      key = '';
      ownerForm.elements.key.focus();
    }
  });
  document.querySelector('#owner-lock').addEventListener('click',()=>location.reload());
  filter.addEventListener('change',()=>{offset=0;void refresh();});
  previous.addEventListener('click',()=>{offset=Math.max(0,offset-25);void refresh();});
  next.addEventListener('click',()=>{offset+=25;void refresh();});
}
