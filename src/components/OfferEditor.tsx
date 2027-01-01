import {useState, type Dispatch,type SetStateAction} from 'react'
import {api} from '../lib/api'
import type {Row} from './workspace'
import {cost,range,type Estimate,type Rate} from '../lib/estimate'
import {plans} from '../shared/proposal'

const serviceFields:Record<string,string>={
 hours:'Engineering hours per month',additional:'Additional hourly rate ($)',increment:'Minimum billing increment (hours)',rollover:'Unused hours policy',availability:'Support availability',response:'Response target',overages:'Overage conditions',
 capacity:'Hosting specifications',storage:'Storage included (GB)',transfer:'Transfer included (GB per month)',
 storageRate:'Storage overage ($/GB)',transferRate:'Transfer overage ($/GB)',backup:'Backup frequency',retention:'Backup retention',monitoring:'Monitoring',recovery:'Recovery procedures',ssl:'SSL management'
}
const optionalMoney=['high','deliveryCost','researchCost','storage','transfer','increment','storageRate','transferRate']
type Check={issues:string[];active:Rate[];rates:Rate[];proposed:Estimate;previous:Estimate|null}
export function OfferEditor({policy,set,o}:{policy:Row;set:Dispatch<SetStateAction<Row>>;o:Row}){
 const offer=policy.offer
 const [solution,pick]=useState(0),[tier,choose]=useState(1),[plan,select]=useState(0)
 const [error,msg]=useState(''),[check,review]=useState<{report:Check;key:string}>()
 const key=JSON.stringify([policy,solution,tier])
 const report=check?.key===key?check.report:null
 function edit(fn:(v:Row)=>void){
 set(old=>{const copy=structuredClone(old);fn(copy.offer);copy.offer.reviewed=false;return copy})
 }
 function field(path:(string|number)[],name:string,title:string){
 const v=path.reduce<Row>((obj,k)=>obj[k],offer)[name]
 const nullable=optionalMoney.includes(name)||path.at(-1)==='costs'
 const numeric=nullable||typeof v==='number'
 return <label key={name}>{title}<input type={numeric?'number':'text'} min={numeric?0:undefined} step={numeric?.01:undefined} value={v??''} placeholder={nullable?'Needs review':''} maxLength={numeric?undefined:500} onChange={e=>{
 const value=numeric?(nullable&&e.target.value===''?null:+e.target.value):e.target.value
 edit(d=>{path.reduce<Row>((obj,k)=>obj[k],d)[name]=value})
 }}/></label>
 }
 const chooser=<div className="fields">
 <label>Company tier<select value={tier} onChange={e=>choose(+e.target.value)}>{o.tiers.map((v:string,i:number)=><option value={i} key={i}>{v}</option>)}</select></label>
 <label>Project category<select value={solution} onChange={e=>pick(+e.target.value)}>{offer.solutions.map((v:Row,i:number)=><option key={i} value={i}>{v.name}</option>)}</select></label>
 </div>
 return <div className="offerEditor">
 <h3>Customer pricing and readiness</h3>
 <p>Choose a tier and solution to edit or preview. A blank rate or cost is unresolved. Enter zero only for verified exclusions. Save a draft to keep your work.</p>
 {chooser}
 <details><summary>Development baseline and research</summary>
 <p>Growing company at basic complexity. Choose a single category. Leave the maximum blank for open-ended work. Delivery and research costs are internal, verified minimum delivery budgets at this scope.</p>
 <div className="fields">
 {Object.entries({name:'Public category',included:'Included features',low:'Starting price ($)',high:'Maximum price ($)',assumptions:'Internal delivery assumptions',deliveryCost:'Delivery cost ($)',researchCost:'Research cost ($)',scopeAdjustment:'Research scope adjustment ($)'}).map(([k,v])=>field(['solutions',solution],k,v))}
 {field([],'creditPercent','Eligible research payment (%)')}
 {field([],'independentRate','Independent engineering ($/hour)')}
 </div>
 <button className="link" type="button" onClick={()=>{const index=offer.solutions.length;edit(v=>v.solutions.push({...v.solutions[solution],name:'New category '+(index+1),included:'',assumptions:'',deliveryCost:null,researchCost:null}));pick(index)}}>Add category from selected baseline</button>
 </details>
 <details><summary>Service allowances and delivery costs · {o.tiers[tier]}</summary>
 <label>Service<select value={plan} onChange={e=>select(+e.target.value)}>{plans.map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>
 <div className="fields">{Object.entries(serviceFields).slice(0,plan?undefined:7).map(([k,v])=>field(['services',plan,tier],k,v))}</div>
 <h4>Internal delivery cost per month</h4><p>Engineering is calculated separately using the plan’s internal hourly cost. Enter non-engineering expenses below.</p>
 <div className="fields">{o.monthly.map((k:string,i:number)=>field(['services',plan,tier,'costs'],String(i),k+' ($)'))}</div>
 {tier>0&&<button type="button" className="link" onClick={()=>edit(v=>{v.services[plan][tier]=structuredClone(v.services[plan][tier-1])})}>Copy allowances and costs from {o.tiers[tier-1]} into this tier</button>}
 </details>
 <details><summary>Commercial terms and billing</summary>
 <div className="fields">{Object.entries(o.commercialLabels).map(([k,v])=>field(['terms'],k,String(v)))}</div>
 </details>
 <details><summary>Additional charges and vendor policies</summary>
 <p>Document the rate or calculation method, even when the provider bills the customer. Additional work requires prior authorization.</p>
 {Object.entries(o.extraLabels).map(([k,title])=><details key={k}><summary>{String(title)}</summary>
 <div className="fields">{Object.entries({allowance:'Included allowance',unit:'Billing unit',method:'Unit price or calculation',trigger:'When applicable'}).map(([n,v])=>field(['extras',k],n,v))}
 <label>Billing responsibility<select value={offer.extras[k].handling} onChange={e=>{const v=e.target.value;edit(d=>{d.extras[k].handling=v})}}>{['Review','Included','Direct','Pass-through','OAH','Tax'].map(v=><option key={v}>{v}</option>)}</select></label>
 </div></details>)}</details>
 <label><input type="checkbox" checked={offer.reviewed} onChange={e=>set({...policy,offer:{...offer,reviewed:e.target.checked}})}/>I verified delivery assumptions, customer-facing wording, terms, and service limits for this policy.</label>
 <button className="btn outlineBtn" type="button" onClick={async()=>{msg('');try{review({key,report:await api('admin/policy/preview',{policy,selection:{tier,solution}})})}catch(e){msg((e as Error).message)}}}>Preview and check readiness</button>
 {error&&<p role="alert">{error}</p>}
 {report&&<>
 <h4>{report.issues.length?report.issues.length+' items to review':'Ready for approval'}</h4>
 <ul className="max-h-64 overflow-auto">{report.issues.map((issue,i)=><li key={i}>{issue}</li>)}</ul>
 <h4>Customer preview · {report.proposed.classification}</h4>
 <p>{report.proposed.solution} · {range(report.proposed)}. Research from {cost(report.proposed.research)}. Credit {cost(report.proposed.applied)}. Combined {cost(report.proposed.initial)}.</p>
 {report.previous&&<p>Previous development range · {range(report.previous)} · research {cost(report.previous.research)}</p>}
 <p>Installments · {report.proposed.schedule.map(row=>cost(row.due)).join(' / ')}</p>
 <table><thead><tr><th>Active → draft</th><th>Research</th><th>Client hosted</th><th>Managed</th></tr></thead><tbody>
 {report.rates.map((rate,i)=><tr key={rate.name}><th>{rate.name}</th><td>{cost(report.active[i].research)} → {cost(rate.research)}</td>{[1,2].map(j=><td key={j}>{cost(report.active[i].monthly[j])} → {cost(rate.monthly[j])}<br/>{cost(rate.annual[j])}/yr</td>)}</tr>)}
 </tbody></table>
 <details><summary>Preview disclosures</summary>{Object.entries(report.proposed.services).map(([label,values])=><p key={label}><b>{label}</b> · {values.join(' / ')}</p>)}</details>
 </>}
 </div>
}
