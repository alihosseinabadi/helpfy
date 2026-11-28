/* AI&me — course content. Shared AI core + per-specialty tracks + capstones. */
(function () {
  window.AIME = window.AIME || {};

  AIME.tracks = [
    { id: "med", label: "AI + Medicine", short: "Medicine", accent: "#ff6b8b",
      blurb: "Clinical ML, medical imaging, triage and decision support — built for people who will work with patients." },
    { id: "phys", label: "AI + Physics", short: "Physics", accent: "#3fd0c9",
      blurb: "Surrogate models, symbolic regression and inverse problems — AI as an instrument for science." },
    { id: "eng", label: "AI + Engineering", short: "Engineering", accent: "#8b7bff",
      blurb: "Build, ship and operate machine-learning systems that survive contact with real products." },
    { id: "lang", label: "AI + Language", short: "Language", accent: "#f2a93b",
      blurb: "Language models, translation and linguistics — from tokens to multilingual systems." }
  ];

  /* ---- shared AI core: 3 modules every track completes ---- */
  AIME.core = [
    { id: "m1", n: 1, title: "What AI really is",
      goal: "Separate the marketing from the mechanics: what a model is, and what learning means.",
      lessons: [
        { id: "m1l1", title: "Systems that learn from data", mins: 11,
          read: [
            "Artificial intelligence is not one program. It is a family of methods that **infer patterns from data** and then apply those patterns to new, unseen cases.",
            "A useful mental model: a classic program is given the **rules**; a learning system is given **examples** and works out the rules for itself. That inversion is the whole idea.",
            { h: "Where AI already touches you" },
            { ul: ["Search ranking", "Photo tagging", "Fraud alerts", "Machine translation", "Appointment triage"] },
            { note: "The model is only ever as good as the data it saw and the question you asked of it. Garbage in, confident garbage out." }
          ],
          quiz: { q: "What most distinguishes a learning system from a classic rule-based program?",
            options: ["It runs faster", "It derives rules from examples instead of being told them", "It needs no data at all", "It never makes mistakes"],
            a: 1, explain: "Learning systems infer the rules from data; classic programs are hand-coded with rules." } },
        { id: "m1l2", title: "Models, parameters, loss", mins: 12,
          read: [
            "A model is a function with adjustable **parameters**. Training is the search for the parameter values that make the model's predictions match reality as closely as possible.",
            { f: "prediction = f(x ; θ)" },
            "We make 'as closely as possible' precise with a **loss function** — a single number that grows as the model's errors grow. Learning is minimising that number.",
            { f: "θ* = argmin Σ L( f(xᵢ ; θ), yᵢ )" },
            { kv: [["x", "input / features"], ["y", "target / label"], ["θ", "parameters"], ["L", "loss function"]] },
            { note: "Change the loss and you change what the model cares about. Choosing a loss is a statement about what counts as a good answer." }
          ],
          quiz: { q: "In θ* = argmin Σ L(f(xᵢ;θ), yᵢ), what is θ*?",
            options: ["The target labels", "The parameters that minimise total loss", "A single test example", "The learning rate"],
            a: 1, explain: "θ* is the parameter setting that makes the summed loss as small as possible." } }
      ] },
    { id: "m2", n: 2, title: "Learning from data",
      goal: "The three learning settings, and why held-out data is the only honest judge.",
      lessons: [
        { id: "m2l1", title: "Supervised, unsupervised, self-supervised", mins: 12,
          read: [
            "If every example comes with a **label** (this scan is malignant / benign), you are in **supervised** learning. It is the workhorse of applied AI.",
            "If there are no labels and you want structure — clusters, gaps, unusual points — that is **unsupervised** learning.",
            { h: "The third setting" },
            "**Self-supervised** learning invents labels from the data itself: hide part of a sentence and predict it, or predict the next token. It is how modern language models are pre-trained at scale.",
            { ul: ["Supervised → predict a known quantity", "Unsupervised → find structure", "Self-supervised → learn representations, then fine-tune"] }
          ],
          quiz: { q: "Auto-completing the next word of a sentence during pre-training is an example of which setting?",
            options: ["Supervised", "Unsupervised", "Self-supervised", "Reinforcement learning"],
            a: 2, explain: "The data supplies its own labels (the next token), which is self-supervised learning." } },
        { id: "m2l2", title: "Train, validate, test — and overfitting", mins: 13,
          read: [
            "Split your data into three parts: **train** (fit), **validation** (tune choices), **test** (a single, final, honest score you do not tune on).",
            "A model that scores brilliantly on training data but poorly on test data has **overfit**: it memorised the examples instead of learning the pattern.",
            { note: "If you tune on the test set, it is no longer a test set. Hold it back like a sealed envelope." },
            { f: "error = bias² + variance + noise" },
            "Simple models tend to underfit (high bias); very flexible models tend to overfit (high variance). Regularisation, more data and early stopping all push balance back."
          ],
          quiz: { q: "High performance on the training set but poor performance on unseen data indicates…",
            options: ["Underfitting", "Overfitting", "Perfect generalisation", "A slow learning rate"],
            a: 1, explain: "That gap is the signature of overfitting." } }
      ] },
    { id: "m3", n: 3, title: "Using AI responsibly",
      goal: "Uncertainty, bias and the kind of evaluation that survives the real world.",
      lessons: [
        { id: "m3l1", title: "Uncertainty, bias and where AI fails", mins: 12,
          read: [
            "Models are confident by construction. A probability of 0.9 is **not** a guarantee; it is a claim that must be checked against reality.",
            { h: "Three failure sources" },
            { ul: ["Data bias — the world in the data is not the world you deploy into", "Distribution shift — the world changes after training", "Shortcut learning — the model exploits a spurious cue"] },
            "The honest move is to surface uncertainty: report confidence intervals, flag low-confidence cases for a human, and document known limits.",
            { note: "In high-stakes domains, a model that knows when it does not know is more valuable than one that is merely accurate." }
          ],
          quiz: { q: "A skin-lesion classifier trained mostly on light skin tones performs worse on darker skin. This is primarily…",
            options: ["A hardware fault", "A data bias problem", "Overfitting to the test set", "A learning-rate issue"],
            a: 1, explain: "The training data under-represents that population — a representational data bias." } },
        { id: "m3l2", title: "Evaluation that matters", mins: 12,
          read: [
            "Accuracy alone lies on imbalanced problems. If 99% of cases are negative, a model that always says 'negative' scores 99% and helps nobody.",
            { kv: [["Precision", "of the flagged, how many were right"], ["Recall", "of the true cases, how many were caught"], ["F1", "balance of precision and recall"], ["AUC", "ranking quality across thresholds"]] },
            "Always report against a **baseline** — the trivial model, the previous system, or the clinician's judgement — and slice performance by subgroup.",
            { note: "A number without a baseline and a subgroup breakdown is a claim, not evidence." }
          ],
          quiz: { q: "On a rare-disease screening task, which pair matters most to report?",
            options: ["Raw accuracy only", "Precision and recall (plus a baseline)", "Training time", "Model size"],
            a: 1, explain: "For rare events, precision/recall against a baseline say what accuracy hides." } }
      ] }
  ];

  /* ---- specialty modules, two per track ---- */
  AIME.spec = {
    med: [
      { id: "m4", n: 4, title: "AI in the clinic",
        goal: "How machine learning actually shows up at the bedside.",
        lessons: [
          { id: "m4l1", title: "Medical imaging", mins: 13,
            read: [
              "Convolutional and transformer models read scans by learning spatial features — edges, textures, shapes — then composing them into clinically meaningful signals.",
              "The pipeline is unglamorous: **DICOM** ingestion, intensity normalisation, windowing, augmentation, then a model with a calibrated output.",
              { ul: ["Detection — is the lesion present?", "Segmentation — where are its boundaries?", "Classification — which category?", "Quantification — how big, how fast is it growing?"] },
              { note: "The hard part is rarely the network; it is the labels, the scanners, and the fact that the test set came from machines the model never saw." }
            ],
            quiz: { q: "Why does a model trained at one hospital often lose accuracy at another?",
              options: ["The doctors are slower", "Different scanners, protocols and populations cause distribution shift", "Neural networks cannot generalise", "Images are always corrupt"],
              a: 1, explain: "Acquisition and population differences shift the input distribution away from training." } },
          { id: "m4l2", title: "Clinical decision support", mins: 13,
            read: [
              "Decision support does not replace clinicians; it re-orders their attention. A well-built system raises the probability that the right case is looked at first.",
              { h: "Designing for the ward" },
              { ul: ["Warn on false negatives more than false positives in screening", "Explain why, not just what", "Make overrides easy and logged", "Fit the workflow — a great model nobody opens is worth zero"] },
              { note: "Alert fatigue is a real harm. Every extra alert trains the staff to ignore the next one." }
            ],
            quiz: { q: "In a screening alert, which error is usually more costly to miss?",
            options: ["A false positive", "A false negative", "A slow response", "A logged override"],
            a: 1, explain: "Missing a true case (false negative) can mean a missed diagnosis — so recall is prioritised." } }
        ] },
      { id: "m5", n: 5, title: "From model to ward",
        goal: "Privacy, regulation and the trust that gets a system adopted.",
        lessons: [
          { id: "m5l1", title: "Privacy, consent and regulation", mins: 12,
            read: [
              "Health data is among the most sensitive data there is. Consent, purpose limitation and data minimisation are not paperwork — they are the design constraints.",
              { ul: ["De-identification removes direct identifiers but rarely all re-identification risk", "Federated learning trains across sites without pooling raw records", "Differential privacy adds calibrated noise so individuals are not recoverable"] },
              { note: "Regulators ask a simple question: can you show, on evidence, that this is safe and effective for this population? Documentation is the answer." }
            ],
            quiz: { q: "What does federated learning fundamentally avoid?",
            options: ["Using any data", "Centralising raw patient records in one place", "Training a model", "Evaluating performance"],
            a: 1, explain: "Federated learning trains locally and shares only updates, keeping raw data at its source." } },
          { id: "m5l2", title: "Deployment and clinician trust", mins: 12,
            read: [
              "A model is a living component. It has a version, an owner, a monitoring dashboard and a rollback plan.",
              { ul: ["Shadow mode — run silently beside the current process first", "Prospective validation — test on data from the future, not the past", "Human factors — the interface decides whether it helps or hurts"] },
              "Trust is earned incrementally. Start narrow, measure honestly, and let the evidence — not the demo — win the argument."
            ],
            quiz: { q: "What is 'shadow mode' deployment?",
            options: ["Training on a small sample", "Running the model alongside the existing process without acting on its output", "Hiding the model from regulators", "Deleting the test set"],
            a: 1, explain: "Shadow mode observes live performance without influencing care — a safe first step." } }
        ] }
    ],
    phys: [
      { id: "m4", n: 4, title: "Physics-informed learning",
        goal: "Use AI as an instrument: faster simulation and equations discovered from data.",
        lessons: [
          { id: "m4l1", title: "Simulation and surrogate models", mins: 13,
            read: [
              "Numerical simulations are accurate but slow. A **surrogate** model learns to approximate the simulator, giving answers in milliseconds instead of hours.",
              { f: "y ≈ f_sim(x) → learn  ŷ = g(x)" },
              "We can also bake the physics in: **physics-informed** networks add the governing equation as a penalty on the loss, so predictions respect conservation laws.",
              { f: "L = L_data + λ · L_physics" },
              { note: "A surrogate is only trustworthy inside the range you trained it on. Extrapolation is where physics beats blind interpolation." }
            ],
            quiz: { q: "What is the main advantage of a surrogate model over a full simulation?",
            options: ["It is always more accurate", "It returns results far faster once trained", "It needs no training data", "It removes the need for physics"],
              a: 1, explain: "Surrogates trade a one-time training cost for very fast inference." } },
          { id: "m4l2", title: "Symbolic regression and discovery", mins: 13,
            read: [
              "Instead of a black box, **symbolic regression** searches for a compact mathematical expression that fits the data — something a scientist can read and reason about.",
              "This is AI as a collaborator: propose candidate laws, test them against experiment, and prefer the simplest explanation that survives.",
              { note: "Occam's razor is a design principle here: among equally accurate formulas, the shorter one is usually closer to the truth." }
            ],
            quiz: { q: "What does symbolic regression return, unlike a standard neural network?",
            options: ["A probability", "A human-readable mathematical expression", "A bitmap image", "A cluster label"],
            a: 1, explain: "It yields an explicit formula rather than an opaque set of weights." } }
        ] },
      { id: "m5", n: 5, title: "Measurement and inverse problems",
        goal: "Find the signal, and work backwards from observations to causes.",
        lessons: [
          { id: "m5l1", title: "Anomaly detection in data streams", mins: 12,
            read: [
              "Instruments produce rivers of data. Anomaly detection flags the rare events worth a human's attention — a detector glitch, a new particle signature, a failing component.",
              { ul: ["Reconstruction-based — a model that compresses normal data flags high-error points", "Statistical — flag deviations beyond a learned distribution", "Supervised — when you already have labelled examples of the rare event"] },
              { note: "The base rate is brutal. If the event is 1 in a million, even a great model produces a flood of false alarms — so quantify the trade-off." }
            ],
            quiz: { q: "Why is anomaly detection especially hard when the event is very rare?",
            options: ["Data is stored in the wrong format", "False positives dominate the alerts at low base rates", "Computers are too slow", "Anomalies cannot be measured"],
            a: 1, explain: "At tiny base rates, even a small false-positive rate swamps the true detections." } },
          { id: "m5l2", title: "Inverse problems and constraints", mins: 12,
            read: [
              "Often we observe an effect and want the cause: given detector readings, reconstruct the underlying image or the initial condition. This is the **inverse problem**.",
              "Inverse problems are usually ill-posed — many causes explain the same effect — so we inject constraints: smoothness, sparsity, or a learned prior learned from simulations.",
              { note: "A learned prior is powerful and dangerous: it can hallucinate a plausible answer where the data says nothing. Always report uncertainty." }
            ],
            quiz: { q: "Why do inverse problems need extra constraints?",
            options: ["To make the code shorter", "Because they are typically ill-posed — many causes fit the same observation", "Because sensors are cheap", "To avoid using data"],
            a: 1, explain: "Constraints or priors pick a sensible solution from many that fit the observations." } }
        ] }
    ],
    eng: [
      { id: "m4", n: 4, title: "ML systems",
        goal: "The unglamorous engineering that decides whether a model ever ships.",
        lessons: [
          { id: "m4l1", title: "Data and feature pipelines", mins: 13,
            read: [
              "Most production ML is data engineering. A **pipeline** ingests raw events, cleans and joins them, and produces the features a model consumes at training and at inference time.",
              { note: "Training/serving skew — features computed one way in training and another in production — is one of the most common causes of silent failure. Compute them the same way." },
              { ul: ["Version your data and features", "Make the pipeline reproducible (same input → same output)", "Log the exact features used for every prediction"] }
            ],
            quiz: { q: "What is training/serving skew?",
            options: ["A UI rendering bug", "When features are computed differently in training vs production", "A GPU driver issue", "An imbalanced dataset"],
            a: 1, explain: "It is a mismatch between how features are produced in the two environments, quietly degrading live accuracy." } },
          { id: "m4l2", title: "Training and serving at scale", mins: 13,
            read: [
              "Serving has two broad shapes: **batch** (score everything on a schedule) and **online** (score on request, often under a latency budget).",
              "Latency budgets force trade-offs: a smaller model, caching, batching requests, or distilling a big model into a fast one.",
              { kv: [["p50 / p99", "median vs tail latency — the tail is what users feel"], ["Throughput", "requests per second"], ["Cost", "GPU-seconds or cents per 1k predictions"]] }
            ],
            quiz: { q: "Which metric best captures the worst-case experience a small fraction of users feel?",
            options: ["Average accuracy", "p99 latency", "Model parameter count", "Training epochs"],
            a: 1, explain: "p99 latency is the slow tail that a slice of users actually experiences." } }
        ] },
      { id: "m5", n: 5, title: "Ship and operate",
        goal: "Keep it working after launch, when the world moves.",
        lessons: [
          { id: "m5l1", title: "Monitoring, drift and feedback", mins: 12,
            read: [
              "After launch the world moves under you. **Data drift** changes the inputs; **concept drift** changes the input→output relationship itself.",
              { ul: ["Monitor inputs, outputs and outcomes", "Watch for drift in feature distributions", "Close the loop: capture follow-up labels to measure real accuracy"] },
              { note: "A model without monitoring is a bet you cannot see losing." }
            ],
            quiz: { q: "Concept drift means…",
              options: ["The input distribution changes", "The relationship between inputs and the target changes", "The server restarts", "The dataset grows"],
              a: 1, explain: "Concept drift is a change in the mapping from inputs to outputs — the rule itself moves." } },
          { id: "m5l2", title: "Reliability, cost and rollback", mins: 12,
            read: [
              "Treat the model like any critical service: health checks, canary releases, and a one-command **rollback** to the last known-good version.",
              { ul: ["Canary — send a small slice of traffic first", "Shadow — compare new vs old without acting", "Rollback — revert instantly when metrics regress"] },
              { note: "A rollback you have never rehearsed does not exist. Test the path before you need it." }
            ],
            quiz: { q: "What is the point of a canary release?",
            options: ["To slow down training", "To expose a small fraction of traffic to a new version and watch for problems", "To delete old data", "To avoid monitoring"],
            a: 1, explain: "It limits the blast radius by rolling out gradually and observing real traffic." } }
        ] }
    ],
    lang: [
      { id: "m4", n: 4, title: "How language models work",
        goal: "From raw text to a model that predicts the next token.",
        lessons: [
          { id: "m4l1", title: "Tokens, embeddings and context", mins: 13,
            read: [
              "Text is first split into **tokens** — common words or word-pieces. Each token maps to a vector, an **embedding**, that places it in a space where meaning has geometry.",
              { f: "king − man + woman ≈ queen  (in embedding space)" },
              "The model reads a window of tokens — the **context** — and the whole trick is deciding what each token should pay attention to inside that window.",
              { note: "Tokenisation is why models miscount letters or fumble rare words: they never see characters, only pieces." }
            ],
            quiz: { q: "What is an embedding?",
            options: ["A compressed image format", "A vector that represents a token's meaning in a geometric space", "A type of punctuation", "A training schedule"],
            a: 1, explain: "Embeddings are learned vectors; similar meanings end up close together." } },
          { id: "m4l2", title: "Attention and generation", mins: 13,
            read: [
              "**Attention** lets each token weigh every other token in context and pull in the information it needs. Stacked many times, it models long-range structure in language.",
              "Generation is iterative: predict a distribution over the next token, sample one, append it, repeat. That loop is why a single wrong choice can send the rest of the sentence off course.",
              { note: "The model has no ground truth at generation time. It optimises plausibility, which is different from truth." }
            ],
            quiz: { q: "What does the attention mechanism let a model do?",
            options: ["Compress the file", "Weigh and combine information from other tokens in the context", "Translate numbers to text", "Train without data"],
            a: 1, explain: "Attention routes information between positions so each token can condition on relevant context." } }
        ] },
      { id: "m5", n: 5, title: "Language in the wild",
        goal: "Translation, evaluation, and the multilingual reality.",
        lessons: [
          { id: "m5l1", title: "Translation and evaluation", mins: 12,
            read: [
              "Automatic translation is good enough to be useful and bad enough to be dangerous. Evaluation is where honesty lives.",
              { kv: [["BLEU", "n-gram overlap with references — cheap, blunt"], ["COMET / chrF", "learned / character-level quality"], ["Human review", "the only judge for nuance and safety"]] },
              { note: "Idioms, named entities, formality and medical or legal terms are exactly where automatic translation fails most expensively." }
            ],
            quiz: { q: "Which metric gives the most nuanced judgement of translation quality?",
            options: ["BLEU alone", "Human review", "File size", "Token count"],
            a: 1, explain: "Human review captures meaning and safety that overlap-based metrics miss." } },
          { id: "m5l2", title: "Multilingual and low-resource systems", mins: 12,
            read: [
              "Multilingual models share parameters across languages, so a high-resource language can help a low-resource one — **transfer**.",
              { ul: ["Cross-lingual transfer — train on many, apply to few", "Zero-shot — handle an unseen language with no examples", "Data augmentation — generate or align parallel text"] },
              { note: "Rare languages carry the least data and the highest stakes — the people with the least margin for a bad translation." }
            ],
            quiz: { q: "What is cross-lingual transfer useful for?",
            options: ["Making files smaller", "Improving low-resource languages by learning from high-resource ones", "Removing the need for evaluation", "Speeding up hardware"],
            a: 1, explain: "Shared representations let data-rich languages lift performance on data-poor ones." } }
        ] }
    ]
  };

  /* ---- capstone projects, one per track ---- */
  AIME.project = {
    med: { title: "Design a triage-support model",
      brief: "Specify a machine-learning system that helps a clinic prioritise incoming cases — and the evidence that would prove it is safe.",
      deliverables: ["A one-page problem framing (who, what decision, what harm)", "The data you would need and its known biases", "Your chosen metric and the target threshold", "A prospective evaluation plan on future data"],
      milestones: [["Define the clinical decision and the harm of each error", "Written framing naming false-positive vs false-negative cost"],
        ["Choose metrics and a baseline", "Precision/recall with a human baseline stated"],
        ["Plan a prospective, slice-aware evaluation", "Plan covering subgroups and a shadow-mode phase"]],
      eval: "You will self-assess: did you name the harm of each error type, commit to a baseline, and plan to check subgroups?" },
    phys: { title: "Build a physics-aware surrogate",
      brief: "Outline a surrogate model for a slow simulation, plus how you would keep it honest outside its training range.",
      deliverables: ["The simulator and the quantity you want to predict", "Your training data generation strategy", "Where you add the physics constraint", "How you will detect extrapolation"],
      milestones: [["Define inputs, outputs and validity range", "A clear table of what is in and out of scope"],
        ["Design the physics-informed loss", "A stated loss = data term + physics penalty"],
        ["Plan uncertainty and out-of-range checks", "A method that flags extrapolation"]],
      eval: "Self-assess: did you declare the validity range, add a physical constraint, and plan to flag extrapolation?" },
    eng: { title: "Ship a model to production",
      brief: "Take a model from notebook to a monitored, reversible production service.",
      deliverables: ["The data/feature pipeline and its versioning", "Serving shape and latency budget", "Drift and outcome monitoring", "A rehearsed rollback plan"],
      milestones: [["Design the feature pipeline with no train/serve skew", "One shared feature path for training and serving"],
        ["Define the serving latency budget", "p50 and p99 targets written down"],
        ["Set up monitoring and rollback", "Drift alerts plus a tested revert"]],
      eval: "Self-assess: no skew, a stated latency budget, monitoring, and a rehearsed rollback?" },
    lang: { title: "Deploy a translation feature responsibly",
      brief: "Plan a translation feature for a real audience, with an evaluation that protects the people who will read it.",
      deliverables: ["The audience and the languages involved", "Your quality metric and its limits", "Where a human must review", "How you will handle low-resource languages"],
      milestones: [["Name the audience and the failure that hurts most", "A concrete harm named"],
        ["Pick a metric and a human-review gate", "Metric chosen plus the cases routed to humans"],
        ["Plan for a low-resource language", "A transfer or augmentation strategy"]],
      eval: "Self-assess: a named harm, a human-review gate, and a plan for the least-resourced language?" }
  };
})();
