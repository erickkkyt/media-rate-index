export const money = (value, digits = 4) => '$' + value.toLocaleString('en-US', {maximumFractionDigits:digits,minimumFractionDigits:2});
export function feePerDollar(provider, topup) {
  if (provider === 'Sume') return Math.min(.029 * topup + .30, .03 * topup) / topup;
  if (provider === 'OpenRouter') return Math.max(.055 * topup, .80) / topup;
  return 0;
}
const known = new Set(['Sume','VidLab','OpenRouter']);
export function scenario(rates, state) {
  return rates.filter(r => r.model === state.model && r.resolution === state.res && r.reference_seconds === state.ref).map(r => {
    const usage = (state.event && r.event_usd_per_output !== null) ? r.event_usd_per_output : r.usd_per_output;
    const fee = state.fees ? feePerDollar(r.provider, state.topup) : 0;
    return {...r, usage, fee, total:usage * (1+fee) * state.count};
  }).sort((a,b)=>(state.fees ? Number(known.has(b.provider))-Number(known.has(a.provider)) : 0) || a.total-b.total || a.provider.localeCompare(b.provider));
}
export function tableBody(rows, fees) {
  return rows.map(r => {
    const audited = known.has(r.provider);
    const funding = !fees ? 'Not included' : !audited ? 'Fee unknown' : r.fee ? (100*r.fee).toFixed(2)+'% allocated' : '$0 documented';
    const totalBasis = fees && audited ? 'Incl. documented fee' : 'Usage only';
    const event = r.event_usd_per_output !== null && r.usage === r.event_usd_per_output;
    const basis = event ? 'Event rate' : r.rate_basis;
    return `<tr><td class="provider"><a href="${r.source}">${r.provider} ↗</a></td><td class="num monthly"><b>${money(r.total,2)}</b><small>${totalBasis}</small></td><td class="num" data-label="Per output">${money(r.usage,6)}</td><td data-label="Top-up fee">${funding}</td><td data-label="Rate basis">${basis}</td></tr>`;
  }).join('');
}
if (typeof document !== 'undefined' && document.querySelector('#model')) {
  const data=JSON.parse(document.querySelector('#data').textContent);
  const el=id=>document.getElementById(id);
  const options=(select,values,fallback)=>{const previous=select.value;select.replaceChildren(...values.map(v=>new Option(v,v)));select.value=values.includes(previous)?previous:values.includes(fallback)?fallback:values[0];};
  function render() {
    const model=el('model').value, matches=data.filter(r=>r.model===model);
    options(el('res'),[...new Set(matches.map(r=>r.resolution))],'720p');
    const refs=[...new Set(matches.filter(r=>r.resolution===el('res').value).map(r=>r.reference_seconds))].sort();
    const previous=Number(el('ref').value);
    el('ref').replaceChildren(...refs.map(n=>new Option(n?'8s reference':'No reference',n)));
    el('ref').value=refs.includes(previous)?previous:0;
    el('ref').disabled=refs.length===1;
    el('topup').disabled=!el('fees').checked;
    const valid=el('count').validity.valid && (el('topup').disabled || el('topup').validity.valid);
    const state={model,res:el('res').value,ref:Number(el('ref').value),count:Number(el('count').value),topup:Number(el('topup').value),event:el('event').checked,fees:el('fees').checked};
    const rows=valid?scenario(data,state):[];
    el('rows').innerHTML=tableBody(rows,state.fees);
    el('monthly-label').textContent=valid?'Monthly estimate ('+state.count.toLocaleString('en-US')+' outputs)':'Monthly estimate';
    el('fee-note').textContent=state.fees?'Rows with documented funding terms appear first. Providers with unknown fees follow, ranked by usage only.':'Funding fees are excluded. Enable the fee control to allocate documented top-up costs.';
    const unit=matches[0].media==='Image'?'1 image':'8s output';
    el('summary').textContent=valid ? model+' · '+state.res+' · '+unit+(model==='Veo 3.1 Fast'?' · audio on':'')+' · '+(state.ref?'8s reference':'no reference')+' · '+state.count.toLocaleString('en-US')+' outputs/month · '+rows.length+' provider estimates' : 'Enter a whole number of outputs (1–1,000,000) and a top-up between $10 and $5,000.';
  }
  document.querySelectorAll('.controls input,.controls select').forEach(e=>e.addEventListener('input',render));
  const query=new URLSearchParams(location.search);
  if(data.some(r=>r.model===query.get('model')))el('model').value=query.get('model');
  render();
  if([...el('res').options].some(o=>o.value===query.get('res')))el('res').value=query.get('res');
  render();
  el('fees').checked=query.get('fees')==='1';
  el('event').checked=query.get('event')==='1';
  if(query.get('ref')==='8')el('ref').value='8';
  render();
}
