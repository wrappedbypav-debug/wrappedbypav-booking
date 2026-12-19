import {services} from './content.ts';

const zone = 'Europe/Dublin';
const clock = new Intl.DateTimeFormat('sv-SE', {timeZone:zone,dateStyle:'short',timeStyle:'short',hourCycle:'h23'});
const serviceNames = new Set(services.map(service => service.title));
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const headers = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const json = (body,status=200) => Response.json(body,{status,headers});
const error = (message,status=400) => json({error:message},status);
const now = () => clock.format(new Date()).replace(' ','T');
const validDate = date => /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date;
const validSlot = value => /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) && validDate(value.slice(0,10));
const string = (body,key) => typeof body[key] === 'string' ? body[key].trim() : '';

async function readJson(request) {
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let length = 0, text = '';
  try {
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 8192) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value,{stream:true});
    }
    const data = JSON.parse(text+decoder.decode());
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}
async function owner(request,secret) {
  if (!secret || secret.length < 32) return false;
  const token = request.headers.get('Authorization') ?? '';
  if (!token.startsWith('Bearer ') || token.length > 256) return false;
  const encode = new TextEncoder();
  const [presented,expected] = await Promise.all([token.slice(7),secret].map(value=>crypto.subtle.digest('SHA-256',encode.encode(value))));
  const left = new Uint8Array(presented), right = new Uint8Array(expected);
  let difference = 0;
  for (let i=0;i<left.length;i++) difference |= left[i]^right[i];
  return difference === 0;
}
async function create(body,db) {
  const limits = {name:120,email:254,phone:60,make:120,model:120,year:4,notes:1500,preferred_date:16};
  const fields = Object.fromEntries(Object.keys(limits).map(key=>[key,string(body,key)]));
  const {name,email,phone,make,model,year,notes,preferred_date:date} = fields;
  const chosen = Array.isArray(body.services) ? [...new Set(body.services)] : [];
  const id = string(body,'id').toLowerCase();
  if (!uuid.test(id) || Object.entries(limits).some(([key,max])=>fields[key].length>max)) return error('Check the length of your details and try again.');
  if (!name || !make || !model || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g,'').length<5 ||
      !/^\d{4}$/.test(year) || +year<1886 || +year>new Date().getUTCFullYear()+1) return error('Enter valid contact and vehicle details.');
  if (!validSlot(date) || date<=now()) return error('Choose an available appointment time.');
  if (!chosen.length || chosen.length>serviceNames.size || chosen.some(service=>!serviceNames.has(service))) return error('Select at least one valid service.');
  const result = await db.prepare(`INSERT INTO bookings(id,name,email,phone,make,model,year,services,notes,preferred_date)
    SELECT ?,?,?,?,?,?,?,?,?,s.starts_at FROM appointment_slots s
    WHERE s.starts_at=? AND NOT EXISTS (
      SELECT 1 FROM bookings b WHERE b.status='approved' AND b.starts_at<s.ends_at AND b.ends_at>s.starts_at
    ) ON CONFLICT(id) DO NOTHING`).bind(id,name,email,phone,make,model,year,JSON.stringify(chosen),notes,date).run();
  if (!result.meta.changes && !await db.prepare('SELECT id FROM bookings WHERE id=?').bind(id).first()) {
    return error('That time is no longer available. Choose another slot.',409);
  }
  return json({id},201);
}
async function decision(body,db) {
  const id = string(body,'id');
  const action = string(body,'action');
  if (!uuid.test(id)) return error('Invalid request reference.');
  let result;
  if (action === 'approve') {
    const start = string(body,'start'), end = string(body,'end');
    if (!validSlot(start) || !validSlot(end) || start<=now() || end<=start) return error('Choose a future start and an end after it.');
    result = await db.prepare(`UPDATE bookings SET status='approved', starts_at=?, ends_at=?
      WHERE id=? AND status='pending' AND NOT EXISTS (
        SELECT 1 FROM bookings WHERE status='approved' AND starts_at < ? AND ends_at > ?
      )`).bind(start,end,id,end,start).run();
  } else if (action === 'decline' || action === 'cancel') {
    const [next,previous] = action === 'decline' ? ['declined','pending'] : ['cancelled','approved'];
    result = await db.prepare('UPDATE bookings SET status=? WHERE id=? AND status=?').bind(next,id,previous).run();
  } else {
    return error('Unknown booking action.');
  }
  return result.meta.changes ? json({ok:true}) : error('The request changed or the selected time overlaps an approved appointment. Refresh and try again.',409);
}

