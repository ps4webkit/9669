(function(){
  'use strict';
  var psfree={'6.70':1,'6.71':1,'7.00':1,'7.01':1,'7.02':1,'7.50':1,'7.51':1,'7.55':1,'8.00':1,'8.01':1,'8.03':1,'8.50':1,'8.52':1};
  function route(fw){
    if(fw==='5.05'||fw==='5.07')return 'doublefree';
    if(fw==='6.72')return 'badhoist';
    if(psfree[fw])return 'psfree';
    if(/^\d{1,2}\.\d{2}$/.test(fw||'')){
      var v=Number(fw);
      if(v>=9&&v<=14.02)return 'wobkot';
    }
    return null;
  }
  window.hostFirmware={route:route,fullList:'5.05–5.07; 6.70–6.72; 7.00–8.52 (поддерживаемые версии); 9.00–14.02 (маршрут Wobkot)',payload:function(fw){return {route:route(fw),name:'GoldHEN',version:'',source:'PS4 WEBKIT'};}};
})();
