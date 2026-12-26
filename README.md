# Pairing Lab

**Same values. Different uncertainty.**

A free, offline interactive statistics lesson for students, teachers, and researchers. Change only the way two sets of observations are paired and see why matched study design matters. Then simulate repeated experiments to explore what confidence-interval coverage actually means.

[Open the online lab](https://geist-dev.github.io/pairing-lab/) · [Technical article](docs/article.md)

![Pairing Lab showing linked measurements and confidence intervals](docs/desktop.jpg)

## Start in 10 seconds

Open the online lab, or download this repository and open `index.html` in a modern browser. It works offline, has no sign-in, packages, data uploads, or external runtime dependencies.

1. Choose **Same ranks**, **Shuffle pairs**, and **Opposite ranks**. The two sets of values are unchanged. Compare the paired interval to the independence formula.
2. Select 8, 12, 24 or 48 pairs and generate new synthetic values.
3. In the repeated-experiment panel, adjust population correlation and compare the fraction of 600 intervals that contain the known true effect.

The first panel intentionally constructs and reassigns synthetic pairs for explanation. **Never change pairing in an actual study to obtain a preferred significance level.** The unpaired-equal-variance calculation is a counterfactual, not a recommendation for matched measurements.

## What it demonstrates

For the initial 12-pair example, the mean difference is **0.45** in every permutation. Same-rank correlation is about +0.95 and the paired interval is [0.25, 0.65]; opposite ranks give correlation about −0.96 and a paired interval [−0.81, 1.71]. The independence-based interval stays [−0.40, 1.30]. The horizontal axis also stays fixed so the unchanged interval is visually identical.

In the second panel, observations are generated from a bivariate normal population with equal marginal variances and a known true mean difference. The paired t interval is the appropriate analysis for the paired design; the independence formula demonstrates miscoverage when assumptions fail. The dark marker on the bars indicates the nominal 95% target.

This complements established paired-data analysis apps (e.g. [Comparing Paired Samples](https://langtest.jp/shiny/paired/)) and interactive independent-sample demonstrations (e.g. [ABACUS](https://search.r-project.org/CRAN/refmans/ABACUS/html/shiny_twosampt.html)). The specific teaching focus is preserving both marginal sets while reassigning pair links, then testing coverage under a known data-generating process. No claim that comparable educational simulations cannot exist.

## Tests and development

```sh
node test-engine.cjs
```

The test reads the exact engine in the standalone HTML and checks:
- paired and pooled unpaired t intervals against a SciPy reference case;
- 48 fixed-margin arrangements, mean/variance invariance and the covariance identity;
- 12 seeded simulations of 4,000 experiments each (48,000 experiments) with expected coverage behavior;
- seed repeatability, invalid inputs, and degenerate constant-value engine behavior.

Optional browser test:

```sh
npm install --no-save playwright
npx playwright install chromium
node test-browser.cjs
```

Set `CHROMIUM_PATH` to an existing Chromium executable if needed. Local Chromium testing passed desktop controls, fixed plot coordinates, interval changes, simulation controls, a 375px mobile layout, and no page errors or external HTTP requests. [Mobile screenshot](docs/mobile.jpg). The engine test is also configured in GitHub CI.

## Limits

This is an explanatory simulator using synthetic data, not a real-data inference calculator. It assumes normally distributed pairs in the repeated-experiment panel and equal population marginal variance for the unpaired counterfactual. Coverage estimates from a fixed finite simulation are not guaranteed to be exactly 95%. The pair count choices are deliberate, and t critical values correspond to two-sided nominal 95% intervals. Do not select a test based on which interval is narrower.

Statistical basis: [NIST analysis of paired observations](https://www.itl.nist.gov/div898/handbook/prc/section3/prc311.htm). See [the technical article](docs/article.md) for formulas, the reference case, and actual simulation results.

MIT license. Original implementation and documentation prepared with AI assistance.
