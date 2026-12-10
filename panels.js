(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var key='alizhon.ps4.1302.preferences.v1';
var themes={
 dark:['#080b12','#101722','#1b2635','#f4f7fc','#d2deeb','#51647a','#8ae7ff','#0d1420','#ffffff0c','#1b293d'],
 indigo:['#11172a','#1b2945','#334d75','#fbfcff','#e0eaff','#7892ba','#9befff','#13243d','#d9eaff25','#2c4568'],
 matrix:['#07130d','#0b2014','#153822','#eafff0','#c6f6d2','#478a60','#93ffc0','#092516','#d5ffde10','#123b22'],
 graphite:['#0e1116','#1c232d','#303b48','#fafcff','#e0e7f1','#6b7c91','#bde9ff','#161e29','#ffffff12','#263242'],
 light:['#dce5ef','#f7faff','#e7eff8','#12233a','#334b65','#829ab2','#075b88','#ffffff','#ffffff55','#ffffff'],
 green:['#0b1b17','#122c23','#23513d','#f5fff7','#daf5e3','#559477','#9dffcc','#0d261d','#d0ffe015','#1d4435'],
 ocean:['#071522','#0d2b3e','#1b4a63','#f3fbff','#d8f1ff','#5e9fbb','#a7eeff','#082333','#d0ffff16','#17455e'],
 purple:['#130e20','#241636','#40285d','#fdf7ff','#eadcf7','#9161af','#e9baff','#1d0f2d','#f6dbff15','#372253'],
 wine:['#200e16','#371a28','#572b40','#fff8f9','#ffdee8','#a6647e','#ffbcd5','#27131f','#ffdbed10','#492437']
};
var glows={gold:'#ffd45c',ice:'#b8e1ff',cyan:'#5effe7',green:'#66ff9d',purple:'#c6a0ff',pink:'#ff8ddd',red:'#ff8888',white:'#ffffff'};
var defaults={theme:'dark',glow:'gold',name:'PS4',credit:'Специально для 4PDA Sony PlayStation 4 - Взлом. Особая благодарность всем разработчикам сцены.',showCredit:'show'};
var prefs={theme:defaults.theme,glow:defaults.glow,name:defaults.name,credit:defaults.credit,showCredit:defaults.showCredit};
try{var saved=JSON.parse(localStorage.getItem(key)||'null');if(saved){if(themes[saved.theme])prefs.theme=saved.theme;if(glows[saved.glow])prefs.glow=saved.glow;if(typeof saved.name==='string')prefs.name=saved.name.slice(0,24);if(typeof saved.credit==='string')prefs.credit=saved.credit.slice(0,180);if(saved.showCredit==='hide')prefs.showCredit='hide';}}catch(e){}
function apply(){var t=themes[prefs.theme],html=document.documentElement,root=html.style;var names=['--bg','--surface','--panel','--text','--muted','--line','--accent','--journal','--wash','--field'];for(var i=0;i<names.length;i++)root.setProperty(names[i],t[i]);html.setAttribute('data-theme',prefs.theme);root.setProperty('--glow',glows[prefs.glow]);root.setProperty('--success',prefs.theme==='light'?'#086b46':'#a6f7c9');root.setProperty('--failure',prefs.theme==='light'?'#a3292b':'#ffc6bf');root.setProperty('--warning',prefs.theme==='light'?'#7c5000':'#ffe3a1');$('consoleLabel').textContent=prefs.name||'PS4';$('footerCredit').textContent=prefs.credit;$('footerCredit').hidden=prefs.showCredit==='hide';}
function save(){try{localStorage.setItem(key,JSON.stringify(prefs));$('settingsNote').textContent='Настройки сохранены.';}catch(e){$('settingsNote').textContent='Сохранение настроек недоступно.';}}
function text(v,max){return String(v||'').replace(/[\x00-\x1f\x7f]/g,'').slice(0,max);}
$('themeChoice').value=prefs.theme;$('glowChoice').value=prefs.glow;$('consoleInput').value=prefs.name;$('creditInput').value=prefs.credit;$('creditChoice').value=prefs.showCredit;apply();
$('themeChoice').onchange=function(){if(themes[this.value]){prefs.theme=this.value;apply();save();}};
$('glowChoice').onchange=function(){if(glows[this.value]){prefs.glow=this.value;apply();save();}};
$('consoleInput').oninput=function(){prefs.name=text(this.value,24);apply();save();};
$('creditInput').oninput=function(){prefs.credit=text(this.value,180);apply();save();};
$('creditChoice').onchange=function(){prefs.showCredit=this.value==='hide'?'hide':'show';apply();save();};
var guides=[['Как пользоваться','Откройте страницу на PS4. При наличии готового офлайн-кэша запуск начнётся автоматически. При первой установке кэша дождитесь окончания загрузки, закройте браузер и откройте страницу снова.'],['Поддержка прошивок',window.hostFirmware.fullList],['Счётчики','Успех и ошибка учитываются по сообщению цепочки; прерванная страница учитывается отдельно при следующем открытии. Данные хранятся только в браузере этой PS4.'],['Если возникла ошибка','Проверьте журнал в центре экрана. Перед новой попыткой перезапустите PS4. При смене версии хоста дождитесь обновления кэша и заново откройте браузер.']];
var guidesDrawn=false;
function drawGuides(){if(guidesDrawn)return;guidesDrawn=true;for(var i=0;i<guides.length;i++){var row=document.createElement('div'),b=document.createElement('button'),p=document.createElement('p');row.className='guide-item';b.className='guide-toggle';b.type='button';b.textContent=guides[i][0];p.className='guide-body';p.textContent=guides[i][1];p.hidden=true;b.onclick=(function(x){return function(){x.hidden=!x.hidden;};})(p);row.appendChild(b);row.appendChild(p);$('guideList').appendChild(row);}}
function close(){$('extras').hidden=true;}
function open(which,title){close();$('extrasTitle').textContent=title;$('guidesView').hidden=which!=='guides';$('settingsView').hidden=which!=='settings';if(which==='guides')drawGuides();$('extras').hidden=false;$('extrasClose').focus();}
$('guidesOpen').onclick=function(){open('guides','Гайды');};$('settingsOpen').onclick=function(){open('settings','Настройки');};$('extrasClose').onclick=close;
window.addEventListener('keydown',function(e){if((e.key==='Escape'||e.keyCode===27)&&!$('extras').hidden)close();});
})();
