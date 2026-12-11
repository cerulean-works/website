/**
 * Figures transcribed from the optimizer-dynamics write-up, kept as typed
 * constants so the chart wrappers stay thin (mirrors src/components/castor/).
 */

export interface LossRow {
    /** Optimizer name. */
    label: string;
    /** Final eval loss at its tuned learning rate. */
    loss: number;
    /** Matrix-based optimizer (orthogonalized/preconditioned updates). */
    matrix: boolean;
}

/** Proxy 174M model, 6B tokens (batch 256×2048), tuned learning rate. */
export const proxyFinalLoss: LossRow[] = [
    { label: "Muon", loss: 2.983, matrix: true },
    { label: "NorMuon", loss: 2.984, matrix: true },
    { label: "SOAP", loss: 2.985, matrix: true },
    { label: "AdamW", loss: 3.015, matrix: false },
    { label: "Sophia", loss: 3.052, matrix: false },
];

/** Main 1B model, lowest-loss learning rate in the sweep. */
export const mainFinalLoss: LossRow[] = [
    { label: "Muon", loss: 2.9419, matrix: true },
    { label: "NorMuon", loss: 2.9439, matrix: true },
    { label: "SOAP", loss: 2.9545, matrix: true },
    { label: "AdamW", loss: 3.1007, matrix: false },
    { label: "Sophia", loss: 3.249, matrix: false },
];

/**
 * Proxy-model learning-rate sweeps: final eval loss at each peak LR, from the
 * W&B sweep grids. One entry per optimizer, ordered by learning rate.
 */
export interface LrSweep {
    optimizer: string;
    /** [peak learning rate, final eval loss] per run, ascending LR. */
    points: [number, number][];
}

export const proxyLrSweeps: LrSweep[] = [
    {
        optimizer: "NorMuon",
        points: [
            [0.00125, 3.0499],
            [0.0025, 3.0009],
            [0.005, 2.9807],
            [0.01, 2.9861],
            [0.02, 3.0014],
            [0.03, 3.0141],
            [0.04, 3.0285],
        ],
    },
    {
        optimizer: "Muon",
        points: [
            [0.00125, 3.049],
            [0.0025, 3.0045],
            [0.005, 2.985],
            [0.01, 2.9847],
            [0.02, 2.9984],
            [0.03, 3.0155],
            [0.04, 3.0297],
        ],
    },
    {
        optimizer: "SOAP",
        points: [
            [0.00025, 3.0655],
            [0.0005, 3.0096],
            [0.001, 2.9814],
            [0.002, 2.9779],
            [0.004, 2.9849],
            [0.008, 3.0085],
            [0.012, 3.033],
        ],
    },
    {
        optimizer: "AdamW",
        points: [
            [0.00025, 3.1238],
            [0.0005, 3.0504],
            [0.001, 3.0155],
            [0.001414, 3.01],
            [0.002, 3.0072],
            [0.002828, 3.0096],
            [0.003, 3.0123],
            [0.004, 3.0249],
        ],
    },
    {
        optimizer: "Sophia",
        points: [
            [0.00005, 3.1622],
            [0.0001, 3.0693],
            [0.0002, 3.0519],
            [0.0002449, 3.044],
            [0.0003, 3.0449],
            [0.0003674, 3.0578],
            [0.0004, 3.0577],
            [0.00045, 3.0642],
        ],
    },
];

/* ---------------------------------------------------------------------------
 * Learning-rate sweep views: which metrics each optimizer's sweep shows, the
 * window the tables take the extremum over, and how to draw each metric.
 * ------------------------------------------------------------------------- */

export type Window = "stable" | "early" | "decay";

export interface MetricMeta {
    /** Chart title and tab label. */
    title: string;
    tab: string;
    yLabel: string;
    log?: boolean;
    /** Decimals, or "sci" for values that span decades. */
    format: number | "sci";
}