async function availability(body,db,admin) {
  const month = string(body,'month');
  if (!/^\d{4}-\d{2}$/.test(month) || !validDate(month+'-01')) return error('Choose a valid month.');
  const from = month+'-01T00:00';
  const until = month+'-32T00:00';
  const slots = await db.prepare(`SELECT s.starts_at, s.ends_at FROM appointment_slots s
    WHERE s.starts_at>=? AND s.starts_at<?
    AND (? OR (s.starts_at>? AND NOT EXISTS (
      SELECT 1 FROM bookings b WHERE b.status='approved' AND b.starts_at<s.ends_at AND b.ends_at>s.starts_at
    ))) ORDER BY s.starts_at`).bind(from,until,Number(admin),now()).all();
  if (!admin) return json({slots:slots.results});
  const appointments = await db.prepare(`SELECT name, starts_at, ends_at FROM bookings
    WHERE status='approved' AND starts_at<? AND ends_at>? ORDER BY starts_at`).bind(until,from).all();
  return json({slots:slots.results,appointments:appointments.results});
}

async function changeSlot(body,db) {
  const action = string(body,'action');
  const start = string(body,'start'), end = string(body,'end');
  if (!validSlot(start)) return error('Choose a valid start.');
  if (action === 'remove') {
    await db.prepare('DELETE FROM appointment_slots WHERE starts_at=?').bind(start).run();
    return json({ok:true});
  }
  if (action !== 'publish' || !validSlot(end) || start<=now() || end<=start || start.slice(0,10)!==end.slice(0,10)) {
    return error('Choose future start and end times on the same day.');
  }
  const result = await db.prepare(`INSERT INTO appointment_slots(starts_at,ends_at)
    SELECT ?,? WHERE NOT EXISTS (SELECT 1 FROM appointment_slots WHERE starts_at<? AND ends_at>?)
    AND NOT EXISTS (SELECT 1 FROM bookings WHERE status='approved' AND starts_at<? AND ends_at>?)`)
    .bind(start,end,end,start,end,start).run();
  return result.meta.changes ? json({ok:true}) : error('That time overlaps a published slot or confirmed appointment.',409);
}

export default {
  async fetch(request,env) {
    const {pathname,origin} = new URL(request.url);
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (!env.BOOKINGS || !env.BOOKING_LIMIT) return error('Booking service is temporarily unavailable.',503);
    if (request.method !== 'POST') return error('Method not allowed.',405);
    if (request.headers.get('Origin') && request.headers.get('Origin') !== origin) return error('Request origin is not allowed.',403);
    try {
      const ip = request.headers.get('CF-Connecting-IP') || 'local';
      const admin = pathname.startsWith('/api/owner/');
      if (admin && !await owner(request,env.OWNER_BOOKING_KEY)) {
        if (!(await env.BOOKING_LIMIT.limit({key:'owner:'+ip})).success) return error('Too many attempts. Try again in a minute.',429);
        return error('Enter a valid owner access key.',401);
      }
      if (!admin && !(await env.BOOKING_LIMIT.limit({key:pathname+':'+ip})).success) return error('Too many requests. Try again in a minute.',429);
      const body = await readJson(request);
      if (!body) return error('Send a valid request under 8 KB.');
      if (pathname === '/api/availability' || pathname === '/api/owner/calendar') {
        return await availability(body,env.BOOKINGS,admin);
      }
      if (pathname === '/api/owner/slots') return await changeSlot(body,env.BOOKINGS);
      if (pathname === '/api/bookings') return await create(body,env.BOOKINGS);
      if (pathname === '/api/bookings/status') {
        const id = string(body,'id').toLowerCase();
        if (!uuid.test(id)) return error('Enter a valid booking reference.');
        const row = await env.BOOKINGS.prepare("SELECT status, starts_at, ends_at FROM bookings WHERE id=?").bind(id).first();
        return row ? json(row) : error('Booking request not found.',404);
      }
      if (pathname === '/api/owner/list') {
        const status = string(body,'status');
        if (!['pending','approved','declined','cancelled'].includes(status)) return error('Choose a valid status.');
        const offset = body.offset;
        if (!Number.isSafeInteger(offset) || offset<0 || offset>100000) return error('Invalid page.');
        const {results} = await env.BOOKINGS.prepare('SELECT b.*, s.ends_at AS preferred_end FROM bookings b LEFT JOIN appointment_slots s ON s.starts_at=b.preferred_date WHERE b.status=? ORDER BY b.created_at DESC,b.id DESC LIMIT 26 OFFSET ?').bind(status,offset).all();
        return json({bookings:results.slice(0,25),more:results.length>25});
      }
      if (pathname === '/api/owner/decision') return await decision(body,env.BOOKINGS);
      return error('Route not found.',404);
    } catch {
      return error('Booking service is temporarily unavailable. Please try again.',503);
    }
  }
};

