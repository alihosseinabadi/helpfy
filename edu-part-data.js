/* ============================================================================
   Helpfy · Project-based learning engine — content library
   Model: a PART = sequence of {notebook · lessons · check · project · refs}
   Inspired by the School 21 project README (theory → problem → task → analysis → submission).
   Engine (renderer) lives in edu-part.js. This file is pure data.
   ----------------------------------------------------------------------------
   Math markup used inside strings:  @frac{a}{b}  _{sub}  ^{sup}   (rest = unicode)
   Markdown supported by the renderer: ## / ###, - and 1. lists, **bold**, <code>, [t](u)
   ============================================================================ */
(function () {
  "use strict";

  /* ---- specialty profiles: the engine adapts to the discipline ---------- */
  var EDU_PART_SPECS = {
    ml: {
      label: { en: "Machine learning", ru: "Машинное обучение", fa: "یادگیری ماشین" },
      teach: { en: "Derivations, code, experiments, model evaluation", ru: "Выводы формул, код, эксперименты, оценка моделей", fa: "استنتاج، کد، آزمایش، ارزیابی مدل" },
      checkTypes: ["mc", "short", "calc", "trace", "scenario"],
      artifact: { en: "Reproducible notebook + results table + report", ru: "Воспроизводимый ноутбук + таблица результатов + отчёт", fa: "نوت‌بوک بازتولیدپذیر + جدول نتایج + گزارش" },
      showCode: true
    },
    business: {
      label: { en: "Business & operations", ru: "Бизнес и операции", fa: "کسب‌وکار و عملیات" },
      teach: { en: "Decision frameworks, cases, quantitative models", ru: "Рамки решений, кейсы, количественные модели", fa: "چارچوب تصمیم، موارد، مدل کمی" },
      checkTypes: ["mc", "scenario", "calc", "short", "evidence"],
      artifact: { en: "Decision memo + model table", ru: "Записка-решение + таблица модели", fa: "یادداشت تصمیم + جدول مدل" },
      showCode: false
    }
  };

  /* ========================================================================
     PART 1 — Machine Learning Engineering · Linear Regression (reference part)
     ======================================================================== */
  var LR = {
    id: "lr",
    spec: "ml",
    track: "ai",
    code: "MLE · 04",
    title: { en: "Linear Regression" },
    level: { en: "Intermediate" },
    workload: { en: "~12 h" },
    prereq: { en: "Python · NumPy · calculus (derivatives) · basic linear algebra (matrix product, inverse)" },
    summary: {
      en: "Fit a line (or hyperplane) so predictions match a continuous target, then learn to detect when the fit is too good to be true. You derive the closed-form solution, implement gradient descent, add L1/L2 regularization, and judge every model with proper metrics against sklearn."
    },
    competencies: [
      { id: "C1", en: "Derive and implement the ordinary least-squares solution" },
      { id: "C2", en: "Implement and tune gradient descent / SGD" },
      { id: "C3", en: "Reason about overfitting and the bias–variance trade-off" },
      { id: "C4", en: "Apply L1, L2 and Elastic Net regularization" },
      { id: "C5", en: "Evaluate models with MAE, RMSE, R² and naive baselines" },
      { id: "C6", en: "Normalize features and diagnose why it matters" }
    ],

    notebook: {
      cards: [
        { k: "MODEL", math: "@hat{y} = w^{T}x + b", note: { en: "Predict a continuous value" } },
        { k: "LOSS", math: "MSE = @frac{1}{N}@sum_{i}(y_{i} - @hat{y}_{i})^{2}", note: { en: "Measure prediction error" } },
        { k: "OPTIMIZATION", math: "@theta @leftarrow @theta - @eta@nabla L", note: { en: "Update model parameters" } },
        { k: "GENERALIZATION", math: "Train vs. test", note: { en: "Detect overfitting and underfitting" } }
      ],
      concepts: [
        { term: "Supervised regression", def: "Learn a mapping f: X → y where the target y is a real number (price, temperature, age)." },
        { term: "Feature / target", def: "A feature is one input column xᵢ; the target is the value y you want to predict." },
        { term: "Parameters θ = (w, b)", def: "The weights w and bias/intercept b that the model learns." },
        { term: "Residual ε", def: "The gap between a true value and the prediction, ε = y − ŷ." },
        { term: "Loss / MSE / RSS", def: "A function scoring how wrong the model is; MSE is the mean of squared residuals, RSS is their sum." },
        { term: "Gradient ∇L", def: "The vector of partial derivatives — the direction of steepest increase of the loss." },
        { term: "Learning rate η", def: "How far one gradient step moves the parameters. Too small = slow, too large = diverges." },
        { term: "Bias–variance trade-off", def: "Total error splits into bias (too-simple assumptions) and variance (over-sensitivity to the sample)." },
        { term: "Regularization", def: "A penalty on large weights added to the loss to fight overfitting (L1, L2, Elastic Net)." },
        { term: "Metrics: MAE · RMSE · R²", def: "Mean absolute error, root-mean-squared error, and the fraction of variance explained." },
        { term: "Feature scaling", def: "Rescaling inputs (MinMax or Standard) so gradient descent converges and penalties treat features fairly." }
      ],
      formulas: [
        {
          name: "Linear model",
          math: "f(x;@theta) = w^{T}x + b + @epsilon = @sum_{i=1}^{D} w_{i}x_{i} + b + @epsilon",
          symbols: [
            { s: "w", d: "weight vector (one per feature)" },
            { s: "b", d: "bias / intercept" },
            { s: "ε", d: "residual noise, assumed zero-mean" }
          ],
          assumptions: "The expected value of y is a linear function of x; features are informative; noise is additive.",
          meaning: "The whole model is a hyperplane through the data. Every prediction is a dot product plus an offset."
        },
        {
          name: "Loss (MSE)",
          math: "MSE(@theta) = @frac{1}{N}@sum_{n=1}^{N}(y_{n} - f(x_{n};@theta))^{2}",
          symbols: [
            { s: "N", d: "number of samples" },
            { s: "yₙ", d: "true target of sample n" },
            { s: "f(xₙ;θ)", d: "model prediction" }
          ],
          assumptions: "Squared error is a reasonable notion of 'wrong'; penalises large misses more than small ones.",
          meaning: "Fitting the model = choosing θ that makes the average squared residual smallest."
        },
        {
          name: "Analytical solution (normal equation)",
          math: "@hat{@theta} = (X^{T}X)^{-1}X^{T}y",
          symbols: [
            { s: "X", d: "design matrix (N rows, D columns; a column of 1s absorbs b)" },
            { s: "XᵀX", d: "D×D Gram matrix" },
            { s: "·⁻¹", d: "matrix inverse" }
          ],
          assumptions: "XᵀX is invertible (full column rank). If features are collinear or D > N, it is singular → add λI (ridge).",
          meaning: "Least squares has a closed form. Cost is ~O(D³) for the inverse — expensive when D is large, cheap for small D."
        },
        {
          name: "Gradient of MSE",
          math: "@nabla L = @frac{2}{N}X^{T}(X@theta - y)",
          symbols: [
            { s: "Xθ − y", d: "vector of residuals" },
            { s: "Xᵀ", d: "back-projects residuals onto each feature" }
          ],
          assumptions: "MSE is differentiable everywhere, so the gradient always exists.",
          meaning: "Each weight's slope equals the correlation between its feature and the current residuals."
        },
        {
          name: "Gradient-descent update",
          math: "@theta^{i+1} = @theta^{i} - @eta @nabla L(@theta^{i})",
          symbols: [
            { s: "η", d: "learning rate (step size)" },
            { s: "i", d: "iteration index" }
          ],
          assumptions: "Step small enough to descend; iterate until the gradient ≈ 0 or a budget is reached.",
          meaning: "Walk opposite to the gradient, downhill, until the loss stops dropping."
        },
        {
          name: "Ridge (L2)",
          math: "min_{@theta} @|X@theta - y@|^{2} + @lambda@|@theta@|^{2}   →   @hat{@theta} = (X^{T}X + @lambda I)^{-1}X^{T}y",
          symbols: [
            { s: "λ", d: "regularization strength (≥ 0)" },
            { s: "‖θ‖²", d: "sum of squared weights" }
          ],
          assumptions: "Features may be correlated; you accept a little bias to cut variance.",
          meaning: "Adds λ to the diagonal, making XᵀX invertible and shrinking coefficients smoothly."
        },
        {
          name: "Lasso (L1)",
          math: "min_{@theta} @|X@theta - y@|^{2} + @lambda@|@theta@|_{1}, @quad @|@theta@|_{1} = @sum_{i}|@theta_{i}|",
          symbols: [
            { s: "‖θ‖₁", d: "sum of absolute weights" }
          ],
          assumptions: "You suspect only a few features matter (sparse solution).",
          meaning: "The L1 penalty drives some coefficients exactly to zero → automatic feature selection."
        },
        {
          name: "Elastic Net",
          math: "@lambda( @alpha@|@theta@|_{1} + (1-@alpha)@|@theta@|^{2} )",
          symbols: [
            { s: "α", d: "mix between L1 and L2 (0 = ridge, 1 = lasso)" }
          ],
          assumptions: "Correlated groups of features should be selected together (L2) and sparsely (L1).",
          meaning: "Combines both penalties; sklearn exposes it as ElasticNet."
        },
        {
          name: "Quality metrics",
          math: "MAE = @frac{1}{N}@sum|y_{i}-@hat{y}_{i}|   RMSE = @sqrt{MSE}   R^{2} = 1 - @frac{SS_{res}}{SS_{tot}}",
          symbols: [
            { s: "SS_res", d: "Σ(yᵢ − ŷᵢ)²" },
            { s: "SS_tot", d: "Σ(yᵢ − ȳ)²" }
          ],
          assumptions: "MAE is in target units; R² compares against predicting the mean.",
          meaning: "MAE = typical error, RMSE = error that punishes big misses, R² = share of variance explained."
        },
        {
          name: "Feature scaling",
          math: "MinMax: x' = @frac{x - x_{min}}{x_{max} - x_{min}}   Standard: x' = @frac{x - @mu}{@sigma}",
          symbols: [
            { s: "μ", d: "feature mean" },
            { s: "σ", d: "feature standard deviation" }
          ],
          assumptions: "Used for distance/gradient methods; irrelevant for the plain closed form, essential for GD and fair penalties.",
          meaning: "Puts every feature on a comparable scale so no single large-valued feature dominates the steps."
        }
      ],
      diagrams: [
        {
          caption: "Train vs. test error as model complexity grows",
          svg: "<svg viewBox='0 0 320 180' role='img'><line x1='34' y1='150' x2='300' y2='150' stroke='currentColor' stroke-width='1.4' opacity='.5'/><line x1='34' y1='14' x2='34' y2='150' stroke='currentColor' stroke-width='1.4' opacity='.5'/><text x='150' y='172' font-size='10' fill='currentColor' opacity='.7'>model complexity →</text><text x='6' y='80' font-size='10' fill='currentColor' opacity='.7' transform='rotate(-90 14 80)'>error</text><path d='M40 132 C110 96 190 40 296 22' fill='none' stroke='#2f6bff' stroke-width='2.4'/><path d='M40 140 C120 120 150 60 200 42 C250 30 290 52 296 96' fill='none' stroke='#e0662f' stroke-width='2.4' stroke-dasharray='5 4'/><circle cx='196' cy='51' r='3.4' fill='#20211f'/><text x='205' y='48' font-size='9' fill='currentColor'>sweet spot</text><text x='250' y='34' font-size='9' fill='#e0662f'>test</text><text x='250' y='20' font-size='9' fill='#2f6bff'>train</text></svg>"
        },
        {
          caption: "Gradient descent on a convex loss",
          svg: "<svg viewBox='0 0 320 150' role='img'><path d='M20 30 C120 150 200 150 300 30' fill='none' stroke='#2f6bff' stroke-width='2'/><circle cx='70' cy='84' r='5' fill='#e0662f'/><circle cx='120' cy='116' r='5' fill='#e0662f'/><circle cx='160' cy='131' r='5' fill='#e0662f'/><circle cx='183' cy='136' r='5' fill='#20211f'/><text x='150' y='145' font-size='9' fill='currentColor' opacity='.75'>θ* (minimum)</text><text x='40' y='74' font-size='9' fill='#e0662f'>θ⁰</text><path d='M74 88 l42 26' stroke='currentColor' stroke-width='1' stroke-dasharray='3 3' opacity='.5'/><path d='M124 120 l32 11' stroke='currentColor' stroke-width='1' stroke-dasharray='3 3' opacity='.5'/></svg>"
        }
      ],
      examples: [
        { t: "One feature, one observation", d: "Predict temperature y from pressure x with y ≈ wx. The loss (y − wx)² is minimised at w = y/x (or w = 0). The partial derivative 2w(y − wx) = 0 gives both roots." },
        { t: "Two gradient steps by hand", d: "For f(w) = (w − 5)² starting at w = 2 with η = 0.1: gradient 2(2 − 5) = −6, so w = 2 + 0.6 = 2.6 → 3.08 → 3.464… converging to 5, with steps shrinking as the slope flattens." },
        { t: "Why ridge has a closed form", d: "Adding λ‖θ‖² adds λI inside the bracket: θ̂ = (XᵀX + λI)⁻¹Xᵀy. The +λI lifts every eigenvalue, guaranteeing invertibility even with collinear features." }
      ],
      misconceptions: [
        { q: "Lower training error is always better.", a: "False — a degree-10 polynomial can hit near-zero training error while test error climbs. Judge on held-out data." },
        { q: "The gradient points downhill.", a: "No — the gradient points uphill; you subtract it to descend." },
        { q: "R² ≈ 1 means the model is correct.", a: "False — R² only says you explain the variance of this sample; it can be high from leakage or overfitting." },
        { q: "Regularization always helps.", a: "False — too much λ underfits. Tune λ on validation data." },
        { q: "Scaling changes what the model can represent.", a: "False — it changes the numeric solution and the meaning of penalty strength, not the model class." }
      ],
      essential: [
        "C1 normal equation", "C2 gradient descent / SGD", "C3 overfitting analysis",
        "C4 Ridge / Lasso / Elastic Net", "C5 MAE · RMSE · R²", "C6 feature scaling"
      ],
      linksToLessons: true
    },

    lessons: [
      {
        id: "l1",
        title: "The regression problem and the linear model",
        objectives: [
          "State what a regression problem is and give real examples",
          "Write the linear model f(x;θ) = wᵀx + b and name every symbol",
          "Explain why MSE is the natural loss for regression"
        ],
        body: "## What is regression?\nYou are given inputs X and outputs y, and you must find a mapping f: X → y where y is a **continuous** number. Predicting a viewer's age, a heartbeat's frequency, or the number of taxis a rainy day needs are all regression problems.\n\n## The linear assumption\nLinear regression restricts f to hyperplanes:\n\nf(x;@theta) = w^{T}x + b + @epsilon\n\nHere w is the weight vector (one weight per feature), b is the intercept, and @epsilon is the residual noise. This restriction makes the model **easy to fit and easy to read**: each weight is the change in prediction per unit change in that feature, holding the rest fixed.\n\n## Why squared error?\nFor regression the standard loss is quadratic:\n\nL(y, @hat{y}) = (y - @hat{y})^{2}\n\nSquared error is smooth (differentiable everywhere), strongly penalises large misses, and — seen probabilistically — equals minus the log-likelihood when the noise is Gaussian. Minimising the mean of it gives the MSE:\n\nMSE(@theta) = @frac{1}{N}@sum_{i}(y_{i} - f(x_{i};@theta))^{2}\n\n## The formal goal\nSearching for the best model becomes finding the parameters that minimise the loss:\n\n@hat{@theta} = arg min_{@theta} MSE(@theta)\n\nBecause the loss depends on @theta, we can use calculus and optimisation to solve it.",
        worked: "With a single feature and a single observation, f = wx. MSE = (y − wx)². Differentiate: dMSE/dw = −2x(y − wx) = 0 → w = y/x (or w = 0 when x = 0). You just solved a regression analytically.",
        tradeoffs: [
          "Linear models are interpretable and fast, but cannot capture non-linear structure unless you engineer features φ(x).",
          "Squared loss is sensitive to outliers; MAE or Huber loss are alternatives when outliers are heavy."
        ],
        misconceptions: [
          "'Regression' means predicting a category — no, that is classification.",
          "Bias b is optional — no, without it the line must pass through the origin and will mis-fit shifted data."
        ],
        exercises: [
          "Name three regression targets in your domain and one feature for each.",
          "Show that MSE and RSS have the same minimiser."
        ],
        sources: ["ms-crash-lr", "islr"]
      },
      {
        id: "l2",
        title: "The analytical solution and its cost",
        objectives: [
          "Derive the normal equation in vector form",
          "Explain the O(D³) cost of matrix inversion",
          "Recognise when XᵀX is singular"
        ],
        body: "## Vector form\nStack samples so that X is the N×D design matrix (a column of 1s absorbs the bias). The loss in matrix form is\n\nL(@theta) = @frac{1}{N}@|X@theta - y@|^{2}\n\n## Setting the gradient to zero\n@nabla L = @frac{2}{N}X^{T}(X@theta - y) = 0   →   X^{T}X@theta = X^{T}y\n\nIf XᵀX is invertible, the least-squares solution is closed-form:\n\n@hat{@theta} = (X^{T}X)^{-1}X^{T}y\n\n## Why it is often skipped\nThe inverse costs about O(D³). With D = 1000 features that is on the order of a billion operations — and it is repeated if you refit. Iterative methods (gradient descent) scale far better to large D.\n\n## When it breaks\nXᵀX is singular when features are perfectly correlated (multicollinearity) or when D > N. Then there are infinitely many exact solutions and the weights can explode. The fix is regularization: ridge adds λI, guaranteeing a unique, bounded solution.",
        worked: "For a 2×2 design you can invert by hand; for the 1-feature case the formula reduces to w = cov(x,y)/var(x) and b = ȳ − w·x̄ — the covariance-over-variance slope you saw in school.",
        tradeoffs: [
          "Normal equation: exact, no learning rate, but O(D³) and memory-heavy for large D.",
          "Gradient descent: cheap per step, needs tuning and iterations, scales to millions of features."
        ],
        misconceptions: [
          "The analytical solution always exists — only when XᵀX is invertible.",
          "Matrix inversion is cheap — it is the dominant cost."
        ],
        exercises: [
          "Derive ȳ − w·x̄ for the intercept.",
          "Explain why adding λI fixes singularity."
        ],
        sources: ["ms-crash-lr", "esl"]
      },
      {
        id: "l3",
        title: "Gradient descent and SGD",
        objectives: [
          "Write the gradient-descent update and name each term",
          "Explain the effect of the learning rate",
          "Make SGD deterministic with a fixed seed"
        ],
        body: "## The idea\nThe gradient points in the direction of steepest **increase**; the anti-gradient points downhill. So we step against it:\n\n@theta^{i+1} = @theta^{i} - @eta@nabla L(@theta^{i})\n\nRepeat: compute the gradient (step 1), take a step (step 2). Where η is the learning rate.\n\n## Choosing η\n- **Too small:** convergence crawls, you waste time.\n- **Too large:** you overshoot, oscillate, and can diverge completely.\n- **Right:** the loss decreases every step and flattens smoothly.\n\n## Stochastic gradient descent\nInstead of computing the gradient on all N samples, SGD uses one sample (or a small batch). The gradient is noisy but cheap, and with a decaying learning rate it converges near the optimum while doing far less work per step. This is what makes large-scale training possible.\n\n## Determinism\nSGD shuffles data, so runs differ. Fix the RNG seed (e.g. numpy.random.default_rng(seed)) and shuffle the same way each epoch to make the result reproducible — a hard requirement for the project.",
        worked: "Batch GD on f(w) = (w − 5)²: w₀ = 2, η = 0.1 → 2.6, 3.08, 3.464, … Each step the gradient halves, so the loss contracts geometrically.",
        tradeoffs: [
          "Batch GD: exact gradient, smooth, slow for big data.",
          "SGD / mini-batch: noisy but fast; tune batch size and schedule.",
          "Momentum, RMSProp, Adam accelerate descent but add hyper-parameters."
        ],
        misconceptions: [
          "Gradient descent always finds the global minimum — only for convex losses like MSE.",
          "SGD converges with a constant learning rate — it usually needs decay or averaging."
        ],
        exercises: [
          "Pick η = 1.0 on the worked example and show divergence.",
          "Explain how a fixed seed makes SGD reproducible."
        ],
        sources: ["ms-crash-opt", "murphy1"]
      },
      {
        id: "l4",
        title: "Overfitting, underfitting and the bias–variance trade-off",
        objectives: [
          "Distinguish overfitting from underfitting",
          "Decompose expected error into bias and variance",
          "Diagnose each from train/test curves"
        ],
        body: "## Two failure modes\n- **Overfitting:** the model memorises noise; training error is tiny but test error is large. A degree-10 polynomial wiggles through every point.\n- **Underfitting:** the model is too rigid; both training and test error are high. It misses real structure.\n\n## Bias and variance\nThe expected error splits into three parts (we control the first two):\n\nE[err] = bias^{2} + variance + irreducible @sigma^{2}\n\n- **Bias** — error from wrong assumptions (too simple → underfit).\n- **Variance** — error from sensitivity to the particular sample (too flexible → overfit).\n\nThe **sweet spot** minimises their sum: add capacity until variance starts to dominate.\n\n## The diagnosis\nThe diagram is the practical tool: plot train and test error against complexity. Diverging curves (train ↓, test ↑) mean overfitting — regularize or simplify. Both high and flat means underfit — add features or capacity.\n\n## Why MLE overfits\nMaximum likelihood only minimises training RSS, which can have infinitely many solutions when features are correlated or D > N — leading to huge weights that fit noise.",
        worked: "With bedrooms/bathrooms as the only features, generate polynomial features up to degree 10. Train error keeps dropping, test error forms a U — the minimum of that U is your best complexity.",
        tradeoffs: [
          "More data reduces variance but not bias.",
          "More features reduce bias but raise variance.",
          "Regularization trades a little bias for a lot less variance."
        ],
        misconceptions: [
          "Zero training error is the goal — it is the classic overfitting smell.",
          "Bias is always bad — you need some bias to generalise."
        ],
        exercises: [
          "Sketch the train/test-vs-complexity curve and label the three regions.",
          "Given two models with equal test error, which has lower variance and why?"
        ],
        sources: ["wiki-bvt", "ms-crash-general"]
      },
      {
        id: "l5",
        title: "Regularization: Ridge, Lasso and Elastic Net",
        objectives: [
          "Add an L1 or L2 penalty to the loss and explain each term",
          "Explain why L1 produces sparse weights",
          "Choose α and λ on validation data"
        ],
        body: "## The idea\nAdd a penalty on the parameters so the model prefers simpler solutions:\n\nmin_{@theta} @sum_{i} L(f(x_{i},@theta), y_{i}) + @lambda R(@theta)\n\nIf training starts to overfit, the penalty grows and pushes weights back down.\n\n## L2 → Ridge\nR(@theta) = @|@theta@|^{2} = @sum @theta_{i}^{2}. Shrinks weights smoothly toward zero and gives the closed form (XᵀX + λI)⁻¹Xᵀy. It handles correlated features gracefully by spreading weight among them.\n\n## L1 → Lasso\nR(@theta) = @|@theta@|_{1} = @sum |@theta_{i}|. The corners of the L1 ball sit on the axes, so the optimum frequently lands exactly on an axis → **many weights become exactly 0**. That is why Lasso performs feature selection.\n\n## Elastic Net\nCombines both: λ(α‖θ‖₁ + (1−α)‖θ‖²). It selects groups of correlated features (from L2) while still zeroing some out (from L1).\n\n## Choosing λ and α\nNever tune on the test set. Split off a validation set (or use cross-validation) and pick λ where validation error is lowest. Larger λ = stronger shrinkage = more bias, less variance.",
        worked: "On collinear features, plain OLS weights swing wildly (large, opposite signs). Ridge stabilises them; Lasso drops the redundant feature entirely (weight 0).",
        tradeoffs: [
          "Ridge: keeps all features, great with collinearity.",
          "Lasso: sparse and interpretable, unstable when features are highly correlated.",
          "Elastic Net: the robust default when both apply."
        ],
        misconceptions: [
          "Regularization improves training error — it worsens it on purpose.",
          "Lasso always beats Ridge — only when the truth is sparse."
        ],
        exercises: [
          "Write the ridge closed form and explain each added term.",
          "Explain geometrically why L1 hits the axes."
        ],
        sources: ["sk-linear", "murphy1"]
      },
      {
        id: "l6",
        title: "Quality metrics, baselines and feature scaling",
        objectives: [
          "Compute MAE, RMSE, R² and MAPE",
          "Build naive baselines (mean, median) to judge a model",
          "Explain when and why to normalize features"
        ],
        body: "## Absolute vs relative error\nMAE and RMSE are in the target's units. A MAE of 5000 on income tells you little until you compare it to something.\n\n- **MAE** = mean |y − ŷ| — the typical error, robust to outliers.\n- **RMSE** = √MSE — punishes large errors more.\n- **R²** = 1 − SS_res/SS_tot — the share of variance explained (1 perfect, 0 = predicting the mean, negative = worse than the mean).\n- **MAPE** = mean |(y − ŷ)/y| — a relative error, but explodes near y = 0.\n\n## Baselines\nBefore declaring victory, beat a naive model: predict the **mean** (optimal for MSE) or the **median** (optimal for MAE). A model that cannot beat the mean is not learning structure.\n\n## Feature scaling\n- **MinMax:** x' = (x − min)/(max − min) → [0, 1].\n- **Standard:** x' = (x − μ)/σ → zero mean, unit variance.\n\nScaling is mandatory for gradient descent (otherwise a feature with a huge range dominates the steps) and for fair L1/L2 penalties (a feature with large values gets penalised differently than a small one). It is irrelevant to the plain closed form's result but crucial for everything iterative.",
        worked: "If MAE = 5000 and the naive mean-baseline MAE = 12000, your model explains real signal. If the baseline gives 5200, you have learned almost nothing.",
        tradeoffs: [
          "R² rewards variance explained but hides systematic bias; pair it with residual plots.",
          "MAPE misleads for targets near zero; MSLE needs non-negative targets."
        ],
        misconceptions: [
          "A small RMSE always means a good model — scale-dependent, always compare to a baseline.",
          "Scaling is optional — it decides whether GD converges at all."
        ],
        exercises: [
          "Compute the mean-baseline RMSE and compare it to your model.",
          "Give two cases where normalization is unnecessary."
        ],
        sources: ["sk-pre", "ms-crash-lr", "openstax"]
      }
    ],

    check: {
      intro: "You have studied the material — now prove it. Answer below; each question explains why, and links back to the lesson it tests. Wrong answers cost a heart outside of practice mode.",
      questions: [
        {
          id: "q1", type: "mc", obj: "C3", diff: 1,
          prompt: "Why can a model with lower training error perform worse on unseen data?",
          options: [
            { en: "Because training data always contains no useful information" },
            { en: "Because the model may overfit patterns that do not generalize" },
            { en: "Because MSE can only be used for classification" },
            { en: "Because a lower loss always means a worse model" }
          ],
          answer: 1,
          explain: "Low training error can come from memorising noise. The patterns it learned then fail to generalise, so test error rises — the definition of overfitting."
        },
        {
          id: "q2", type: "mc", obj: "C1", diff: 1,
          prompt: "Which direction does the gradient point relative to the loss surface?",
          options: [
            { en: "Downhill, toward the minimum" },
            { en: "Uphill, the steepest increase" },
            { en: "Always toward zero" },
            { en: "It is perpendicular to the surface" }
          ],
          answer: 1,
          explain: "The gradient is the direction of steepest increase. That is exactly why the update subtracts it (anti-gradient) to go downhill."
        },
        {
          id: "q3", type: "calc", obj: "C2", diff: 2,
          prompt: "For f(w) = (w − 5)², start at w = 2 with η = 0.1. One gradient step lands at w = ?",
          answer: 2.6, tol: 0.001,
          explain: "Gradient 2(w − 5) = 2(−3) = −6. Update: w = 2 − 0.1·(−6) = 2.6."
        },
        {
          id: "q4", type: "mc", obj: "C4", diff: 2,
          prompt: "Which penalty drives some coefficients exactly to zero, performing feature selection?",
          options: [
            { en: "L2 (ridge)" },
            { en: "L1 (lasso)" },
            { en: "No regularization" },
            { en: "Feature scaling" }
          ],
          answer: 1,
          explain: "The L1 ball has corners on the axes, so the optimum often lands on an axis → weights become exactly zero. L2 only shrinks smoothly."
        },
        {
          id: "q5", type: "short", obj: "C1", diff: 2,
          prompt: "In the normal equation θ̂ = (XᵀX)⁻¹Xᵀy, name one condition under which it fails and one fix.",
          keywords: ["singular", "invertible", "collinear", "rank", "ridge", "lambda", "duplicate", "correlated", "not invertible", "d > n", "more features"],
          explain: "XᵀX is singular when features are collinear or D > N. Adding λI (ridge) makes it invertible and bounds the weights."
        },
        {
          id: "q6", type: "trace", obj: "C2", diff: 3,
          prompt: "Reading this SGD loop, what is the single biggest bug?\n\nfor epoch in range(n):\n    for i in range(N):\n        pred = w @ x[i] + b\n        grad = 2 * (pred - y[i]) * x[i]\n        w -= lr * grad            # no b update\n\n",
          options: [
            { en: "The prediction is wrong" },
            { en: "The bias b is never updated" },
            { en: "The gradient sign is wrong" },
            { en: "There is no bug" }
          ],
          answer: 1,
          explain: "The loop updates w but never b, so the intercept never learns. The gradient for b is 2(pred − y) — it is missing."
        },
        {
          id: "q7", type: "scenario", obj: "C3", diff: 3,
          prompt: "Train error 0.8, test error 9.4, and a degree-10 polynomial via gradient descent. What is the most likely cause and the best first move?",
          options: [
            { en: "Underfitting — add more polynomial degree" },
            { en: "Overfitting — add regularization or reduce complexity" },
            { en: "A metric bug — switch R² for MAE" },
            { en: "Nothing — 0.8 training error is ideal" }
          ],
          answer: 1,
          explain: "A large train/test gap with a very flexible model is textbook overfitting. Increase λ / reduce degree / add data before touching anything else."
        },
        {
          id: "q8", type: "calc", obj: "C5", diff: 2,
          prompt: "A model gives predictions [3,5,7] for targets [4,5,9]. What is the MAE?",
          answer: 1, tol: 0.001,
          explain: "|4−3| + |5−5| + |9−7| = 1 + 0 + 2 = 3, divided by 3 = 1."
        },
        {
          id: "q9", type: "mc", obj: "C6", diff: 2,
          prompt: "Why is feature scaling important for gradient descent but not for the closed-form solution?",
          options: [
            { en: "Scaling changes the model's meaning" },
            { en: "GD steps depend on feature magnitudes (ill-conditioned loss); the normal equation solves directly" },
            { en: "Scaling changes the true optimum" },
            { en: "It only matters for classification" }
          ],
          answer: 1,
          explain: "Unscaled features make the loss basin a long narrow valley — GD zig-zags. The closed form jumps straight to the optimum, so scale does not slow it."
        },
        {
          id: "q10", type: "short", obj: "C5", diff: 3,
          prompt: "Why must you compare RMSE to a naive baseline before calling a model good?",
          keywords: ["scale", "units", "baseline", "mean", "median", "relative", "compare", "context"],
          explain: "RMSE is in target units and scale-dependent. Only by beating the mean (optimal for MSE) or median (optimal for MAE) baseline do you know the model learned real structure."
        },
        {
          id: "q11", type: "evidence", obj: "C3", diff: 3,
          prompt: "You are shown three results tables. Which one is the strongest evidence that regularization helped?",
          options: [
            { en: "Train RMSE fell from 0.9 to 0.6 after tuning λ" },
            { en: "Test RMSE fell from 9.1 to 6.3 while train RMSE rose slightly" },
            { en: "R² on the training set rose to 0.999" },
            { en: "The loss curve is smooth" }
          ],
          answer: 1,
          explain: "Regularization should hurt training slightly but improve the held-out set. Falling test error with a small train penalty is the signature of reduced variance."
        },
        {
          id: "q12", type: "scenario", obj: "C4", diff: 4,
          prompt: "You have 300 features, most irrelevant, and many are correlated in groups. Which model and why?",
          options: [
            { en: "Plain OLS — it is exact" },
            { en: "Lasso — pure sparsity ignores correlations" },
            { en: "Elastic Net — sparse selection that still groups correlated features" },
            { en: "Polynomial regression" }
          ],
          answer: 2,
          explain: "Lasso is unstable with correlated features (it picks one arbitrarily). Elastic Net keeps grouping (L2) while zeroing trivial features (L1) — the robust choice."
        },
        {
          id: "q13", type: "mc", obj: "C1", diff: 2,
          prompt: "Adding a column of 1s to X (the design matrix) is done so that…",
          options: [
            { en: "the feature count matches the sample count" },
            { en: "the bias/intercept b is learned by the same matrix math as the weights" },
            { en: "the matrix becomes invertible" },
            { en: "the loss becomes convex" }
          ],
          answer: 1,
          explain: "The 1s column lets wᵀx + b be written as a single matrix product Xθ, so b is solved alongside the weights."
        },
        {
          id: "q14", type: "short", obj: "C2", diff: 3,
          prompt: "Give one concrete way to make stochastic gradient descent reproducible.",
          keywords: ["seed", "random", "shuffle", "deterministic", "fixed", "numpy", "rng", "same order"],
          explain: "Fix the RNG seed (e.g. numpy.random.default_rng(seed)) so the shuffle and any sampling repeat identically across runs."
        }
      ]
    },

    project: {
      kind: "independent",
      statement: "Build a linear-regression system from scratch and defend it against a trusted library. Using a real apartment dataset, implement ordinary least squares (analytically and by gradient descent), extend it to Ridge/Lasso/Elastic Net, normalize features, then demonstrate and regularize an overfitted model. Success means your from-scratch metrics track sklearn's closely and your analysis explains every gap and anomaly.",
      deliverables: [
        "A reproducible Python notebook (fixed seed, data in ./data)",
        "from-scratch classes: LinearRegression, Ridge, Lasso, ElasticNet (fit / predict)",
        "Your own MinMaxScaler and StandardScaler",
        "A results table: rows = models, columns = train / test, for MAE, RMSE and R²",
        "A technical report with written answers to the reasoning questions",
        "A written defense (3 short answers)"
      ],
      requirements: [
        "Python 3 only; store datasets in a ./data subfolder",
        "Use SGD for the from-scratch solver; also provide the analytical solution",
        "Make SGD deterministic (fixed seed)",
        "All models trained on the same 22 engineered features",
        "Compare every model against sklearn.linear_model and confirm the gap is small",
        "No copying sklearn internals — implement the math yourself"
      ],
      prereqs: ["C1 normal equation", "C2 gradient descent / SGD", "C3 overfitting", "C4 Ridge / Lasso / Elastic Net", "C5 metrics", "C6 normalization"],
      milestones: [
        { t: "1. Derive the analytical solution", verify: "Vector-form derivation of θ̂ = (XᵀX)⁻¹Xᵀy with an explicit statement of its assumptions." },
        { t: "2. Implement fit and predict", verify: "A class with fit(X, y) and predict(X) that beats the mean baseline." },
        { t: "3. Implement gradient descent", verify: "Loss decreases monotonically; convergence shown for analytical, batch and SGD variants." },
        { t: "4. Compare Linear / Ridge / Lasso / ElasticNet", verify: "All four implemented from scratch and matched against sklearn." },
        { t: "5. Evaluate MAE / RMSE / R²", verify: "Results table with train vs test columns and small gaps to sklearn." },
        { t: "6. Analyze overfitting, scaling and results", verify: "A degree-10 toy showing the train/test split, plus α/λ tuning and a scaling comparison." },
        { t: "7. Submit a reproducible artifact", verify: "Fixed-seed notebook + data folder + results table + report, runnable top to bottom." }
      ],
      acceptance: [
        "From-scratch metrics within a small tolerance of sklearn on the same split",
        "The overfit toy visibly separates train and test error, and regularization flattens it",
        "Feature scaling demonstrated to change GD convergence (not the closed form)",
        "Every reasoning question answered in the report"
      ],
      rubric: [
        { dim: "Correctness", w: 30, evidence: "Metrics match sklearn; math implemented correctly", fail: "Copies sklearn or wrong formulas" },
        { dim: "Completeness", w: 20, evidence: "All four models + scalers + baselines implemented", fail: "Missing models or baselines" },
        { dim: "Analysis depth", w: 25, evidence: "Overfitting, scaling, α/λ tuning explained with numbers", fail: "Claims without evidence" },
        { dim: "Reproducibility", w: 15, evidence: "Fixed seed; notebook runs top-to-bottom; data folder present", fail: "Non-reproducible or missing data" },
        { dim: "Communication", w: 10, evidence: "Clear report and defense answers", fail: "Unstructured or unanswered" }
      ],
      submission: [
        "Notebook (.ipynb) saved and self-assessed against the rubric",
        "Results table pasted into the report",
        "Answers to all mandatory reasoning questions inline",
        "Short written defense"
      ],
      challenges: [
        "Log-transform a heavy-tailed target and compare (remember the inverse transform before measuring).",
        "Remove outliers from the training set only — and explain why test points must stay.",
        "Implement batch and mini-batch training and compare convergence speed.",
        "Implement Newton's method and compare iteration counts to gradient descent."
      ],
      reflection: [
        "Which model performed best, and why do your numbers support that conclusion?",
        "What limitations remain in your evaluation?",
        "What experiment would you run next, and what would it show?"
      ]
    },

    assistant: {
      start: "I have read this part and its project. Ask me to explain a concept, get a nudge on a milestone, or review your approach — I will start small and go deeper only if you ask. I will not hand you the full solution.",
      milestoneHints: {
        "0": [
          "Start from L(θ) = (1/N)‖Xθ − y‖². Expand the norm, then differentiate with respect to θ.",
          "Set the gradient to zero: XᵀXθ = Xᵀy. Now solve for θ by isolating it — what operation undoes XᵀX?",
          "θ̂ = (XᵀX)⁻¹Xᵀy. State the assumption out loud: XᵀX must be invertible (no collinearity, D ≤ N)."
        ],
        "1": [
          "Your class needs to store θ after fit() and compute Xθ in predict(). Add the bias column before fitting.",
          "Verify with a made-up line: generate y = 3x + 2 + noise, fit, and check w ≈ 3, b ≈ 2.",
          "If predictions look wrong, print XᵀX and its determinant — near-zero means collinearity."
        ],
        "2": [
          "Gradient for MSE is (2/N)Xᵀ(Xθ − y). Subtract η times it each step.",
          "Plot the loss per iteration. It must be non-increasing — if it jumps up, η is too large.",
          "Compare your final loss to the analytical solution's loss; they should be within tolerance."
        ],
        "3": [
          "Ridge = MSE + λ‖θ‖². Lasso = MSE + λ‖θ‖₁. Elastic = MSE + λ(α‖θ‖₁ + (1−α)‖θ‖²).",
          "For L1 the sub-gradient at 0 is not unique — use the sign of θ (soft-thresholding is the clean way).",
          "Sanity check: with λ = 0 each regularized model must equal plain OLS."
        ],
        "4": [
          "Build one function that takes a fitted model and both splits, and returns MAE, RMSE, R².",
          "For R² use 1 − SS_res/SS_tot with SS_tot around the train mean on the train split, the test mean on the test split.",
          "Repeat each metric for sklearn and diff them — a small gap is the evidence of correctness."
        ],
        "5": [
          "Build polynomial features up to degree 10 from bedrooms/bathrooms only, then fit every model.",
          "Watch the train-test gap widen with degree; then raise λ until the gap shrinks.",
          "Grid-search α/λ on a validation split — never on the test set."
        ],
        "6": [
          "Set a single seed at the top and never reseed mid-run.",
          "Move the data folder next to the notebook and read with relative paths.",
          "Run 'Restart & Run All' before submitting — if it breaks, it is not reproducible."
        ]
      },
      debug: [
        "Before asking me for the answer, tell me: what did you predict, what did you observe, and where do they first diverge?",
        "Print the shapes of X, θ and y at the failing line. Shape mismatches cause most linear-algebra bugs.",
        "If the loss is NaN, your learning rate exploded or a log/division hit zero. Check η and the target transform."
      ],
      worked: {
        t: "A different problem (café sales)",
        d: "Predict daily coffee sales from temperature. Same pipeline, new data: (1) plot sales vs temp, (2) fit y = wx + b analytically, (3) run GD and confirm the same w, (4) add a Temperature² feature and see test error drop, (5) ridge with λ tuned on a held-out week. The steps are identical — only the data changes."
      }
    },

    refs: [
      { title: "Probabilistic Machine Learning: An Introduction", org: "Kevin P. Murphy", url: "https://probml.github.io/pml-book/book1.html", section: "Ch. 4 (linear regression), Ch. 8 (optimization)", type: "Textbook", date: "2022", tier: "required", why: "The probabilistic view: least squares as Gaussian MLE, ridge as a Gaussian prior (MAP). Chapter 4 is the reference for this part." },
      { title: "scikit-learn — Linear Models", org: "scikit-learn", url: "https://scikit-learn.org/stable/modules/linear_model.html", section: "Ordinary Least Squares · Ridge · Lasso · ElasticNet", type: "Official docs", date: "current", tier: "required", why: "The trusted implementation you must match. Read the math notes for each estimator before comparing your metrics." },
      { title: "Google Machine Learning Crash Course — Linear Regression", org: "Google", url: "https://developers.google.com/machine-learning/crash-course/linear-regression", section: "Linear regression · Loss · Gradient descent", type: "Course", date: "current", tier: "required", why: "A tight, visual walk-through of the loss surface and gradient descent. Good first pass before the derivations." },
      { title: "An Introduction to Statistical Learning (ISLR)", org: "James, Witten, Hastie, Tibshirani", url: "https://www.statlearning.com/", section: "Ch. 3 (linear regression), Ch. 6 (ridge/lasso)", type: "Textbook (free)", date: "2021", tier: "recommended", why: "Approachable treatment of least squares, subset selection and regularization with plenty of worked examples." },
      { title: "scikit-learn — Preprocessing data", org: "scikit-learn", url: "https://scikit-learn.org/stable/modules/preprocessing.html", section: "MinMaxScaler · StandardScaler", type: "Official docs", date: "current", tier: "recommended", why: "The scalers you re-implement. Compare formulas and edge cases against your own." },
      { title: "The Elements of Statistical Learning (ESL)", org: "Hastie, Tibshirani, Friedman", url: "https://hastie.su.domains/ElemStatLearn/", section: "Ch. 3 (least squares), Ch. 3.4 (ridge/lasso)", type: "Textbook", date: "2009", tier: "advanced", why: "The rigorous reference for the bias–variance decomposition and the geometry behind shrinkage." },
      { title: "Bias–variance trade-off", org: "Wikipedia", url: "https://en.wikipedia.org/wiki/Bias%E2%80%93variance_tradeoff", section: "Decomposition of expected error", type: "Reference article", date: "current", tier: "recommended", why: "Clear statement of bias² + variance + noise and the classic quadrant diagrams used in the notebook." },
      { title: "NumPy — Linear algebra (linalg)", org: "NumPy", url: "https://numpy.org/doc/stable/reference/routines.linalg.html", section: "solve · inv · lstsq", type: "Official docs", date: "current", tier: "recommended", why: "Use linalg.solve rather than an explicit inverse for the analytical solution — faster and more stable." },
      { title: "Introductory Statistics", org: "OpenStax", url: "https://openstax.org/details/books/introductory-statistics", section: "Linear regression and correlation", type: "Open textbook", date: "current", tier: "recommended", why: "If the statistics behind residuals, R² and correlation needs a gentler rebuild." },
      { title: "Machine Learning Crash Course — Regularization & Generalization", org: "Google", url: "https://developers.google.com/machine-learning/crash-course/regularization-for-simplicity", section: "L1/L2 regularization · Generalization", type: "Course", date: "current", tier: "recommended", why: "A quick intuition refresh on why penalties reduce variance without changing the model class." }
    ]
  };

  /* ========================================================================
     PART 2 — Business & Operations · Unit Economics (contrast discipline)
     ======================================================================== */
  var UE = {
    id: "unit-econ",
    spec: "business",
    track: "biz",
    code: "OPS · 01",
    title: { en: "Unit Economics" },
    level: { en: "Foundation" },
    workload: { en: "~6 h" },
    prereq: { en: "Comfort with percentages and simple algebra; no coding required" },
    summary: {
      en: "Decide whether a business makes money on every order. You learn the four numbers that govern a delivery startup — contribution margin, CAC, LTV and payback — apply a decision framework to channels, and defend a pricing choice in a written memo."
    },
    competencies: [
      { id: "B1", en: "Compute contribution margin per order" },
      { id: "B2", en: "Compute and interpret CAC, LTV and the LTV:CAC ratio" },
      { id: "B3", en: "Judge a channel by payback period and cash impact" },
      { id: "B4", en: "Separate variable from fixed costs in a decision" }
    ],
    notebook: {
      cards: [
        { k: "MARGIN", math: "CM = Revenue - Variable costs", note: { en: "What each order leaves behind" } },
        { k: "ACQUISITION", math: "CAC = @frac{Spend}{New customers}", note: { en: "What a customer costs to win" } },
        { k: "VALUE", math: "LTV = CM @times @frac{1}{churn}", note: { en: "Lifetime contribution per customer" } },
        { k: "PAYBACK", math: "Payback = @frac{CAC}{CM @/ mo}", note: { en: "Months to earn back CAC" } }
      ],
      concepts: [
        { term: "Contribution margin", def: "Order revenue minus the variable cost of serving it — the money each order contributes to fixed costs and profit." },
        { term: "CAC", def: "Customer Acquisition Cost: total acquisition spend divided by customers won in the same period." },
        { term: "LTV", def: "Lifetime Value: the contribution margin a customer generates over their whole lifetime." },
        { term: "Churn", def: "The share of customers lost per period; its inverse is average lifetime in periods." },
        { term: "Payback period", def: "How many months of contribution it takes to repay CAC. Shorter is safer for cash." },
        { term: "Variable vs fixed cost", def: "Variable costs scale with each order; fixed costs do not — only variable ones belong in unit economics." },
        { term: "LTV:CAC", def: "The health ratio. Below ~1 destroys value; 3+ is a common healthy target." },
        { term: "Cohort", def: "A group of customers acquired in the same period, tracked together so averages cannot hide decay." }
      ],
      formulas: [
        {
          name: "Contribution margin",
          math: "CM = Price - (COGS + delivery + packaging + payment fees + support)",
          symbols: [{ s: "COGS", d: "cost of goods sold" }],
          assumptions: "Only variable, per-order costs are included. Do not add rent or salaries here.",
          meaning: "If CM ≤ 0, every extra order loses money — growth makes it worse, not better."
        },
        {
          name: "CAC",
          math: "CAC = @frac{Total acquisition spend}{New customers won}",
          symbols: [{ s: "spend", d: "ads, discounts, sales team, referral credits" }],
          assumptions: "Spend and customers must cover the same window; include discounts used to acquire.",
          meaning: "All-in cost to win one paying customer — not just the ad spend."
        },
        {
          name: "LTV",
          math: "LTV = CM @times @frac{1}{churn} = @sum_{t=1}^{@infty} CM @cdot (1-churn)^{t}",
          symbols: [{ s: "churn", d: "fraction lost per period" }],
          assumptions: "Constant CM and churn over the lifetime — a simplification to flag in the memo.",
          meaning: "The geometric series sums future margins into today's value of a customer."
        },
        {
          name: "Ratios and payback",
          math: "@frac{LTV}{CAC} @ge 3,   Payback = @frac{CAC}{CM @/ mo}",
          symbols: [{ s: "CM/mo", d: "monthly contribution margin" }],
          assumptions: "Ratios are comparisons, not guarantees; cash matters even when the ratio is high.",
          meaning: "The ratio judges economics; payback judges how long your cash is tied up."
        }
      ],
      diagrams: [
        {
          caption: "The unit-economics decision funnel",
          svg: "<svg viewBox='0 0 320 170' role='img'><rect x='20' y='24' width='120' height='34' rx='8' fill='#eaf0ff' stroke='#315cff'/><text x='80' y='45' font-size='11' text-anchor='middle' fill='#20211f'>New customers</text><rect x='180' y='24' width='120' height='34' rx='8' fill='#fff' stroke='#c9b7a6'/><text x='240' y='45' font-size='11' text-anchor='middle' fill='#20211f'>CAC spend</text><path d='M140 41 h40' stroke='#20211f' stroke-width='1.4' marker-end='url(#a)'/><defs><marker id='a' markerWidth='8' markerHeight='8' refX='6' refY='3' orient='auto'><path d='M0 0 L6 3 L0 6 z' fill='#20211f'/></marker></defs><rect x='20' y='96' width='280' height='34' rx='8' fill='#fff' stroke='#c9b7a6'/><text x='160' y='117' font-size='11' text-anchor='middle' fill='#20211f'>Contribution margin per order × orders</text><path d='M162 58 v34' stroke='#315cff' stroke-width='1.6' marker-end='url(#a)'/><text x='70' y='152' font-size='10' fill='#1fb35c'>LTV:CAC ≥ 3</text><text x='200' y='152' font-size='10' fill='#e0662f'>payback ≤ 12 mo</text></svg>"
        }
      ],
      examples: [
        { t: "A single order", d: "Price 900 ₽; COGS 380, delivery 150, packaging 40, fees 30 → CM = 300 ₽. If a campaign spends 90,000 ₽ to win 300 customers, CAC = 300 ₽ — you break even on order one and profit thereafter." },
        { t: "The churn trap", d: "If monthly churn is 20%, average life is 5 months. LTV = CM × 5. With CM = 300, LTV = 1,500 and LTV:CAC = 5 — but payback takes 1 month, so check cash, not just the ratio." }
      ],
      misconceptions: [
        { q: "Revenue growth proves the model works.", a: "No — you can grow a business that loses money on every order. Contribution margin decides." },
        { q: "Include salaries and rent in CM.", a: "No — CM holds only variable per-order costs. Fixed costs are covered by total contribution." },
        { q: "A high LTV:CAC always means you should spend more.", a: "Only if payback fits your cash. A high ratio with a 30-month payback can still bankrupt you." }
      ],
      essential: ["B1 contribution margin", "B2 CAC & LTV", "B3 payback", "B4 variable vs fixed"],
      linksToLessons: true
    },

    lessons: [
      {
        id: "u1",
        title: "Contribution margin: the number that decides everything",
        objectives: ["Separate variable from fixed costs", "Compute contribution margin per order", "Explain why CM ≤ 0 makes growth dangerous"],
        body: "## Start where the money is made\nEvery order earns revenue and consumes **variable** costs: goods, delivery, packaging, payment fees, support. What remains is the **contribution margin**:\n\nCM = Price - @sum(variable costs per order)\n\nContribution margin is what each order leaves to cover fixed costs (rent, salaries, software) and, once those are covered, profit.\n\n## Variable vs fixed\n- **Variable** scales per order — put these in CM.\n- **Fixed** does not change with volume — never put these in CM.\n\n## Why the sign matters\nIf CM is negative, growth multiplies losses: every new order takes you further from profit. If CM is positive, growth multiplies contribution and eventually covers fixed costs — that volume where it does is **break-even**.",
        worked: "Price 900, variable costs 600 → CM = 300. Fixed costs 300,000 ₽/month → break-even = 300,000 / 300 = 1,000 orders per month.",
        tradeoffs: ["Raising price lifts CM but can cut demand.", "Cutting delivery cost lifts CM but risks service quality."],
        misconceptions: ["A profitable month means the business is healthy — check CM per order, not the total."],
        exercises: ["Compute CM for a 1,400 ₽ order with 700 variable cost.", "Find the break-even volume for fixed 500,000 and CM 250."],
        sources: ["inv-cm", "cfi-ue"]
      },
      {
        id: "u2",
        title: "CAC, LTV and the health ratio",
        objectives: ["Compute CAC including discounts", "Compute LTV from churn", "Interpret LTV:CAC"],
        body: "## CAC — all-in cost per customer\nCAC = @frac{acquisition spend}{new customers}. Spend includes ads, sales salaries **and** acquisition discounts. If you omit discounts, CAC lies.\n\n## LTV — value of a customer\nWith constant monthly CM and churn c, the average lifetime is 1/c periods:\n\nLTV = CM @times @frac{1}{churn}\n\n## The ratio\n- **LTV:CAC < 1** — you lose money on every customer.\n- **~3** — a widely used healthy target.\n- **Very high** — often a sign you under-invest in growth (or over-claim LTV).\n\nThe ratio is a comparison; it does not tell you about cash. Always pair it with payback.",
        worked: "CM = 300, churn = 20%/mo → life = 5 months → LTV = 1,500. CAC = 500 → LTV:CAC = 3.0 (healthy), payback = 500/300 ≈ 1.7 months (fast).",
        tradeoffs: ["Aggressive discounts lower CAC? No — they are part of CAC and lower real CM.", "Long lifetimes flatter LTV, so verify churn by cohort."],
        misconceptions: ["CAC is just ad spend — it is not.", "LTV is revenue — it is contribution margin, not revenue."],
        exercises: ["Compute LTV for CM 250 and 25% monthly churn.", "Is LTV:CAC = 4 with 24-month payback good? Argue both sides."],
        sources: ["inv-cac", "inv-ltv"]
      },
      {
        id: "u3",
        title: "Payback, cash and channel decisions",
        objectives: ["Compute payback period", "Judge a channel on cash, not just ratio", "Apply the decision framework"],
        body: "## Payback period\nPayback = @frac{CAC}{CM per month}. It tells you how many months of contribution repay the cost of winning the customer. Shorter is safer: your cash is tied up for less time.\n\n## Why cash wins\nA channel with LTV:CAC = 5 and payback of 2 months is usually better than one with LTV:CAC = 6 and payback of 30 months, because the first recycles cash into more growth.\n\n## The decision framework\n1. Is CM per order positive? If not, stop.\n2. Is LTV:CAC ≥ 3? If not, fix economics or pricing before scaling.\n3. Is payback within your cash runway? If not, slow spend or renegotiate.\n4. Only then scale the channel.",
        worked: "Channel A: CAC 600, CM 300 → payback 2 mo. Channel B: CAC 900, CM 150 → payback 6 mo. Both may pass the ratio; A recycles cash 3× faster.",
        tradeoffs: ["Paid channels scale fast but cost cash now.", "Referrals pay back slowly but cheaply — model both."],
        misconceptions: ["A great ratio justifies unlimited spend — not without cash headroom."],
        exercises: ["Rank three channels by payback.", "Set a monthly spend cap so payback never exceeds your runway."],
        sources: ["yc-lib", "cfi-ue"]
      }
    ],

    check: {
      intro: "Answer the questions and case decisions below. Each one explains the reasoning and points back to the lesson it tests.",
      questions: [
        { id: "b1", type: "mc", obj: "B1", diff: 1, prompt: "Which cost belongs in contribution margin?", options: [{ en: "Office rent" }, { en: "Founder salaries" }, { en: "Delivery cost per order" }, { en: "Annual software licence" }], answer: 2, explain: "Only variable, per-order costs belong in CM. Rent, salaries and licences are fixed." },
        { id: "b2", type: "calc", obj: "B1", diff: 2, prompt: "Price 1,000 ₽, variable cost 650 ₽. What is the contribution margin?", answer: 350, tol: 0.5, explain: "1,000 − 650 = 350 ₽ per order." },
        { id: "b3", type: "calc", obj: "B2", diff: 2, prompt: "Spend 90,000 ₽ wins 300 customers. CAC = ?", answer: 300, tol: 0.5, explain: "90,000 / 300 = 300 ₽ per customer." },
        { id: "b4", type: "calc", obj: "B2", diff: 3, prompt: "CM = 240 ₽/month, churn = 20% per month. LTV = ?", answer: 1200, tol: 1, explain: "Lifetime = 1/0.2 = 5 months; LTV = 240 × 5 = 1,200 ₽." },
        { id: "b5", type: "scenario", obj: "B3", diff: 3, prompt: "Channel X: LTV:CAC = 6 but payback = 26 months; your runway is 10 months. What do you do?", options: [{ en: "Scale spend immediately" }, { en: "Delay scaling or renegotiate until payback fits the runway" }, { en: "Stop selling entirely" }, { en: "Raise prices 5×" }], answer: 1, explain: "A great ratio can still starve you of cash. Fit payback inside runway before scaling." },
        { id: "b6", type: "evidence", obj: "B4", diff: 3, prompt: "Which claim best supports 'this business is healthy'?", options: [{ en: "Revenue doubled last quarter" }, { en: "CM > 0, LTV:CAC ≈ 3.2, payback ≈ 4 months" }, { en: "We raised a large round" }, { en: "We have 1 million users" }], answer: 1, explain: "Health is per-unit economics, not totals: positive CM, a healthy ratio and fast payback." },
        { id: "b7", type: "short", obj: "B1", diff: 3, prompt: "Explain in two sentences why growth makes a negative contribution margin worse.", keywords: ["each", "order", "lose", "loss", "more", "multiply", "scale", "variable", "per order"], explain: "If every order loses money, more orders multiply the loss. Growth only helps when CM is positive." },
        { id: "b8", type: "scenario", obj: "B3", diff: 4, prompt: "Two channels both pass LTV:CAC ≥ 3. Channel A payback 3 months, Channel B payback 14 months. Which first, and why?", options: [{ en: "B — ratio matters only" }, { en: "A — faster cash recycling funds further growth" }, { en: "Neither" }, { en: "Split 50/50 blindly" }], answer: 1, explain: "With equal ratios, faster payback recycles cash sooner and de-risks growth." }
      ]
    },

    project: {
      kind: "independent",
      statement: "A food-delivery startup gives you one month of channel data and asks whether to scale paid acquisition. Build the unit-economics model, decide, and justify it in a decision memo a busy founder could act on.",
      deliverables: ["A one-page decision memo (PDF or markdown)", "A model table: per-channel CM, CAC, LTV, LTV:CAC, payback", "A clear recommendation with the numbers behind it", "A short 'what would change my mind' note"],
      requirements: ["Use only variable costs in CM", "State every assumption explicitly", "Include the payback period, not just the ratio", "One recommendation, no fence-sitting"],
      prereqs: ["B1 CM", "B2 CAC & LTV", "B3 payback", "B4 variable vs fixed"],
      milestones: [
        { t: "1. Build the cost model", verify: "CM per order computed from the price and each variable cost line." },
        { t: "2. Compute CAC per channel", verify: "Spend (incl. discounts) / new customers, for each channel." },
        { t: "3. Compute LTV and the ratio", verify: "LTV = CM × 1/churn for each channel; LTV:CAC listed." },
        { t: "4. Compute payback", verify: "Payback = CAC / monthly CM, compared to the stated runway." },
        { t: "5. Recommend", verify: "A single recommendation that follows the decision framework." },
        { t: "6. Defend", verify: "The memo names the key assumption and what would change the decision." }
      ],
      acceptance: ["Numbers are internally consistent and traceable", "The recommendation is justified by CM, ratio and payback", "Assumptions are explicit"],
      rubric: [
        { dim: "Quantitative accuracy", w: 35, evidence: "Correct CM, CAC, LTV, payback", fail: "Fixed costs in CM or ratio errors" },
        { dim: "Decision quality", w: 30, evidence: "A defensible recommendation from the framework", fail: "No decision or unsupported claim" },
        { dim: "Assumptions & limits", w: 20, evidence: "Assumptions stated; 'what would change my mind' included", fail: "Hidden assumptions" },
        { dim: "Clarity", w: 15, evidence: "Memo a founder can act on in one read", fail: "Unstructured or vague" }
      ],
      submission: ["Decision memo + model table", "Self-assessed against the rubric", "Assumptions list"],
      challenges: ["Model a cohort that churns 40% in month one then 5% after.", "Show the break-even marketing spend at your target payback."],
      reflection: ["What is the single most fragile assumption, and why?", "What data would you collect next to reduce uncertainty?"]
    },

    assistant: {
      start: "I know this part and its memo project. Ask me to explain a metric, sanity-check a calculation, or pressure-test your recommendation — I will start with a nudge, not the answer.",
      milestoneHints: {
        "0": ["List every cost line, then mark each as variable or fixed. Only variable ones go into CM.", "If a cost is 'per order' it is variable; if it is 'per month regardless of volume' it is fixed."],
        "1": ["Include acquisition discounts in spend — they are part of CAC, not free marketing.", "Keep spend and customers in the same period or CAC is meaningless."],
        "2": ["Lifetime = 1/churn. Convert churn percentage to a fraction first.", "LTV uses contribution margin, never revenue."],
        "3": ["Payback = CAC ÷ monthly CM. Compare it to the runway in months.", "If payback > runway, scaling spends cash you do not have."],
        "4": ["Follow the framework in order: CM > 0, then ratio ≥ 3, then payback ≤ runway, then scale.", "State the recommendation as a sentence a founder could act on today."],
        "5": ["Name the assumption that, if wrong, flips the decision.", "Add one line: what evidence would change your mind."]
      },
      debug: ["Show me your CM, CAC and LTV as three numbers before the ratio — a wrong ratio is usually a wrong input."],
      worked: { t: "A different business (a yoga studio)", d: "Same skeleton: CM = drop-in price − mats/energy/instructor share; CAC = local ads ÷ new members; LTV = CM × 1/monthly churn; payback vs runway. Only the cost lines change." }
    },

    refs: [
      { title: "Unit Economics", org: "Corporate Finance Institute", url: "https://corporatefinanceinstitute.com/resources/valuation/unit-economics/", section: "Definition and components", type: "Reference", date: "current", tier: "required", why: "A clean definition with worked examples of CM, CAC and LTV." },
      { title: "Customer Acquisition Cost (CAC)", org: "Investopedia", url: "https://www.investopedia.com/terms/c/cac.asp", section: "Formula and interpretation", type: "Reference", date: "current", tier: "required", why: "The standard CAC definition, including what to count in spend." },
      { title: "Customer Lifetime Value (LTV)", org: "Investopedia", url: "https://www.investopedia.com/terms/c/clv-customer-lifetime-value.asp", section: "Formula and limitations", type: "Reference", date: "current", tier: "recommended", why: "How LTV is built from margin and churn, and where it misleads." },
      { title: "Startup Library — Growth & Metrics", org: "Y Combinator", url: "https://www.ycombinator.com/library", section: "Growth and unit economics talks", type: "Library", date: "current", tier: "recommended", why: "Practitioner talks on payback, channel economics and scaling decisions." },
      { title: "Stripe Guides", org: "Stripe", url: "https://stripe.com/guides", section: "Pricing and growth", type: "Guide", date: "current", tier: "advanced", why: "Pricing and revenue mechanics for online businesses — useful for the recommendation." }
    ]
  };

  /* ---------------------------------------------------------------- export */
  window.EDU_PART_SPECS = EDU_PART_SPECS;
  window.EDU_PARTS = [LR, UE];
})();