export const METRICS: Record<string, MetricMeta> = {
    "dir_sharpness/global": {
        title: "Sharpness along the update direction (global)",
        tab: "Sharpness",
        yLabel: "dir_sharpness (log)",
        log: true,
        format: "sci",
    },
    "probe_sharpness/global": {
        title: "Probe sharpness, noise-free (global)",
        tab: "Probe sharpness",
        yLabel: "probe sharpness (log)",
        log: true,
        format: "sci",
    },
    "dir_sharpness/norm": {
        title: "Sharpness along the update direction (norm layer)",
        tab: "Sharpness, norm",
        yLabel: "dir_sharpness (log)",
        log: true,
        format: "sci",
    },
    "ov_n/attn_o": {
        title: "Overshoot (attention O)",
        tab: "Overshoot, attn_o",
        yLabel: "overshoot",
        format: 3,
    },
    "upd_erank_frac/global": {
        title: "Update effective-rank fraction (global)",
        tab: "Update erank fraction",
        yLabel: "effective rank / max rank",
        format: 3,
    },
    "upd_erank_frac/attn_k": {
        title: "Update effective-rank fraction (attention K)",
        tab: "Update erank fraction, attn_k",
        yLabel: "effective rank / max rank",
        format: 3,
    },
    "w_srank/global": {
        title: "Weight stable rank (mean over hidden matrices)",
        tab: "Weight stable rank",
        yLabel: "stable rank",
        format: 1,
    },
    "upd_grad_align/global": {
        title: "Update–gradient alignment (global)",
        tab: "Alignment",
        yLabel: "cos(ΔW, −g)",
        format: 3,
    },
    "D1/attn_k": {
        title: "Directional derivative D1 (attention K)",
        tab: "D1, attn_k",
        yLabel: "D1",
        format: "sci",
    },
    "upd_srank/attn_o": {
        title: "Update stable rank (attention O)",
        tab: "Update stable rank, attn_o",
        yLabel: "stable rank",
        format: 1,
    },
    "upd_srank/mlp_gate": {
        title: "Update stable rank (MLP gate)",
        tab: "Update stable rank, mlp_gate",
        yLabel: "stable rank",
        format: 1,
    },
    "D1_over_g/global": {
        title: "D1 / ‖g‖ (global)",
        tab: "D1 / ‖g‖",
        yLabel: "D1 / ‖g‖",
        format: 4,
    },
    "delta_erank/attn_k": {
        title: "Update effective rank (attention K)",
        tab: "Update erank, attn_k",
        yLabel: "effective rank",
        format: 1,
    },
    "upd_row_cv/global": {
        title: "Per-neuron update imbalance, row-norm CV (global)",
        tab: "Update imbalance",
        yLabel: "row-norm CV",
        format: 3,
    },
};

/**
 * Per optimizer: the headline metrics shown in the text, and every metric
 * charted behind "Other metrics that track the best LR" (some repeat a
 * headline metric, as the original figures did). Each names its window.
 */
export const SWEEP_VIEWS: Record<
    "normuon" | "muon" | "soap" | "adamw" | "sophia",
    { label: string; headline: [string, Window][]; more: [string, Window][] }
> = {
    normuon: {
        label: "NorMuon",
        headline: [
            ["dir_sharpness/global", "stable"],
            ["ov_n/attn_o", "early"],
        ],
        more: [
            ["dir_sharpness/global", "stable"],
            ["ov_n/attn_o", "early"],
            ["upd_erank_frac/global", "early"],
            ["w_srank/global", "early"],
        ],
    },
    muon: {
        label: "Muon",
        headline: [
            ["dir_sharpness/global", "stable"],
            ["w_srank/global", "early"],
        ],
        more: [
            ["dir_sharpness/global", "stable"],
            ["upd_erank_frac/global", "early"],
            ["w_srank/global", "early"],
        ],
    },
    soap: {
        label: "SOAP",
        headline: [
            ["upd_grad_align/global", "stable"],
            ["dir_sharpness/norm", "early"],
        ],
        more: [
            ["D1/attn_k", "decay"],
            ["dir_sharpness/norm", "early"],
            ["ov_n/attn_o", "stable"],
            ["upd_grad_align/global", "stable"],
        ],
    },
    adamw: {
        label: "AdamW",
        headline: [
            ["upd_erank_frac/global", "early"],
            ["upd_srank/attn_o", "stable"],
        ],
        more: [
            ["D1_over_g/global", "stable"],
            ["delta_erank/attn_k", "early"],
            ["upd_erank_frac/global", "early"],
            ["upd_srank/attn_o", "stable"],
        ],
    },
    sophia: {
        label: "Sophia",
        headline: [
            ["upd_erank_frac/attn_k", "early"],
            ["upd_row_cv/global", "early"],
        ],
        more: [
            ["upd_erank_frac/attn_k", "early"],
            ["upd_erank_frac/global", "early"],
            ["upd_srank/mlp_gate", "decay"],
            ["upd_row_cv/global", "early"],
        ],
    },
};

/* ---------------------------------------------------------------------------
 * Do the proxy best-LR indicators transfer to the main model? The window
 * statistic of each indicator at every swept LR, from the tables in the post
 * (proxy: "Other metrics that track the best LR"; main: "Main model").
 * ------------------------------------------------------------------------- */

