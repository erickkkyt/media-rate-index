import {money} from './docs/assets/index.mjs';

const usd = n => money(n, 6);
const audit = provider => '@/audits/' + provider.toLowerCase() + '/';
const calculator = (resolution, ref) =>
  '@/?model=Seedance%202.5&amp;res=' + resolution + '&amp;ref=' + ref + '#calculator';

function result(a, b) {
  const difference = a.usd_per_output - b.usd_per_output;
  return {
    lower: difference === 0 ? 'Tie' : difference < 0 ? a.provider : b.provider,
    gap: Math.abs(difference)
  };
}

function cell(row) {
  return '<b>' + usd(row.usd_per_output) + '</b><small>' +
    money(row.usd_per_output / row.output_seconds, 7) + ' per second of output</small>';
}

function comparisonTable(provider, pairs) {
  const headers = ['Output / input', 'BeatAPI budget', provider + ' list', 'Lower estimate'];
  const rows = pairs.map(([beat, other]) => {
    const {lower, gap} = result(beat, other);
    const setting = beat.resolution + (beat.reference_seconds ? ' · 8s reference' : ' · no reference');
    return '<tr><th scope="row"><a href="' + calculator(beat.resolution, beat.reference_seconds) + '">' +
      setting + '</a></th><td data-label="BeatAPI budget">' + cell(beat) +
      '</td><td data-label="' + provider + ' list">' + cell(other) +
      '</td><td data-label="Lower estimate"><b>' + lower + '</b><small>' + usd(gap) +
      ' difference / clip</small></td></tr>';
  }).join('');
  return '<div class="scroll comparison"><table><caption>USD per eight-second clip and per second of finished output. Select a setting to budget a batch.</caption><thead><tr>' +
    headers.map(h => '<th scope="col">' + h + '</th>').join('') +
    '</tr></thead><tbody>' + rows + '</tbody></table></div>';
}

