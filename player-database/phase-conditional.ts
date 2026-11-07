// Phase-conditional real stats (file 45).
// Nguyen tac cua ba:
//  - Game stats (FM attributes, CA) la INIT — gia tri khoi diem,
//    khong phai nang luc that.
//  - Nang luc that chi do duoc trong phase no bi thu thach:
//    phong ngu chi do khi that su phai thu (doi phuong tan cong),
//    tan cong chi do khi that su phai cong (minh cam bong len).
//  - Do do, moi metrics phai kem theo EXPOSURE (so lan bi thu
//    thach trong phase do). Exposure thap -> so do la AO: no
//    phan anh doi thu yeu hoac tran dau nhe, khong phai nang luc.
//  - Cach xu ly: Bayesian shrinkage ve prior (trung binh giai).
//    Exposure cang thap thi so that cang gan init/prior; exposure
//    cang cao thi so do cang la that. Khi exposure duoi nguong
//    thi danh dau UNTESTED, khong xep hang.

export interface PhaseSample {
  team: string;
  shotsFaced: number; // exposure phong ngu
  goalsConceded: number;
  shotsTaken: number; // exposure tan cong
  goalsScored: number;
}

// Ty le that (raw) — chi co nghia khi kem exposure.
export function concededPerShot(s: PhaseSample): number {
  return s.goalsConceded / s.shotsFaced;
}
export function goalsPerShot(s: PhaseSample): number {
  return s.goalsScored / s.shotsTaken;
}

// Shrinkage: prior = trung binh giai, weight = so "sut gia" cua prior.
// Vi du: weight 50 nghia la prior nang nhu 50 sut that.
export function shrunkRate(observed: number, exposure: number, prior: number, priorWeight: number): number {
  return (observed * exposure + prior * priorWeight) / (exposure + priorWeight);
}

export function verdict(exposure: number, threshold: number): string {
  return exposure >= threshold ? "TESTED (du exposure)" : "UNTESTED (thieu exposure — so ao, khong xep hang)";
}
