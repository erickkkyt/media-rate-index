import {feePerDollar, money} from './docs/assets/index.mjs';

export function openRouterAudit(data, grid) {
  const provider = 'OpenRouter';
  const source = data.funding.OpenRouter.source;
  const amounts = [10, 15, 25, 50, 100, 500];
  const fees = amounts.map(topup => {
    const rate = feePerDollar(provider, topup);
    return [money(topup,2), money(topup*rate,2), money(topup*(1+rate),2), (rate*100).toFixed(2)+'%'];
  });
  const rows = data.rates.filter(row => row.provider===provider && row.model==='Seedance 2.5' && row.reference_seconds===0);
  const batch = rows.map(row => {
    const usage = row.usd_per_output*500;
    const fee = usage*feePerDollar(provider,100);
    return [row.resolution, money(row.usd_per_output,6), money(usage,2), money(fee,2), money(usage+fee,2)];
  });
  return `<h2>OpenRouter fees for standard credit purchases</h2>
    <p>For a credit purchase of T dollars, the fee is <code>max(0.055 × T, 0.80)</code>. Add the fee to the credits purchased to estimate the cash charge before tax. A $10 purchase gives you $10 of credit and costs $10.80. Buying $100 gives you $100 of credit and costs $105.50. <a href="${source}">OpenRouter pricing and fees FAQ ↗</a>.</p>
    ${grid(['Credit purchased','Purchase fee','Cash before tax','Fee / credit'],fees)}
    <h2>When does the $0.80 minimum apply?</h2>
    <p>Divide $0.80 by 0.055 to find the crossover at about $14.55. Below that amount, the fixed minimum makes the effective percentage higher than the advertised 5.5%. At $10 it is 8%. The table rounds dollar amounts to cents after applying the formula. The percentage uses the value of usable credit as its denominator.</p>
    <p>Timing matters if you split purchases. Ten separate $10 top-ups buy $100 in total credit and incur $8 in fees. A single $100 purchase buys the same credit for a $5.50 fee, a $2.50 difference. A larger deposit also commits more cash up front. The fee saving only answers the funding question; the amount your project consumes still depends on its model usage.</p>
    <h2>How does the fee affect a Seedance 2.5 budget?</h2>
    <p>Consider 500 eight-second videos without reference footage. The per-clip figures below come from OpenRouter’s published landscape token estimates at the two resolutions covered in this edition. Multiply by 500 for the usage subtotal. The next column allocates the fee at the rate for a $100 top-up, assuming the purchased credit is fully consumed. The final column adds the allocation to usage before rounding.</p>
    ${grid(['Resolution','Usage / clip','Usage for 500','Allocated fee','Batch estimate'],batch)}
    <p>To reproduce the estimate, <a href="@/?model=Seedance%202.5&amp;res=720p&amp;fees=1#calculator">open the 720p calculator with funding fees enabled</a>. Change the top-up size to $10 and the effective fee rises to 8% while the underlying model price stays the same. The <a href="@/models/seedance-2-5/">Seedance 2.5 price sheet</a> shows the source rate and billed quantity. <a href="${data.sources.OpenRouter}">OpenRouter’s Seedance example ↗</a>.</p>
    <h2>Is this a fee on every API request?</h2>
    <p>The documented fee applies when purchasing credits. Inference draws down the balance. If you have already recorded the fee on your payment statement, adding a second charge to each API request would count the same fee twice. Allocating the fee across outputs is a budgeting convention that lets you compare providers on the same basis. A month’s allocated cost can differ from the amount charged to your card that month.</p>
    <h2>How much of a deposit belongs to this month’s report?</h2>
    <p>Suppose a team funds $100 of credit, uses $40 during December and carries the other $60 forward. Its card payment before tax is $105.50. For a usage-based report, apply 5.5% to the $40 consumed: $2.20 of the purchase fee belongs with that usage, for an allocated total of $42.20. The other $3.30 of the fee follows the remaining credit. Reporting the full $105.50 as the cost of the outputs delivered in December would mix cash flow with consumption.</p>
    <p>The same calculation works for still images even though the price of producing an image depends on the selected model. If a hypothetical image job draws $0.10 in credit, its allocated share of a $100 purchase fee is $0.0055, making the budget $0.1055 per image. At 1,000 images, that becomes $100 in usage and $5.50 in allocated funding. The ten-cent input here is illustrative. Use a documented model rate from a provider that supports your requested model before quoting an actual job.</p>
    <h2>Can I avoid paying the minimum by splitting a purchase?</h2>
    <p>The minimum is applied to each purchase, so splitting a deposit cannot reduce the fee under this formula. Two $25 deposits and one $50 deposit both use the percentage branch of the formula. Real payment statements can differ by a cent because the processor may round each individual charge. Five $10 deposits are different: the minimum binds five times, making the combined fee $4, compared with $2.75 on one $50 deposit.</p>
    <p>Free trial usage or an allowance for bringing your own provider key involves a different billing arrangement. Neither establishes a fee exemption on a standard purchase of credits. When reconciling a receipt, identify whether the number is the amount of credit bought, the purchase fee, or spending from an existing balance before comparing percentages.</p>
    <h2>Do crypto and bring-your-own-key requests use this calculation?</h2>
    <p>OpenRouter quotes a separate 5% fee for crypto payments. Its FAQ also lists plan-dependent terms for bring-your-own-key usage. The table above models standard purchases of prepaid credits. Keep the payment method and the source of the provider key with your estimate so another team member can reproduce it. <a href="${source}">Check OpenRouter’s current payment and BYOK terms ↗</a>.</p>
    <p>For other providers, see <a href="@/audits/sume/">Sume’s capped processing fee</a> and <a href="@/audits/vidlab/">VidLab’s credit and local tax terms</a>. The <a href="@/methodology/">audit methodology</a> explains how unknown fees, unused credit and local taxes are treated throughout the index.</p>`;
}
