// Shared office controls for the public handoff edition and the Windows Codex edition.
(() => {
  const $ = s => document.querySelector(s);
  let threeOffice = null;
  const officeRoot = $('#office'), labelRoot = $('#dogs');
  const escapeText = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  const defaultFlow = [1,2,3,4,5,9];
  const deskSpots = [[24,39],[16,33],[18,55],[38,36],[42,31],[14,72],[75,34],[35,72],[79,72],[84,45]];
  let pendingPlan = null;

  function addMeetingPanel(){
    if($('#workPlanDialog'))return;
    const dialog=document.createElement('dialog');dialog.id='workPlanDialog';dialog.className='work-plan-dialog';
    dialog.innerHTML='<button class="dialog-close" data-close-plan aria-label="Close">×</button><div class="eyebrow">DIRECTOR BRIEFING</div><h2>Team meeting · work plan</h2><div class="plan-summary"></div><ol class="plan-steps"></ol><div class="plan-actions"><button class="outline" data-close-plan>Cancel</button><button class="primary" data-approve-plan>Approve plan & start</button></div>';
    document.body.append(dialog);
    dialog.querySelectorAll('[data-close-plan]').forEach(b=>b.onclick=()=>finishPlan(false));
    dialog.querySelector('[data-approve-plan]').onclick=()=>finishPlan(true);
  }
  function showMeeting(caption){const b=$('#meetingBanner');if(!b)return;b.hidden=false;$('#meetingCaption').textContent=caption}
  function hideMeeting(){if($('#meetingBanner'))$('#meetingBanner').hidden=true}
  function statusAll(text,kind){dogData.forEach((_,i)=>threeOffice?.setStatus(i,text,kind))}
  function setButtonBusy(busy,label){const btn=$('#sendTask');btn.disabled=busy;btn.textContent=label}
  function saveTop(item){saveHistory([item,...taskHistory().slice(0,24)])}
  function updateTop(item){const list=taskHistory();const ix=list.findIndex(x=>x.id===item.id);if(ix>=0)list[ix]=item;saveHistory(list)}
  function showPlan(item,plan,steps){const d=$('#workPlanDialog');d.querySelector('.plan-summary').textContent=plan;d.querySelector('.plan-steps').innerHTML=steps.map((i,n)=>`<li><b>${escapeText(dogData[i].name)} · ${escapeText(dogData[i].role)}</b><span>${escapeText((dogData[i].skills||'').replace(/^/,''))}</span></li>`).join('');pendingPlan={item,steps};d.showModal();showMeeting('Plan ready · review and approve before the team starts');}
  function roleFlow(answer){
    const first=String(answer).split(/\r?\n/).find(x=>/^\s*WORKFLOW\s*:/i.test(x));if(!first)return defaultFlow;
    const rest=first.replace(/^\s*WORKFLOW\s*:/i,'');const picked=[];
    dogData.forEach((d,i)=>{if(new RegExp(d.role.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i').test(rest))picked.push(i)});
    return picked.length?picked:defaultFlow;
  }
  async function postAgent(prompt,role){
    const res=await fetch('/api/agent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({prompt,role})});
    let data={};try{data=await res.json()}catch{}
    if(!res.ok)throw new Error(data.error||'AI task did not complete successfully.');
    return data.answer||'';
  }
  async function beginTask(){
    const prompt=$('#brief').value.trim();if(!prompt)return toast('Write a short task first.');if(agentBusy||pendingPlan)return;
    agentBusy=true;cancelRequested=false;const who=$('#assignee').value==='director'?0:Number($('#assignee').value);const chosen=$('#assignee').selectedOptions[0].text;
    const item={id:Date.now(),title:prompt.slice(0,72),prompt,agent:chosen,state:'Team meeting',time:new Date().toISOString(),result:''};saveTop(item);setButtonBusy(true,'Meeting…');$('#stopTask').hidden=false;threeOffice?.meet();showMeeting('The team is gathering to discuss your brief…');
    let health={codex:false};try{const r=await fetch('/api/health');if(r.ok)health=await r.json()}catch{}
    if(!health.codex){
      // Public Pages has no server connection. Keep the task handoff explicit and never stage fake work.
      item.state='Manual handoff';item.result='Public website mode: no AI service is connected. The task was copied to use in your existing AI app.';item.taskText=`Director brief for AI Video Editing Office:\n${prompt}`;item.time=new Date().toISOString();updateTop(item);
      try{await navigator.clipboard.writeText(item.taskText);toast('Task copied. Paste it into Codex or your AI app.')}catch{toast('Task saved in Recent tasks. Use Copy task there.')}
      threeOffice?.setStatus(0,'Manual handoff','waiting');statusAll('Waiting','waiting');showMeeting('Public demo · task copied for manual AI handoff');$('#stopTask').hidden=true;setButtonBusy(false,'Copy task for AI ↗');agentBusy=false;return;
    }
    try{
      statusAll('Waiting','waiting');threeOffice?.setStatus(0,'Preparing plan','working');
      const plan=await postAgent(`Create a short, practical work plan for this request. You are Director Dog. Do not say you inspected any video or audio; this task contains written text only. Choose 3 to 6 relevant teammates from the allowed list, in execution order. Begin with exactly one line: WORKFLOW: followed by the exact role names separated by >. Allowed roles: Director Dog, Video Analyst, Highlight Hunter, Scriptwriter, Video Editor, Subtitle Dog, Motion Graphics, Sound Designer, Colorist, Quality Control. Then write a concise Thai summary and mention which work needs video files or user approval. User request:\n${prompt}`,'Director Dog');
      if(cancelRequested)throw new Error('Stopped by user.');
      const steps=who===0?roleFlow(plan):[who];item.state='Awaiting approval';item.result=plan;item.time=new Date().toISOString();updateTop(item);showPlan(item,plan,steps);
      $('#stopTask').hidden=true;setButtonBusy(true,'Plan awaiting approval');
    }catch(error){item.state=cancelRequested?'Stopped':'Error';item.result=error.message;item.time=new Date().toISOString();updateTop(item);threeOffice?.release();hideMeeting();$('#stopTask').hidden=true;setButtonBusy(false,'Send task ↗');toast(error.message)}finally{agentBusy=false}
  }
  async function finishPlan(approved){
    const p=pendingPlan;if(!p)return;pendingPlan=null;$('#workPlanDialog').close();
    if(!approved){p.item.state='Plan cancelled';p.item.time=new Date().toISOString();updateTop(p.item);threeOffice?.release();hideMeeting();setButtonBusy(false,'Send task ↗');return}
    agentBusy=true;cancelRequested=false;$('#stopTask').hidden=false;setButtonBusy(true,'Team working…');let previous=p.item.result;const outcomes=[];
    try{
      for(let n=0;n<p.steps.length;n++){
        if(cancelRequested)throw new Error('Stopped by user.');
        const i=p.steps[n],d=dogData[i];statusAll('Waiting','waiting');threeOffice?.moveTo(i,...deskSpots[i],'Working','working');showMeeting(`${n+1} of ${p.steps.length} · ${d.name} is working`);
        const result=await postAgent(`Continue this approved video-editing plan. You are ${d.role}. Work only from the text supplied; do not claim to have inspected media. Return concise, useful output and list any input or approval still needed. Original user request:\n${p.item.prompt}\nApproved plan:\n${p.item.result}\nPrevious teammate output:\n${previous.slice(-5000)}\nYour assigned step: ${d.skills}` ,d.role);
        outcomes.push(`${d.name} · ${d.role}\n${result}`);previous=result;p.item.state=`Working · ${n+1}/${p.steps.length}`;p.item.result=outcomes.join('\n\n');p.item.time=new Date().toISOString();updateTop(p.item);
      }
      p.item.state='Complete';p.item.result=outcomes.join('\n\n');
    }catch(error){p.item.state=cancelRequested?'Stopped':'Error';p.item.result=outcomes.join('\n\n')+(outcomes.length?'\n\n':'')+error.message}
    finally{p.item.time=new Date().toISOString();updateTop(p.item);threeOffice?.release();hideMeeting();$('#stopTask').hidden=true;setButtonBusy(false,'Send task ↗');agentBusy=false;toast(p.item.state==='Complete'?'Approved workflow complete.':p.item.state)}
  }

  window.addTask=beginTask;$('#sendTask').onclick=beginTask;
  $('#stopTask').onclick=async()=>{cancelRequested=true;$('#stopTask').disabled=true;$('#stopTask').textContent='Stopping…';try{await fetch('/api/stop',{method:'POST'})}catch{}finally{$('#stopTask').disabled=false;$('#stopTask').textContent='Stop'}};
  window.setDogPosition=(i,x,y,save=true)=>{if(save)dogPositions[i]=[x,y];};
  window.moveDog=(i,working)=>{if(working)threeOffice?.moveTo(i,...deskSpots[i],'Working','working');else{const [x,y]=dogPositions[i];threeOffice?.moveTo(i,x,y,'Idle','idle')}};
  window.renderDogs=()=>{};
  const originalRenderTeam=window.renderTeam;window.renderTeam=()=>{originalRenderTeam();document.querySelectorAll('.avatar-dog').forEach((el,i)=>{el.textContent=dogData[i]?.name.slice(0,1)||'•';el.classList.add('role-token')})};
  window.showAgent=i=>{const d=dogData[i],label=labelRoot.querySelector(`[data-dog-label="${i}"] small`)?.textContent||'Idle',connection=location.hostname.endsWith('github.io')?'Manual handoff on public website.':'Text task through the local Codex CLI.';$('#dialogContent').innerHTML=`<div class="dialog-avatar role-token">${escapeText(d.name.slice(0,1))}</div><div class="dialog-name">${escapeText(d.name)}</div><div class="dialog-role">${escapeText(d.role)}</div><div class="dialog-meta"><b>Can help with</b>${escapeText(d.skills)}<br><br><b>Current status</b>${escapeText(label)}<br><br><b>AI access</b>${connection}</div>`;$('#agentDialog').showModal()};
  addMeetingPanel();$('#sendTask').textContent=location.hostname.endsWith('github.io')?'Copy task for AI ↗':'Send task ↗';
  document.querySelectorAll('.avatar-dog').forEach((el,i)=>{el.textContent=dogData[i]?.name.slice(0,1)||'•';el.classList.add('role-token')});
  labelRoot.innerHTML='';
  import('./office3d.js?v=3d-20261212-b').then(({mountOffice3D})=>{threeOffice=mountOffice3D(officeRoot,labelRoot,dogData,i=>{selected=i;renderTeam();showAgent(i)},(i,x,y)=>{dogPositions[i]=[x,y];toast(`${dogData[i].name} moved.`)});window.office3d=threeOffice;}).catch(error=>{const note=document.createElement('div');note.className='renderer-error';note.textContent='3D view could not load. Check your internet connection and WebGL support.';officeRoot.append(note);$('#connectionText').textContent='3D view unavailable';console.error('3D office failed to load',error)});
})();

