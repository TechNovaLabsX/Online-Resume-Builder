(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const editor = $('mainContainer').querySelector('.form-section');
  const preview = $('resumePreview');
  const key = 'tnlx.resume.draft.v1';
  const fields = [...editor.querySelectorAll('input[id], textarea[id]')].filter(x => x.type !== 'file');
  const groups = [
    ['educationContainer','addEducationBtn'],
    ['projectsContainer','addProjectBtn'],
    ['certificationsContainer','addCertificationBtn']
  ];
  const modes = ['standard','classic','compact'];
  const stop = new Set('the and for with to this that you your our from will are have has be work years experience role team ability strong using knowledge skills job required preferred qualifications'.split(' '));
  const words = s => s.toLowerCase().match(/[a-z][a-z0-9+#.]{1,}/g)?.map(w => w.replace(/\.+$/,'')) || [];
  function keywords(job, resume) {
    const counts = new Map();
    words(job).filter(w => w.length > 1 && !stop.has(w)).forEach(w => counts.set(w,(counts.get(w)||0)+1));
    const top = [...counts].sort((a,b)=>b[1]-a[1]).slice(0,14).map(([word])=>word);
    const have = new Set(words(resume));
    return {present:top.filter(w=>have.has(w)), missing:top.filter(w=>!have.has(w))};
  }
  const panel = document.createElement('section');
  panel.className = 'tn-tools';
  panel.setAttribute('aria-labelledby','tn-resume-tools');
  panel.innerHTML = '<h2 id="tn-resume-tools">1. Choose your resume template</h2><p>Pick a layout, add your details below, then preview and save as PDF.</p>'+
    '<fieldset class="tn-template-fieldset"><legend class="tn-visually-hidden">Resume templates</legend><div class="tn-template-grid">'+
    [['standard','Modern','Clear, spacious sections'],['classic','Classic','Traditional serif headings'],['compact','Compact','More content per page']].map(([id,name,hint])=>
      '<label class="tn-template-card"><input name="tn-template" type="radio" value="'+id+'"'+(id==='standard'?' checked':'')+'><span class="tn-template-thumb tn-thumb-'+id+'" aria-hidden="true"><span></span><span></span><span></span><span></span></span><strong>'+name+'</strong><small>'+hint+'</small></label>').join('')+
    '</div></fieldset><p><button type="button" data-action="open-review">Review an existing resume</button></p>'+
    '<details><summary>Draft and editing tools</summary><p>Drafts include contact details. Save or export on a device you trust.</p>'+
    '<div class="tn-actions"><button type="button" data-action="save">Save local draft</button><button type="button" data-action="restore">Restore draft</button><button type="button" data-action="delete">Delete saved draft</button><button type="button" data-action="export">Export JSON</button></div>'+
    '<label>Import draft JSON <input type="file" accept=".json,application/json" data-import></label>'+

    '<details><summary>Compare against a job description</summary><label>Paste the description<textarea data-job rows="4" maxlength="20000"></textarea></label><button type="button" data-action="match">Compare keywords</button><p data-match aria-live="polite"></p></details>'+
    '<button type="button" data-action="review">Review for editing issues</button><ul data-review aria-live="polite"></ul></details><p role="status" data-status></p>';
  editor.querySelector('.section-heading').after(panel);
  const q = sel => panel.querySelector(sel), status = q('[data-status]');
  const templates=[...panel.querySelectorAll('input[name="tn-template"]')];
  function setMode(value) {
    const layout=modes.includes(value)?value:'standard';
    templates.forEach(choice=>{choice.checked=choice.value===layout;});
    preview.dataset.tnLayout=layout;
  }
  templates.forEach(choice=>choice.addEventListener('change',()=>setMode(choice.value)));
  setMode('standard');
  $('resetBtn').addEventListener('click', () => setTimeout(()=>setMode('standard')));
  function capture() {
    return {version:1,mode:preview.dataset.tnLayout,fields:Object.fromEntries(fields.map(f=>[f.id,f.value])),
      sections:groups.map(([id])=>[...$(id).querySelectorAll('.dynamic-item')].map(item=>[...item.querySelectorAll('input,textarea')].map(f=>f.value)))};
  }
  function validDraft(d) {
    return d?.version===1 && modes.includes(d.mode) && d.fields && Object.getPrototypeOf(d.fields)===Object.prototype &&
      Object.values(d.fields).every(v=>typeof v==='string'&&v.length<=20000) &&
      Array.isArray(d.sections) && d.sections.length===groups.length && d.sections.every((list,i)=>
        Array.isArray(list)&&list.length>=1&&list.length<=40&&list.every(row=>
          Array.isArray(row)&&row.length===[7,4,5][i]&&row.every(v=>typeof v==='string'&&v.length<=20000)));
  }
  function apply(d) {
    if(!validDraft(d))throw new Error('Unsupported or too large draft.');
    fields.forEach(f=>{f.value=Object.hasOwn(d.fields,f.id)?d.fields[f.id]:'';});
    groups.forEach(([id,add],i)=>{
      let rows=[...$(id).querySelectorAll('.dynamic-item')];
      while(rows.length>d.sections[i].length)rows.pop().querySelector('.remove-btn').click();
      for(let n=rows.length;n<d.sections[i].length;n++)$(add).click();
      rows=[...$(id).querySelectorAll('.dynamic-item')];
      rows.forEach((row,j)=>[...row.querySelectorAll('input,textarea')].forEach((f,k)=>{f.value=d.sections[i][j][k]||'';}));
    });
    setMode(d.mode);
  }
  const say = m => {status.textContent=m;};
  const get = id => $(id).value.trim();
  function review(d) {
    const out=[];
    const summary=(d.fields.summary||'').trim();
    const total=words([...Object.values(d.fields),...d.sections.flat(2)].join(' ')).length;
    if(!d.fields.jobTitle?.trim())out.push('Add a specific title for the role you want.');
    if(summary && (words(summary).length<20||words(summary).length>90))out.push('Consider a focused summary of roughly 20–90 words.');
    if(total>650)out.push('Check that the most relevant evidence is visible near the top; trim repeated content.');
    d.sections[1].forEach(([title, tech, link, desc],i)=>{
      if(title.trim() && desc.trim() && !/\d/.test(desc))out.push('Project '+(i+1)+': if useful, add a truthful measure of impact, scale, or frequency.');
    });
    const skills=(d.fields.technicalSkills||'').split(',').map(w=>w.trim().toLowerCase()).filter(Boolean);
    if(new Set(skills).size<skills.length)out.push('Remove duplicate technical skills.');
    return out;
  }
  panel.addEventListener('click',e=>{
    const action=e.target.closest('[data-action]')?.dataset.action;
    if(!action)return;
    try {
      if(action==='open-review'){
        $('navAtsBtn').click();
        $('uploadCheckBtn').focus({preventScroll:true});
      } else if(action==='save'){
        const d=capture();if(!validDraft(d))throw new Error('Draft exceeds the limit of 40 entries per section or 20,000 characters per field.');
        localStorage.setItem(key,JSON.stringify(d));say('Draft saved on this browser.');
      } else if(action==='restore'){
        const raw=localStorage.getItem(key);if(!raw){say('No local draft found.');return;}
        if(confirm('Replace the current editor contents with your saved draft?')){apply(JSON.parse(raw));say('Local draft restored.');}
      } else if(action==='delete'){
        localStorage.removeItem(key);say('Saved draft deleted. The current editor was not changed.');
      } else if(action==='export'){
        const d=capture();if(!validDraft(d))throw new Error('Draft too large to export.');
        const blob = new Blob([JSON.stringify(d,null,2)],{type:'application/json'});
        if(blob.size>300000)throw new Error('Draft exceeds the 300 KB export limit.');
        const url=URL.createObjectURL(blob);
        const a=document.createElement('a');a.href=url;a.download='resume-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
        say('JSON export requested. Keep the file private.');
      } else if(action==='match'){
        const d=capture();
        const r=keywords(q('[data-job]').value,[get('jobTitle'),get('summary'),get('technicalSkills'),get('softSkills'),get('tools'),get('achievements'),...d.sections.flat(2)].join(' '));
        q('[data-match]').textContent=r.present.length||r.missing.length?'Found: '+(r.present.join(', ')||'none')+'. Not found: '+(r.missing.join(', ')||'none')+'. This is a text comparison, not a hiring prediction.':'Enter a job description to compare.';
      } else if(action==='review'){
        const list=q('[data-review]');list.replaceChildren();
        const hints=review(capture());for(const message of hints.length?hints:['No editing issue found by these checks. Read the final resume before sending.']){
          const li=document.createElement('li');li.textContent=message;list.append(li);
        }
      }
    } catch(err){say(err instanceof SyntaxError?'This is not valid JSON.':err.message||'Could not complete the action.');}
  });
  let importVersion=0;
  q('[data-import]').addEventListener('change',async e=>{
    const version=++importVersion;
    const file=e.target.files[0];e.target.value='';if(!file)return;
    try {
      if(file.size>300000)throw new Error('Choose a JSON file under 300 KB.');
      const raw=await file.text(); if(version!==importVersion)return;
      const d=JSON.parse(raw);
      if(!validDraft(d))throw new Error('Unsupported or too large draft.');
      if(confirm('Replace the current editor contents with this JSON draft?')){apply(d);say('Draft imported.');}
    } catch(err){if(version===importVersion)say(err instanceof SyntaxError?'This is not valid JSON.':err.message||'Could not read draft.');}
  });
})();