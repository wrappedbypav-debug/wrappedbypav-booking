export const business = {
  name: 'wrappedbypav',
  description: 'Premium vehicle wrapping, tinting and bespoke automotive styling. Built around your vision.',
  url: 'https://codex.wrappedbypav.workers.dev', email: 'wrappedbypav@gmail.com', phone: '', location: '', hours: '', logo: '',
  instagram: '', tiktok: '', whatsapp: '',
};

export const services = [
  ['window-tinting','Window Tinting','A cleaner profile with a tint shade chosen around your vehicle and how you use it.','Tell us which windows you want tinted and the look you have in mind. We’ll discuss film options and applicable visibility requirements.'],
  ['vehicle-wrapping','Vehicle Wrapping','Change the colour, texture or finish of your car with vinyl.','From individual panels to a full colour change, the scope depends on the finish you choose and the condition of the existing paint.'],
  ['paint-correction','Paint Correction & Buffing','Refine your paintwork and bring back depth and clarity.','Paint condition determines which marks can be safely improved. Share photos in good daylight so we can discuss the right approach.'],
  ['dechroming','Dechroming','Give bright trim a quieter finish with carefully placed vinyl.','Window surrounds, grille accents and other exterior trims can be considered individually or as part of a coordinated package.'],
  ['taillight-tinting','Taillight Tinting','Introduce a smoked finish that complements the rest of the car.','We’ll discuss the appearance you want and whether a finish is appropriate for the vehicle and its intended use.'],
  ['interior-retrimming','Interior Retrimming','Make the cabin your own through materials, stitching and detail.','Show us the interior areas you want to update and share any material or colour references you have.'],
  ['starlight-headliners','Starlight Headliners','Add a subtle field of light across your headliner.','Discuss the layout and effect you want. Suitability and installation scope depend on the headliner and vehicle.'],
  ['custom-styling','Custom Automotive Styling','Bring several details together in a cohesive styling project.','Start with photos of the vehicle and the details you want to change. We’ll discuss how the finishes work together.'],
  ['bespoke','Bespoke Projects','Have a project that doesn’t fit a standard service? Let’s talk.','Send your idea, examples of the finish you like and any timing constraints so we can discuss the scope.'],
].map(([id,title,summary,detail]) => ({id,title,summary,detail,image:'/images/'+id+'.jpg',price:''}));

export interface Project {
  title: string; make: string; model: string; services: string[];
  description: string; image: string; concept: boolean;
}
export const projects: Project[] = [
  {title:'Satin olive',make:'',model:'',services:['vehicle-wrapping'],description:'A muted olive finish with dark exterior accents.',image:'/images/vehicle-wrapping.jpg',concept:true},
  {title:'Smoked rear lights',make:'',model:'',services:['taillight-tinting'],description:'Darkened lenses against a graphite exterior.',image:'/images/taillight-tinting.jpg',concept:true},
  {title:'Contrast stitching',make:'',model:'',services:['interior-retrimming'],description:'A black cabin with restrained red stitching.',image:'/images/interior-retrimming.jpg',concept:true},
];
export const comparison = {before:'/images/before.jpg',after:'/images/after.jpg',caption:'Concept preview · Satin finish study'};
export const training = ['1-to-1 Training','Group Training','Hands-on Workshops'];
export const reviews: {quote:string; name:string}[] = [];
export const faqs = [
  ['What should I include when asking for a quote?','Share the make, model, year, the services you’re considering and any references for the finish.'],
  ['Can I combine several services?','Yes. Select all the services you’re considering and describe the overall look you want.'],
  ['How should I prepare my car?','Let us know about existing films, repairs or coatings. We can confirm any preparation when discussing your appointment.'],
  ['How should I care for the finish?','Aftercare depends on the materials and service. Ask for the care instructions for your specific finish.'],
  ['Does an enquiry reserve an appointment?','An enquiry starts the conversation. The appointment is arranged separately once the scope and availability are confirmed.'],
];




export const rearTintPrices = [
  { vehicles: 'Hatchbacks and coupes', standard: 150, ceramic: 180 },
  { vehicles: 'Sedans and estates', standard: 180, ceramic: 210 },
  { vehicles: 'Jeeps and SUVs', standard: 220, ceramic: 250 },
];