function vidlabNotes(pairs) {
  const bySpec = (resolution, ref) => pairs.find(([r]) => r.resolution === resolution && r.reference_seconds === ref);
  const [beat, vid] = bySpec('720p', 8);
  const [plainBeat, plainVid] = bySpec('720p', 0);
  const [lowBeat, lowVid] = bySpec('480p', 0);
  const {gap} = result(beat, vid);
  const floor = Math.ceil(5 * vid.output_seconds / 3);
  const formula = '<a href="https://vidlab.ai/docs/billing.md">VidLab billing documentation ↗</a>';
  return `
    <h2>Why does VidLab bill 16 seconds for an eight-second video?</h2>
    <p>For a Seedance 2.5 request with video input, the listed route charges for the larger of two quantities. The first is the output duration plus whole reference seconds. The second is five thirds of the output duration, rounded up to a whole second. For the 720p reference row, the first quantity is 16 and the second is ${floor}. Multiplying ${vid.billed_units} by the reference rate of ${usd(vid.source_rate)} gives ${usd(vid.usd_per_output)}. Dividing that amount by the eight seconds delivered gives ${usd(vid.usd_per_output/vid.output_seconds)} per output second. The rate on the provider’s price card and the rate in the table answer different budgeting questions. ${formula}</p>
    <p>A shorter reference can still trigger the minimum. With five seconds of output and two seconds of reference footage, the durations add to seven, but the minimum rounds up to nine billable seconds. With the same five seconds of output and ten seconds of reference, the durations add to fifteen, so fifteen wins. These examples illustrate the documented billing rule. The comparison above uses eight seconds on both sides, which lets you reproduce each amount from the same workload.</p>
    <h2>What does a reference add to a 720p production budget?</h2>
    <p>Start with the two 720p rows and keep the output length fixed. Adding eight seconds of reference footage moves the VidLab estimate from ${usd(plainVid.usd_per_output)} to ${usd(vid.usd_per_output)}, an increase of ${usd(vid.usd_per_output-plainVid.usd_per_output)} per clip. The BeatAPI budget example moves from ${usd(plainBeat.usd_per_output)} to ${usd(beat.usd_per_output)}, an increase of ${usd(beat.usd_per_output-plainBeat.usd_per_output)}. The increase within a provider tells you the price of changing the creative brief. The difference between providers for that same brief is ${usd(gap)} per clip, or ${(gap/vid.usd_per_output*100).toFixed(2)}% of the VidLab listed-route estimate.</p>
    <p>For 500 reference-assisted outputs, the usage budgets are ${money(500*beat.usd_per_output,2)} at BeatAPI and ${money(500*vid.usd_per_output,2)} at VidLab. The difference is ${money(500*gap,2)} before funding and tax. If only half the clips use references, budget the two types separately. For 250 clips of each type the corresponding totals are ${money(250*(beat.usd_per_output+plainBeat.usd_per_output),2)} and ${money(250*(vid.usd_per_output+plainVid.usd_per_output),2)}. Charging every clip at the reference rate would overstate both budgets. <a href="${calculator('720p',8)}">Open the 720p reference calculation</a>.</p>
    <h2>When does VidLab have the lower estimate?</h2>
    <p>For a 480p draft without reference footage, VidLab lists ${usd(lowVid.source_rate)} per billed second. Eight seconds cost ${usd(lowVid.usd_per_output)}, against the BeatAPI budget example of ${usd(lowBeat.usd_per_output)}. At 500 identical drafts the projected difference is ${money(result(lowBeat,lowVid).gap*500,2)} in VidLab’s favor. Change either the resolution or the input and the comparison changes. In particular, a 480p draft that takes video as input belongs in the next row even if the requested output is exactly the same length.</p>
    <h2>Can the VidLab charge exceed the listed estimate?</h2>
    <p>Yes. If the listed route cannot finish the job, VidLab can use a higher-priced route within the initial reservation. A workflow with a hard spending limit should fetch a quote and send the accepted amount as <code>max_cost_usd</code>. This sets the amount the request may spend. It does not make the lower-priced route available. When reconciling a completed task, inspect <code>route</code>, <code>listed_price_usd</code> and <code>price_usd</code>. The three fields let you distinguish a change in routing from a change in the number of billed seconds. ${formula}</p>
    <h2>What will appear on a card or wallet statement?</h2>
    <p>VidLab documents that a $50 credit purchase adds $50 in usable balance. Local sales tax or VAT can change what the payment processor collects. A percentage on one buyer’s receipt is insufficient evidence for a universal platform fee. There is also a time limit on prepaid balances. VidLab credit expires after twelve months unless the user emails support at least 24 hours before expiry to request an extension. Monthly plan credit resets monthly. That distinction matters more to a team buying occasional test clips than to a team consuming its entire balance every month. <a href="https://vidlab.ai/terms">VidLab terms ↗</a></p>
    <p>BeatAPI’s published billing FAQ says prepaid balance remains until spent. Its standard funding fee was not established in this audit, so its figures here cover usage only. For a procurement decision, compare the two usage estimates first, then check the funding amount and local tax shown at your own checkout. <a href="https://docs.beatapi.io/faq/account-billing">BeatAPI wallet terms ↗</a> · <a href="${audit('VidLab')}">Read the VidLab billing audit</a>.</p>`;
}

