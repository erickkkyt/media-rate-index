import {money} from './docs/assets/index.mjs';

const usd = value => money(value, 6);
export function dimension(resolution) {
  return parseFloat(resolution) * (resolution.endsWith('K') ? 1000 : 1);
}

export function imageBudget(model, rates, grid) {
  const rows = rates.filter(r => r.model===model);
  const primary = rows.filter(r => r.resolution==='2K');
  const budgets = primary.map(r => [r.provider,usd(r.usd_per_output),money(100*r.usd_per_output,2),money(1000*r.usd_per_output,2)]);
  const peer = model==='Nano Banana Pro' ? 'Seedream 5.5' : 'Nano Banana Pro';
  const peerPath = model==='Nano Banana Pro' ? 'seedream-5-5' : 'nano-banana-pro';
  const pairs = primary.map(r => {
    const alternative = rates.find(x => x.model===peer && x.provider===r.provider && x.resolution===r.resolution);
    return [r.provider,usd(r.usd_per_output),alternative ? usd(alternative.usd_per_output) : 'No indexed quote'];
  });
  const high = rows.filter(r => r.resolution==='4K');
  const mixed = high.map(r=>{
    const preview = primary.find(x=>x.provider===r.provider);
    const subtotal=100*preview.usd_per_output+20*r.usd_per_output;
    return '<li>'+r.provider+' · 100 × '+usd(preview.usd_per_output)+' plus 20 × '+usd(r.usd_per_output)+' = '+money(subtotal,2)+' in usage.</li>';
  }).join('');
  const upgrades = high.map(r => {
    const lower = primary.find(x => x.provider===r.provider);
    return [r.provider,usd(lower.usd_per_output),usd(r.usd_per_output),money(100*(r.usd_per_output-lower.usd_per_output),2)];
  });
  const at2k=[...primary].sort((a,b)=>a.usd_per_output-b.usd_per_output);
  const difference=at2k[1].usd_per_output-at2k[0].usd_per_output;
  const adjacent = model==='Nano Banana Pro' ? '2K' : '1.5K';
  const samePrice = rows.filter(r=>r.resolution==='1K').filter(r=>
    rows.some(other=>other.resolution===adjacent && other.provider===r.provider && other.usd_per_output===r.usd_per_output));
  const sizeNote=samePrice.length ? '<h3>Which providers list the same price at 1K and '+adjacent+'?</h3><p>Both sizes have separate published entries. For this snapshot the following providers list the same price per image at either size: '+
    samePrice.map(r=>r.provider+' ('+usd(r.usd_per_output)+')').join(', ')+
    '. Compare the two named size entries in the <a href="https://api.beatapi.io/v1/pricing">BeatAPI price catalog</a>, <a href="https://vidlab.ai/v1/models">VidLab model catalog</a> and <a href="https://www.sume.com/pricing">Sume pricing table</a>.</p>' : '';
  const detail=model==='Nano Banana Pro'
    ? `<h3>When does the cheapest 2K quote make a material difference?</h3><p>The two lowest published rates are ${usd(at2k[0].usd_per_output)} on ${at2k[0].provider} and ${usd(at2k[1].usd_per_output)} on ${at2k[1].provider}. The gap is ${usd(difference)} per image. Switching between those two for 1,000 images changes the usage budget by ${money(difference*1000,2)}. If your final delivery needs 4K, compare the upgrade table below before choosing a provider on the basis of that small 2K difference.</p>`
    : `<h3>Which Seedream prices changed in this edition?</h3><p>During reconciliation, the public BeatAPI model page and gateway agreed on the current prices for 1K, 1.5K and 2K outputs. An older Markdown price snapshot differed. The main table incorporates the reconciled figures. If your spreadsheet still uses the earlier rates, check the <a href="@/changelog/">dated correction</a> before estimating the next batch. At 4K only Sume has a documented comparable row in this edition, so there is no multi-provider price range at that size.</p>`;
  return `<h2>${model} cost per image for 100 and 1,000 outputs</h2>
    <p>A completed 2K image is one billable unit in this table. Multiply the published unit price by the number of images your job returns. For a catalog with 25 products and four successful variations per product, use the 100-image column. If you need ten batches of that size, use the 1,000-image column. Both columns assume every output uses the stated model and size.</p>
    ${grid(['Provider','One 2K image','100 images','1,000 images'],budgets)}
    <p>The lowest estimate for a single image may be close to the next quote. Multiplying the unrounded unit prices shows how much that difference is worth at your volume. Keep the calculation in USD until the last step. Rounding a fractional-cent unit price to cents before multiplying can materially change the total for a thousand images.</p>
    ${sizeNote}
    ${detail}
    <h2>What does upgrading a 2K image to 4K cost?</h2>
    <p>Compare both sizes within the same provider. The last column shows the extra usage for delivering 100 images at 4K instead of 2K. This comparison includes only providers with both prices in the snapshot. A missing 4K quote says nothing about what a provider might offer through a different route or a negotiated plan.</p>
    ${grid(['Provider','Per image at 2K','Per image at 4K','Extra for 100 upgrades'],upgrades)}
    <p>If design review uses 2K previews and the client needs new 4K renders after approval, you pay for both sets of outputs. For example, rendering 100 previews and then 20 finals consumes 120 images: multiply the 2K rate by 100 and the 4K rate by 20. The upgrade column answers a different question, where the team can choose the final size before generating the image. <a href="@/?model=${encodeURIComponent(model)}&amp;res=4K#calculator">Budget a 4K batch</a>.</p>
    <ul>${mixed}</ul>
    <h2>${model} and ${peer} at the same 2K size</h2>
    <p>Use the same provider in each row to isolate the difference between model rates. The table compares published usage for one image at the same nominal size. This audit measures price. It does not score typography, prompt adherence or how many drafts an art director will approve. To budget an existing workflow, use the number of images it actually needs.</p>
    ${grid(['Provider',model+' / image',peer+' / image'],pairs)}
    <p>The <a href="@/models/${peerPath}/">${peer} price sheet</a> covers other resolutions and lists the provider sources. Choose the resolution for each delivered asset before comparing providers. In a campaign with several output sizes, sum each size’s subtotal; multiplying one blended price by the total number of images hides which part of the brief changes the cost.</p>
    <h2>How do fees change an image budget?</h2>
    <p>The batch totals cover image generation only. A wallet processing fee can add to the cost of buying the credits used for those images. The <a href="@/audits/sume/">Sume funding audit</a> explains the per-deposit cap. The <a href="@/audits/vidlab/">VidLab billing audit</a> separates spending balance from local tax. If a provider’s fee is unknown, keep its usage subtotal separate from a fee-inclusive quote.</p>
    <p>For a reproducible estimate, record the provider, model, image size, number of outputs and rate date together. A provider’s published unit price can change independently of the model name. Each row in the rate table links to its evidence, and the <a href="@/pricing.csv">downloadable CSV</a> includes those same source links for a spreadsheet budget.</p>`;
}