export type Verdict = "transfers" | "near" | "rejected";

export interface TransferIndicator {
    metric: string;
    /** Window and the extremum the indicator looks for. */
    window: string;
    verdict: Verdict;
    proxy: number[];
    main: (number | null)[];
}

export interface TransferSweep {
    optimizer: string;
    proxyLrs: number[];
    proxyBest: number;
    mainLrs: number[];
    mainBest: number;
    indicators: TransferIndicator[];
}

export const transferSweeps: TransferSweep[] = [
    {
        optimizer: "NorMuon",
        proxyLrs: [0.00125, 0.0025, 0.005, 0.01, 0.02, 0.03, 0.04],
        proxyBest: 0.005,
        mainLrs: [0.0025, 0.005, 0.01, 0.02, 0.04],
        mainBest: 0.02,
        indicators: [
            {
                metric: "dir_sharpness",
                window: "stable, max",
                verdict: "rejected",
                proxy: [
                    0.00255, 0.00304, 0.00356, 0.00373, 0.0028, 0.00179,
                    0.00125,
                ],
                main: [0.00234, 0.00268, 0.00232, 0.00126, 0.000595],
            },
            {
                metric: "probe sharpness",
                window: "stable, max",
                verdict: "near",
                proxy: [
                    0.000402, 0.000549, 0.000809, 0.00108, 0.00105, 0.000716,
                    0.00054,
                ],
                main: [0.000132, 0.000168, 0.000196, 0.000155, 0.000129],
            },
            {
                metric: "upd_erank_frac",
                window: "early, max",
                verdict: "transfers",
                proxy: [0.918, 0.944, 0.955, 0.954, 0.949, 0.945, 0.94],
                main: [0.867, 0.9, 0.922, 0.933, 0.932],
            },
            {
                metric: "w_srank",
                window: "early, min",
                verdict: "rejected",
                proxy: [176, 141, 123, 119, 121, 125, 127],
                main: [608, 598, 523, 458, 436],
            },
            {
                metric: "overshoot attn_o",
                window: "early, min",
                verdict: "rejected",
                proxy: [0.396, 0.328, 0.284, 0.301, 0.349, 0.363, 0.38],
                main: [0.0598, 0.0965, 0.125, 0.12, 0.117],
            },
        ],
    },
    {
        optimizer: "Muon",
        proxyLrs: [0.00125, 0.0025, 0.005, 0.01, 0.02, 0.03, 0.04],
        proxyBest: 0.01,
        mainLrs: [0.0025, 0.005, 0.01, 0.02, 0.04],
        mainBest: 0.01,
        indicators: [
            {
                metric: "dir_sharpness",
                window: "stable, max",
                verdict: "rejected",
                proxy: [
                    0.00254, 0.00304, 0.00358, 0.00374, 0.00269, 0.0018,
                    0.00126,
                ],
                main: [0.00235, 0.00268, 0.00227, 0.0012, 0.000666],
            },
            {
                metric: "probe sharpness",
                window: "stable, max",
                verdict: "transfers",
                proxy: [
                    0.000383, 0.000528, 0.000826, 0.00109, 0.00095, 0.000726,
                    0.000545,
                ],
                main: [0.000143, 0.000169, 0.000191, 0.000173, 0.000143],
            },
            {
                metric: "upd_erank_frac",
                window: "early, max",
                verdict: "rejected",
                proxy: [0.928, 0.947, 0.956, 0.956, 0.951, 0.948, 0.943],
                main: [0.883, 0.905, 0.927, 0.941, 0.938],
            },
            {
                metric: "w_srank",
                window: "early, min",
                verdict: "rejected",
                proxy: [174, 139, 120, 118, 120, 123, 125],
                main: [608, 594, 505, 429, 406],
            },
        ],
    },
    {
        optimizer: "SOAP",
        proxyLrs: [0.00025, 0.0005, 0.001, 0.002, 0.004, 0.008, 0.012],
        proxyBest: 0.002,
        mainLrs: [0.00075, 0.0015, 0.003, 0.006, 0.012],
        mainBest: 0.003,
        indicators: [
            {
                metric: "upd_grad_align",
                window: "stable, max",
                verdict: "rejected",
                proxy: [0.061, 0.065, 0.072, 0.077, 0.07, 0.053, 0.042],
                main: [0.0757, 0.0661, 0.064, 0.056, 0.051],
            },
            {
                metric: "overshoot attn_o",
                window: "stable, min",
                verdict: "rejected",
                proxy: [0.113, 0.108, 0.105, 0.1, 0.125, 0.17, 0.217],
                main: [0.0473, 0.0559, 0.0623, 0.0781, 0.038],
            },
            {
                metric: "dir_sharpness norm",
                window: "early, min",
                verdict: "transfers",
                proxy: [0.279, 0.183, 0.142, 0.108, 0.124, 0.137, 0.142],
                main: [0.0533, 0.0217, 0.0121, 0.0126, 0.0217],
            },
            {
                metric: "D1 attn_k",
                window: "decay, min",
                verdict: "rejected",
                proxy: [
                    0.000113, 9.32e-5, 8.39e-5, 4.65e-5, 5.95e-5, 7.1e-5,
                    8.1e-5,
                ],
                main: [1.43e-5, 2.84e-5, 1.87e-5, 1.31e-5, 3.34e-5],
            },
        ],
    },
    {
        optimizer: "AdamW",
        proxyLrs: [
            0.00025, 0.0005, 0.001, 0.001414, 0.002, 0.002828, 0.003, 0.004,
        ],
        proxyBest: 0.002,
        // The 0.002 main run diverged and is left out.
        mainLrs: [0.00025, 0.0003, 0.000354, 0.0005, 0.000707, 0.001, 0.00141],
        mainBest: 0.000707,
        indicators: [
            {
                metric: "upd_srank attn_o",
                window: "stable, max",
                verdict: "rejected",
                proxy: [21.8, 24.5, 27.5, 28.7, 29.1, 28.9, 28.7, 27.5],
                main: [18.9, 18.3, 19.6, 17.7, 18.2, 15.4, 16.1],
            },
            {
                metric: "upd_erank_frac",
                window: "early, max",
                verdict: "transfers",
                proxy: [0.205, 0.293, 0.351, 0.365, 0.367, 0.357, 0.362, 0.345],
                main: [0.0828, 0.084, 0.0788, 0.0755, 0.0844, 0.0802, 0.07],
            },
            {
                metric: "D1/‖g‖",
                window: "stable, min",
                verdict: "rejected",
                proxy: [0.036, 0.023, 0.019, 0.018, 0.017, 0.018, 0.018, 0.02],
                main: [0.0243, 0.0217, 0.0184, 0.0163, 0.0149, 0.0137, 0.0137],
            },
            {
                metric: "delta_erank attn_k",
                window: "early, max",
                verdict: "rejected",
                proxy: [93.3, 114, 134, 142, 144, 144, 142, 133],
                main: [98.1, 103, 96, 90.9, 93.3, 87.5, 74.4],
            },
        ],
    },
    {
        optimizer: "Sophia",
        proxyLrs: [
            5e-5, 0.0001, 0.0002, 0.0002449, 0.0003, 0.0003674, 0.0004, 0.00045,
        ],
        proxyBest: 0.0002449,
        mainLrs: [3.54e-5, 5e-5, 7.07e-5, 0.0001, 0.000141],
        mainBest: 7.07e-5,
        indicators: [
            {
                metric: "upd_erank_frac attn_k",
                window: "early, max",
                verdict: "rejected",
                proxy: [0.292, 0.358, 0.409, 0.413, 0.4, 0.364, 0.362, 0.338],
                main: [0.204, 0.193, 0.204, 0.2, 0.207],
            },
            {
                metric: "update imbalance",
                window: "early, min",
                verdict: "rejected",
                proxy: [0.074, 0.066, 0.059, 0.057, 0.057, 0.065, 0.066, 0.078],
                main: [0.0182, 0.0225, 0.0261, 0.0406, 0.0531],
            },
            {
                metric: "upd_erank_frac",
                window: "early, max",
                verdict: "rejected",
                proxy: [0.324, 0.374, 0.394, 0.398, 0.392, 0.387, 0.389, 0.368],
                main: [0.152, 0.14, 0.146, 0.132, 0.129],
            },
            {
                metric: "upd_srank mlp_gate",
                window: "decay, max",
                verdict: "rejected",
                proxy: [27.6, 44.9, 46.4, 54.1, 53.2, 52.3, 49.1, 47.1],
                main: [35.5, 38, 41, 43.5, 37.2],
            },
        ],
    },
];

/** Learning rates as the tables write them: decimals, or e-notation below 1e-4. */
export function formatLr(lr: number) {
    return lr < 1e-4 ? lr.toExponential().replace("-", "−") : String(lr);
}
