const SUPABASE_URL = "https://xbucoudvkjeuopqouukj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_TIp4_cdbLq9PygC7Yb5V1w_ttLh8pzW";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const $ = (id) => document.getElementById(id);
const loginPanel = $('loginPanel'), managerPanel = $('managerPanel');

function message(id, text, good=false) {
  const el=$(id); el.textContent=text; el.style.color=good?'#167044':'#a12a2a';
}
function clearCommitteeForm() {
  $('committeeForm').reset(); $('recordId').value=''; $('displayOrder').value='0';
  $('isActive').checked=true; $('saveBtn').textContent='Save Member';
}
async function verifyAdmin(user) {
  const {data,error}=await supabaseClient.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
  if(error || !data) { await supabaseClient.auth.signOut(); throw new Error(error?.message || 'या Email ला Admin Permission नाही.'); }
}
async function showManager(user) {
  try {
    await verifyAdmin(user);
    loginPanel.hidden=true; managerPanel.hidden=false;
    await loadCommittees();
    await openContentSection('events');
  } catch(e) { message('loginMessage',e.message); }
}
async function loadCommittees() {
  const {data,error}=await supabaseClient.from('committees').select('*').order('committee_name').order('display_order');
  if(error) { message('managerMessage',error.message); return; }
  const tbody=$('committeeRows'); tbody.innerHTML='';
  if(!data?.length) { tbody.innerHTML='<tr><td colspan="7">No committee members added yet.</td></tr>'; return; }
  data.forEach(row=>{
    const tr=document.createElement('tr');
    [row.committee_name,row.member_name,row.designation||'',row.role||'',row.academic_year||'',row.is_active?'Active':'Hidden'].forEach(v=>{
      const td=document.createElement('td'); td.textContent=v; tr.appendChild(td);
    });
    const td=document.createElement('td');
    const edit=document.createElement('button'); edit.type='button'; edit.className='row-btn'; edit.textContent='Edit';
    edit.onclick=()=>{
      $('recordId').value=row.id; $('committeeName').value=row.committee_name;
      $('memberName').value=row.member_name; $('designation').value=row.designation||'';
      $('role').value=row.role||''; $('academicYear').value=row.academic_year||'';
      $('displayOrder').value=row.display_order??0; $('isActive').checked=!!row.is_active;
      $('saveBtn').textContent='Update Member'; window.scrollTo({top:0,behavior:'smooth'});
    };
    const del=document.createElement('button'); del.type='button'; del.className='row-btn secondary'; del.textContent='Delete';
    del.onclick=async()=>{
      if(!confirm('हा सदस्य Delete करायचा आहे का?')) return;
      const {error}=await supabaseClient.from('committees').delete().eq('id',row.id);
      if(error) message('managerMessage',error.message); else { message('managerMessage','Member deleted.',true); await loadCommittees(); }
    };
    td.append(edit,del); tr.appendChild(td); tbody.appendChild(tr);
  });
}
$('loginForm').addEventListener('submit',async e=>{
  e.preventDefault(); message('loginMessage','Signing in…',true);
  const {data,error}=await supabaseClient.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});
  if(error) { message('loginMessage',error.message); return; } await showManager(data.user);
});
$('committeeForm').addEventListener('submit',async e=>{
  e.preventDefault(); const id=$('recordId').value;
  const row={committee_name:$('committeeName').value.trim(),member_name:$('memberName').value.trim(),
    designation:$('designation').value.trim(),role:$('role').value.trim(),academic_year:$('academicYear').value.trim(),
    display_order:Number($('displayOrder').value)||0,is_active:$('isActive').checked};
  const result=id?await supabaseClient.from('committees').update(row).eq('id',id):await supabaseClient.from('committees').insert(row);
  if(result.error) { message('managerMessage',result.error.message); return; }
  message('managerMessage',id?'Member updated successfully.':'Member added successfully.',true);
  clearCommitteeForm(); await loadCommittees();
});
$('clearBtn').addEventListener('click',clearCommitteeForm);
$('logoutBtn').addEventListener('click',async()=>{
  await supabaseClient.auth.signOut(); managerPanel.hidden=true; loginPanel.hidden=false; clearCommitteeForm();
});