function sumeNotes(pairs) {
  const eventRows = pairs.filter(([,s]) => s.event_usd_per_output !== null);
  return `<h2>What changes during the Sume event?</h2>
    <p>The opening table uses list prices. For the same eight-second outputs, Sume also publishes the following event estimates. The difference below uses the event price for Sume and the same published budget example for BeatAPI. Use the event toggle in the calculator to compare a whole batch.</p>
    <ul>${eventRows.map(([b,s]) => {
      const event = {...s, usd_per_output:s.event_usd_per_output};
      const {lower,gap} = result(b,event);
      return '<li>' + s.resolution + ' · Sume ' + usd(event.usd_per_output) + ' per clip at ' + usd(s.event_source_rate) + '/s. ' + lower + ' is lower by ' + usd(gap) + ' per clip.</li>';
    }).join('')}</ul>
    <h2>How much credit buys 500 outputs?</h2>
    <p>For a team budgeting 500 clips, multiply usage per clip by 500 before applying a wallet fee. At 720p, the Sume list and event amounts use the same eight seconds of output, so the difference comes entirely from the promotional rate. Keep the list estimate alongside the promotional budget if deliveries span the end of the offer.</p>
    <p>Sume publishes a processing fee of 2.9% plus $0.30 capped at 3% per standard top-up. A $100 top-up carries $3 in processing fees. The calculator allocates that cost across the amount consumed, assuming full use of the credit. Buying an entire top-up today can require more cash than the amount allocated to this month’s clips. Sume credits have a 365-day lifetime. <a href="${audit('Sume')}">Check the Sume funding examples and source</a>.</p>
    <p>BeatAPI’s published wallet policy says credits remain until spent. This audit does not establish a standard payment-processing percentage for BeatAPI. Keep its usage-only subtotal identifiable when comparing it with a Sume estimate that includes a funding allocation. No reference-input row from Sume met this edition’s comparison criteria, so the table covers only outputs without reference footage.</p>`;
}

export function comparison(provider, rates, sources) {
  const rows = rates.filter(r => r.model === 'Seedance 2.5');
  const pairs = rows.filter(r => r.provider === provider).map(other => {
    const beat = rows.find(r => r.provider === 'BeatAPI' && r.resolution === other.resolution &&
      r.output_seconds === other.output_seconds && r.reference_seconds === other.reference_seconds);
    return beat && [beat, other];
  }).filter(Boolean).sort(([a],[b]) => parseInt(a.resolution)-parseInt(b.resolution) || a.reference_seconds-b.reference_seconds);
  const lowerCount = pairs.filter(([a,b]) => result(a,b).lower === 'BeatAPI').length;
  const intro = 'BeatAPI has the lower published usage estimate in ' + lowerCount + ' of ' + pairs.length +
    ' matched settings.' + (provider === 'VidLab' ? ' VidLab is lower at 480p without a reference.' : ' These figures use Sume list prices. Event prices are compared below.');
  const title = 'BeatAPI vs ' + provider;
  const body = '<h2>' + title + ' pricing for an eight-second Seedance 2.5 output</h2>' +
    comparisonTable(provider,pairs) +
    '<p>Read across a row for the cost of one finished clip. The smaller figure under each price is its equivalent per second of output. Divide the clip price by eight to reproduce it. Rates are in USD before tax, funding and any change of route. <a href="' + sources.BeatAPI + '">BeatAPI prices ↗</a> · <a href="' + sources[provider] + '">' + provider + ' prices ↗</a>.</p>' +
    (provider === 'VidLab' ? vidlabNotes(pairs) : sumeNotes(pairs)) +
    '<h2>How comparable are these estimates?</h2><p>Match the model version, nominal resolution, output duration and reference duration before comparing providers. BeatAPI publishes a budget example for this request. An adaptive aspect ratio can reserve a different pixel area from a fixed landscape job at the same nominal resolution. The per-second conversion helps compare prices for these eight-second outputs. It cannot predict the settlement of every request or the price of any arbitrary duration.</p>' +
    '<p>To reproduce the comparison, open the <a href="@/models/seedance-2-5/">Seedance 2.5 model sheet</a>, select the matching input table and follow the provider source for the rate and billed quantity. Keep the snapshot date with a copied estimate. BeatAPI maintains this index and is a listed provider. The <a href="@/methodology/">pricing methodology</a> explains the evidence, exclusions and correction process.</p>';
  return {intro,body};
}