const related = {
  'Seedance 2.5': ['Seedance 2.5 Flash','seedance-2-5-flash'],
  'Seedance 2.5 Flash': ['Seedance 2.5','seedance-2-5'],
  'Seedance 2.0': ['Seedance 2.0 Fast','seedance-2-0-fast'],
  'Seedance 2.0 Fast': ['Seedance 2.0 Mini','seedance-2-0-mini'],
  'Seedance 2.0 Mini': ['Seedance 2.0','seedance-2-0']
};
export function referenceCoverage(rows) {
  const providers=[...new Set(rows.map(row=>row.provider))];
  const entries=providers.map(provider=>{
    const sizes=rows.filter(row=>row.provider===provider && row.reference_seconds===8)
      .map(row=>row.resolution).sort((a,b)=>dimension(a)-dimension(b));
    return '<li>'+provider+' · '+(sizes.length?sizes.join(', '):'No comparable reference quote in this snapshot')+'</li>';
  });
  return '<details><summary>Reference quote coverage by provider and resolution</summary><ul>'+entries.join('')+'</ul><p>Coverage is limited to documented quotes for this eight-second output and eight-second input, regardless of other jobs a provider may support.</p></details>';
}

export function videoNotes(model, rates, resolution, grid) {
  const rows = rates.filter(r => r.model===model);
  const doc = '<a href="@/audits/sume/">Sume funding terms</a>';
  const peer = related[model];
  const baseline = rows.filter(r=>r.resolution===resolution && !r.reference_seconds);
  const refs = rows.filter(r=>r.resolution===resolution && r.reference_seconds===8);
  const refCosts = refs.map(ref=>{
    const plain = baseline.find(r=>r.provider===ref.provider);
    return plain ? '<li>'+ref.provider+' · '+usd(plain.usd_per_output)+' without reference footage and '+usd(ref.usd_per_output)+' with eight seconds of reference.</li>' : '';
  }).join('');
  const unquoted=baseline.filter(r=>!refs.some(ref=>ref.provider===r.provider)).map(r=>r.provider);
  const coverage=refs.length && unquoted.length ? '<p>At '+resolution+', the reference table includes '+refs.map(r=>r.provider).join(', ')+'. This edition has no matched eight-second reference quote for '+unquoted.join(', ')+'. A provider may support the input without publishing a comparable price.</p>' : '';
  let specComparison;
  if (peer) {
    const peerRows=rates.filter(r=>r.model===peer[0] && r.resolution===resolution && !r.reference_seconds);
    const matched=baseline.flatMap(row=>{
      const other=peerRows.find(r=>r.provider===row.provider);
      return other?[[row.provider,usd(row.usd_per_output),usd(other.usd_per_output)]]:[];
    });
    specComparison='<h2>'+model+' vs '+peer[0]+' at '+resolution+'</h2><p>Use the row for your current provider to price a model change. The two columns use eight seconds of output without a reference video at the same nominal resolution. An equal price is possible even when the request uses a different model ID.</p>'+
      grid(['Provider',model+' / clip',peer[0]+' / clip'],matched);
  } else {
    const settings=[...new Set(rows.filter(r=>!r.reference_seconds).map(r=>r.resolution))].sort((a,b)=>dimension(a)-dimension(b));
    const tiers=settings.map(size=>{
      const offers=rows.filter(r=>r.resolution===size && !r.reference_seconds).sort((a,b)=>a.usd_per_output-b.usd_per_output);
      return [size,offers.length,offers[0].provider+' · '+usd(offers[0].usd_per_output),money(100*offers[0].usd_per_output,2)];
    });
    specComparison='<h2>Budget 100 '+model+' clips by resolution</h2><p>'+
      (model==='Veo 3.1 Fast'?'Every row here uses audio enabled. Keep the audio setting fixed when calculating the cost of a resolution upgrade.':'This sheet includes 768p. Some resolutions have only one comparable quote, so the provider count matters when choosing a production setting.')+
      ' Each row uses the lowest published estimate available for that size without a reference clip. Multiplying by 100 gives the batch usage subtotal before funding.</p>'+
      grid(['Resolution','Provider count','Lowest indexed clip estimate','100 clips'],tiers);
  }
  const extra = model==='Seedance 2.5' ? '<a href="@/audits/openrouter/">OpenRouter’s credit purchase fee</a> applies when funding that provider’s wallet.' : '';
  return specComparison + (refCosts ? '<h3>What changes at '+resolution+' when I supply footage?</h3><ul>'+refCosts+'</ul>'+coverage : '') +
    (peer ? '<p>If your request uses a different model ID, check the <a href="@/models/'+peer[1]+'/">'+peer[0]+' rate sheet</a> before using this estimate. The <a href="@/compare/beatapi-vs-sume/">BeatAPI and Sume comparison</a> illustrates list and promotional prices specifically for Seedance 2.5.</p>' : '') +
    '<p>For checkout costs, read the '+doc+' and <a href="@/audits/vidlab/">VidLab wallet terms</a>. '+extra+'</p>';
}
