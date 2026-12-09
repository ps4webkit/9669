(function(){
'use strict';
var $=function(id){return document.getElementById(id);},cache=window.applicationCache;
var match=/PlayStation 4[ /](\d{1,2}\.\d{2})\b/i.exec(navigator.userAgent);
var fw=match?match[1]:null,route=window.hostFirmware.route(fw);
var ready=false,started=false,finished=false,frame=null,runId=null;
var entries=[],received=0,last='',stats={success:0,failure:0,interrupted:0,pending:null};
var statsKey='alizhon.ps4.'+fw+'.stats.v1',statsSaved=true;
var targets={doublefree:'ran/doublefree/index.html',psfree:'ran/psfree/index.html',badhoist:'ran/badhoist/index.html',wobkot:'ran/wobkot/index.html'};
var types={doublefree:'statusG2',psfree:'statusPSFree',badhoist:'status672',wobkot:'statusWobkot'};
function number(n){return typeof n==='number'&&isFinite(n)&&n>=0?Math.min(999999,Math.floor(n)):0;}
function drawStats(){var total=stats.success+stats.failure;$('successCount').textContent=stats.success;$('failureCount').textContent=stats.failure;$('interruptedCount').textContent=stats.interrupted;$('successRate').textContent=total?Math.round(100*stats.success/total)+'%':'—';$('rateDetail').textContent=total?stats.success+' из '+total+' завершённых':'Нет завершённых попыток';$('statsHint').textContent=statsSaved?'На этой PS4':'Сохранение недоступно';}
function saveStats(){try{localStorage.setItem(statsKey,JSON.stringify(stats));}catch(e){statsSaved=false;}drawStats();}
function loadStats(){try{var s=JSON.parse(localStorage.getItem(statsKey)||'null');if(s){stats.success=number(s.success);stats.failure=number(s.failure);stats.interrupted=number(s.interrupted);stats.pending=s.pending&&typeof s.pending.id==='string'?s.pending:null;}}catch(e){statsSaved=false;}if(route&&stats.pending){stats.interrupted=number(stats.interrupted+1);stats.pending=null;saveStats();}drawStats();}
function begin(){runId=String(Date.now())+'-'+Math.random();stats.pending={id:runId,at:Date.now()};saveStats();}
function record(kind){if(!runId)return;if(stats.pending&&stats.pending.id===runId)stats.pending=null;if(kind==='ok')stats.success=number(stats.success+1);else if(kind==='fail')stats.failure=number(stats.failure+1);runId=null;saveStats();}
function status(title,detail){$('statusTitle').textContent=title;$('statusDescription').textContent=detail;}
function signal(text){$('hostSignal').hidden=!text;document.body.classList.toggle('signal-ready',!!text);if(text)$('hostSignalText').textContent=text;}
function notice(text,kind){$('notice').textContent=text;$('notice').className='notice'+(text?' show':'')+(kind?' '+kind:'');}
function step(n,state){var el=$('step'+n);el.className=state||'';el.querySelector('em').textContent=state==='done'?'Готово':state==='active'?'В работе':state==='failed'?'Ошибка':'Ожидание';var count=0;for(var i=3;i<=5;i++)if($('step'+i).className==='done')count++;var p=Math.round(count*100/3);$('launchProgressFill').style.width=p+'%';$('launchProgressValue').textContent=p+'%';$('launchMeter').setAttribute('aria-valuenow',p);}
function log(msg,kind){if(!msg)return;msg=String(msg).replace(/<[^>]*>/g,'').replace(/\s+/g,' ').slice(0,350).trim();if(!msg||msg===last)return;last=msg;entries.push({text:msg,kind:kind||''});if(entries.length>50)entries.shift();received++;if(!$('journal').hidden)window.hostJournal.render(entries,received);$('logCount').textContent=received;}
function progress(p,label){p=Math.max(0,Math.min(100,Math.round(p)));$('cacheFill').style.width=p+'%';$('cachePercent').textContent=p+'%';if(label)$('cacheText').textContent=label;}
function autoEnabled(){return window.hostPreferences.autoStartEnabled();}
function scheduleAuto(){if(autoEnabled()&&ready&&!started&&route)launch();}
function readyDisplay(){status('Готово к запуску',autoEnabled()?'Автоматический запуск начнётся после загрузки файлов.':'Нажмите «ВЗЛОМ» для FW '+fw+'.');signal((autoEnabled()?'АВТОВЗЛОМ':'ХОСТ ГОТОВ')+' · FW '+fw);$('launch').textContent=autoEnabled()?'АВТО':'ВЗЛОМ';$('buttonHint').textContent=autoEnabled()?'Автовзлом включён':'Один запуск за раз';}
function cacheReady(text){if(started)return;ready=true;$('cacheProgress').hidden=true;progress(100,'Файлы готовы');step(2,'done');$('launch').disabled=false;readyDisplay();log(text,'good');scheduleAuto();}
function cacheFailed(text){if(started)return;ready=false;$('launch').disabled=true;step(2,'failed');status('Офлайн-файлы не готовы',text);notice('Проверьте соединение и обновите страницу.','error');log(text,'bad');}
function finish(kind,msg){
 if(finished)return;finished=true;record(kind);
 if(kind==='fail'){document.body.classList.add('error-state');step($('step5').className==='active'?5:$('step4').className==='active'?4:3,'failed');status('Запуск не завершён','Перед повторной попыткой перезапустите PS4.');$('launch').textContent='ОШИБКА';notice('Подробности — в журнале запуска.','error');}
 else {document.body.classList.add('done-state');for(var i=3;i<=5;i++)step(i,'done');status(kind==='reused'?'Взлом уже активен':'Запуск завершён',kind==='reused'?'Повторный запуск не добавлен в счётчик.':'Проверьте GoldHEN на консоли.');$('launch').textContent='ГОТОВО';signal(kind==='reused'?'ВЗЛОМ УЖЕ АКТИВЕН':'ЗАПУСК ЗАВЕРШЁН');}
 $('buttonHint').textContent=kind==='fail'?'Повторите после перезагрузки PS4':'Готово';log(msg,kind==='fail'?'bad':'good');
}
function launch(){
 if(!route||!ready||started)return;
 started=true;begin();$('launch').disabled=true;
 // Run the original chain immediately in a hidden same-page frame.
 // The dashboard and counters stay visible; only its animations stop.
 document.body.classList.add('launching');
 frame=document.createElement('iframe');frame.title='PS4 WEBKIT '+route;
 frame.style.cssText='position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;border:0';
 frame.onerror=function(){finish('fail','Не удалось открыть цепочку.');};
 frame.src=targets[route];document.body.appendChild(frame);
 status('Запуск взлома','Выполняется цепочка для FW '+fw+'.');step(3,'active');$('launch').textContent='В ПРОЦЕССЕ';$('buttonHint').textContent='Дождитесь результата';
}
window.addEventListener('message',function(e){
 if(!started||finished||!frame||e.source!==frame.contentWindow||e.origin!==location.origin||!e.data||e.data.type!==types[route])return;
 var msg=String(e.data.msg||'').replace(/<[^>]*>/g,'').slice(0,350);
 log(msg,e.data.cls==='error'?'bad':'');
 if(/Achieved ARW|WebKit.*succeed|PSFree.*succeed|Primitive|Entrypoint succeeded|Exploit Setup complete|corrupted/i.test(msg)&&$('step3').className==='active'){step(3,'done');step(4,'active');}
 if(/Achieved jailbreak|Kernel exploit succeeded|Initiate jailbreak|bin thread|GoldHEN|Homebrew Enabler/i.test(msg)&&$('step4').className==='active'){step(4,'done');step(5,'active');}
 if(!e.data.final)return;
 var success=e.data.final==='ok'||e.data.final===true&&/HOST-GOLDHEN-DONE|Homebrew Enabler loaded|GoldHEN.*Loaded|Already jailbroken/i.test(msg);
 finish(success?(/Already jailbroken|GoldHEN is Already Loaded/i.test(msg)?'reused':'ok'):'fail',msg);
});
$('launch').addEventListener('click',launch);
$('journalToggle').addEventListener('click',function(){var open=$('journal').hidden;if(open)window.hostPanels.close(false);$('journal').hidden=!open;$('journalToggle').setAttribute('aria-expanded',open?'true':'false');if(open){window.hostJournal.render(entries,received);$('journalClose').focus();}});
$('journalClose').addEventListener('click',function(){window.hostJournal.close();$('journalToggle').focus();});
document.addEventListener('host-autostart-change',function(){if(started)return;if(ready){readyDisplay();scheduleAuto();}else if(autoEnabled())$('buttonHint').textContent='Автовзлом включён · ждём файлы';});
loadStats();step(1,'active');if(!fw){step(1,'failed');status('Откройте хост на PS4','Версия прошивки определяется на консоли.');$('buttonHint').textContent='Запуск только на PS4';log('Браузер PS4 не обнаружен.','warn');return;}
$('fwBadge').textContent='FW '+fw;
if(!route){step(1,'failed');status('Прошивка не поддерживается','Для FW '+fw+' нет подходящей цепочки в этом комплекте.');notice('Используйте только цепочку для своей прошивки.','error');return;}
step(1,'done');step(2,'active');log('Обнаружена PS4 FW '+fw+' · '+route,'good');if(!cache){cacheFailed('AppCache недоступен в этом браузере.');return;}
cache.addEventListener('downloading',function(){if(started)return;ready=false;signal('');$('launch').disabled=true;step(2,'active');$('cacheProgress').hidden=false;status('Сохраняем офлайн-файлы','Дождитесь завершения загрузки.');});
cache.addEventListener('progress',function(e){if(!started&&e.lengthComputable&&e.total)progress(Math.min(99,e.loaded/e.total*100),'Сохранение файлов');});
cache.addEventListener('cached',function(){cacheReady('Кэш установлен.');});
cache.addEventListener('noupdate',function(){cacheReady('Кэш актуален.');});
cache.addEventListener('updateready',function(){if(started){log('Обновление готово; перезапустите браузер после запуска.','warn');return;}ready=false;$('launch').disabled=true;try{cache.swapCache();}catch(e){}status('Обновление готово','Закройте и заново откройте браузер PS4.');notice('Файлы обновились. Перезапустите браузер.','warn');});
cache.addEventListener('error',function(){if(started)return;if(cache.status===cache.IDLE)cacheReady('Используется сохранённый кэш.');else cacheFailed('Ошибка сохранения офлайн-файлов.');});
cache.addEventListener('obsolete',function(){cacheFailed('Манифест удалён с сервера.');});
if(cache.status===cache.IDLE)cacheReady('Используется сохранённый кэш.');else if(cache.status===cache.UPDATEREADY){try{cache.swapCache();}catch(e){}status('Обновление готово','Перезапустите браузер.');}else{$('cacheProgress').hidden=false;status('Проверяем офлайн-файлы','Дождитесь установки кэша.');}
})();
