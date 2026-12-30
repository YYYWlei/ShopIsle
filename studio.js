'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const screens=[
  ['home','总览','默认同步结账草稿，两家示例店铺待核验。'],
  ['dark','深色','深色界面配合紧凑行高，让同一屏放下更多店铺。'],
  ['gallery','模板','100 套首页版式，可按行业、图位和名称筛选。'],
  ['recommend','选模','两张独立样图，三种候选版式，图位缺口逐款列出。'],
  ['inspect','桌面巡检','旧版示例按钮留了空链接，红框标出了具体位置。'],
  ['inspect-mobile','手机巡检','切换到 390 × 844 模拟视口，核对同一处按钮。'],
  ['costs','成本','根据自填单价估算用量成本，查看近七天或八周走势。']
];
function screenshot(key){
  if(key==='home')return 'assets/v271/home.png';
  const group=['home','dark','recommend','inspect','inspect-mobile'].includes(key)?'v241':'v24';
  return 'assets/'+group+'/'+key+'.png';
}
let current=0;
function showScreen(idx){
  current=(idx+screens.length)%screens.length;
  const [key,name,caption]=screens[current];
  $('#screenImage').src=screenshot(key);
  $('#screenImage').alt='ShopIsle 店屿 · '+name+'界面';
  $('#screenCaption').textContent=(key==='home'?'v2.7.1':'历史版本')+' · 模拟数据　'+caption;
  $$('#screenTabs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
}
screens.forEach((row,i)=>{
  const b=document.createElement('button');
  b.textContent=row[1];b.addEventListener('click',()=>showScreen(i));
  $('#screenTabs').append(b);
});
const versions=$$('#timeline a');
function showVersion(key){
  const target=versions.find(a=>a.dataset.release===key)||versions[0];
  versions.forEach(a=>{
    a.setAttribute('aria-current',String(a===target));
    document.getElementById(a.dataset.release).hidden=a!==target;
  });
  const nav=$('#timeline');
  if(nav.scrollWidth>nav.clientWidth){
    const r=target.getBoundingClientRect(),p=nav.getBoundingClientRect();
    nav.scrollLeft+=r.left-p.left-(p.width-r.width)/2;
  }
}
function route(){
  const key=location.hash.slice(1);
  if(key.startsWith('screens/')){
    const i=screens.findIndex(x=>x[0]===key.slice(8));
    if(i>=0)showScreen(i);
    $('#screens').scrollIntoView();
  }else if(versions.some(a=>a.dataset.release===key)){
    showVersion(key);
    $('#versions').scrollIntoView();
  }else if(key==='versions')showVersion(versions[0].dataset.release);
}
versions.forEach(a=>a.addEventListener('click',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
  ev.preventDefault();
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  showVersion(a.dataset.release);
  const pos=$('#timeline').getBoundingClientRect();
  if(pos.top<0)$('#versions').scrollIntoView();
}));
addEventListener('hashchange',route);
showScreen(0);showVersion(versions[0].dataset.release);
document.documentElement.classList.add('enhanced');

let device='d',page=0,filtered=catalog;
const per=6;
const source=(item,mode)=>'assets/templates/'+item.id+'-'+mode+'.jpg';
for(const field of new Set(catalog.map(item=>item.industry)))$('#industry').add(new Option(field,field));
function renderCards(){
  const grid=$('#grid'),pages=Math.ceil(filtered.length/per);
  grid.replaceChildren();grid.classList.toggle('mobile',device==='m');
  $$('[data-device]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.device===device)));
  $('#total').textContent=filtered.length+' / '+catalog.length+' 款';
  $('#page').textContent=pages?(page+1)+' / '+pages:'0 / 0';
  $('#prev').disabled=page===0;$('#next').disabled=page+1>=pages;
  if(!filtered.length){
    const p=document.createElement('p');p.className='none';p.textContent='没有找到匹配的版式，试试更换行业或重置筛选。';grid.append(p);
  }
  filtered.slice(page*per,page*per+per).forEach((item,i)=>{
    const b=document.createElement('button');b.className='card';
    const figure=document.createElement('span');figure.className='thumb';
    const image=new Image();image.loading='lazy';
    image.alt=item.name+(device==='d'?'电脑':'手机')+'首屏示意';image.src=source(item,device);figure.append(image);
    const title=document.createElement('strong'),serial=document.createElement('i'),sub=document.createElement('small');
    serial.textContent='NO. '+item.id;
    title.append(serial,item.name);sub.textContent=item.industry+'　·　'+item.images+' 个图位';
    b.append(figure,title,sub);
    b.addEventListener('click',()=>openViewer('template',page*per+i));
    grid.append(b);
  });
}
function filter(){
  const category=$('#industry').value,words=$('#search').value.toLowerCase().trim().split(/\s+/);
  filtered=catalog.filter(x=>(!category||x.industry===category)&&words.every(w=>
    [x.name,x.industry,x.use,'版式'+x.id,'layout'+x.id,x.images+'图'].join(' ').toLowerCase().includes(w)));
  page=0;renderCards();
}
$('#industry').onchange=filter;$('#search').oninput=filter;
$('#clear').onclick=()=>{$('#industry').value='';$('#search').value='';filter()};
$$('[data-device]').forEach(b=>b.onclick=()=>{device=b.dataset.device;renderCards()});
for(const [id,step] of [['#prev',-1],['#next',1]])$(id).onclick=()=>{
  page+=step;renderCards();$('.filters').scrollIntoView();
};
const dialog=$('#viewer');
let mode='screen',position=0,side='d',single;
function viewer(){
  const isCard=mode==='template';
  $('#left').hidden=$('#right').hidden=mode==='single'||(isCard&&filtered.length===1);
  $('#swap').hidden=!isCard;$('#viewNav').hidden=mode==='single';
  let title,url;
  if(isCard){
    const item=filtered[position];
    title='版式 '+item.id+' · '+item.name+'　'+(side==='d'?'电脑':'手机');
    url=source(item,side);
    $('#swap').textContent=side==='d'?'切换到手机':'切换到电脑';
  }else if(mode==='screen'){
    const [key,name]=screens[position];
    url=screenshot(key);title=name+' · 桌面实拍（演示数据）';
  }else{title=single.title;url=single.url}
  $('#viewTitle').textContent=title;$('#viewImage').alt=title;$('#viewImage').src=url;
  $('#imagePort').classList.remove('native');
  $('#imagePort').scrollTo(0,0);
}
function openViewer(kind,i){
  mode=kind;position=i;side=device;
  viewer();dialog.showModal();
}
function move(step){
  if(mode==='single')return;
  const n=mode==='template'?filtered.length:screens.length;
  position=(position+step+n)%n;viewer();
}
$('#screenButton').onclick=()=>openViewer('screen',current);
$$('.mini').forEach(b=>b.onclick=()=>{
  single={title:b.querySelector('img').alt,url:b.dataset.pic};
  openViewer('single',0);
});
$('#viewImage').onclick=()=>$('#imagePort').classList.toggle('native');
$('#swap').onclick=()=>{side=side==='m'?'d':'m';viewer()};
$('#close').onclick=()=>dialog.close();
$('#left').onclick=()=>move(-1);$('#right').onclick=()=>move(1);
dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
renderCards();route();
const amount=document.getElementById('amount');
if(amount){
  const refreshAllocation=()=>{
    const count=Number(amount.value);
    document.getElementById('each').textContent=count;
    document.getElementById('summary').textContent='共分配 '+count*4+' 件，剩余 '+(1200-count*4)+' 件';
  };
  amount.addEventListener('input',refreshAllocation);
  refreshAllocation();
}
