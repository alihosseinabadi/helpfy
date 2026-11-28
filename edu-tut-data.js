/* ============================================================================
   Helpfy · Guided course content: Unsupervised Learning (exam-prep style)
   window.EDU_COURSES -> rendered by the tutorial mode in edu-part.js
   ----------------------------------------------------------------------------
   Block types understood by the renderer (see block() in edu-part.js):
     { lead } { p } { sub } { h } { ul:[] } { ol:[] } { math, box }
     { callout:{ k:"trick|important|note|remember", title?, body } }
     { table:{ head:[], rows:[[]], caption } }   { compare:{ left, right } }
     { ex:{ t, body, result } }   { bars:{ title, items:[{k,v,label}], note } }
     { fig:{ svg, caption } }   { code }   { chips:{ t, items:[] } }   { blocks:[...] }
   Course shape: { id, spec, code, title, level, workload, summary, description, info, roadmap, parts:[...], project }
     info: { type, xp, skills:[{ name, xp, elements:[i] }], stats:[{ k, v }] }
     project: { title, git, gitNote, statement, deliverables, milestones:[{t,verify}], acceptance, rubric:[{dim,evidence,w}], reviews:[] }
   Inline markup: **bold**, and math tokens — @frac{a}{b} @sqrt{} @vec{} @hat{}
     @bb{R} @boxed{} @mat{a,b;c,d} @sum_{lo}^{hi} _{} ^{}  + symbols (@to @in @cdot …)
   ============================================================================ */
