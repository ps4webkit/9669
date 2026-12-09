(function(){
'use strict';
var ua=/PlayStation 4[ /](\d{1,2}\.\d{2})\b/i.exec(navigator.userAgent);
var fw=ua?ua[1]:null;
var psfree={'6.70':1,'6.71':1,'7.00':1,'7.01':1,'7.02':1,'7.50':1,'7.51':1,'7.55':1,'8.00':1,'8.01':1,'8.03':1,'8.50':1,'8.52':1};
var route=fw==='5.05'||fw==='5.07'?'doublefree':fw==='6.72'?'badhoist':psfree[fw]?'psfree':fw&&Number(fw)>=9&&Number(fw)<=14.02?'wobkot':null;
var targets={doublefree:'ran/doublefree/index.html',psfree:'ran/psfree/index.html',badhoist:'ran/badhoist/index.html',wobkot:'ran/wobkot/index.html'};
var types={doublefree:'statusG2',psfree:'statusPSFree',badhoist:'status672',wobkot:'statusWobkot'};
var $=function(id){return document.getElementById(id);};
var frame=null,done=false,statsKey='alizhon.ps4.'+fw+'.stats.v1';
function log(text,kind){text=String(text||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').slice(0,300).trim();if(!text)return;var d=document.createElement('div');d.textContent=text;d.className=kind||'';var box=$('log');box.appendChild(d);while(box.childNodes.length>30)box.removeChild(box.firstChild);box.scrollTop=box.scrollHeight;}
function result(kind,msg){
 if(done)return;done=true;
 var data=null;
 try{data=JSON.parse(localStorage.getItem(statsKey)||'null');}catch(e){}
 if(data&&data.pending&&typeof data.pending.id==='string'){
  data.pending=null;
  if(kind==='ok'||kind==='fail')data[kind==='ok'?'success':'failure']=Math.min(999999,(Number(data[kind==='ok'?'success':'failure'])||0)+1);
  try{localStorage.setItem(statsKey,JSON.stringify(data));}catch(e){}
 }
 $('status').textContent=kind==='ok'?'Запуск завершён':kind==='reused'?'Взлом уже активен':'Запуск не завершён';
 $('detail').textContent=kind==='fail'?'Перед повторной попыткой перезапустите PS4.':kind==='reused'?'Повторный запуск не учитывается в статистике.':'Проверьте результат на консоли.';
 $('orb').textContent=kind==='fail'?'ОШИБКА':'ГОТОВО';$('orb').className='orb '+(kind==='fail'?'bad':'ok');$('back').hidden=false;
 log(msg,kind==='fail'?'bad':'ok');
}
$('fw').textContent=fw?'FW '+fw:'FW —';
if(!route){result('fail','Для этой версии нет цепочки.');return;}
window.addEventListener('message',function(e){
 if(done||!frame||e.source!==frame.contentWindow||e.origin!==location.origin||!e.data||e.data.type!==types[route])return;
 var msg=String(e.data.msg||'').replace(/<[^>]*>/g,'').slice(0,300);
 log(msg,e.data.cls==='error'?'bad':'');
 if(!e.data.final)return;
 var good=e.data.final==='ok'||e.data.final===true&&/HOST-GOLDHEN-DONE|Homebrew Enabler loaded|GoldHEN.*Loaded|Already jailbroken/i.test(msg);
 if(!good)result('fail',msg||'Цепочка остановилась.');
 else result(/Already jailbroken|GoldHEN is Already Loaded/i.test(msg)?'reused':'ok',msg);
});
// Only the small runner remains in memory while the exploit engine executes.
frame=document.createElement('iframe');frame.title='PS4 WEBKIT '+route;
frame.style.cssText='position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;border:0';
frame.onerror=function(){result('fail','Не удалось загрузить цепочку.');};
frame.src=targets[route];$('engine').appendChild(frame);
})();
