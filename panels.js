(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var key='alizhon.ps4.1302.preferences.v1';
var themes={dark:['#080a0e','#10141b','#202a39','#edf0f5','#b3bece','#363f50','#76d9ef'],indigo:['#11182b','#17223b','#253756','#edf2ff','#b6c6e1','#3b4c6a','#8acfe9'],matrix:['#07130d','#0b2014','#153822','#d7ffe3','#9aceac','#315e40','#78efaa'],graphite:['#151719','#22262b','#30363e','#f3f4f6','#c0c6cf','#4c535d','#cad9e5'],light:['#e5eaf1','#f8fafc','#e2e9f2','#142238','#43566e','#b0bdcc','#286c9f'],green:['#10211d','#18332b','#264d3f','#e1faf1','#acd3c3','#3b6656','#85e6bd'],ocean:['#091b29','#102e43','#20445c','#e5f6ff','#a8ccdf','#386178','#7ddaf1'],purple:['#1b122b','#2b1e40','#422c60','#f5eaff','#cdb5e4','#65507f','#d3a6ff'],wine:['#24131c','#3c202e','#542d40','#fff0f5','#debdcc','#775064','#f3a2c8']};
var glows={gold:'#ffd45c',ice:'#b8e1ff',cyan:'#5effe7',green:'#66ff9d',purple:'#c6a0ff',pink:'#ff8ddd',red:'#ff8888',white:'#ffffff'};
var defaults={theme:'dark',glow:'gold',name:'PS4',credit:'Специально для 4PDA Sony PlayStation 4 - Взлом. Особая благодарность всем разработчикам сцены.',showCredit:'show'};
var prefs={theme:defaults.theme,glow:defaults.glow,name:defaults.name,credit:defaults.credit,showCredit:defaults.showCredit};
try{var saved=JSON.parse(localStorage.getItem(key)||'null');if(saved){if(themes[saved.theme])prefs.theme=saved.theme;if(glows[saved.glow])prefs.glow=saved.glow;if(typeof saved.name==='string')prefs.name=saved.name.slice(0,24);if(typeof saved.credit==='string')prefs.credit=saved.credit.slice(0,180);if(saved.showCredit==='hide')prefs.showCredit='hide';}}catch(e){}
function apply(){var t=themes[prefs.theme],root=document.documentElement.style;var names=['--bg','--surface','--panel','--text','--muted','--line','--accent'];for(var i=0;i<names.length;i++)root.setProperty(names[i],t[i]);root.setProperty('--glow',glows[prefs.glow]);$('consoleLabel').textContent=prefs.name||'PS4';$('footerCredit').textContent=prefs.credit;$('footerCredit').hidden=prefs.showCredit==='hide';}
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