(function () {
  "use strict";

  var UNSUP = {
    id: "unsup",
    spec: "ml",
    code: "ML \u00b7 02",
    title: { en: "Unsupervised Learning" },
    level: { en: "Intermediate" },
    workload: { en: "~9 h" },
    summary: {
      en: "Dimensionality reduction, SVD, PCA, NMF, t-SNE, UMAP and LLE — studied step by step, the way you would prepare for an exam: intuition first, then the mathematics, then practice."
    },
    description: {
      en: "This course builds the full toolkit of unsupervised learning for tabular data: how to describe a dataset, why and how to reduce its dimension, the mathematics of the SVD, PCA as centred SVD, NMF for additive interpretable parts, kernels for nonlinear structure, and the neighbourhood methods t-SNE, UMAP and LLE. Every element pairs intuition with the underlying algebra, worked numerics and an honest look at each method's failure modes — the way you would revise for an exam, then prove it with a capstone project."
    },
    info: {
      type: { en: "Guided course + capstone" },
      xp: 1500,
      skills: [
        { name: { en: "Linear algebra for data" }, xp: 300, elements: [0, 2] },
        { name: { en: "Dimensionality reduction" }, xp: 350, elements: [1, 2] },
        { name: { en: "Matrix factorization (SVD / NMF)" }, xp: 300, elements: [2, 3] },
        { name: { en: "Nonlinear embeddings" }, xp: 350, elements: [4] },
        { name: { en: "Critical reading of results" }, xp: 200, elements: [4] }
      ],
      stats: [
        { k: "Elements", v: "5" },
        { k: "Capstone project", v: "1" },
        { k: "Total XP", v: "1500" },
        { k: "Est. workload", v: "~9 h" },
        { k: "Learners", v: "1.2k" },
        { k: "Level", v: "Intermediate" }
      ]
    },
    roadmap: [
      { t: "Foundations", d: "Supervised vs. unsupervised learning, features, targets, overfitting, and the curse of dimensionality." },
      { t: "Dimensionality reduction", d: "Why we compress data, what information we want to preserve, and how feature dimensions work." },
      { t: "SVD and PCA", d: "Matrix factorization, singular values, rank, projections, variance, and numerical exercises." },
      { t: "NMF and kernel methods", d: "How they differ from SVD, and how nonlinear feature transformations work." },
      { t: "t-SNE, UMAP and LLE", d: "Neighborhoods, distances, probabilities, KL divergence, and nonlinear embeddings." }
    ],

    /* ================================================================ PART 1 */
    parts: [{
      id: "p1",
      n: 1,
      title: "Supervised vs. unsupervised learning",
      goal: "Understand why dimensionality reduction is needed before studying its algorithms. Once these foundations are clear, SVD and PCA will make much more sense mathematically.",
      sections: [{
        num: "1.1",
        title: "What is a dataset?",
        blocks: [
          { lead: "Imagine that we collect information about five students." },
          { table: {
            head: ["Student", "Study hours", "Attendance (%)", "Exam score"],
            rows: [["A", "1", "50", "40"], ["B", "2", "60", "50"], ["C", "4", "80", "70"], ["D", "5", "90", "85"], ["E", "6", "95", "90"]]
          } },
          { p: "There are two important terms you must understand." },
          { ul: ["**Features** are the input variables describing an observation. Here: study hours and attendance.", "**Target** is the variable we want to predict. Here: the exam score."] },
          { p: "We can write the dataset mathematically as:" },
          { math: "@vec{X} = @mat{1,50;2,60;4,80;5,90;6,95}    @vec{y} = @mat{40;50;70;85;90}" },
          { p: "Notice the dimensions: @vec{X} has 5 rows and 2 columns, so @vec{X} @in @bb{R}^{5@times2}; and @vec{y} holds one target value per student." },
          { p: "The general rule is:" },
          { math: "@boxed{@vec{X} @in @bb{R}^{n@times d}}", box: true },
          { ul: ["n = number of observations (samples)", "d = number of features"] },
          { callout: { k: "trick", title: "Exam trick", body: "Rows usually represent samples and columns represent features. Always check the convention stated in the question — swapping rows and columns is the most common silent mistake." } }
        ]
      }, {
        num: "1.2",
        title: "Supervised learning",
        blocks: [
          { p: "Supervised learning means the training data includes the answers we want the model to learn to predict. We give the model @vec{X} and the target @vec{y}, and it learns a function:" },
          { math: "@hat{y} = f(@vec{X})" },
          { p: "For example, we train a model using study hours and attendance to predict exam scores." },
          { ul: ["**Regression** — predict a numerical value, such as a house price.", "**Classification** — predict a category, such as spam or not spam."] },
          { p: "The model's predictions are compared with the actual targets using a loss function that measures the errors." }
        ]
      }, {
        num: "1.3",
        title: "Unsupervised learning",
        blocks: [
          { p: "Now imagine that we collect the study hours and attendance, but we do **not** collect the exam scores. The dataset becomes just @vec{X} — there is no target vector @vec{y}." },
          { p: "Can we still learn something? Yes. We could:" },
          { ul: ["Find groups of students with similar study habits.", "Compress the two features into a smaller representation.", "Discover patterns in the observations.", "Identify unusual students."] },
          { compare: {
            left: { t: "Supervised", items: ["Input @vec{X} + target @vec{y}", "Learn to predict answers", "Needs labels", "Minimize prediction error"] },
            right: { t: "Unsupervised", items: ["Input @vec{X}, no target", "Discover structure or representations", "No labels required", "Minimize a structure/compression objective"] }
          } },
          { callout: { k: "important", body: "Unsupervised learning does not mean we have no data or no mathematical objective. It means we generally do not have the labeled target that supervised learning uses." } }
        ]
      }, {
        num: "1.4",
        title: "Overfitting",
        blocks: [
          { p: "Suppose we want to predict exam scores from study hours. A simple model might learn @hat{y} = 10x + 30 — an illustrative model, not a fitted result from our five students." },
          { p: "Now suppose we add hundreds of strange features, such as z = sin(ax+b) @cdot c. Some generated features may accidentally correlate with the exam scores in our small training set. A sufficiently flexible model may exploit those accidental patterns instead of learning a reliable relationship. That is the danger of **overfitting**." },
          { table: {
            head: ["Situation", "Training performance", "Unseen-data performance"],
            rows: [["Underfitting", "Poor", "Poor"], ["Overfitting", "Excellent", "Poor"], ["Good generalization", "Good", "Good"]]
          } },
          { callout: { k: "remember", body: "Adding more features does not automatically improve a model. It may add useful information, irrelevant information, or noise." } }
        ]
      }, {
        num: "1.5",
        title: "The curse of dimensionality",
        blocks: [
          { p: "The central idea (attributed to Richard E. Bellman) is that as the number of dimensions increases, data becomes increasingly sparse unless we collect far more observations. Let's see it with mathematics: cover a unit region with cells of side 0.1." },
          { ul: ["1 dimension: N = 1 / 0.1 = 10", "2 dimensions: N = 10 @times 10 = 10^{2} = 100", "3 dimensions: N = 10^{3} = 1000", "10 dimensions: N = 10^{10} = 10,000,000,000"] },
          { bars: {
            title: "Number of cells when each dimension is divided into 10 intervals",
            items: [
              { k: "1D", v: 10, label: "10" },
              { k: "2D", v: 100, label: "100" },
              { k: "3D", v: 1000, label: "1,000" },
              { k: "4D", v: 10000, label: "10,000" },
              { k: "10D", v: 1e10, label: "10,000,000,000" }
            ],
            note: "Bar lengths are compressed so every value is visible; the counts themselves grow exponentially."
          } },
          { p: "The general equation is:" },
          { math: "@boxed{N = q^{d}}", box: true },
          { ul: ["q = divisions per dimension", "d = number of dimensions", "N = number of cells in the grid"] },
          { callout: { k: "important", body: "This counts cells at a chosen resolution — it does not say every real dataset needs billions of samples. It illustrates why maintaining comparable coverage becomes difficult as dimensionality grows." } }
        ]
      }, {
        num: "1.6",
        title: "Why high dimensionality causes problems",
        blocks: [
          { ol: [
            "**Distances become less useful.** Data points become sparse, and the contrast between near and far points diminishes.",
            "**Noise and overfitting become more likely.** Extra irrelevant features can create accidental patterns.",
            "**Computation becomes more expensive.** More features can increase fitting time and memory use."
          ] },
          { p: "Two approaches help:" },
          { ul: ["**Feature selection** — keep useful original features and remove the rest. Lasso can drive some coefficients to zero.", "**Dimensionality reduction** — transform many original features into fewer new features that preserve important structure."] }
        ]
      }],
      remember: [
        "Supervised = @vec{X} with targets @vec{y}; unsupervised = @vec{X} only.",
        "Rows are samples, columns are features: @vec{X} @in @bb{R}^{n@times d}.",
        "Overfitting fits noise: great on training data, poor on new data.",
        "The curse of dimensionality: cells grow as N = q^{d}, so data becomes sparse fast.",
        "Fix it with feature selection or dimensionality reduction."
      ],
      quiz: {
        questions: [
          { q: "You have 1,000 observations and 20 features, but no target labels. What kind of learning problem is this?", options: ["Supervised learning", "Unsupervised learning", "Regression, necessarily"], answer: 1, explain: "There is no target @vec{y}, so the labels essential to supervised learning are missing. With only @vec{X}, we look for structure — this is unsupervised.", fix: "no target means unsupervised, not supervised." },
          { q: "Each dimension is divided into 10 intervals. How many cells are there in a 4-dimensional grid?", options: ["40", "400", "10,000", "40,000"], answer: 2, explain: "N = q^{d} = 10^{4} = 10,000. It is not 4 @times 10 or 10 @times 10.", fix: "use N = q^{d}, so 10^{4} = 10,000." },
          { q: "A model performs extremely well on training data but poorly on new data. What is the most likely problem?", options: ["Overfitting", "Dimensionality reduction", "Underfitting, necessarily"], answer: 0, explain: "Excellent training performance with poor unseen-data performance is the signature of overfitting — the model memorized patterns (and noise) specific to the training set.", fix: "overfitting, not underfitting." }
        ]
      }
    },

    /* ================================================================ PART 2 */
    {
      id: "p2",
      n: 2,
      title: "Dimensionality reduction",
      goal: "Understand what dimensionality reduction changes, what “preserving information” can mean, and how to phrase it as a transformation f: @bb{R}^{d} @to @bb{R}^{k} with k < d.",
      sections: [{
        num: "2.1",
        title: "What exactly are we trying to do?",
        blocks: [
          { lead: "Dimensionality reduction transforms data from a high-dimensional feature space into a lower-dimensional one while trying to preserve the important properties of the samples. Similar samples should remain similar, and different samples should remain distinguishable as far as the method allows." },
          { p: "Imagine every customer is described by five features: age, monthly spending, number of purchases, average purchase value, and recency. One customer becomes a 5-dimensional vector:" },
          { math: "@vec{x} = @mat{25;500;10;50;7},   @vec{x} @in @bb{R}^{5}" },
          { p: "With 10,000 customers our data matrix is @vec{X} @in @bb{R}^{10000@times5}. If we want only two features per customer, the algorithm produces @vec{Z} @in @bb{R}^{10000@times2}." },
          { callout: { k: "important", body: "The new features do not necessarily mean age or spending. They are usually combinations of the original features. The central challenge: can we reduce the number of features without losing too much useful information?" } }
        ]
      }, {
        num: "2.2",
        title: "Why would we reduce dimensions?",
        blocks: [
          { sub: "Reason A — Visualization" },
          { p: "A dataset with 100 features cannot be drawn directly. Reduced to two dimensions, each observation becomes a point we can plot — revealing groups, outliers, or relationships that were hard to notice." },
          { callout: { k: "trick", title: "Exam trick", body: "A 2D visualization can distort relationships. A group that looks separate on the plot is not necessarily genuinely separate in the original space." } },
          { sub: "Reason B — Faster machine learning" },
          { p: "Going from 1,000 features to 50 may cut computation and memory for downstream models — but the speed-up is not guaranteed to be proportional to 1000/50 = 20. It depends on the algorithm, preprocessing cost, and data structure. And if reduction removes information the task needs, prediction quality can get worse." },
          { sub: "Reason C — Compression" },
          { p: "A large matrix may contain redundancy (for example, strongly correlated measurements). A reduced representation can store compact coordinates instead of every original feature, and some methods let us reconstruct an approximation of the original data. This is exactly the idea behind SVD." }
        ]
      }, {
        num: "2.3",
        title: "What does “preserving important information” mean?",
        blocks: [
          { lead: "There is no single definition of information preservation that every algorithm uses. Different algorithms preserve different properties." },
          { table: {
            head: ["Customer", "Annual spending", "Annual purchases"],
            rows: [["A", "100", "2"], ["B", "110", "2"], ["C", "900", "20"], ["D", "910", "20"]],
            caption: "A and B are similar; C and D are similar. A useful representation keeps each pair close and the two pairs far apart."
          } },
          { p: "If the reduced coordinates place A and B together and C and D together — far from each other — the structure is preserved. If it instead gives A and C nearly identical coordinates, an important distinction is lost." },
          { sub: "A mathematical way to describe similarity" },
          { p: "A common measure of distance between two vectors is the Euclidean distance:" },
          { math: "d(@vec{x},@vec{y}) = @sqrt{@sum_{j=1}^{d} (x_{j} - y_{j})^{2}}" },
          { p: "For @vec{x} = (1,2) and @vec{y} = (4,6):" },
          { math: "d = @sqrt{(1-4)^{2} + (2-6)^{2}} = @sqrt{9 + 16} = @sqrt{25} = 5" },
          { p: "But not every method preserves all distances:" },
          { ul: ["**PCA** focuses on directions of high variance and a linear representation.", "**t-SNE** focuses on local neighborhood relationships for visualization.", "**UMAP** builds a representation from neighborhood structure plus an optimization objective."] }
        ]
      }, {
        num: "2.4",
        title: "Dimensionality reduction is a transformation",
        blocks: [
          { p: "We start with an observation @vec{x} @in @bb{R}^{d} and apply a transformation f:" },
          { math: "@boxed{@vec{z} = f(@vec{x})}", box: true },
          { ul: ["@vec{x} is the original vector with d features", "f is the dimensionality-reduction method", "@vec{z} is the reduced vector with k features, usually with k < d"] },
          { p: "For example, @bb{R}^{100} @to @bb{R}^{2} means reducing 100 features to two new coordinates. The transformation may be **linear** or **nonlinear** — that distinction decides which algorithm we use." },
          { ex: {
            t: "Worked example — a simple linear reduction",
            body: ["Take @vec{x} = @mat{2;4} and an illustrative transformation z = 0.6x_{1} + 0.8x_{2}. Substitute the values:"],
            result: "z = 0.6(2) + 0.8(4) = 1.2 + 3.2 = @boxed{4.4}"
          } },
          { callout: { k: "note", body: "The coefficients 0.6 and 0.8 were chosen for teaching. We have not yet learned how PCA chooses its own directions. Also, reducing two numbers to one generally means we cannot recover both originals exactly — some information is lost." } }
        ]
      }, {
        num: "2.5",
        title: "Linear vs. nonlinear dimensionality reduction",
        blocks: [
          { compare: {
            left: { t: "Linear methods", items: ["PCA, SVD-based reduction", "Represent data as linear combinations of original features", "PCA is closely connected to SVD"] },
            right: { t: "Nonlinear methods", items: ["t-SNE, UMAP, LLE", "Capture certain nonlinear structures a linear projection cannot", "Motivated by manifold learning"] }
          } },
          { p: "Imagine points arranged along a curved ribbon in 3D space. The ribbon might be intrinsically two-dimensional even though its coordinates live in three dimensions. A linear projection may fail to unwrap it; a nonlinear method may represent its structure better." },
          { ul: ["**Ambient dimension** — the number of coordinates used to describe the data.", "**Intrinsic dimension** — the number of underlying degrees of freedom needed to describe its structure, approximately."] },
          { p: "A curved surface can have three ambient dimensions but only two intrinsic dimensions." },
          { fig: { svg: '<svg viewBox="0 0 340 170" role="img"><rect x="8" y="8" width="156" height="154" rx="12" fill="none" stroke="var(--pt-soft)"/><rect x="176" y="8" width="156" height="154" rx="12" fill="none" stroke="var(--pt-soft)"/><text x="86" y="28" text-anchor="middle" font-size="10" font-weight="700" fill="var(--pt-mut)">ambient 3D</text><text x="254" y="28" text-anchor="middle" font-size="10" font-weight="700" fill="var(--pt-mut)">intrinsic 2D</text><path d="M22 70 C60 40 116 132 156 100" fill="none" stroke="var(--pt-accent)" stroke-width="2"/><path d="M22 98 C60 68 116 160 156 128" fill="none" stroke="var(--pt-accent)" stroke-width="2" opacity="0.55"/><g stroke="var(--pt-mut)" stroke-width="1" opacity="0.5"><line x1="36" y1="62" x2="38" y2="91"/><line x1="62" y1="56" x2="66" y2="85"/><line x1="90" y1="74" x2="95" y2="103"/><line x1="118" y1="106" x2="123" y2="134"/><line x1="142" y1="110" x2="147" y2="139"/></g><path d="M192 66 C220 66 288 66 316 66" fill="none" stroke="var(--pt-accent)" stroke-width="2"/><path d="M192 114 C220 114 288 114 316 114" fill="none" stroke="var(--pt-accent)" stroke-width="2" opacity="0.55"/><g stroke="var(--pt-mut)" stroke-width="1" opacity="0.5"><line x1="206" y1="66" x2="206" y2="114"/><line x1="234" y1="66" x2="234" y2="114"/><line x1="262" y1="66" x2="262" y2="114"/><line x1="290" y1="66" x2="290" y2="114"/></g></svg>', caption: "A curved two-dimensional surface living in 3D (left). A nonlinear method can unwrap it into a flat 2D representation (right) that preserves neighbourhoods, whereas a single linear projection would collapse it." } }
        ]
      }, {
        num: "2.6",
        title: "How do we choose an algorithm?",
        blocks: [
          { table: {
            head: ["Your goal", "A reasonable starting point"],
            rows: [["Preserve major linear variation", "PCA"], ["Low-rank matrix approximation", "Truncated SVD"], ["Represent nonnegative data with nonnegative parts", "NMF"], ["Visualize local neighborhoods in 2D/3D", "t-SNE or UMAP"], ["Nonlinear representation from local linear relations", "LLE"]],
            caption: "Starting points, not universal rules."
          } },
          { callout: { k: "important", body: "Dimensionality reduction is not clustering. Reduction changes the representation of the data; clustering assigns observations to groups. You can reduce and then cluster, but they solve different problems." } }
        ]
      }],
      remember: [
        "@vec{z} = f(@vec{x}) maps @bb{R}^{d} @to @bb{R}^{k} with k < d; new features are combinations, not originals.",
        "“Preserving information” is method-dependent: PCA keeps variance, t-SNE keeps neighborhoods.",
        "Euclidean distance is a common similarity measure — but not every method preserves all distances.",
        "Ambient dimension ≠ intrinsic dimension; manifold learning targets the intrinsic one.",
        "Reduction ≠ clustering."
      ],
      quiz: {
        questions: [
          { q: "A dataset has 800 samples and 60 features. After dimensionality reduction it has 800 samples and 3 features. What changed?", options: ["The number of samples decreased to 3.", "The number of feature dimensions decreased from 60 to 3.", "The dataset necessarily gained three target labels.", "Every original feature was preserved separately."], answer: 1, explain: "Only the feature dimension dropped (60 to 3). The number of samples is unchanged, no labels are added, and the new features are combinations, not the originals." },
          { q: "An algorithm maps a vector with 20 features to a vector with 4 features. Which description fits?", options: ["f: @bb{R}^{4} @to @bb{R}^{20}", "f: @bb{R}^{20} @to @bb{R}^{4}", "f: @bb{R}^{20} @to @bb{R}^{20}, necessarily", "f: @bb{R}^{4} @to @bb{R}^{4}"], answer: 1, explain: "The input lives in @bb{R}^{20} and the output in @bb{R}^{4}, so f: @bb{R}^{20} @to @bb{R}^{4}. Read the arrow as “from input to output.”" },
          { q: "A method creates a 2D plot that preserves local neighborhoods well, but distorts some global distances. What should you conclude?", options: ["The visualization must be invalid.", "Every original distance must have been preserved.", "The method may be useful for local-structure visualization, but global distances need caution.", "The method has performed supervised classification."], answer: 2, explain: "Methods like t-SNE are designed for local structure. Reading global distances (cluster sizes, inter-cluster spacing) off the plot is unreliable." },
          { q: "A researcher wants a low-rank approximation of a data matrix. Which method is directly associated with this idea?", options: ["Singular Value Decomposition (SVD)", "Ordinary supervised classification", "A target-label encoding scheme", "A clustering result alone"], answer: 0, explain: "Truncated SVD gives the best low-rank approximation in Frobenius norm — it is the canonical low-rank method." }
        ]
      }
    },

    /* ================================================================ PART 3 */
    {
      id: "p3",
      n: 3,
      title: "SVD and PCA",
      goal: "Learn the factorization @vec{X} = @vec{U} @Sigma @vec{V}^{⊤}, understand rank and singular values, and see why PCA is SVD applied to centered data.",
      sections: [{
        num: "3.1",
        title: "Matrix factorization and low-rank approximation",
        blocks: [
          { lead: "A rank-r matrix can be written as a sum of r rank-1 pieces. If the data is approximately low-rank, we keep the most important pieces and drop the rest." },
          { p: "The **rank** of a matrix is the number of linearly independent rows (equivalently columns). Rank-1 matrices are outer products of two vectors. The best rank-k approximation keeps the k largest pieces — this is the promise of the SVD." }
        ]
      }, {
        num: "3.2",
        title: "The singular value decomposition",
        blocks: [
          { p: "For @vec{X} @in @bb{R}^{n@times d}, the SVD is:" },
          { math: "@boxed{@vec{X} = @vec{U} @Sigma @vec{V}^{⊤}}", box: true },
          { ul: ["@vec{U} — orthonormal columns (left singular vectors), n @times n", "@Sigma — diagonal, holding the singular values σ_{1} @ge σ_{2} @ge … @ge 0", "@vec{V} — orthonormal columns (right singular vectors), d @times d"] },
          { p: "In the **economy (thin)** form with r non-zero singular values: @vec{U} is n @times r, @Sigma is r @times r, and @vec{V} is d @times r. The rank of @vec{X} equals the number of non-zero singular values." },
          { callout: { k: "important", body: "Singular values are always non-negative (σ_{i} @ge 0). If someone writes a negative singular value, it is a sign error." } }
        ]
      }, {
        num: "3.3",
        title: "From SVD to PCA",
        blocks: [
          { p: "PCA seeks the directions of greatest variance. First center the data by subtracting the mean @mu:" },
          { math: "@vec{X}_{c} = @vec{X} - @mu" },
          { p: "Then factor @vec{X}_{c} = @vec{U} @Sigma @vec{V}^{⊤}. The **principal directions** are the columns of @vec{V}, and the **score** for each sample is obtained by projecting onto them:" },
          { math: "@vec{Z} = @vec{X}_{c} @vec{V}" },
          { p: "The variance captured by the i-th component is σ_{i}^{2} / (n-1). So explanatory power is read directly from the squared singular values." },
          { callout: { k: "trick", title: "Exam trick", body: "Forgetting to center the data is the classic PCA mistake. Without centering you are doing SVD, not PCA — the first component may just point at the mean." } },
          { fig: { svg: '<svg viewBox="0 0 340 170" role="img"><rect x="8" y="8" width="324" height="154" rx="12" fill="none" stroke="var(--pt-soft)"/><line x1="30" y1="140" x2="322" y2="140" stroke="var(--pt-soft)"/><line x1="30" y1="20" x2="30" y2="140" stroke="var(--pt-soft)"/><line x1="48" y1="128" x2="300" y2="46" stroke="var(--pt-accent)" stroke-width="2.4"/><line x1="160" y1="126" x2="200" y2="30" stroke="var(--pt-mut)" stroke-width="1.5" stroke-dasharray="4 4"/><g fill="var(--pt-ink)" opacity="0.72"><circle cx="70" cy="118" r="3.2"/><circle cx="96" cy="112" r="3.2"/><circle cx="120" cy="100" r="3.2"/><circle cx="150" cy="92" r="3.2"/><circle cx="176" cy="80" r="3.2"/><circle cx="204" cy="72" r="3.2"/><circle cx="232" cy="62" r="3.2"/><circle cx="262" cy="54" r="3.2"/><circle cx="286" cy="46" r="3.2"/><circle cx="112" cy="92" r="3.2"/><circle cx="196" cy="60" r="3.2"/></g><text x="286" y="38" font-size="10" font-weight="700" fill="var(--pt-accent)">PC1</text><text x="206" y="28" font-size="10" font-weight="700" fill="var(--pt-mut)">PC2</text></svg>', caption: "PCA finds the direction of greatest variance, PC1 (σ₁), and the orthogonal but smaller direction PC2 (σ₂). Scores are the projections of the centred points onto these axes." } }
        ]
      }, {
        num: "3.4",
        title: "Choosing the number of components",
        blocks: [
          { p: "Keep components until the cumulative explained-variance ratio reaches your target (for example 95%):" },
          { math: "r_{k} = @frac{@sum_{i=1}^{k} σ_{i}^{2}}{@sum_{i=1}^{d} σ_{i}^{2}}" },
          { ex: {
            t: "Worked example — how many components?",
            body: ["Suppose σ = (5, 3, 1, 0.2). The squared values are 25, 9, 1, 0.04, and their sum is 35.04.", "k = 1: 25 / 35.04 @approx 71%", "k = 2: (25 + 9) / 35.04 @approx 97%"],
            result: "k = 2 components reach @approx 97% — a good stop."
          } }
        ]
      }, {
        num: "3.5",
        title: "Worked PCA example (small data)",
        blocks: [
          { p: "Take three centered 2D points: (−1, −1), (0, 0), (1, 1). They lie exactly on the line y = x." },
          { p: "The direction of maximum variance is the unit vector (1, 1) / @sqrt{2}. Projecting each point onto it gives the scores:" },
          { math: "z = @frac{x + y}{@sqrt{2}} @to (-@sqrt{2}, 0, @sqrt{2})" },
          { p: "One component captures all the variance, so k = 1 is enough for this dataset." },
          { callout: { k: "remember", body: "PCA rotates to align axes with directions of variance. It does not scale features, so always standardize when features have different units." } }
        ]
      }, {
        num: "3.6",
        title: "Exam traps for SVD and PCA",
        blocks: [
          { ul: ["Confusing the SVD (no centering) with PCA (with centering).", "Reading component loadings from @vec{U} instead of @vec{V}.", "Using variance σ_{i} instead of σ_{i}^{2} for explained variance.", "Assuming singular values can be negative.", "Standardizing after PCA instead of before."] }
        ]
      }],
      remember: [
        "@vec{X} = @vec{U} @Sigma @vec{V}^{⊤}; @vec{V} gives directions, @vec{U} relates to sample scores.",
        "Rank = number of non-zero singular values.",
        "PCA = center the data, then SVD; variance of component i is σ_{i}^{2} / (n-1).",
        "Choose k from the cumulative explained-variance ratio."
      ],
      quiz: {
        questions: [
          { q: "With σ = (5, 3, 1, 0.2), how many components are needed to reach about 95% of the variance?", options: ["1", "2", "3", "4"], answer: 1, explain: "Squared values are 25, 9, 1, 0.04 (sum 35.04). k = 2 gives (25+9)/35.04 @approx 97% @ge 95%, while k = 1 gives only 71%.", fix: "use squared singular values: k = 2." },
          { q: "Why must the data be centered before PCA?", options: ["To make all entries positive", "Because variance is measured about the mean", "To increase the rank of the matrix", "To avoid computing the SVD"], answer: 1, explain: "Variance is defined relative to the mean. Without centering, the first component often just points toward the mean rather than the direction of greatest spread." },
          { q: "Using the economy SVD of a 100 @times 5 matrix (n = 100, d = 5), what is the shape of @vec{V}?", options: ["100 @times 5", "5 @times 5", "5 @times 100", "100 @times 100"], answer: 1, explain: "In the thin SVD, @vec{V} is d @times r. With r = 5 and d = 5 that is a 5 @times 5 matrix." },
          { q: "The rank of @vec{X} equals:", options: ["The number of rows", "The number of columns", "The number of non-zero singular values", "The largest singular value"], answer: 2, explain: "The rank is the count of non-zero singular values — dropping tiny ones is exactly how truncation reduces rank." }
        ]
      }
    },

    /* ================================================================ PART 4 */
    {
      id: "p4",
      n: 4,
      title: "NMF and kernel methods",
      goal: "See how NMF differs from SVD by forbidding negatives, and how kernels let linear methods operate in a nonlinear feature space.",
      sections: [{
        num: "4.1",
        title: "Non-negative Matrix Factorization (NMF)",
        blocks: [
          { p: "NMF factors a nonnegative matrix @vec{X} into two nonnegative factors:" },
          { math: "@vec{X} @approx @vec{W} @vec{H},   @vec{W} @ge 0,  @vec{H} @ge 0" },
          { p: "Because parts cannot cancel, the factors are **additive**: each data point is built by adding nonnegative components. This makes the parts interpretable — for example topics in a document-term matrix, or faces in image data." },
          { callout: { k: "important", body: "NMF requires @vec{X} @ge 0. Applying it to centered (hence negative) data is invalid — unlike PCA, which relies on centering." } }
        ]
      }, {
        num: "4.2",
        title: "SVD vs. NMF",
        blocks: [
          { compare: {
            left: { t: "SVD / PCA", items: ["Components can be negative", "Ordered by variance", "Unique (up to sign)", "Best low-rank approximation"] },
            right: { t: "NMF", items: ["All factors nonnegative", "Additive, interpretable parts", "No unique solution (local minima)", "Only for nonnegative data"] }
          } }
        ]
      }, {
        num: "4.3",
        title: "The kernel trick and kernel PCA",
        blocks: [
          { p: "A linear method cannot separate a nonlinear structure, such as points arranged in a ring. Kernels map the data into a higher-dimensional feature space where a linear method can work — without ever forming that space explicitly." },
          { math: "K(@vec{x}, @vec{y}) = @phi(@vec{x})^{⊤} @phi(@vec{y})" },
          { p: "Common kernels: polynomial, radial basis function (RBF), and sigmoid. **Kernel PCA** performs PCA in this implicit feature space, capturing nonlinear structure while keeping the PCA machinery." },
          { callout: { k: "trick", title: "Exam trick", body: "Kernels do not add information — they change the geometry so that structure becomes linearly accessible. Choosing a bad kernel or width is like choosing a bad feature transform." } },
          { fig: { svg: '<svg viewBox="0 0 340 170" role="img"><rect x="8" y="8" width="156" height="154" rx="12" fill="none" stroke="var(--pt-soft)"/><rect x="176" y="8" width="156" height="154" rx="12" fill="none" stroke="var(--pt-soft)"/><text x="86" y="28" text-anchor="middle" font-size="10" font-weight="700" fill="var(--pt-mut)">input space</text><text x="254" y="28" text-anchor="middle" font-size="10" font-weight="700" fill="var(--pt-mut)">feature space</text><g fill="var(--pt-accent)"><circle cx="112" cy="88" r="3.4"/><circle cx="105" cy="109" r="3.4"/><circle cx="86" cy="116" r="3.4"/><circle cx="67" cy="109" r="3.4"/><circle cx="60" cy="88" r="3.4"/><circle cx="67" cy="67" r="3.4"/><circle cx="86" cy="60" r="3.4"/><circle cx="105" cy="67" r="3.4"/></g><g fill="var(--pt-ink)" opacity="0.7"><circle cx="82" cy="84" r="3"/><circle cx="90" cy="86" r="3"/><circle cx="86" cy="92" r="3"/></g><line x1="44" y1="98" x2="130" y2="78" stroke="var(--pt-mut)" stroke-width="1.6" stroke-dasharray="4 4"/><g fill="var(--pt-accent)"><circle cx="200" cy="44" r="3.4"/><circle cx="226" cy="40" r="3.4"/><circle cx="252" cy="38" r="3.4"/><circle cx="280" cy="44" r="3.4"/><circle cx="308" cy="40" r="3.4"/></g><g fill="var(--pt-ink)" opacity="0.7"><circle cx="216" cy="116" r="3.2"/><circle cx="244" cy="122" r="3.2"/><circle cx="272" cy="120" r="3.2"/><circle cx="300" cy="116" r="3.2"/></g><line x1="188" y1="84" x2="320" y2="84" stroke="var(--pt-accent)" stroke-width="2"/></svg>', caption: "A ring enclosing a central cluster is not linearly separable in the input space (left) — no straight line works. After a kernel map φ, the same points become separable by a simple line (right): this is the kernel trick." } }
        ]
      }],
      remember: [
        "NMF: @vec{X} @approx @vec{W} @vec{H} with every entry @ge 0 — parts are additive and interpretable.",
        "NMF needs nonnegative input and does not center the data.",
        "Kernel: K(@vec{x}, @vec{y}) = @phi(@vec{x})^{⊤} @phi(@vec{y}) turns nonlinear structure into a linear problem.",
        "Kernel PCA = PCA in an implicit high-dimensional feature space."
      ],
      quiz: {
        questions: [
          { q: "Which method produces nonnegative, additive components for nonnegative data?", options: ["SVD", "PCA", "NMF", "t-SNE"], answer: 2, explain: "Only NMF restricts both factors to be nonnegative, giving additive, interpretable parts. SVD and PCA produce signed components." },
          { q: "Why can standard PCA fail on points arranged in a ring?", options: ["PCA cannot handle 2D data", "PCA is a linear projection, so a nonlinear ring is not linearly separable", "PCA requires labels", "The ring has rank zero"], answer: 1, explain: "PCA looks for linear directions. A ring is a nonlinear manifold, so a linear projection cannot separate its structure — a kernel or manifold method is needed." },
          { q: "In kernel PCA, the kernel K(@vec{x}, @vec{y}) equals:", options: ["@phi(@vec{x})^{⊤} @phi(@vec{y})", "@vec{x}^{⊤} @vec{y} always", "The Euclidean distance", "A target label"], answer: 0, explain: "The kernel equals the inner product of the mapped points, K(@vec{x}, @vec{y}) = @phi(@vec{x})^{⊤} @phi(@vec{y}), which is what lets us avoid forming @phi explicitly." }
        ]
      }
    },

    /* ================================================================ PART 5 */
    {
      id: "p5",
      n: 5,
      title: "t-SNE, UMAP and LLE",
      goal: "Understand neighborhood- and probability-based embeddings: what they preserve, how they are optimized, and how to read their plots honestly.",
      sections: [{
        num: "5.1",
        title: "Neighborhoods and local structure",
        blocks: [
          { lead: "Manifold-learning methods assume data lies on a lower-dimensional surface embedded in high dimensions. They aim to preserve the relationships between nearby points." },
          { p: "The key question for every method is: which structure do you preserve — global geometry, or local neighborhoods?" }
        ]
      }, {
        num: "5.2",
        title: "t-SNE",
        blocks: [
          { p: "t-SNE converts distances to probabilities. In the high-dimensional space, the similarity of @vec{x}_{j} to @vec{x}_{i} is a Gaussian probability:" },
          { math: "p_{j|i} = @frac{@exp(-‖@vec{x}_{i} - @vec{x}_{j}‖^{2} / 2σ_{i}^{2})}{@sum_{k @ne i} @exp(-‖@vec{x}_{i} - @vec{x}_{k}‖^{2} / 2σ_{i}^{2})}" },
          { p: "In the low-dimensional map, similarities use a t-distribution (heavy tails), which reduces crowding. The map is found by minimizing the Kullback–Leibler divergence between the two probability distributions:" },
          { math: "KL(P ‖ Q) = @sum_{i} @sum_{j} p_{ij} @log @frac{p_{ij}}{q_{ij}}" },
          { ul: ["**Perplexity** controls the effective number of neighbors per point (roughly 5–50).", "**Early exaggeration** makes clusters form early.", "Distances **between** clusters and cluster sizes are not meaningful.", "t-SNE is mainly a **visualization** tool, not a stable feature extractor."] },
          { fig: { svg: '<svg viewBox="0 0 340 170" role="img"><rect x="8" y="8" width="324" height="154" rx="12" fill="none" stroke="var(--pt-soft)"/><g fill="var(--pt-accent)"><circle cx="66" cy="60" r="4"/><circle cx="80" cy="72" r="4"/><circle cx="56" cy="76" r="4"/><circle cx="72" cy="88" r="4"/><circle cx="60" cy="96" r="4"/><circle cx="88" cy="94" r="4"/></g><g fill="var(--pt-ink)" opacity="0.72"><circle cx="150" cy="46" r="4"/><circle cx="168" cy="56" r="4"/><circle cx="142" cy="62" r="4"/><circle cx="162" cy="74" r="4"/><circle cx="152" cy="84" r="4"/><circle cx="178" cy="72" r="4"/><circle cx="170" cy="92" r="4"/></g><g fill="var(--pt-accent)" opacity="0.6"><circle cx="270" cy="60" r="4"/><circle cx="286" cy="50" r="4"/><circle cx="296" cy="66" r="4"/><circle cx="282" cy="78" r="4"/><circle cx="300" cy="84" r="4"/><circle cx="268" cy="90" r="4"/></g><text x="74" y="122" text-anchor="middle" font-size="9" fill="var(--pt-mut)">cluster A</text><text x="160" y="116" text-anchor="middle" font-size="9" fill="var(--pt-mut)">cluster B</text><text x="284" y="108" text-anchor="middle" font-size="9" fill="var(--pt-mut)">cluster C</text></svg>', caption: "A t-SNE embedding separates neighbourhoods into visual clusters, but their exact positions and the distances between them carry no quantitative meaning — always tune and report the perplexity." } }
        ]
      }, {
        num: "5.3",
        title: "UMAP",
        blocks: [
          { p: "UMAP builds a fuzzy graph of nearest neighbors, then optimizes a low-dimensional layout so the graph is preserved. It is often faster than t-SNE and tends to preserve more of the global structure." },
          { ul: ["n_neighbors balances local vs. global structure.", "min_dist controls how tightly points pack.", "Still primarily for visualization — segment sizes should not be over-interpreted."] }
        ]
      }, {
        num: "5.4",
        title: "Locally Linear Embedding (LLE)",
        blocks: [
          { p: "LLE assumes each point can be reconstructed as a linear combination of its neighbors. It first finds weights w_{ij} that best reconstruct each point, then finds low-dimensional coordinates that preserve those weights." },
          { math: "@vec{x}_{i} @approx @sum_{j} w_{ij} @vec{x}_{j}" },
          { callout: { k: "note", body: "LLE is very sensitive to the number of neighbors and to noise, and it can fail on manifolds with highly varying curvature." } }
        ]
      }, {
        num: "5.5",
        title: "Reading embedding plots honestly",
        blocks: [
          { ul: ["Clusters may be artifacts of parameters — do not trust them blindly.", "Inter-cluster distances in t-SNE are not quantitative.", "A good embedding separates *and* uses the space; empty regions carry no meaning.", "Always report the parameters (perplexity, n_neighbors, random seed)."] }
        ]
      }],
      remember: [
        "t-SNE: probability-based, minimizes KL divergence, great for local structure.",
        "Perplexity = effective number of neighbors; tune it, report it.",
        "t-SNE and UMAP are visualization tools — global distances are not reliable.",
        "LLE preserves local linear reconstruction weights and is parameter-sensitive."
      ],
      quiz: {
        questions: [
          { q: "What is the main purpose of t-SNE?", options: ["Feature extraction for downstream models", "Visualizing high-dimensional data in 2D or 3D", "Supervised classification", "Computing a low-rank approximation"], answer: 1, explain: "t-SNE is designed for visualization. It is not a stable, reusable feature extractor, and it does not compute a low-rank approximation." },
          { q: "In t-SNE, perplexity roughly controls:", options: ["The learning rate", "The effective number of neighbors per point", "The number of clusters", "The rank of the matrix"], answer: 1, explain: "Perplexity sets the effective neighborhood size via the Gaussian bandwidth σ. It is not a number of clusters." },
          { q: "What does LLE preserve when building the embedding?", options: ["Global pairwise distances exactly", "Local linear reconstruction weights", "Target labels", "The covariance matrix"], answer: 1, explain: "LLE first fits each point as a linear combination of neighbors, then preserves those weights in the low-dimensional space." }
        ]
      }
    }],

    /* ============================================================ CAPSTONE */
    project: {
      title: "Compress a real tabular dataset, end to end",
      git: "https://git.helpfy.dev/ml-unsup/capstone.git",
      gitNote: "Placeholder repository for this build. In a full deployment you would push your notebook here for review.",
      statement: [
        { p: "Choose a real tabular dataset with at least **20 numeric features** and **≥1000 rows** (a public census, sensor or gene-expression set). Build one complete unsupervised pipeline and justify every decision you make." },
        { ol: [
          "Describe the dataset: n, d, feature types and missing values.",
          "Standardize the features and justify the preprocessing.",
          "Run PCA; plot the cumulative explained-variance curve and choose k with the 95% rule.",
          "Produce a 2D embedding with PCA, then with t-SNE (and UMAP if available).",
          "Factor the nonnegative version of the data with NMF and interpret the parts.",
          "Compare how each method groups the data, and where they disagree."
        ] },
        { callout: { k: "important", body: "Do not report only the prettiest plot. Report the parameters you used — seed, perplexity, n_neighbors, k — and the honest limitations of each method." } }
      ],
      deliverables: [
        "A notebook that runs top-to-bottom from raw data to the final figures.",
        "A cumulative explained-variance plot with the chosen k marked.",
        "At least three 2D embeddings side by side (PCA, t-SNE, UMAP or NMF).",
        "A ~250-word write-up: what structure held across methods, and what did not."
      ],
      milestones: [
        { t: "Dataset chosen and described", verify: "n, d and feature types documented; missing values handled." },
        { t: "Preprocessing and PCA done", verify: "Standardized; cumulative variance curve plotted; k chosen with a stated rule." },
        { t: "Nonlinear embeddings produced", verify: "t-SNE (and one more method) with seeds and parameters recorded." },
        { t: "Comparison and honest write-up", verify: "Agreements and disagreements between methods stated; limitations named." }
      ],
      acceptance: [
        "The notebook reproduces every figure from a clean run.",
        "Each method's key parameter is reported in the text.",
        "Claims about clusters are probabilistic, not absolute.",
        "The limitations section is present and specific."
      ],
      rubric: [
        { dim: "Correctness of the pipeline", evidence: "Preprocessing, PCA and embeddings are mathematically correct.", w: 30 },
        { dim: "Depth of comparison", evidence: "Methods are compared on structure, not merely shown.", w: 25 },
        { dim: "Honesty and limitations", evidence: "Tuning artifacts and failure modes acknowledged.", w: 25 },
        { dim: "Reproducibility", evidence: "Seeds, parameters and environment documented.", w: 20 }
      ],
      reviews: [
        "I centered and standardized the features before PCA.",
        "I reported the number of components k and the variance it explains.",
        "I recorded every seed and parameter (perplexity, n_neighbors).",
        "I did not read cluster sizes off the t-SNE plot as if they were real.",
        "My notebook runs from a clean kernel without manual edits."
      ]
    }
  };

  window.EDU_COURSES = [UNSUP];
})();
