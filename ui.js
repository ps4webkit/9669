(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var ua=/PlayStation 4[ /](\d{1,2}\.\d{2})\b/i.exec(navigator.userAgent),fw=ua?ua[1]:null,route=window.hostFirmware.route(fw);
var cache=window.applicationCache,started=false,finished=false,frame=null,runId=null,last='',received=0;
var key='alizhon.ps4.'+fw+'.stats.v1',stats={success:0,failure:0,interrupted:0,pending:null},storageOK=true;
var paths={doublefree:'ran/doublefree/index.html',psfree:'ran/psfree/index.html',badhoist:'ran/badhoist/index.html',wobkot:'ran/wobkot/index.html'};
var types={doublefree:'statusG2',psfree:'statusPSFree',badhoist:'status672',wobkot:'statusWobkot'};
function num(n){return typeof n==='number'&&isFinite(n)&&n>=0?Math.min(999999,Math.floor(n)):0;}
function drawStats(){var total=stats.success+stats.failure;$('successCount').textContent=stats.success;$('failureCount').textContent=stats.failure;$('interruptedCount').textContent=stats.interrupted;$('successRate').textContent=total?Math.round(stats.success/total*100)+'%':'—';$('rateDetail').textContent=total?stats.success+' из '+total+' завершённых':'Нет завершённых попыток';$('statsHint').textContent=storageOK?'На этой PS4':'Сохранение недоступно';}
function saveStats(){try{localStorage.setItem(key,JSON.stringify(stats));}catch(e){storageOK=false;}drawStats();}
function readStats(){try{var data=JSON.parse(localStorage.getItem(key)||'null');if(data){stats.success=num(data.success);stats.failure=num(data.failure);stats.interrupted=num(data.interrupted);stats.pending=data.pending&&typeof data.pending.id==='string'?data.pending:null;}}catch(e){storageOK=false;}if(route&&stats.pending){stats.interrupted=num(stats.interrupted+1);stats.pending=null;saveStats();}drawStats();}
function begin(){runId=String(Date.now())+'-'+Math.random();stats.pending={id:runId,at:Date.now()};saveStats();}
function record(kind){if(!runId)return;if(stats.pending&&stats.pending.id===runId)stats.pending=null;if(kind==='ok')stats.success=num(stats.success+1);else if(kind==='fail')stats.failure=num(stats.failure+1);runId=null;saveStats();}
function status(title,description){$('statusTitle').textContent=title;$('statusDescription').textContent=description;}
function log(text,kind){text=String(text||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').slice(0,300).trim();if(!text||text===last)return;last=text;var box=$('log'),line=document.createElement('div');if(!received)box.textContent='';line.textContent=text;line.className=kind||'';box.appendChild(line);while(box.childNodes.length>18)box.removeChild(box.firstChild);box.scrollTop=box.scrollHeight;received++;$('logCount').textContent=received;$('journalCount').textContent=received;$('logRange').textContent='Последние '+Math.min(received,18)+' из '+received+' сообщений';}
function step(n,state){var node=$('step'+n);if(!node)return;node.className=state;node.querySelector('em').textContent=state==='done'?'Готово':state==='active'?'В работе':state==='failed'?'Ошибка':'Ожидание';var done=0;for(var i=1;i<=5;i++)if($('step'+i).className==='done')done++;var percent=started?done*20:0;$('launchMeter').setAttribute('aria-valuenow',percent);$('launchProgressFill').style.width=percent+'%';$('launchProgressValue').textContent=percent+'%';}
function progress(percent){percent=Math.max(0,Math.min(100,Math.round(percent)));$('cachePercent').textContent=percent+'%';$('cacheFill').style.width=percent+'%';}
function finish(kind,msg){if(finished)return;finished=true;record(kind);log(msg,kind==='fail'?'bad':'good');if(kind==='fail'){document.body.classList.add('error-state');step($('step5').className==='active'?5:$('step4').className==='active'?4:3,'failed');status('Запуск не завершён','Перед повторной попыткой перезапустите PS4.');$('notice').textContent='Подробности показаны в журнале.';}else{document.body.classList.add('done-state');step(3,'done');step(4,'done');step(5,'done');status(kind==='reused'?'Взлом уже активен':'Запуск завершён',kind==='reused'?'Повторная попытка не засчитана.':'Проверьте GoldHEN на консоли.');$('notice').textContent=kind==='reused'?'GoldHEN уже был запущен.':'Цепочка сообщила об успешном завершении.';}}
function launch(){
 if(started||!route)return;
 started=true;begin();$('cacheProgress').hidden=true;step(2,'done');step(3,'active');status('Запуск взлома','Цепочка для FW '+fw+' запускается автоматически.');log('Запуск для FW '+fw+'.');
 frame=document.createElement('iframe');frame.src=paths[route];frame.style.cssText='position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;border:0';frame.title='PS4 WEBKIT '+route;
 frame.onerror=function(){finish('fail','Не удалось загрузить цепочку.');};document.body.appendChild(frame);
}
window.addEventListener('message',function(e){
 if(!started||finished||!frame||e.source!==frame.contentWindow||!e.data||e.data.type!==types[route])return;
 var msg=String(e.data.msg||'').replace(/<[^>]*>/g,'').slice(0,300);log(msg,e.data.cls==='error'?'bad':'');
 if(/Achieved ARW|WebKit.*succeed|PSFree.*succeed|Primitive|Entrypoint succeeded|Exploit Setup complete|corrupted/i.test(msg)&&$('step3').className==='active'){step(3,'done');step(4,'active');}
 if(/Achieved jailbreak|Kernel exploit succeeded|Initiate jailbreak|bin thread|GoldHEN|Homebrew Enabler/i.test(msg)&&$('step4').className==='active'){step(4,'done');step(5,'active');}
 if(!e.data.final)return;
 var good=e.data.final==='ok'||e.data.final===true&&/ALL DONE|\bDONE\b|Kernel exploit succeeded|PSFree.*AIO|AIO fixes applied|GoldHEN.*Loaded|GoldHEN installed|Already jailbroken|Homebrew Enabler loaded|===END===/i.test(msg);
 finish(good?(/Already jailbroken|GoldHEN is Already Loaded/i.test(msg)?'reused':'ok'):'fail',msg);
});
readStats();step(1,'active');if(!fw){step(1,'failed');status('Откройте хост на PS4','Запуск доступен на поддерживаемой консоли.');log('Браузер PS4 не обнаружен.','warn');return;}
$('fwBadge').textContent='FW '+fw;if(!route){step(1,'failed');status('Прошивка не поддерживается','Для FW '+fw+' нет подходящей цепочки.');log('Прошивка FW '+fw+' не поддерживается.','bad');return;}
step(1,'done');step(2,'active');log('Определена PS4 FW '+fw+'.');
if(!cache){step(2,'failed');status('Офлайн-кэш недоступен','Используйте штатный браузер PS4.');log('AppCache недоступен.','bad');return;}
cache.addEventListener('progress',function(e){if(started)return;$('cacheProgress').hidden=false;if(e.lengthComputable&&e.total)progress(Math.min(99,e.loaded/e.total*100));});
cache.addEventListener('downloading',function(){if(started)return;$('cacheProgress').hidden=false;status('Установка офлайн-кэша','Дождитесь загрузки файлов.');log('Сохраняем файлы для работы без интернета.');});
cache.addEventListener('cached',function(){if(started)return;progress(100);$('cacheProgress').hidden=true;step(2,'done');status('Кэш установлен','Закройте браузер PS4 и откройте хост снова.');log('Файлы сохранены. Откройте хост повторно для запуска.','good');});
cache.addEventListener('noupdate',launch);
cache.addEventListener('updateready',function(){try{cache.swapCache();}catch(e){}launch();});
cache.addEventListener('error',function(){if(cache.status===cache.IDLE||cache.status===cache.OBSOLETE){launch();return;}if(!started){step(2,'failed');status('Ошибка офлайн-кэша','Проверьте соединение и обновите хост.');log('Не удалось сохранить файлы.','bad');}});
if(cache.status===cache.IDLE||cache.status===cache.OBSOLETE)launch();else if(cache.status===cache.UPDATEREADY){try{cache.swapCache();}catch(e){}launch();}else{status('Проверка офлайн-файлов','На первой установке дождитесь сохранения кэша.');$('cacheProgress').hidden=false;}
})();
