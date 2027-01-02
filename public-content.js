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
    if(item.image_url) {
      let eventImages=[];
      try { const parsed=JSON.parse(item.image_url); eventImages=Array.isArray(parsed)?parsed:[item.image_url]; }
      catch { eventImages=[item.image_url]; }
      eventImages.filter(Boolean).forEach((url,index)=>{
        const img=document.createElement('img'); img.src=url; img.alt=(item.title||'College event')+' photo '+(index+1);
        img.loading='lazy'; card.appendChild(img);
      });
    }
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

async function renderInstitutionalSections() {
  const targets=[...document.querySelectorAll('[data-institutional-section]')];
  if(!targets.length) return;
  const {data,error}=await publicDb.from('institutional_content').select('*').eq('is_active',true).order('display_order').order('created_at',{ascending:false});
  targets.forEach(target=>{
    target.replaceChildren();
    if(error){addTextElement(target,'p','Information is temporarily unavailable.');return;}
    const section=target.dataset.institutionalSection;
    const rows=(data||[]).filter(item=>item.section_key===section);
    if(!rows.length){addTextElement(target,'p','No additional information has been published yet.');return;}
    rows.forEach(item=>{
      const card=document.createElement('article');card.className='live-content-card';
      addTextElement(card,'h3',item.title);
      if(item.academic_year)addTextElement(card,'small','Academic Year: '+item.academic_year);
      if(item.content)addTextElement(card,'p',item.content);
      if(item.link_url){const a=document.createElement('a');a.href=item.link_url;a.textContent='Open link';a.target='_blank';a.rel='noopener noreferrer';card.appendChild(a);}
      if(item.attachment_url){
        let attachments=[];
        try { const parsed=JSON.parse(item.attachment_url); attachments=Array.isArray(parsed)?parsed:[item.attachment_url]; } catch { attachments=[item.attachment_url]; }
        attachments.forEach((url,index)=>{
          if(/\.(jpg|jpeg|png|gif|webp)(\?|$)/i.test(url)){
            const img=document.createElement('img'); img.src=url; img.alt=item.title+' photo '+(index+1); img.loading='lazy';
            img.style.width='min(100%,320px)'; img.style.height='auto'; img.style.objectFit='cover'; img.style.margin='8px 8px 0 0'; img.style.borderRadius='8px'; card.appendChild(img);
          } else {
            const a=document.createElement('a'); a.href=url; a.textContent='View / Download attachment '+(attachments.length>1?index+1:''); a.target='_blank'; a.rel='noopener noreferrer'; a.style.display='block'; a.style.marginTop='8px'; card.appendChild(a);
          }
        });
      }
      target.appendChild(card);
    });
  });
}

document.addEventListener('DOMContentLoaded',renderInstitutionalSections);
