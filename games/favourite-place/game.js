(() => {
  'use strict';

  const places = [
    {id:'pool',name:'Swimming pool',emoji:'🏊',groups:['town','fun'],kind:'place'},
    {id:'park',name:'Park',emoji:'🌳',groups:['town','fun'],kind:'place'},
    {id:'station',name:'Train station',emoji:'🚉',groups:['town'],kind:'place'},
    {id:'toyshop',name:'Toy shop',emoji:'🧸',groups:['town','fun'],kind:'place'},
    {id:'mall',name:'Shopping centre',emoji:'🛍️',groups:['town','fun'],kind:'place'},
    {id:'cinema',name:'Cinema',emoji:'🎬',groups:['town','fun'],kind:'place'},
    {id:'zoo',name:'Zoo',emoji:'🦁',groups:['town','fun'],kind:'place'},
    {id:'library',name:'Library',emoji:'📚',groups:['town'],kind:'place'},
    {id:'restaurant',name:'Restaurant',emoji:'🍕',groups:['town'],kind:'place'},
    {id:'supermarket',name:'Supermarket',emoji:'🛒',groups:['town'],kind:'place'},
    {id:'sports',name:'Sports centre',emoji:'⚽',groups:['town','fun'],kind:'place'},
    {id:'playground',name:'Playground',emoji:'🛝',groups:['town','fun'],kind:'place'},
    {id:'school',name:'School',emoji:'🏫',groups:['town'],kind:'place'},
    {id:'hospital',name:'Hospital',emoji:'🏥',groups:['town'],kind:'place'},
    {id:'museum',name:'Museum',emoji:'🏛️',groups:['town'],kind:'place'},
    {id:'icecream',name:'Ice cream shop',emoji:'🍦',groups:['town','fun'],kind:'place'},
    {id:'bookshop',name:'Bookshop',emoji:'📖',groups:['town'],kind:'place'},
    {id:'busstation',name:'Bus station',emoji:'🚍',groups:['town'],kind:'place'},
    {id:'changzhi',name:'Changzhi',emoji:'🏙️',groups:['cities'],kind:'city'},
    {id:'beijing',name:'Beijing',emoji:'🏙️',groups:['cities'],kind:'city'},
    {id:'shanghai',name:'Shanghai',emoji:'🌆',groups:['cities'],kind:'city'},
    {id:'sanya',name:'Sanya',emoji:'🏖️',groups:['cities','fun'],kind:'city'},
    {id:'disneyland',name:'Disneyland',emoji:'🏰',groups:['cities','fun'],kind:'place'},
    {id:'greatwall',name:'The Great Wall',emoji:'🏯',groups:['cities'],kind:'place'},
    {id:'beach',name:'The beach',emoji:'🏝️',groups:['cities','fun'],kind:'place'},
    {id:'mountains',name:'The mountains',emoji:'⛰️',groups:['cities','fun'],kind:'mountains'}
  ];

  const A = (emoji, label) => ({emoji, label});
  const activityLists = {
    pool:[A('🏊','swim'),A('🤿','dive'),A('💦','play in the water'),A('🏊','swim with my friends'),A('🛟','float in the water')],
    park:[A('🚲','ride a bike'),A('⚽','play football'),A('🏃','run'),A('🛝','play on the swings'),A('🌳','walk'),A('🧺','have a picnic'),A('🪁','fly a kite')],
    station:[A('🚆','take a train'),A('🧳','travel with my family'),A('👀','watch trains'),A('👋','wave to people')],
    toyshop:[A('🧸','buy toys'),A('🚗','play with toy cars'),A('🧩','look at games'),A('🎁','choose a present')],
    mall:[A('🛍️','go shopping'),A('🎬','watch a film'),A('🍔','eat delicious food'),A('🎮','play games'),A('🧸','buy presents')],
    cinema:[A('🎬','watch films'),A('🍿','eat popcorn'),A('🥤','have a drink')],
    zoo:[A('🦒','see animals'),A('🐒','watch monkeys'),A('🐘','see elephants'),A('📸','take photos'),A('🦓','learn about animals')],
    library:[A('📚','read books'),A('📖','look at stories'),A('✏️','study English'),A('🎨','draw a picture')],
    restaurant:[A('🍜','eat noodles'),A('🍕','eat pizza'),A('🥟','eat dumplings'),A('🍦','eat ice cream'),A('🥢','try new food')],
    supermarket:[A('🛒','buy food'),A('🍎','choose some fruit'),A('🥛','buy milk'),A('🧺','help my family')],
    sports:[A('⚽','play football'),A('🏀','play basketball'),A('🏸','play badminton'),A('🏃','run'),A('🏊','swim')],
    playground:[A('🛝','play on the swings'),A('🧗','climb'),A('🏃','run'),A('🪁','fly a kite'),A('🛴','ride my scooter')],
    school:[A('📚','read books'),A('✏️','study English'),A('⚽','play with my friends'),A('🎨','draw pictures')],
    hospital:[A('🩺','see a doctor'),A('🤝','help people'),A('🌼','visit someone')],
    museum:[A('🦕','look at dinosaurs'),A('🏺','see old things'),A('📸','take photos'),A('🖼️','look at paintings')],
    icecream:[A('🍦','eat ice cream'),A('🍨','try new flavours'),A('🍓','choose my favourite topping')],
    bookshop:[A('📖','look at stories'),A('📚','buy books'),A('🧚','read a new story')],
    busstation:[A('🚌','take a bus'),A('🧳','travel with my family'),A('👀','watch the buses')],
    changzhi:[A('🏞️','visit the Taihang Mountains'),A('🏛️','visit a museum'),A('📸','take photos'),A('🥟','eat local food'),A('🚶','walk around the city')],
    beijing:[A('🏯','visit the Great Wall'),A('🏛️','visit museums'),A('📸','take photos'),A('🥟','eat local food'),A('🚶','walk around the city'),A('🏮','see Tiananmen Square')],
    shanghai:[A('🏙️','see tall buildings'),A('📸','take photos'),A('🛍️','go shopping'),A('🍜','eat delicious food'),A('🚶','walk around the city'),A('🚇','ride the metro')],
    sanya:[A('🏊','swim in the sea'),A('🐚','collect shells'),A('🏖️','play on the beach'),A('🏰','make sandcastles'),A('📸','take photos'),A('🍦','eat ice cream'),A('🐠','look at fish')],
    disneyland:[A('🎢','go on rides'),A('🎆','watch a show'),A('📸','take photos'),A('🎈','meet storybook characters'),A('🍦','eat ice cream')],
    greatwall:[A('🚶','walk along the wall'),A('📸','take photos'),A('⛰️','look at the mountains'),A('🧃','have a picnic')],
    beach:[A('🏊','swim in the sea'),A('🐚','collect shells'),A('🏖️','play on the beach'),A('🏰','make sandcastles'),A('📸','take photos'),A('🦀','look for crabs')],
    mountains:[A('🥾','go for a walk'),A('📸','take photos'),A('🌲','look at the trees'),A('🧺','have a picnic'),A('🦋','look for butterflies')]
  };

  const stages = [
    {title:'Choose a place',icon:'📍',help:'Where is your favourite place?'},
    {title:'Describe your place',icon:'✨',help:'Choose one or two describing words.'},
    {title:'What can you do there?',icon:'🎈',help:'Choose up to two things you can do there.'},
    {title:'Who do you go with?',icon:'👨‍👩‍👧',help:'Who do you like to go with?'},
    {title:'Why do you like it?',icon:'💛',help:'Choose a reason that feels right for your place.'}
  ];
  const categories = [
    {id:'town',label:'Places in town'}, {id:'fun',label:'Fun places'}, {id:'cities',label:'Cities & places to visit'}
  ];
  const descriptions = [A('🌷','beautiful'),A('😊','nice'),A('⭐','great'),A('🏢','big'),A('🐞','small'),A('🎉','fun'),A('🎢','exciting'),A('🧠','interesting'),A('🚦','busy'),A('🍃','quiet'),A('😎','cool'),A('✨','amazing')];
  const companions = [A('👨‍👩‍👧','my family'),A('👫','my friends'),A('👩','my mum'),A('👨','my dad'),A('👴','my grandparents'),A('🧑‍🤝‍🧑','my classmates'),A('👧','my cousin'),A('🐶','my dog')];
  const reasons = [A('❤️','fun'),A('😍','beautiful'),A('⭐','great'),A('😎','exciting'),A('📚','interesting'),A('🌳','quiet'),A('😊','nice'),A('✨','amazing'),A('🏞️','relaxing')];
  const reasonWords = {
    pool:['fun','beautiful','great','exciting','amazing'], park:['fun','beautiful','great','quiet','nice','relaxing'], station:['fun','great','exciting','interesting','nice'],
    toyshop:['fun','great','exciting','nice','amazing'], mall:['fun','great','exciting','interesting','nice'], cinema:['fun','great','exciting','interesting','nice'],
    zoo:['fun','beautiful','great','exciting','interesting','amazing'], library:['beautiful','great','interesting','quiet','nice','relaxing'],
    restaurant:['fun','great','interesting','nice','amazing'], supermarket:['fun','great','interesting','nice'], sports:['fun','great','exciting','amazing'],
    playground:['fun','beautiful','great','exciting','nice'], school:['fun','great','exciting','interesting','nice'], hospital:['great','interesting','quiet','nice'],
    museum:['beautiful','great','exciting','interesting','amazing'], icecream:['fun','great','exciting','nice','amazing'], bookshop:['great','interesting','quiet','nice','relaxing'],
    busstation:['great','exciting','interesting','nice'], changzhi:['beautiful','great','exciting','interesting','nice','amazing'],
    beijing:['fun','beautiful','great','exciting','interesting','amazing'], shanghai:['fun','great','exciting','interesting','amazing'],
    sanya:['fun','beautiful','great','exciting','amazing','relaxing'], disneyland:['fun','great','exciting','interesting','amazing'],
    greatwall:['fun','beautiful','great','exciting','interesting','amazing'], beach:['fun','beautiful','great','exciting','amazing','relaxing'],
    mountains:['beautiful','great','exciting','interesting','quiet','amazing','relaxing']
  };
  const state = {stage:0,category:'town',place:null,descriptions:[],activities:[],companion:null,reason:null};
  const $ = id => document.getElementById(id);

  function placeById(id){return places.find(p=>p.id===id)}
  function placeNameInSentence(place){
    if(place.id==='beach')return 'the beach';
    if(place.id==='mountains')return 'the mountains';
    if(place.id==='greatwall')return 'the Great Wall';
    if(place.kind==='city'||place.id==='disneyland')return place.name;
    return `the ${place.name.toLowerCase()}`;
  }
  function placePhrase(place){
    const adjectives=state.descriptions.map(item=>item.label).join(' and ');
    const adjectiveArticle=/^[aeiou]/i.test(state.descriptions[0]?.label||'lovely')?'an':'a';
    if(place.kind==='city') return `It's ${adjectives ? adjectiveArticle+' '+adjectives : 'a lovely'} city.`;
    if(place.kind==='mountains') return `They're ${adjectives || 'beautiful'} mountains.`;
    return `It's ${adjectives ? adjectiveArticle+' '+adjectives : 'a lovely'} spot.`;
  }
  function getSentences(){
    if(!state.place)return [];
    const p=placeById(state.place);const out=[`My favourite place is ${placeNameInSentence(p)}.`];
    if(state.stage>=1&&state.descriptions.length)out.push(placePhrase(p));
    if(state.stage>=2&&state.activities.length){
      const labels=state.activities.map(x=>x.label);
      const action=labels.length===1?labels[0]:`${labels[0]} and ${labels[1]}`;
      out.push(`I can ${action} there.`);
    }
    if(state.stage>=3&&state.companion)out.push(`I go there with ${state.companion}.`);
    if(state.stage>=4&&state.reason)out.push(`I like it because it's ${state.reason}.`);
    return out;
  }
  function renderPreview(){
    const lines=$('preview-lines');lines.replaceChildren();const sentences=getSentences();
    if(!sentences.length){lines.innerHTML='<p class="preview-empty">Choose a place to start<br>building your paragraph 🌱</p>';return}
    sentences.forEach((sentence,index)=>{const p=document.createElement('p');p.className='preview-line'+(index===sentences.length-1?' current':'');p.textContent=sentence;lines.append(p)});
  }
  function renderProgress(){
    const nav=$('progress');nav.replaceChildren();stages.forEach((stage,index)=>{const b=document.createElement('button');b.type='button';b.className='step-pill'+(state.stage===index?' active':index<state.stage?' done':'');b.textContent=`${index+1} · ${stage.title}`;b.setAttribute('aria-current',state.stage===index?'step':'false');b.addEventListener('click',()=>{if(index<=state.stage){state.stage=index;render()}});nav.append(b)});
  }
  function buttonTile(item,selected,handler,extraClass='word-tile'){
    const b=document.createElement('button');b.type='button';b.className=extraClass+(selected?' selected':'');b.setAttribute('aria-pressed',selected?'true':'false');
    const emoji=document.createElement('span');emoji.className='emoji';emoji.setAttribute('aria-hidden','true');emoji.textContent=item.emoji;
    const label=document.createElement('span');label.className=extraClass==='place-card'?'place-name':'';label.textContent=item.label;
    b.append(emoji,label);b.addEventListener('click',handler);return b;
  }
  function renderPlaceChoices(root){
    const tabs=document.createElement('div');tabs.className='category-tabs';tabs.setAttribute('aria-label','Place categories');
    categories.forEach(category=>{const b=document.createElement('button');b.type='button';b.className='category-tab'+(state.category===category.id?' active':'');b.textContent=category.label;b.setAttribute('aria-pressed',state.category===category.id);b.addEventListener('click',()=>{state.category=category.id;render()});tabs.append(b)});
    root.append(tabs);const grid=document.createElement('div');grid.className='place-grid';
    places.filter(p=>p.groups.includes(state.category)).forEach(place=>grid.append(buttonTile({emoji:place.emoji,label:place.name},state.place===place.id,()=>{
      if(state.place!==place.id){state.place=place.id;state.activities=[];state.reason=null;}render();
    },'place-card')));root.append(grid);
  }
  function renderMulti(root,items,selected,onSelect,max){
    const note=document.createElement('p');note.className='selection-note';note.textContent=`Choose up to ${max} ${max===1?'word':'words'}.`;root.append(note);
    const conflicts={big:['small'],small:['big'],busy:['quiet'],quiet:['busy']};
    const grid=document.createElement('div');grid.className='word-grid';items.forEach(item=>{
      const isSelected=selected.some(x=>x.label===item.label);
      const b=buttonTile(item,isSelected,()=>{
        const exists=selected.some(x=>x.label===item.label);
        if(exists)onSelect(selected.filter(x=>x.label!==item.label));else if(selected.length<max&&!selected.some(x=>(conflicts[item.label]||[]).includes(x.label)))onSelect([...selected,item]);render();
      });
      b.disabled=!isSelected&&(selected.length>=max||selected.some(x=>(conflicts[item.label]||[]).includes(x.label)));
      grid.append(b);
    });root.append(grid);
  }
  function render(){
    const stage=stages[state.stage];$('stage-title').textContent=stage.title;$('stage-icon').textContent=stage.icon;$('stage-help').textContent=stage.help;$('stage-count').textContent=`STEP ${state.stage+1} OF 5`;
    const root=$('choices');root.replaceChildren();
    if(state.stage===0)renderPlaceChoices(root);
    if(state.stage===1)renderMulti(root,descriptions,state.descriptions,value=>state.descriptions=value,2);
    if(state.stage===2){const acts=state.place?activityLists[state.place]:[];renderMulti(root,acts,state.activities,value=>state.activities=value,2)}
    if(state.stage===3){const grid=document.createElement('div');grid.className='word-grid';companions.forEach(item=>grid.append(buttonTile(item,state.companion===item.label,()=>{state.companion=state.companion===item.label?null:item.label;render()})));root.append(grid)}
    if(state.stage===4){
      const compatible=reasons.filter(item=>reasonWords[state.place].includes(item.label));
      const grid=document.createElement('div');grid.className='word-grid';compatible.forEach(item=>grid.append(buttonTile(item,state.reason===item.label,()=>{state.reason=state.reason===item.label?null:item.label;render()})));root.append(grid);
    }
    const valid=[!!state.place, state.descriptions.length>0, state.activities.length>0, !!state.companion, !!state.reason][state.stage];
    $('back-button').disabled=state.stage===0;$('next-button').disabled=!valid;$('next-button').textContent=state.stage===4?'FINISH ✨':'NEXT →';
    renderProgress();renderPreview();
  }
  function startNew(){document.body.classList.remove('is-reading');state.stage=0;state.category='town';state.place=null;state.descriptions=[];state.activities=[];state.companion=null;state.reason=null;$('read-screen').hidden=true;$('builder-screen').hidden=false;render()}

  $('back-button').addEventListener('click',()=>{if(state.stage>0){state.stage--;render()}});
  $('next-button').addEventListener('click',()=>{if(state.stage<4){state.stage++;render()}else{const sentences=getSentences();const paragraph=$('read-sentences');paragraph.replaceChildren();sentences.forEach((sentence,index)=>{if(index)paragraph.append(document.createTextNode(' '));const span=document.createElement('span');span.className=`paragraph-sentence sentence-color-${index%5+1}`;span.textContent=sentence;paragraph.append(span)});$('builder-screen').hidden=true;$('read-screen').hidden=false;document.body.classList.add('is-reading')}});
  $('reset-button').addEventListener('click',startNew);
  const fullscreenButton=$('fullscreen-button');
  function updateFullscreenButton(){
    const active=!!document.fullscreenElement;
    fullscreenButton.setAttribute('aria-pressed',active?'true':'false');
    fullscreenButton.setAttribute('aria-label',active?'Exit fullscreen':'Enter fullscreen');
    fullscreenButton.querySelector('span').textContent=active?'Exit fullscreen':'Fullscreen';
  }
  fullscreenButton.addEventListener('click',()=>{
    if(document.fullscreenElement){document.exitFullscreen?.().catch(()=>{});return}
    document.documentElement.requestFullscreen?.().catch(()=>{});
  });
  document.addEventListener('fullscreenchange',updateFullscreenButton);
  $('edit-button').addEventListener('click',()=>{document.body.classList.remove('is-reading');$('read-screen').hidden=true;$('builder-screen').hidden=false;state.stage=4;render()});
  $('new-student-button').addEventListener('click',startNew);
  render();
})();
