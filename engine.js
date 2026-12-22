import {config as c} from './config.js';
export function estimate(w){
 const {users,traffic,storage,dataOut,osControl,campus}=w;
 if(!Number.isInteger(users)||users<1||users>1e7||!Array.isArray(traffic)||traffic.length!==24||traffic.some(x=>!Number.isFinite(x)||x<0||x>1e8)||![storage,dataOut].every(x=>Number.isFinite(x)&&x>=0&&x<=1e9)||typeof osControl!=='boolean'||typeof campus!=='boolean') throw Error('Enter valid users, 24 nonnegative traffic values, storage, transfer and control choices.');
 const peak=Math.max(...traffic), need=(r,cap)=>Math.max(c.min,Math.ceil(r/(cap*c.target)));
 const size=Object.keys(c).filter(k=>['small','medium','large'].includes(k)).map(k=>({key:k,...c[k]})).map(s=>({...s,n:need(peak,s.capacity)})).sort((a,b)=>a.n*a.price-b.n*b.price)[0];
 const storageCost=storage*c.storage,transferCost=dataOut*c.transfer;
 const series=(cap)=>{let active=need(traffic[0],cap);return traffic.map((r,h)=>{const required=need(r,cap); if(h>0) active=required>active?Math.min(required,need(traffic[h-1],cap)):required;return {hour:h,traffic:r,required,active,breach:r>active*cap};});};
 const sim=series(size.capacity),fixed=need(peak,size.capacity),used=sim.reduce((a,b)=>a+b.active,0),fixedHours=fixed*24;
 const cost=(name,compute,extras=true)=>({name,compute,storage:extras?storageCost:0,transfer:extras?transferCost:0,total:compute+(extras?storageCost+transferCost:0)});
 const p=series(c.paas.capacity),paasHours=p.reduce((a,b)=>a+b.active,0)*30;
 const costs=[cost('On-demand IaaS',used*30*size.price),cost('Reserved IaaS',fixed*c.hours*size.price*(1-c.reservedDiscount)),cost('PaaS',paasHours*c.paas.price),cost('SaaS',users*c.saas,false),cost('On-premise',c.hardware/c.months+c.upkeep)];
 const service=osControl?'IaaS':users>=1000?'SaaS':'PaaS'; const deployment=campus?'Private':'Public';
 return {recommendation:{service,deployment,reasons:[osControl?'OS-level control requires IaaS.':users>=1000?'Large user base without OS control: consider SaaS.':'No OS control required: PaaS simplifies deployment.',campus?'Campus-only data favors private cloud.':'No campus-only restriction: public cloud is suitable.']},size:size.key,costs,simulation:sim,fixed,breachHours:sim.filter(x=>x.breach).map(x=>x.hour),wastePercent:100*(fixedHours-used)/fixedHours,savings:(fixedHours-used)*size.price*30};
}
