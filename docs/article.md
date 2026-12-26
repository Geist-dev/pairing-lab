# How changing only the pairing changes statistical uncertainty

Two columns of measurements can have identical means, variances, and histograms before and after a reordering. But if the rows represent genuinely matched experimental units, the relation between the two measurements is part of the data. A learner who compares only the marginal summaries misses an important component of uncertainty.

The [NIST e-Handbook on paired observations](https://www.itl.nist.gov/div898/handbook/prc/section3/prc311.htm) describes measuring the same units in two conditions, for example comparing measurement devices. A [Minitab educational lesson](https://info.minitab.com/hubfs/InferenceForPairedData_Lesson-DLE_FINAL-SK.pdf#page=2) also identifies distinguishing paired from independent observations as a teaching challenge. These establish the importance of the concept, not market demand for this particular app.

Pairing Lab deliberately separates two experiments. The first is a controlled visual counterexample. The second repeatedly samples from an explicit probability model.

## Experiment 1: a fixed-marginal counterexample

The app generates two arrays of n synthetic normal draws, standardizes each array to sample variance 1, centers A at 0 and B at 0.45, and sorts them. These are constructed sets for a lesson, not observations randomly selected from a real study. Keeping each array fixed, the app associates B to A in the same-rank order, shuffled order or opposite-rank order.

If dᵢ = Bᵢ − Aᵢ, then the mean difference is mean(B)−mean(A) regardless of the order of B. The sample variance of those differences, however, depends on the covariance:

```text
s²(d) = s²(A) + s²(B) − 2 s(A,B)
SE(paired) = s(d) / sqrt(n)
SE(independence) = sqrt((s²(A) + s²(B)) / n)
```

With identical individual values and equal n, the independence-based standard error does not change. The paired estimate can change greatly. The equal-variance unpaired calculation uses 2n−2 degrees of freedom; the paired calculation uses n−1 degrees of freedom.

These are the defaults from the released engine (n=12, constructed seed 1391):

| Pairing | Sample correlation | Paired interval | Unpaired formula |
|---|---:|---|---|
| Same ranks | +0.952 | [0.252, 0.648] | [−0.397, 1.297] |
| Opposite ranks | −0.955 | [−0.806, 1.706] | [−0.397, 1.297] |

The paired interval half-width changes while the average difference stays 0.45. Crucially, a common horizontal chart axis keeps the independence interval in the same place. Changing the real correspondence in an experiment would corrupt the observations; the app changes only fabricated examples to demonstrate why the correspondence matters.

## Experiment 2: repeated coverage

To explore actual confidence-interval behavior under a specified model, the second panel generates independent experimental units with two correlated measurements:

```text
A = X
B = 0.45 + rho X + sqrt(1 − rho²) Z
X, Z independent standard normal variables
```

Thus both marginal population variances are 1, correlation is rho, and the true population difference is 0.45. The variance identity gives the true standard error for the paired estimator as sqrt(2(1−rho)/n). It increases under negative correlation and decreases under positive correlation.

The app draws 600 new samples at a selected rho and n, computes both t intervals, and counts which contain 0.45. Results from the shipped seeded engine (n=12, 600 repetitions, seed 9012) are:

| Population rho | Paired coverage | Independence formula coverage | Paired mean width | Unpaired mean width |
|---:|---:|---:|---:|---:|
| −0.8 | 96.5% | 88.3% | 2.379 | 1.678 |
| 0 | 95.7% | 96.3% | 1.762 | 1.685 |
| +0.8 | 94.8% | 99.8% | 0.784 | 1.685 |

These are measured Monte Carlo proportions, not exact theoretical probabilities. At positive correlation the inappropriate independence formula often gives too-wide intervals; negative correlation can cause undercoverage. When rho=0 under the normal model, the independence assumption is actually satisfied. In practice the analysis should respect the experimental design, not hunt for the narrower interval.

## Verifying the calculator

The JavaScript engine is embedded in the same HTML file served to learners. A Node test executes that script block directly, not a second implementation. The fixed eight-pair case in [reference-case.json](reference-case.json) was evaluated using SciPy 1.17.0, with `ttest_rel(b,a).confidence_interval(.95)` and `ttest_ind(b,a,equal_var=True).confidence_interval(.95)`. The engine agrees within 1e-10 on that fixture; the optional reference generator is [generate-reference.py](generate-reference.py).

The engine test additionally checks 48 fixed-margin arrangements and 12 × 4,000 experiments, including covariance identity, deterministic seeds, invalid inputs and expected broad coverage ranges. Local Chromium end-to-end testing checked actual controls, unchanged confidence-interval plot coordinates under reassignment, mobile layout at 375px, and no page errors or external network requests.

Established tools include [Comparing Paired Samples](https://langtest.jp/shiny/paired/), which analyzes actual paired data, and [the ABACUS independent-sample simulation](https://search.r-project.org/CRAN/refmans/ABACUS/html/shiny_twosampt.html). This lab's particular lesson is the fixed-marginal reassignment experiment plus paired-design coverage. It doesn't replace real-data software or claim to be the first simulator in this area.

The project is a teaching artifact with synthetic examples. Original code and this article were prepared with AI assistance. [Source and usage](../README.md).
