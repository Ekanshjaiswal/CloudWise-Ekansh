const c=require('./config');
function estimate(w){
 if(!w || !Number.isInteger(w.users)||w.users<1||w.users>1e7||!Array.isArray(w.traffic)||w.traffic.length!==24||w.traffic.some(x=>typeof x!=='number'||!Number.isFinite(x)||x<0||x>1e7)||['storage','transfer'].some(k=>typeof w[k]!=='number'||!Number.isFinite(w[k])||w[k]<0||w[k]>1e9)||typeof w.os!=='boolean'||typeof w.campus!=='boolean') throw Error('Enter valid users, 24 non-negative traffic values, storage and transfer.');
 const peak=Math.max(...w.traffic), size=c.sizes.find(s=>s.capacity*c.target>=peak)||c.sizes[2];
 const needed=(t,cap)=>Math.max(c.minimum,Math.ceil(t/(cap*c.target)));
 const simulate=(cap,price)=>{const required=w.traffic.map(t=>needed(t,cap));const fixed=Math.max(...required);let active=required[0];const hours=required.map((n,i)=>{if(i>0) active=n>active?Math.max(active,required[i-1]):n;return {hour:i,traffic:w.traffic[i],required:n,active,breach:w.traffic[i]>active*cap,utilization:w.traffic[i]/(active*cap)};});const used=hours.reduce((s,h)=>s+h.active,0), fixedHours=fixed*24;return {hours,fixed,used,waste:(fixedHours-used)/fixedHours*100,saved:(fixedHours-used)*price*30,monthly:used*price*30};};
 const sim=simulate(size.capacity,size.price), ps=simulate(c.paas.capacity,c.paas.price), extras=w.storage*c.storage+w.transfer*c.transfer;
 const costs=[['On-demand IaaS',sim.monthly],['Reserved IaaS',sim.fixed*c.hours*size.price*(1-c.reservedDiscount)],['PaaS',ps.monthly],['SaaS',w.users*c.saas],['On-premise',Math.ceil(peak/(400*c.target))>1?null:c.onPrem/c.months+c.upkeep]].map(([name,compute])=>({name,compute,storage:compute===null?null:w.storage*c.storage,transfer:compute===null?null:w.transfer*c.transfer,total:compute===null?null:compute+extras}));
 const service=w.os?'IaaS':'PaaS', deployment=w.campus?'Private':'Public';
 return {service,deployment,reasons:[w.os?'OS-level control requires IaaS.':'PaaS reduces infrastructure management for an application.',w.campus?'Campus-only data requires a private deployment.':'Public cloud supports flexible on-demand resources.'],size:size.name,capacity:size.capacity,sim,costs};
}
module.exports={estimate};