const contentTypes = {
  events: {table:'events',title:'Events',fields:[
    {key:'title',label:'Event Title',required:true},{key:'description',label:'Description',type:'textarea'},
    {key:'event_date',label:'Event Date',type:'date'},{key:'location',label:'Venue / Location'},
    {key:'image_url',label:'Event Photos (select up to 5)',type:'file',accept:'image/*',multiple:true,maxFiles:5}
  ],columns:[['title','Title'],['event_date','Date'],['location','Location']]},
  faculty: {table:'faculty',title:'Staff / Faculty',fields:[
    {key:'name',label:'Staff Name',required:true},{key:'designation',label:'Designation'},
    {key:'department',label:'Department'},{key:'qualification',label:'Qualification'},
    {key:'photo_url',label:'Photo',type:'file',accept:'image/*'},{key:'display_order',label:'Display Order',type:'number'}
  ],columns:[['name','Name'],['designation','Designation'],['department','Department']]},
  notices: {table:'notices',title:'Notices',fields:[
    {key:'title',label:'Notice Title',required:true},{key:'description',label:'Notice Details',type:'textarea'},
    {key:'notice_date',label:'Notice Date',type:'date'},{key:'attachment_url',label:'Notice PDF / File',type:'file',accept:'.pdf,.doc,.docx,.jpg,.jpeg,.png'}
  ],columns:[['title','Title'],['notice_date','Date']]},
  gallery: {table:'gallery',title:'Gallery',fields:[
    {key:'title',label:'Photo Title'},{key:'description',label:'Description'},
    {key:'image_url',label:'Photos (select up to 5)',type:'file',accept:'image/*',required:true,multiple:true,maxFiles:5},{key:'display_order',label:'Display Order',type:'number'}
  ],columns:[['title','Title'],['display_order','Display Order']]},
  institutional: {table:'institutional_content',title:'Institutional Information',fields:[
    {key:'section_key',label:'Information Section',type:'select',required:true,options:[
      ['courses','Courses / Programmes'],['admissions','Admissions / Eligibility / Fees'],['research','Research / Projects / Publications'],
      ['faculty','Faculty / Subject-wise Teachers'],['facilities','Student Facilities'],['scholarships','Scholarships'],
      ['rti','Right to Information (RTI)'],['ebooks','Syllabus E-Books / Downloads'],['government-links','Government / University Links'],
      ['careers','Career / Internship / Campus Placement'],['vision-mission','Vision / Mission'],['achievements','Achievements']
    ]},
    {key:'title',label:'Title / Item Name',required:true},{key:'content',label:'Details / Description',type:'textarea'},
    {key:'academic_year',label:'Academic Year (if applicable)'},{key:'link_url',label:'Website Link (optional)'},
    {key:'attachment_url',label:'PDF / Document / Images (up to 10 files)',type:'file',accept:'.pdf,.doc,.docx,.jpg,.jpeg,.png',multiple:true},
    {key:'display_order',label:'Display Order',type:'number'}
  ],columns:[['section_key','Section'],['title','Title'],['academic_year','Academic Year']]}
};
let activeContentType='events';
function makeField(field) {
  const wrap=document.createElement('label'); wrap.textContent=field.label;
  const input=document.createElement(field.type==='textarea'?'textarea':field.type==='select'?'select':'input');
  input.id='field_'+field.key; input.dataset.key=field.key;
  if(field.type==='select') {
    (field.options||[]).forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;input.appendChild(option);});
  } else input.type=field.type==='date'?'date':field.type==='number'?'number':field.type==='file'?'file':'text';
  if(field.accept) input.accept=field.accept;
  if(field.multiple) input.multiple=true;
  if(field.maxFiles) input.dataset.maxFiles=String(field.maxFiles);
  if(field.required) input.required=true;
  if(field.type==='textarea') { input.rows=4; input.style.width='100%'; input.style.padding='10px'; }
  wrap.appendChild(input); return wrap;
}
async function openContentSection(type) {
  activeContentType=type;
  $('committeeSection').hidden=type!=='committees';
  $('contentSection').hidden=type==='committees';
  document.querySelectorAll('.tab-btn').forEach(btn=>btn.classList.toggle('active',btn.dataset.section===type));
  if(type==='committees') return;
  const config=contentTypes[type]; $('contentHeading').textContent='Manage '+config.title;
  const fields=$('contentFields'); fields.innerHTML='';
  config.fields.forEach(field=>fields.appendChild(makeField(field)));
  $('contentTableHead').innerHTML='<tr>'+config.columns.map(c=>'<th>'+c[1]+'</th>').join('')+'<th>Status</th><th>Actions</th></tr>';
  clearContentForm(); await loadContentRows();
}
function clearContentForm() {
  $('contentForm').reset(); $('contentRecordId').value=''; $('contentActive').checked=true;
  $('contentSaveBtn').textContent='Save '+(contentTypes[activeContentType]?.title||'');
}
async function uploadContentFile(file,table) {
  const safeName=file.name.toLowerCase().replace(/[^a-z0-9._-]/g,'-');
  const path=table+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'-'+safeName;
  const {error}=await supabaseClient.storage.from('college-media').upload(path,file,{upsert:false});
  if(error) throw error;
  const {data}=supabaseClient.storage.from('college-media').getPublicUrl(path);
  return data.publicUrl;
}
async function loadContentRows() {
  const config=contentTypes[activeContentType];
  const {data,error}=await supabaseClient.from(config.table).select('*').order('created_at',{ascending:false});
  if(error) { message('contentMessage',error.message); return; }
  const tbody=$('contentRows'); tbody.innerHTML='';
  if(!data?.length) { tbody.innerHTML='<tr><td colspan="'+(config.columns.length+2)+'">No '+config.title.toLowerCase()+' added yet.</td></tr>'; return; }
  data.forEach(row=>{
    const tr=document.createElement('tr');
    config.columns.forEach(([key])=>{const td=document.createElement('td');td.textContent=row[key]??'';tr.appendChild(td);});
    const status=document.createElement('td');status.textContent=row.is_active?'Active':'Hidden';tr.appendChild(status);
    const actions=document.createElement('td');
    const edit=document.createElement('button');edit.type='button';edit.className='row-btn';edit.textContent='Edit';
    edit.onclick=()=>editContentRow(row);
    const del=document.createElement('button');del.type='button';del.className='row-btn secondary';del.textContent='Delete';
    del.onclick=async()=>{
      if(!confirm('हा record Delete करायचा आहे का?')) return;
      const {error}=await supabaseClient.from(config.table).delete().eq('id',row.id);
      if(error) message('contentMessage',error.message); else {message('contentMessage','Deleted successfully.',true);await loadContentRows();}
    };
    actions.append(edit,del);tr.appendChild(actions);tbody.appendChild(tr);
  });
}
function editContentRow(row) {
  $('contentRecordId').value=row.id; $('contentActive').checked=!!row.is_active;
  contentTypes[activeContentType].fields.forEach(field=>{
    const input=$('field_'+field.key); if(input && field.type!=='file') input.value=row[field.key]??'';
  });
  $('contentSaveBtn').textContent='Update '+contentTypes[activeContentType].title;
  window.scrollTo({top:0,behavior:'smooth'});
}
$('contentForm').addEventListener('submit',async e=>{
  e.preventDefault(); const config=contentTypes[activeContentType]; const id=$('contentRecordId').value;
  const row={is_active:$('contentActive').checked};
  try {
    let galleryImageUrls=[];
    for(const field of config.fields) {
      const input=$('field_'+field.key);
      if(field.type==='file') {
        const files=Array.from(input.files||[]);
        const maxFiles=field.maxFiles||1;
        if(files.length>maxFiles) throw new Error('एका वेळी जास्तीत जास्त '+maxFiles+' फोटो निवडा.');
        if(files.length) {
          const uploaded=[];
          for(const file of files) uploaded.push(await uploadContentFile(file,config.table));
          if(config.table==='gallery' && field.key==='image_url') galleryImageUrls=uploaded;
          else row[field.key]=field.multiple?JSON.stringify(uploaded):uploaded[0];
        } else if(field.required && !id) throw new Error(field.label+' निवडा.');
      } else if(field.type==='number') row[field.key]=Number(input.value)||0;
      else if(field.type==='date') { if(input.value) row[field.key]=input.value; else if(field.key==='event_date') row[field.key]=null; }
      else row[field.key]=input.value.trim();
    }
    if(config.table==='gallery' && galleryImageUrls.length) {
      if(id) throw new Error('Gallery मध्ये फोटो वाढवण्यासाठी नवीन नोंद तयार करा.');
      const galleryRows=galleryImageUrls.map((url,index)=>({...row,image_url:url,display_order:(Number(row.display_order)||0)+index}));
      const result=await supabaseClient.from('gallery').insert(galleryRows);
      if(result.error) throw result.error;
    } else {
      const result=id?await supabaseClient.from(config.table).update(row).eq('id',id):await supabaseClient.from(config.table).insert(row);
      if(result.error) throw result.error;
    }
    message('contentMessage',id?'Updated successfully.':(config.table==='gallery' && galleryImageUrls.length?galleryImageUrls.length+' photos added successfully.':'Added successfully. Website content saved.'),true);
    clearContentForm(); await loadContentRows();
  } catch(error) { message('contentMessage',error.message||'Save failed.'); }
});
$('contentClearBtn').addEventListener('click',clearContentForm);
document.querySelectorAll('.tab-btn').forEach(btn=>btn.addEventListener('click',()=>openContentSection(btn.dataset.section)));
supabaseClient.auth.getSession().then(async({data})=>{if(data.session) await showManager(data.session.user);});
