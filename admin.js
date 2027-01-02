const SUPABASE_URL = "https://xbucoudvkjeuopqouukj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_TIp4_cdbLq9PygC7Yb5V1w_ttLh8pzW";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const $ = (id) => document.getElementById(id);
const loginPanel = $('loginPanel'), managerPanel = $('managerPanel');
function message(id, text, good=false) { const el=$(id); el.textContent=text; el.style.color=good?'#167044':'#a12a2a'; }
function clearForm() { $('committeeForm').reset(); $('recordId').value=''; $('displayOrder').value='0'; $('isActive').checked=true; $('saveBtn').textContent='Save Member'; }
async function verifyAdmin(user) {
  // The admin_users table stores the Supabase Auth user ID in its user_id column.
  const {data,error} = await supabaseClient.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
  if(error || !data) { await supabaseClient.auth.signOut(); throw new Error('या Email ला Admin Permission नाही.'); }
}
async function showManager(user) {
  try { await verifyAdmin(user); loginPanel.hidden=true; managerPanel.hidden=false; await loadCommittees(); }
  catch(e) { message('loginMessage',e.message); }
}
async function loadCommittees() {
  const {data,error}=await supabaseClient.from('committees').select('*').order('committee_name').order('display_order');
  if(error) { message('managerMessage',error.message); return; }
  const tbody=$('committeeRows'); tbody.innerHTML='';
  if(!data || !data.length) { tbody.innerHTML='<tr><td colspan="7">No committee members added yet.</td></tr>'; return; }
  data.forEach(row=>{
    const tr=document.createElement('tr');
    [row.committee_name,row.member_name,row.designation||'',row.role||'',row.academic_year||'',row.is_active?'Active':'Hidden'].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.appendChild(td);});
    const td=document.createElement('td');
    const edit=document.createElement('button');edit.type='button';edit.className='row-btn';edit.textContent='Edit';edit.onclick=()=>{ $('recordId').value=row.id; $('committeeName').value=row.committee_name; $('memberName').value=row.member_name; $('designation').value=row.designation||''; $('role').value=row.role||'';$('academicYear').value=row.academic_year||''; $('displayOrder').value=row.display_order??0; $('isActive').checked=!!row.is_active; $('saveBtn').textContent='Update Member'; window.scrollTo({top:0,behavior:'smooth'}); };
    const del=document.createElement('button');del.type='button';del.className='row-btn secondary';del.textContent='Delete';del.onclick=async()=>{if(!confirm('हा सदस्य Delete करायचा आहे का?'))return;const {error}=await supabaseClient.from('committees').delete().eq('id',row.id);if(error)message('managerMessage',error.message);else{message('managerMessage','Member deleted.',true);await loadCommittees();}};
    td.append(edit,del);tr.appendChild(td);tbody.appendChild(tr);
  });
}
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();message('loginMessage','Signing in…',true);const {data,error}=await supabaseClient.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});if(error){message('loginMessage',error.message);return;}await showManager(data.user);});
$('committeeForm').addEventListener('submit',async e=>{e.preventDefault();const id=$('recordId').value;const row={committee_name:$('committeeName').value.trim(),member_name:$('memberName').value.trim(),designation:$('designation').value.trim(),role:$('role').value.trim(),academic_year:$('academicYear').value.trim(),display_order:Number($('displayOrder').value)||0,is_active:$('isActive').checked};const result=id?await supabaseClient.from('committees').update(row).eq('id',id):await supabaseClient.from('committees').insert(row);if(result.error){message('managerMessage',result.error.message);return;}message('managerMessage',id?'Member updated successfully.':'Member added successfully.',true);clearForm();await loadCommittees();});
$('clearBtn').addEventListener('click',clearForm);
$('logoutBtn').addEventListener('click',async()=>{await supabaseClient.auth.signOut();managerPanel.hidden=true;loginPanel.hidden=false;clearForm();});
supabaseClient.auth.getSession().then(async({data})=>{if(data.session)await showManager(data.session.user);});
