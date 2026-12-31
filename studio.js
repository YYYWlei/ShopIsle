'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const screens=[
  ['settings','基础设置','对照后台与本地目标，选中运费行查看收费和免邮边界。'],
  ['policy','政策发布','预览六项政策的来源页面与链接。确认发布前逐店备份。'],
  ['batch','批量执行','核对全渠道发布选项、商品系列和首页 SEO。'],
  ['library','商品库','粘贴四个域名，预览编号 01–04 的分配结果。'],
  ['home','总览','16 家店铺中，10 家已核验，2 家执行中，2 家需核对，2 家待处理。'],
  ['dark','深色','深色界面配合紧凑行高，让同一屏放下更多店铺。'],
  ['gallery','模板','100 套首页版式，可按行业、图位和名称筛选。'],
  ['recommend','选模','两张独立样图，三种候选版式，图位缺口逐款列出。'],
  ['inspect','桌面巡检','旧版示例按钮留了空链接，红框标出了具体位置。'],
  ['inspect-mobile','手机巡检','切换到 390 × 844 模拟视口，核对同一处按钮。'],
  ['costs','成本','根据自填单价估算用量成本，查看近七天或八周走势。']
];
function screenshot(key){
  if(['settings','policy','batch','library','home','dark'].includes(key))return 'assets/v2140/'+key+'.png';
  const group=['home','dark','recommend','inspect','inspect-mobile'].includes(key)?'v241':'v24';
  return 'assets/'+group+'/'+key+'.png';
}
let current=0;
function showScreen(idx){
  current=(idx+screens.length)%screens.length;
  const [key,name,caption]=screens[current];
  $('#screenImage').src=screenshot(key);
  $('#screenImage').alt='ShopIsle 店屿 · '+name+'界面';
  $('#screenCaption').textContent=(['settings','policy','batch','library','home','dark'].includes(key)?'v2.14.0':'历史版本')+' · 模拟数据　'+caption;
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
  const raw=location.hash.slice(1);
  const key=({'v2.7.0':'v2.7.2','v2.7.1':'v2.7.2','v2.4.0':'v2.4.1'})[raw] || (/^v1[.]9[.][0-6]$/.test(raw)?'v1.9.7':raw);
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
$$('.views290 button').forEach(button=>button.onclick=()=>openViewer('screen',Number(button.dataset.view)));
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

const familySamples=[[["拱廊田园", 0], ["植物标本", 1], ["橘园晨光", 2], ["苔绿花舍", 3], ["花束纪事", 4]], [["拼贴画廊", 1], ["错层橱窗", 2], ["书页拼版", 3], ["鲜果拼盘", 4], ["玩偶剧场", 0]], [["网格蓝图", 2], ["方格索引", 3], ["数码矩阵", 4], ["收纳方舱", 0], ["键盘阵列", 1]], [["圆弧趣味", 3], ["紫藤圆景", 4], ["毛球星球", 0], ["摇篮微风", 1], ["宠窝圆窗", 2]], [["全屏留白", 4], ["艺廊单品", 0], ["瓷白家书", 1], ["香水玻璃房", 2], ["白墙艺展", 3]], [["工业目录", 0], ["车库看板", 1], ["靛蓝工装", 2], ["木作工台", 3], ["汽车养护", 4]], [["横幅画报", 1], ["三栏特刊", 2], ["秀场横刊", 3], ["油墨版画", 4], ["黑胶唱片", 0]], [["双景画框", 2], ["深海对开", 3], ["夜幕画刊", 4], ["晶石星夜", 0], ["镜头暗房", 1]], [["三联艺廊", 3], ["主副画册", 4], ["空间选集", 0], ["色谱橱窗", 1], ["唇彩色卡", 2]], [["酒红画册", 4], ["丝绒匣", 0], ["针织档案", 1], ["领带裁线", 2], ["理容名帖", 3]], [["城市橱窗", 0], ["蓝调展台", 1], ["脉冲跑道", 2], ["街头鞋墙", 3], ["游戏主场", 4]], [["陶土边栏", 1], ["石砌边框", 2], ["胡桃工坊", 3], ["暖木长廊", 4], ["客厅剖面", 0]], [["丝带画框", 2], ["香草挂签", 3], ["旅行衣橱", 4], ["海岸泳装", 0], ["童装乐园", 1]], [["旅行明信片", 3], ["露台长卷", 4], ["条纹度假", 0], ["山脊营地", 1], ["破浪潮汐", 2]], [["森林宽景", 4], ["林间折页", 0], ["窗边手记", 1], ["瑜伽呼吸", 2], ["后院小径", 3]], [["双层导览", 0], ["清露试验室", 1], ["机械时刻", 2], ["光学对焦", 3], ["随身小站", 4]], [["陶彩餐桌", 1], ["灯火长桌", 2], ["手冲日志", 3], ["麦穗烘房", 4], ["茶席留香", 0]], [["云感织物", 2], ["软装织格", 3], ["水岸盥洗", 4], ["浴盐月湾", 0], ["晾晒日光", 1]], [["模块沙龙", 3], ["电台频谱", 4], ["香料市集", 0], ["可可分格", 1], ["绘本阶梯", 2]], [["车轮轨迹", 4], ["遛狗路线", 0], ["水族蓝湾", 1], ["日程手帐", 2], ["机车驿站", 3]]];
function showFamily(){
 const labels=['等宽网格','横向列表','主图带小图','居中卡片','错层双栏'];
 $('#variants').innerHTML=familySamples[Number($('#family').value)].map(([name,r],i)=>
 '<div><div aria-hidden="true" class="diagram r'+r+'">'+ '<i></i>'.repeat(4)+'</div><b>'+String.fromCharCode(65+i)+' · '+name+'</b><small>'+labels[r]+'</small></div>').join('');
}
$('#family').addEventListener('change',showFamily);
showFamily();
