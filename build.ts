import {cp, mkdir, writeFile} from 'node:fs/promises';
import {business as b, services, projects, comparison, rearTintPrices, training, reviews, faqs} from './content.ts';

const h = (s: string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const nav = [['Home','/'],['Services','/#services'],['Pricing','/pricing/'],['Our Work','/#work'],['Training','/#training'],['About','/#about'],['Contact','/#contact']];
const links = nav.map(([name,url]) => '<a href="'+url+'">'+name+'</a>').join('');
const logo = '<a class="wordmark" href="/" aria-label="'+h(b.name)+' home">'+(b.logo ? '<img src="'+h(b.logo)+'" alt="'+h(b.name)+'">' : h(b.name)+'<i></i>')+'</a>';
const quote = '<a class="button" href="/#contact">Request an appointment <span aria-hidden="true">↗</span></a>';
const img = (src:string, alt = '') => '<img loading="lazy" decoding="async" src="'+h(src)+'" alt="'+h(alt)+'">';
const heading = (label:string,title:string) => '<p class="eyebrow">'+label+'</p><h2>'+title+'</h2>';
const base = b.url.replace(/\/$/,'');
const contact = [[b.email,'mailto:'+b.email,b.email],[b.phone,'tel:'+b.phone,b.phone],[b.instagram,b.instagram,'Instagram'],[b.tiktok,b.tiktok,'TikTok'],[b.whatsapp,b.whatsapp,'WhatsApp']].filter(([value])=>value).map(([,url,label])=>'<a href="'+h(url)+'">'+h(label)+'</a>').join('');
const footer = '<footer><div class="wrap foot"><div>'+logo+'<p>Automotive styling & customisation</p>'+[b.location,b.hours].filter(Boolean).map(s=>'<p>'+h(s)+'</p>').join('')+contact+'</div><nav aria-label="Footer">'+links+'</nav><nav aria-label="Services">'+services.map(s=>'<a href="/services/'+s.id+'/">'+h(s.title)+'</a>').join('')+'</nav></div><div class="wrap legal"><span>© '+new Date().getFullYear()+' '+h(b.name)+'</span><a href="/privacy/">Privacy policy</a><a href="/terms/">Terms & conditions</a></div></footer>';
function document(title:string, description:string, body:string, path:string){
  const pageTitle = title ? title+' | '+b.name : b.name+' | Automotive Styling & Customisation';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">${['/owner/','/booking-status/'].includes(path)?'<meta name="robots" content="noindex">':''}<meta name="viewport" content="width=device-width,initial-scale=1"><title>${h(pageTitle)}</title><meta name="description" content="${h(description)}"><meta property="og:title" content="${h(pageTitle)}"><meta property="og:description" content="${h(description)}"><meta property="og:type" content="website">${base ? '<link rel="canonical" href="'+h(base+path)+'"><meta property="og:url" content="'+h(base+path)+'"><meta property="og:image" content="'+h(base+'/images/hero.jpg')+'">' : ''}<link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/site.css"><script defer src="/site.js"></script><script defer src="/calendar.js"></script><script defer src="/booking.js"></script></head><body><a class="skip" href="#main">Skip to content</a><header><div class="wrap mast">${logo}<button class="menu" aria-expanded="false" aria-controls="primary">Menu <span aria-hidden="true">☰</span></button><nav id="primary" aria-label="Primary">${links}${quote}</nav></div></header><main id="main">${body}</main>${footer}</body></html>`;
}

const serviceCards = services.map(s=>`<article class="service"><a href="/services/${s.id}/">${img(s.image)}<div class="service-copy"><h3>${h(s.title)}</h3><span aria-hidden="true">↗</span></div><p>${h(s.summary)}</p><span class="learn">Learn more<span class="sr"> about ${h(s.title)}</span></span></a></article>`).join('');
const serviceName = (id:string) => services.find(s=>s.id===id)?.title || id;
const filters = services.filter(s=>projects.some(p=>p.services.includes(s.id)));
const gallery = projects.map(p=>`<article class="project" data-services="${h(p.services.join(' '))}"><button type="button" class="view" data-image="${h(p.image)}" aria-label="View ${h(p.title)}">${img(p.image,p.title)}<span aria-hidden="true">↗</span></button><div class="project-caption"><h3>${h(p.title)}</h3><p>${h([p.make,p.model].filter(Boolean).join(' '))}</p><p>${h(p.description)}</p><p class="category">${h(p.services.map(serviceName).join(' · '))}${p.concept?' · Concept image':''}</p></div></article>`).join('');
const fields = [['Full name','name','text','name'],['Email address','email','email','email'],['Phone number','phone','tel','tel'],['Vehicle make','make','text','off'],['Vehicle model','model','text','off'],['Vehicle year','year','number','off']].map(([label,key,type,auto])=>`<label>${label}${key==='preferred_date'?' (Europe/Dublin)':''}<input name="${key}" type="${type}" autocomplete="${auto}" required ${key==='year'?'min="1886" max="'+(new Date().getFullYear()+1)+'" step="1"':'maxlength="120"'}></label>`).join('');
const org = JSON.stringify({'@context':'https://schema.org','@type':'Organization',name:b.name,description:b.description,url:base||undefined,email:b.email||undefined,telephone:b.phone||undefined,sameAs:[b.instagram,b.tiktok,b.whatsapp].filter(Boolean)}).replace(/</g,'\\u003c');

const home = `
<script type="application/ld+json">${org}</script>
<section class="hero"><img class="hero-image" src="/images/hero.jpg" alt="" fetchpriority="high"><div class="wrap hero-inner"><p class="eyebrow">Automotive styling & customisation</p><h1>Your car.<br>Your statement<span>.</span></h1><p class="intro">${h(b.description)}</p><div class="actions">${quote}<a class="button ghost" href="#work">Explore our work <span aria-hidden="true">↗</span></a></div></div><div class="wrap hero-bottom"><a href="#services"><span aria-hidden="true">↓</span> <span>Discover the studio</span></a><span>Concept photography</span></div></section>
<section class="section light" id="services"><div class="wrap"><div class="section-head"><div>${heading('The studio','Make it yours.')}</div><p>From a single detail to a full transformation, find the right finish for your vehicle.</p></div><div class="service-grid">${serviceCards}</div></div></section>
<section class="section" id="work"><div class="wrap"><div class="section-head"><div>${heading('Before & after','See the difference.')}</div><p>Drag the divider or use the arrow keys to compare finishes.</p></div><figure><div class="comparison">${img(comparison.after,'After finish')}${img(comparison.before,'Before finish')}<span class="before">Before</span><span class="after">After</span><div class="divider" aria-hidden="true"><span>‹ ›</span></div><input type="range" min="0" max="100" value="50" aria-label="Percentage of before image visible"></div><figcaption>${h(comparison.caption)}</figcaption></figure>
<div class="gallery-head">${heading('Portfolio','Our work.')}${projects.some(p=>p.concept)?'<p>Concept imagery is labelled throughout the gallery.</p>':''}</div>
${projects.length?`<div class="filters" aria-label="Filter projects"><button data-filter="all" aria-pressed="true">All</button>${filters.map(s=>'<button data-filter="'+s.id+'" aria-pressed="false">'+h(s.title)+'</button>').join('')}</div><div class="project-grid">${gallery}</div><dialog aria-labelledby="viewer-title"><div class="viewer-bar"><h3 id="viewer-title"></h3><button data-close aria-label="Close image viewer">✕</button></div><img class="viewer-image" alt=""><p class="viewer-description"></p><div class="viewer-controls"><button data-prev aria-label="Previous image">←</button><button data-next aria-label="Next image">→</button></div></dialog>`:'<p>Portfolio photography will appear here when available.</p>'}
</div></section>
<section class="section light" id="about"><div class="wrap split"><div>${heading('About wrappedbypav','It’s in the details.')}<p class="body-copy">We bring a passion for automotive styling to the details you see and feel every day. We start with the car, the finish you want and how you use it, then discuss the work that will bring it together.</p></div><div class="principles"><p>Attention to detail</p><p>Quality craftsmanship</p><p>Personalised service</p><p>A professional finish</p></div></div></section>
<section class="section training" id="training"><img class="contour" src="/contour.svg" alt="" loading="lazy"><div class="wrap split"><div>${heading('Training · Coming soon','Learn in the studio.')}<p class="body-copy">Register your interest in future hands-on automotive styling training.</p>${b.email?'<a class="button" href="mailto:'+h(b.email)+'?subject=Training%20interest">Contact us about training ↗</a>':''}</div><div class="principles">${training.map(t=>'<p>'+h(t)+'</p>').join('')}</div></div></section>
${reviews.length?`<section class="section light"><div class="wrap">${heading('Customer reviews','From our customers.')}${reviews.map(r=>'<blockquote><p>'+h(r.quote)+'</p><cite>'+h(r.name)+'</cite></blockquote>').join('')}</div></section>`:''}
<section class="section light" id="faq"><div class="wrap split"><div>${heading('FAQs','Good to know.')}</div><div>${faqs.map(([q,a])=>'<details><summary>'+h(q)+'</summary><p>'+h(a)+'</p></details>').join('')}</div></div></section>
<section class="section" id="contact"><div class="wrap split"><div>${heading('Appointments','Request a booking.')}<p class="body-copy">Tell us what you drive and what you’d like to change.</p>${contact}<p class="muted">Pick an available time to request it. Your appointment is confirmed after the studio approves it. Times are shown in Dublin time.</p><p><a href="/booking-status/">Check an existing request ↗</a></p></div><form method="post" data-booking><div class="availability-panel" data-calendar><div class="calendar-heading"><h3>Choose a day</h3><div class="calendar-nav"><button type="button" data-prev-month aria-label="Previous month">‹</button><button type="button" data-next-month aria-label="Next month">›</button></div></div><p data-month class="calendar-month" aria-live="polite"></p><div class="calendar-grid" data-days aria-label="Calendar days"></div><p data-calendar-note class="calendar-note" role="status"></p><div class="calendar-slots" data-slots></div></div><input type="hidden" name="preferred_date"><div class="fields">${fields}</div><fieldset><legend>Services you’re interested in</legend><div class="choices">${services.map(s=>'<label><input type="checkbox" name="service" aria-describedby="service-error" value="'+h(s.title)+'">'+h(s.title)+'</label>').join('')}</div><p class="error" id="service-error" hidden>Select at least one service.</p></fieldset><label>Additional information<textarea name="notes" rows="4" maxlength="1500"></textarea></label><p class="muted"><a href="/privacy/">How enquiry details are handled</a></p><button class="button" type="submit">Send appointment request <span aria-hidden="true">↗</span></button><p role="status" id="form-status"></p><noscript>Enable JavaScript to request an appointment. You can also contact the studio using the business email.</noscript></form></div></section>`;

const euros = new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const tintTable = '<table class="price-table"><caption>Rear-section window tinting</caption><thead><tr><th scope="col">Vehicle type</th><th scope="col">Standard</th><th scope="col">Ceramic</th></tr></thead><tbody>'+rearTintPrices.map(row=>'<tr><th scope="row">'+h(row.vehicles)+'</th><td>'+euros.format(row.standard)+'</td><td>'+euros.format(row.ceramic)+'</td></tr>').join('')+'</tbody></table>';
const tintBooking = '<a class="button" href="/?service=Window%20Tinting#contact">Request a tint appointment ↗</a>';

const pages = new Map<string,string>([['/',document('',b.description,home,'/')]]);
function article(path:string,title:string,description:string,body:string){
  pages.set(path,document(title,description,`<section class="section wrap detail"><a class="back" href="/#services">← Back to services</a><h1>${h(title)}</h1>${body}</section>`,path));
}
for(const s of services) article('/services/'+s.id+'/',s.title,s.summary,`<p class="intro">${h(s.summary)}</p><figure>${img(s.image,s.title+' illustration')}<figcaption>Concept photography</figcaption></figure><p class="body-copy">${h(s.detail)}</p>${s.id==='window-tinting'?'<p class="price-link"><a href="/pricing/">View window tint pricing ↗</a></p>':''}${s.price?'<p>'+h(s.price)+'</p>':''}<a class="button" href="/?service=${encodeURIComponent(s.title)}#contact">Enquire about this service ↗</a>`);
article('/privacy/','Privacy policy','How the website handles enquiry information.','<p>When you request an appointment, the studio receives your contact details, vehicle information, preferred date and notes. These are stored on Cloudflare to review, schedule and manage your request. The private status link shows your booking status and confirmed times. Keep it private. Contact the studio using the business email in the footer for questions about your information.</p><p>The hosting provider may process technical request data to deliver the site.</p>');
article('/terms/','Terms & conditions','Website information and enquiries.','<p>Website descriptions are general information. A booking request is pending until the studio approves it. Your private status page shows whether it has been approved and the confirmed appointment time. Pricing and any service terms are agreed separately.</p>');

pages.set('/pricing/',document('Pricing','Rear-section window tint prices for standard and ceramic film.',`
<section class="pricing-hero">
  <div class="wrap pricing-hero-grid">
    <div class="pricing-hero-copy">
      <p class="eyebrow">Window tint pricing</p>
      <h1>A cleaner<br>finish<span>.</span></h1>
      <p class="intro">Compare standard and ceramic rear-section tint, priced by vehicle type.</p>
      <a class="pricing-jump" href="#tint-rates">See tint prices <span aria-hidden="true">↓</span></a>
    </div>
    <div class="pricing-hero-photo"><img src="/images/window-tinting.jpg" alt="Concept photograph showing dark rear side windows on a grey car" fetchpriority="high" width="512" height="341"></div>
  </div>
</section>
<section class="pricing-rates light" id="tint-rates">
  <div class="wrap pricing-rates-grid">
    <div class="pricing-rates-copy"><p class="eyebrow">Rear section</p><h2>Find your fit.</h2><p>Choose your vehicle type to compare film prices.</p></div>
    ${tintTable}
    <aside class="pricing-next"><div><h3>Need a different quote?</h3><p>For Teslas, front-section or full-car tinting, and vehicle-specific pricing, contact us for a quote.</p>${b.email?'<a class="pricing-email" href="mailto:'+h(b.email)+'">'+h(b.email)+'</a>':''}</div>${tintBooking}</aside>
  </div>
</section>`,'/pricing/'));
pages.set('/booking-status/',document('Booking status','Check your appointment request.',
  '<section class="section wrap detail"><h1>Booking status.</h1><p>Use the private reference from your request to see the latest update.</p><form method="post" class="booking-status-form" data-booking-status><label>Booking reference<input name="reference" required maxlength="36" autocomplete="off"></label><button class="button">Check status ↗</button></form><p id="booking-result" role="status"></p></section>','/booking-status/'));
pages.set('/owner/',document('Booking dashboard','Owner booking dashboard.',
  '<section class="section wrap detail"><h1>Booking dashboard.</h1><form method="post" class="booking-status-form" data-owner-login><label>Owner access key<input name="key" type="password" minlength="32" maxlength="249" required autocomplete="off"></label><button class="button">Unlock bookings</button></form><p id="owner-message" role="status" tabindex="-1"></p><div id="owner-dashboard" hidden><div class="owner-tools"><label>Booking status<select id="owner-filter"><option value="pending">Pending</option><option value="approved">Approved</option><option value="declined">Declined</option><option value="cancelled">Cancelled</option></select></label><div><button class="button ghost" id="owner-lock">Lock dashboard</button></div></div><section class="owner-schedule" aria-label="Availability calendar"><div class="availability-panel" data-calendar><div class="calendar-heading"><h3>Availability calendar</h3><div class="calendar-nav"><button type="button" data-prev-month aria-label="Previous month">‹</button><button type="button" data-next-month aria-label="Next month">›</button></div></div><p data-month class="calendar-month" aria-live="polite"></p><div class="calendar-grid" data-days aria-label="Calendar days"></div><p data-calendar-note class="calendar-note" role="status"></p><div class="calendar-slots" data-slots></div></div><form class="publish-slot" data-publish-slot><label>Start (Dublin time)<input type="datetime-local" name="start" required></label><label>End (Dublin time)<input type="datetime-local" name="end" required></label><button class="button" type="submit">Publish slot</button></form></section><h2 class="owner-queue-heading">Booking requests</h2><div id="owner-list"></div><div class="owner-tools"><button class="button ghost" id="owner-prev">Previous page</button><button class="button ghost" id="owner-next">Next page</button></div></div></section>','/owner/'));
const notFound = document('Page not found','The requested page could not be found.','<section class="section wrap detail"><h1>Page not found.</h1><a class="button" href="/">Return home ↗</a></section>','/404.html');

await mkdir('dist',{recursive:true});
await cp('public','dist',{recursive:true});
for(const [path,html] of pages){
  const folder='dist'+path;
  await mkdir(folder,{recursive:true});
  await writeFile(folder+'index.html',html);
}
await writeFile('dist/404.html',notFound);
await writeFile('dist/robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\n'+(base?'Sitemap: '+base+'/sitemap.xml\n':''));
await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+(base?[...pages.keys()].filter(path=>!['/owner/','/booking-status/'].includes(path)).map(path=>'<url><loc>'+h(base+path)+'</loc></url>').join(''):'')+'</urlset>');
console.log('Exported '+pages.size+' pages to dist/.');






