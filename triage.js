(function(){
  var STORAGE_KEY='vols4vets_saved_action_path';
  var questions=[
    {name:'issue',label:'What is the main issue?',options:['Crisis or immediate danger','Homeless or may lose housing','VA benefits or disability claim','Health care or Mountain Home VA','DD214 or military records','Job, resume or training','Legal aid or court deadline','Women veteran support','Family or caregiver help','Local office or VSO help','I am not sure']},
    {name:'location',label:'Where are you located?',options:['Sevier County','Knox County','East Tennessee, other county','Tennessee, not East Tennessee','Outside Tennessee','I am helping someone else']},
    {name:'urgency',label:'How urgent is it?',options:['Immediate danger','Today','This week','This month','No deadline yet']},
    {name:'ready',label:'What do you already have?',options:['Photo ID','DD214','VA letters','Medical records','Court or eviction papers','Resume','Safe callback number','None of these ready'],multi:true},
    {name:'goal',label:'What kind of next step do you want?',options:['Call the right official office','Know what to bring','Find a local office guide','Start with an official website','Print or save a checklist']}
  ];
  var plans={
    crisis:{title:'Crisis or immediate danger path',why:'You indicated crisis or immediate danger, so this path starts with 911 and veteran crisis support before any checklist.',steps:['If there is immediate danger, call 911 now.','For veteran crisis support, call 988 then press 1 or text 838255.','If safe, open the urgent help page and write down the next official contact.'],bring:['Current location','Safe callback number if available','Immediate safety concern'],official:[['Veterans Crisis Line','/resources-crisis-support'],['Call 911','tel:911']],related:[['Urgent Help','/resources-crisis-support'],['After You Get Your Next Steps','/after-you-get-your-next-steps']]},
    housing:{title:'Housing risk path',why:'You chose housing risk, so this path starts with VA homeless veteran support and housing/legal checklists.',steps:['If there is immediate danger, call 911.','Contact VA homeless veteran support if you are homeless or may lose housing.','Use the housing checklist and legal aid page if there is an eviction or court deadline.'],bring:['Photo ID if available','Safe callback number','Eviction or utility deadline','County and current sleeping situation'],official:[['VA homeless veteran support','https://www.va.gov/homeless/nationalcallcenter.asp'],['VA Homeless Programs','https://department.va.gov/homeless/']],related:[['Homeless veteran help','/homeless-veteran-help-east-tennessee'],['Housing Risk Action Checklist','/housing-risk-action-checklist'],['Veteran legal aid','/veteran-legal-aid-east-tennessee'],['After You Get Your Next Steps','/after-you-get-your-next-steps']]},
    claim:{title:'VA benefits or disability claim path',why:'You chose VA benefits or a disability claim, so this path starts with VA.gov, accredited help and claim-prep organization.',steps:['Start with VA.gov or an accredited representative.','Use the claim starter checklist before sharing private records.','Bring records to the official office or secure official channel, not to Vols4Vets.'],bring:['Photo ID','DD214 if available','VA letters','Written questions and deadlines'],official:[['VA disability compensation','https://www.va.gov/disability/'],['VA accredited representative search','https://www.va.gov/get-help-from-accredited-representative/find-rep/']],related:[['Tennessee VA benefits help','/tennessee-va-benefits-help'],['Start a VA disability claim','/start-va-disability-claim'],['VA Claim Starter Checklist','/va-claim-starter-checklist'],['What to bring to a VSO','/what-to-bring-vso'],['After You Get Your Next Steps','/after-you-get-your-next-steps']]},
    health:{title:'Health care or Mountain Home VA path',why:'You chose health care or Mountain Home VA, so this path starts with official VA location and appointment pages.',steps:['Use VA Find Locations to confirm the exact office or clinic.','Check service-specific appointment rules before you drive.','Use official VA channels for care questions.'],bring:['Photo ID','VA health card if you have one','Appointment details','Medication list'],official:[['Mountain Home VA location','https://www.va.gov/mountain-home-health-care/locations/james-h-quillen-department-of-veterans-affairs-medical-center/'],['VA Find Locations','https://www.va.gov/find-locations/']],related:[['Mountain Home VA guide','/mountain-home-va-guide'],['Mountain Home VA Location Checklist','/mountain-home-va-location-checklist'],['Mountain Home Appointment Prep','/mountain-home-va-appointment-prep'],['After You Get Your Next Steps','/after-you-get-your-next-steps']]},
    records:{title:'DD214 or military records path',why:'You chose DD214 or military records, so this path starts with National Archives and record-request preparation.',steps:['Use National Archives or official records channels.','Gather service details before starting the request.','Save confirmation numbers from the official request.'],bring:['Full legal name used during service','Branch','Approximate service dates','Date of birth and mailing address'],official:[['National Archives military service records','https://www.archives.gov/veterans/military-service-records'],['National Archives DD214 page','https://www.archives.gov/personnel-records-center/dd-214']],related:[['Replace DD214','/replace-dd214'],['DD214 Replacement Checklist','/dd214-replacement-checklist'],['After You Get Your Next Steps','/after-you-get-your-next-steps']]},
    jobs:{title:'Job, resume or training path',why:'You chose job, resume or training help, so this path starts with workforce resources and a civilian resume checklist.',steps:['Pick one or two target job types.','Translate military experience into civilian language.','Use official workforce pages and ask about veteran services.'],bring:['Resume','Work history','Military skills in plain language','Certifications or training records'],official:[['TN American Job Center finder','https://www.tn.gov/workforce/jobs-and-education/job-search1/find-local-american-job-center.html'],['TN Virtual AJC veterans program','https://www.tnvirtualajc.com/veterans-program']],related:[['Veteran job help','/veteran-job-help-east-tennessee'],['Veteran Job Search Starter Kit','/veteran-job-search-starter-kit'],['American Job Center guide','/american-job-center-east-tennessee-veterans'],['After You Get Your Next Steps','/after-you-get-your-next-steps']]},
    legal:{title:'Legal aid or court deadline path',why:'You chose legal aid or a court deadline, so this path starts with official legal help and deadline notes.',steps:['Write down every deadline and court date.','Use official legal aid or a licensed attorney for legal questions.','Ask what documents to bring before sending anything.'],bring:['Court date or notice date','County','Letters or papers if official legal help asks for them','Short timeline'],official:[['Legal Aid of East Tennessee','https://laet.org/'],['Tennessee legal help directory','https://tn.freelegalanswers.org/OtherHelp']],related:[['Veteran legal aid','/veteran-legal-aid-east-tennessee'],['Legal Aid guide','/legal-aid-east-tennessee-veterans-guide'],['Legal Aid Deadline Checklist','/legal-aid-deadline-checklist'],['After You Get Your Next Steps','/after-you-get-your-next-steps']]},
    women:{title:'Women veteran support path',why:'You chose women veteran support, so this path starts with official VA women veteran resources and privacy-first options.',steps:['Start with official VA women veterans resources.','Use the Women Veterans Call Center for routing.','Keep medical and trauma details inside official VA, medical or crisis channels.'],bring:['Safe contact method','County','Appointment questions','Whether VA care is already set up'],official:[['VA Women Veterans Health Care','https://www.womenshealth.va.gov/'],['Women Veterans Call Center','https://www.womenshealth.va.gov/wvcc.asp']],related:[['Women veterans in East Tennessee','/women-veterans-east-tennessee'],['Women Veterans Support Checklist','/women-veterans-official-support-checklist'],['After You Get Your Next Steps','/after-you-get-your-next-steps']]},
    caregiver:{title:'Family or caregiver help path',why:'You chose family or caregiver help, so this path starts with official caregiver and family support programs.',steps:['Write down who needs help and the kind of help needed.','Use Military OneSource or VA caregiver support first.','Use official medical or crisis channels for health or safety issues.'],bring:['Relationship to the veteran','County','Safe contact method','Appointment or deadline notes'],official:[['Military OneSource','https://www.militaryonesource.mil/'],['VA Caregiver Support','https://www.caregiver.va.gov/']],related:[['Military family and caregiver help','/military-family-caregiver-help'],['Family Caregiver Support Checklist','/family-caregiver-support-checklist'],['After You Get Your Next Steps','/after-you-get-your-next-steps']]},
    local:{title:'Local office or VSO help path',why:'You chose local office or VSO help, so this path starts with official office lookups and call preparation.',steps:['Use the official office page or lookup before calling.','Ask whether the office handles your exact issue.','Ask what to bring and whether an appointment is needed.'],bring:['Photo ID','DD214 if available','VA letters if relevant','Short description of the issue'],official:[['TDVS county lookup','https://www.tn.gov/veteran/contact-us/county-veterans-services.html'],['VA accredited representative search','https://www.va.gov/get-help-from-accredited-representative/find-rep/']],related:[['Sevier County VSO guide','/sevier-county-veteran-service-office-guide'],['Knox County VSO guide','/knox-county-veteran-service-office-guide'],['TDVS guide','/tennessee-department-veterans-services-guide'],['County Office Call Script','/county-office-call-script'],['After You Get Your Next Steps','/after-you-get-your-next-steps']]},
    unsure:{title:'Not sure path',why:'You chose not sure, so this path starts with broad toolkits and official-resource search instead of guessing for you.',steps:['Start with the issue that feels most urgent.','Use search or the toolkits hub to narrow the problem.','If an official office cannot help, ask which office handles it.'],bring:['County','Deadline if any','Short description of the problem','Safe callback number if needed'],official:[['VA.gov','https://www.va.gov/'],['TDVS','https://www.tn.gov/veteran.html']],related:[['Toolkits','/toolkits'],['Resources','/resources'],['Search','/search'],['After You Get Your Next Steps','/after-you-get-your-next-steps']]}
  };
  function planKey(value){var v=(value||'').toLowerCase();if(v.indexOf('crisis')>-1||v.indexOf('danger')>-1)return 'crisis';if(v.indexOf('homeless')>-1||v.indexOf('housing')>-1)return 'housing';if(v.indexOf('benefits')>-1||v.indexOf('claim')>-1)return 'claim';if(v.indexOf('health')>-1||v.indexOf('mountain')>-1)return 'health';if(v.indexOf('dd214')>-1||v.indexOf('records')>-1)return 'records';if(v.indexOf('job')>-1||v.indexOf('resume')>-1||v.indexOf('training')>-1)return 'jobs';if(v.indexOf('legal')>-1||v.indexOf('court')>-1)return 'legal';if(v.indexOf('women')>-1)return 'women';if(v.indexOf('family')>-1||v.indexOf('caregiver')>-1)return 'caregiver';if(v.indexOf('local')>-1||v.indexOf('vso')>-1)return 'local';return 'unsure';}
  function selected(name){return Array.from(document.querySelectorAll('[name="'+name+'"]:checked')).map(function(i){return i.value;});}
  function mergeLinks(base,extra){var seen={};return base.concat(extra).filter(function(item){if(seen[item[1]])return false;seen[item[1]]=true;return true;});}
  function locationLinks(location){if(location==='Sevier County')return [['Sevier County VSO Guide','/sevier-county-veteran-service-office-guide'],['Sevierville Veteran Resources','/sevierville-veteran-resources'],['Sevier County Veteran Resources','/sevier-county-veteran-resources']];if(location==='Knox County')return [['Knox County VSO Guide','/knox-county-veteran-service-office-guide'],['Knoxville Veteran Resources','/knoxville-veteran-resources'],['Knox County Veteran Resources','/knox-county-veteran-resources']];if(location==='East Tennessee, other county')return [['East Tennessee Veteran Resources','/east-tennessee-veteran-resources'],['Tennessee Department of Veterans Services Guide','/tennessee-department-veterans-services-guide']];return [];}
  function urgencyCopy(urgency){if(urgency==='Immediate danger')return '<div class="danger-box"><strong>Immediate danger:</strong> Call 911 now. For veteran crisis support, call 988 then press 1 or text 838255. Vols4Vets does not monitor emergencies.</div>';if(urgency==='Today')return '<div class="notice"><strong>Do this today.</strong> Do not wait for a perfect document packet.</div>';if(urgency==='This week')return '<div class="notice"><strong>This week:</strong> Use this week to confirm the right office and gather what they ask for.</div>';if(urgency==='No deadline yet')return '<div class="notice"><strong>Start steady:</strong> Start with the official page and write down what the next office asks for.</div>';return '';}
  function links(items){return '<ul class="plain-list">'+items.map(function(i){var external=i[1].indexOf('http')===0;return '<li><a href="'+i[1]+'"'+(external?' target="_blank" rel="noopener noreferrer"':'')+'>'+i[0]+'</a></li>';}).join('')+'</ul>';}
  function customizePlan(plan, answers) {
    var customSteps = plan.steps.slice();
    var customBring = plan.bring.slice();
    var extraHtml = '';
    var ready = answers.ready || [];
    var goal = answers.goal || '';
    var issueKey = effectiveKey(answers);
    if (issueKey === 'crisis') return {steps: customSteps, bring: customBring, extra: ''};

    // Document gaps: add practical next action if key items missing for the issue
    if (issueKey === 'claim' && ready.indexOf('DD214') === -1) {
      customSteps.unshift('Do not delay a VA benefits application because you do not have your DD214. VA requests it when it receives your application.');
      extraHtml += '<div class="notice"><strong>Missing DD214?</strong> VA will request it when you apply for benefits. For a separate copy, use the <a href="https://www.va.gov/records/get-military-service-records/" target="_blank" rel="noopener noreferrer">official VA records guide</a>.</div>';
    } else if ((issueKey === 'records' || issueKey === 'local') && ready.indexOf('DD214') === -1) {
      customSteps.unshift('If you need a separate copy of your DD214, use National Archives eVetRecs or the SF-180 form. Confirm what the office requires before delaying an appointment.');
      extraHtml += '<div class="notice"><strong>Records gap:</strong> Request a separate copy through the <a href="https://www.archives.gov/veterans/military-service-records" target="_blank" rel="noopener noreferrer">National Archives</a> if needed.</div>';
    }
    if (issueKey === 'housing' && ready.indexOf('Court or eviction papers') === -1 && ready.indexOf('None of these ready') === -1) {
      customSteps.push('Gather any eviction notice, utility shutoff notice or court paper and note the exact deadline.');
    }
    if (issueKey === 'jobs' && ready.indexOf('Resume') === -1) {
      customSteps.unshift('Draft a one-page civilian resume that translates military duties into plain job language before you apply or visit a job center.');
    }

    // Goal-specific customization
    if (goal === 'Know what to bring') {
      extraHtml += '<div class="notice"><strong>Your goal is to know what to bring.</strong> The list below is the starting packet. Confirm the exact items with the official office before you go.</div>';
    } else if (goal === 'Call the right official office') {
      extraHtml += '<div class="notice"><strong>Your goal is to call the right office.</strong> Use the official links below. Write down the name of the person you speak with and any confirmation number.</div>';
    } else if (goal === 'Find a local office guide') {
      extraHtml += eastTennessee(answers.location) ? '<div class="notice"><strong>Your goal is a local office guide.</strong> Check the related pages for Sevier, Knox or East Tennessee office details. Confirm hours and appointment rules on the official county or VA page.</div>' : '<div class="notice"><strong>Your goal is a local office guide.</strong> Use the official directory for the veteran’s own location. Confirm which office serves that area and whether an appointment is needed.</div>';
    } else if (goal === 'Start with an official website') {
      extraHtml += '<div class="notice"><strong>Your goal is to start on an official website.</strong> Open the official links first. Bookmark the page and note any login or document requirements.</div>';
    } else if (goal === 'Print or save a checklist') {
      extraHtml += '<div class="notice"><strong>Your goal is a printable checklist.</strong> Print this plan or open the matching toolkit page. Keep it with your documents.</div>';
    }

    return {steps: customSteps, bring: customBring, extra: extraHtml};
  }
  function effectiveKey(answers){return answers.urgency==='Immediate danger'?'crisis':planKey(answers.issue);}
  function eastTennessee(location){return location==='Sevier County'||location==='Knox County'||location==='East Tennessee, other county';}
  function nationalPlan(plan,answers){
    var key=effectiveKey(answers);
    if(key==='crisis'||eastTennessee(answers.location))return plan;
    var state=['State and territory veterans affairs offices','https://discover.va.gov/external-resources/?_resource_type=state-veterans-affairs-office'];
    var locator=['VA Find Locations','https://www.va.gov/find-locations/'];
    var rep=['VA accredited representative search','https://www.va.gov/get-help-from-accredited-representative/find-rep/'];
    var ajc=['U.S. Department of Labor veteran employment and job center help','https://www.dol.gov/agencies/vets/veterans/findajob'];
    var lsc=['Legal Services Corporation civil legal aid finder','https://www.lsc.gov/about-lsc/what-legal-aid/i-need-legal-help'];
    var after=['After You Get Your Next Steps','/after-you-get-your-next-steps'];
    var overrides={
      housing:{official:plan.official.concat([lsc]),related:[['Housing help before it becomes a crisis','/housing-help-before-it-becomes-a-crisis'],['Housing and legal resources','/resources-housing-legal'],after]},
      claim:{official:plan.official,related:[['Start a VA disability claim','/start-va-disability-claim'],['VA Claim Starter Checklist','/va-claim-starter-checklist'],after]},
      health:{title:'VA health care path',why:'You chose health care, so this path starts with official VA location and appointment resources for the veteran’s area.',official:[locator,['VA health care','https://www.va.gov/health-care/']],related:[['Health care enrollment and VA locations','/health-care-enrollment-and-va-locations'],['VA benefits and health care resources','/resources-va-benefits-healthcare'],after]},
      jobs:{official:[ajc],related:[['Civilian jobs and resume translation','/civilian-jobs-and-resume-translation'],['Veteran jobs and school','/veteran-jobs-and-school'],after]},
      legal:{official:[lsc],related:[['Legal help without guessing','/legal-help-without-guessing'],['Housing and legal resources','/resources-housing-legal'],after]},
      women:{official:plan.official,related:[['Women veterans resources','/resources-women-veterans'],after]},
      local:{official:[state,locator,rep],related:[['State veteran benefits resources','/resources-state-benefits'],after]},
      unsure:{official:[['VA.gov','https://www.va.gov/'],state,locator],related:[['Toolkits','/toolkits'],['Resources','/resources'],['Search','/search'],after]}
    };
    var selected=overrides[key];
    if(!selected)return plan;
    var resolved=Object.assign({},plan,selected);
    if(answers.location==='Tennessee, not East Tennessee'&&(key==='local'||key==='unsure')){
      resolved.official=mergeLinks([['TDVS county lookup','https://www.tn.gov/veteran/contact-us/county-veterans-services.html']],resolved.official);
    }
    return resolved;
  }

  function renderPlan(plan,answers){
    plan=nationalPlan(plan,answers);
    var related=effectiveKey(answers)==='crisis'?plan.related:mergeLinks(plan.related,locationLinks(answers.location));
    var custom = customizePlan(plan, answers);
    return '<div class="action-plan-print">'+urgencyCopy(answers.urgency)+custom.extra+'<h2>Your starting path</h2><p><strong>'+plan.title+'</strong></p><h3>Why this path?</h3><p>'+plan.why+'</p><h2>'+(custom.steps.length===3?'Three exact next steps':'Next steps')+'</h2><ol>'+custom.steps.map(function(s){return '<li>'+s+'</li>';}).join('')+'</ol><h2>What to bring</h2><ul class="plain-list">'+custom.bring.map(function(s){return '<li>'+s+'</li>';}).join('')+'</ul><h2>What not to send to Vols4Vets</h2><p>Do not send Social Security numbers, claim numbers, DD214s, medical records, legal papers, passwords or private case details to Vols4Vets.</p><h2>Official starting links</h2>'+links(plan.official)+'<h2>Related Vols4Vets pages</h2>'+links(related)+'<div class="tool-actions no-print"><button class="button" type="button" data-print-plan>Print this plan</button><button class="button button-secondary" type="button" data-copy-plan>Copy this plan</button><button class="button button-secondary" type="button" data-save-plan>Save this path on this device</button><button class="button button-secondary" type="button" data-clear-plan>Clear saved path</button><button class="button button-secondary" type="button" data-start-over>Start over</button></div><p class="small">Saved paths stay in this browser on this device. They are not sent to Vols4Vets.</p><p class="small">This tool gives starting points only. It does not diagnose, file claims, give legal advice, give medical advice or contact any office for you.</p><p class="small" data-copy-status aria-live="polite"></p></div>';
  }
  function plainText(result){return result.innerText||result.textContent||'';}
  function validAnswers(value){
    if(!value||typeof value!=='object'||Array.isArray(value))return null;
    var clean={};
    for(var i=0;i<questions.length;i++){
      var q=questions[i], answer=value[q.name];
      if(q.multi){
        if(!Array.isArray(answer)||answer.some(function(v){return q.options.indexOf(v)===-1;}))return null;
        clean[q.name]=answer.filter(function(v,index){return answer.indexOf(v)===index;});
      } else {
        if(q.options.indexOf(answer)===-1)return null;
        clean[q.name]=answer;
      }
    }
    return clean;
  }
  document.addEventListener('DOMContentLoaded',function(){
    var form=document.querySelector('[data-triage-form]'),result=document.querySelector('[data-triage-result]');
    if(!form||!result)return;
    var currentAnswers=null,legacyText=null,legacyDetails=null;
    form.classList.add('is-enhanced');
    function readAnswers(){return {issue:selected('issue')[0],location:selected('location')[0],urgency:selected('urgency')[0],ready:selected('ready'),goal:selected('goal')[0]};}
    function display(answers){
      currentAnswers=answers;legacyText=null;legacyDetails=null;
      result.innerHTML=renderPlan(plans[effectiveKey(answers)],answers);
    }
    function restoreChoices(answers){
      questions.forEach(function(q){
        Array.from(form.querySelectorAll('[name="'+q.name+'"]')).forEach(function(input){
          input.checked=q.multi?answers[q.name].indexOf(input.value)!==-1:answers[q.name]===input.value;
        });
      });
    }
    function savedNotice(text){var p=document.createElement('p');p.className='small';p.textContent=text;result.appendChild(p);}
    function showLegacy(value){
      result.innerHTML='<h2>Previously saved path</h2><p>This older saved path may contain outdated guidance. Choose your answers again for current steps. The earlier text is retained on this device.</p><div class="tool-actions no-print"><button class="button" type="button" data-print-plan>Print</button><button class="button button-secondary" type="button" data-copy-plan>Copy previous text</button><button class="button button-secondary" type="button" data-clear-plan>Clear saved path</button><button class="button button-secondary" type="button" data-start-over>Start over</button></div><p class="small" data-copy-status aria-live="polite"></p>';
      if(typeof value.text==='string'){
        legacyText=value.text;
        var details=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('p');
        summary.textContent='Show older saved text';
        body.textContent=value.text;
        body.style.whiteSpace='pre-wrap';
        details.appendChild(summary);details.appendChild(body);result.appendChild(details);legacyDetails=details;
      }
    }
    try{
      var saved=localStorage.getItem(STORAGE_KEY);
      if(saved){
        var old=JSON.parse(saved),restored=old&&validAnswers(old.answers);
        if(restored){restoreChoices(restored);display(restored);savedNotice('Saved path restored from this device.');}
        else if(old&&typeof old==='object'&&(typeof old.text==='string'||typeof old.html==='string'))showLegacy(old);
      }
    }catch(e){savedNotice('Saved path could not be restored. You can still choose new answers.');}
    form.addEventListener('submit',function(e){
      e.preventDefault();var answers=validAnswers(readAnswers());
      if(!answers){currentAnswers=null;legacyText=null;legacyDetails=null;result.innerHTML='<div class="notice"><strong>Choose an answer for each question.</strong> Nothing is sent to Vols4Vets.</div>';}
      else display(answers);
      var heading=result.querySelector('h2')||result;
      heading.setAttribute('tabindex','-1');
      heading.focus({preventScroll:true});
      result.scrollIntoView({behavior:'smooth',block:'start'});
    });
    result.addEventListener('click',function(e){
      var status=result.querySelector('[data-copy-status]');
      if(e.target.matches('[data-print-plan]')){if(legacyDetails)legacyDetails.open=true;window.print();}
      if(e.target.matches('[data-copy-plan]')){
        if(navigator.clipboard){navigator.clipboard.writeText(legacyText===null?plainText(result):legacyText).then(function(){e.target.textContent='Copied';},function(){if(status)status.textContent='Copy is not available in this browser. Use print instead.';});}
        else if(status){status.textContent='Copy is not available in this browser. Use print instead.';}
      }
      if(e.target.matches('[data-save-plan]')&&currentAnswers){
        try{localStorage.setItem(STORAGE_KEY,JSON.stringify({version:2,answers:currentAnswers,savedAt:new Date().toISOString()}));e.target.textContent='Saved on this device';}
        catch(err){if(status)status.textContent='This browser could not save the path. You can still print or copy it.';}
      }
      if(e.target.matches('[data-clear-plan]')){
        try{localStorage.removeItem(STORAGE_KEY);e.target.textContent='Saved path cleared';}
        catch(err){if(status)status.textContent='This browser could not clear the saved path.';}
      }
      if(e.target.matches('[data-start-over]')){
        currentAnswers=null;legacyText=null;legacyDetails=null;form.reset();
        form.querySelectorAll('input[type="radio"],input[type="checkbox"]').forEach(function(input){input.checked=false;});
        result.innerHTML='<h2>Your action plan will appear here.</h2><p>Choose the options that fit your situation. This tool gives starting points only. It does not diagnose, file claims, give legal advice, give medical advice or contact any office for you.</p>';
        var firstChoice=form.querySelector('input[type="radio"]');
        if(firstChoice)firstChoice.focus({preventScroll:true});
        form.scrollIntoView({behavior:'smooth',block:'start'});
      }
    });
  });
})();
