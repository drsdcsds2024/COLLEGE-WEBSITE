const PUBLIC_SUPABASE_URL = "https://xbucoudvkjeuopqouukj.supabase.co";
const PUBLIC_SUPABASE_KEY = "sb_publishable_TIp4_cdbLq9PygC7Yb5V1w_ttLh8pzW";
const publicDb = window.supabase.createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_KEY);
const safeText = (value) => String(value ?? '');
function addTextElement(parent, tag, value) {
  const el=document.createElement(tag); el.textContent=safeText(value); parent.appendChild(el); return el;
}
async function renderNotices() {
  const target=document.getElementById('liveNotices'); if(!target) return;
  const {data,error}=await publicDb.from('notices').select('*').eq('is_active',true).order('notice_date',{ascending:false});
  target.innerHTML='';
  if(error || !data?.length) { addTextElement(target,'li',error?'Notices are temporarily unavailable.':'No notices published yet.'); return; }
  data.forEach(item=>{
    const li=document.createElement('li'); addTextElement(li,'strong',item.title);
    if(item.description) addTextElement(li,'p',item.description);
    addTextElement(li,'small',item.notice_date||'');
    if(item.attachment_url) { const a=document.createElement('a'); a.href=item.attachment_url; a.target='_blank'; a.rel='noopener'; a.textContent=' View / Download'; li.appendChild(a); }
    target.appendChild(li);
  });
}
async function renderEvents() {
  const target=document.getElementById('liveEvents'); if(!target) return;
  const {data,error}=await publicDb.from('events').select('*').eq('is_active',true).order('event_date',{ascending:false});
  target.innerHTML='';
  if(error || !data?.length) { addTextElement(target,'p',error?'Events are temporarily unavailable.':'No events published yet.'); return; }
  data.forEach(item=>{
    const card=document.createElement('article'); card.className='live-content-card';
    if(item.image_url) { const img=document.createElement('img'); img.src=item.image_url; img.alt=item.title||'College event'; card.appendChild(img); }
    addTextElement(card,'h3',item.title); if(item.event_date) addTextElement(card,'p',item.event_date);
    if(item.location) addTextElement(card,'p','Venue: '+item.location);
    if(item.description) addTextElement(card,'p',item.description);
    target.appendChild(card);
  });
}
async function renderFaculty() {
  const target=document.getElementById('liveFaculty'); if(!target) return;
  const {data,error}=await publicDb.from('faculty').select('*').eq('is_active',true).order('display_order').order('name');
  target.innerHTML='';
  if(error || !data?.length) { addTextElement(target,'p',error?'Faculty details are temporarily unavailable.':'Faculty details will be published soon.'); return; }
  data.forEach(item=>{
    const card=document.createElement('article'); card.className='live-content-card';
    if(item.photo_url) { const img=document.createElement('img'); img.src=item.photo_url; img.alt=item.name; card.appendChild(img); }
    addTextElement(card,'h3',item.name); if(item.designation) addTextElement(card,'p',item.designation);
    if(item.department) addTextElement(card,'p',item.department); if(item.qualification) addTextElement(card,'p',item.qualification);
    target.appendChild(card);
  });
}
async function renderGallery() {
  const target=document.getElementById('liveGallery'); if(!target) return;
  const {data,error}=await publicDb.from('gallery').select('*').eq('is_active',true).order('display_order');
  target.innerHTML='';
  if(error || !data?.length) { addTextElement(target,'p',error?'Gallery is temporarily unavailable.':'Photos will be added soon.'); return; }
  data.forEach(item=>{
    const card=document.createElement('figure'); card.className='live-gallery-item';
    const img=document.createElement('img'); img.src=item.image_url; img.alt=item.title||'College gallery photo'; card.appendChild(img);
    if(item.title) addTextElement(card,'figcaption',item.title);
    target.appendChild(card);
  });
}
document.addEventListener('DOMContentLoaded',()=>{renderNotices();renderEvents();renderFaculty();renderGallery();});
