import {money} from './docs/assets/index.mjs';

const projects = [
  ['Seedance 2.5', '720p', 'Budget a reference-assisted edit separately from a clip generated with no input footage. Open the model sheet to see how each provider counts those input seconds, then use the calculator to combine the two batches.'],
  ['Seedance 2.5 Flash', '720p', 'If the brief specifies Flash, quote that variant explicitly. This edition includes 480p and 720p Flash rows. A price for the standard model at a higher resolution cannot fill a missing Flash quote.'],
  ['Seedance 2.0', '1080p', 'Use this sheet when estimating the budget for an existing 2.0 integration. Match its requested output dimensions before comparing a move to another provider or to a newer version.'],
  ['Seedance 2.0 Fast', '720p', 'For an application already configured to use the Fast variant, budget its draft run on the Fast sheet. Keep a separate line item if the final delivery uses a different model or resolution.'],
  ['Seedance 2.0 Mini', '480p', 'For a batch of low-resolution draft clips, start with the actual number of finished drafts required. If selected drafts will be regenerated at a higher setting, price that second pass as a separate batch.'],
  ['MiniMax H3', '768p', 'If the deliverable specifies 768p, select that exact resolution. Using a 720p estimate from another model because the dimensions look close introduces a second variable into a provider comparison.'],
  ['Veo 3.1 Fast', '720p', 'These estimates use audio enabled. A quote for a silent clip belongs in a different comparison. Record the audio choice alongside the duration and dimensions when sharing the budget with an editor.'],
  ['Seedream 5.5', '2K', 'Use output images as the unit for an asset batch. Count every requested variation, even when several images belong to a single product listing. Open the model sheet to compare another output size.'],
  ['Nano Banana Pro', '4K', 'Select the final delivery resolution when quoting a 4K image campaign. If most assets are previews and only a few need 4K delivery, estimate each size independently and add the two subtotals.']
];

export function budgetGuide(rates) {
  const examples = projects.map(([model,res,note]) => {
    const rows = rates.filter(r => r.model === model && r.resolution === res && r.reference_seconds === 0);
    const amounts = rows.map(r => r.usd_per_output);
    const unit = rows[0].output_seconds ? 'eight-second clip' : 'image';
    const href = '@/?model=' + encodeURIComponent(model) + '&amp;res=' + res + '#calculator';
    return '<dt><a href="' + href + '">' + model + ' · ' + res + '</a></dt><dd>' + note +
      ' Published usage for one ' + unit + ' ranges from ' + money(Math.min(...amounts),6) + ' to ' +
      money(Math.max(...amounts),6) + ' across ' + rows.length + ' indexed providers at this setting.</dd>';
  }).join('');
  return `<section class="reading"><h2>Which model and workload should I budget?</h2>
    <p>Start with the deliverable in your brief. Each example below opens the calculator with the model and resolution already selected. The ranges use the regular published price for one output without reference footage. They give you a starting budget before deciding whether to use promotional pricing or allocate funding fees.</p>
    <dl class="workloads">${examples}</dl></section>
    <section class="reading"><h2>How do I turn a quote into a monthly budget?</h2>
    <h3>Should I enter the number of requests or the number of finished outputs?</h3>
    <p>Enter the number of outputs with the selected settings. If a team needs ten finished clips for each of thirty products, enter 300. If the same team also needs a still image for each product, switch to the image model and budget another thirty outputs. Retain both subtotals when you send the estimate. The calculator does not forecast retries, discarded drafts or failed requests. Where your own workflow routinely produces extra drafts, count the additional successful outputs explicitly.</p>
    <h3>Why might two providers quote a different number of seconds?</h3>
    <p>Output seconds measure what you receive. Billable units measure what the provider charges. A reference clip can increase the number of units, change the rate applied to each output second, or enter a published token estimate. Check the source rate and the quantity on the model sheet before multiplying a headline price by eight. For a concrete example, follow the <a href="@/compare/beatapi-vs-vidlab/">six-setting Seedance 2.5 comparison</a> from a no-reference draft to a reference-assisted edit.</p>
    <h3>Which number should finance use for the top-up?</h3>
    <p>The monthly estimate describes usage. Enabling funding fees allocates the documented fee on the selected top-up amount across the credit consumed. If the project consumes only part of a deposit this month, cash paid and usage booked will differ. Keep the amount deposited, processing fee and remaining balance as separate entries. For a provider whose funding policy is unverified, the calculator identifies the subtotal as usage only. Check applicable taxes at checkout and record the expiry date of prepaid credit.</p>
    <h3>How do I share an estimate someone else can reproduce?</h3>
    <p>Send the model name, variant, resolution, reference duration, output count and snapshot date with the figure. Note whether event prices or funding fees were enabled. For a spreadsheet, download the <a href="@/pricing.csv">rate rows as CSV</a> and use the source link in the relevant row. For a change in the underlying quote, check the <a href="@/changelog/">change log</a> before revising the budget.</p></section>`;
}
