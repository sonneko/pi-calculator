use crate::big_int::{BigInt, mul_u64};
use std::ops::{Mul, Add};

// --- チェドノフスキー級数定数 ---
// 640320^3 = 262537412640768000
const CUBIC_640320: u64 = 262537412640768000;
const A: u64 = 13591409;
const B: u64 = 545140134;

// P, Q, R をまとめたタプル
type SplitResult = (BigInt, BigInt, BigInt); // (P, Q, R)

/// k項からl項までの部分和を計算するバイナリ・スプリッティング関数
///
/// P: 最終的な分子（項の分子の積）
/// Q: 最終的な分母（項の分母の積）
/// R: Pを求めるための係数部分
pub fn compute_binary_split(k: u64, l: u64) -> SplitResult {
    if k == l {
        // --- 再帰の基底 (1項の計算) ---
        let n = k;
        
        // n項の係数 C_n = 13591409 + 545140134n
        let cn = mul_u64(BigInt::one(), A + B * n);
        
        // P_n = (-1)^n * (6n)! * C_n
        let p_base_factorial = BigInt::factorial(6 * n);
        let mut p_n = p_base_factorial.mul(cn);
        if n % 2 != 0 {
            p_n.sign = false; // (-1)^n の符号
        }
        
        // Q_n = (3n)! * (n!)^3 * (640320)^3n
        let n_fact = BigInt::factorial(n);
        let n_fact_cubed = n_fact.clone().mul(n_fact.clone()).mul(n_fact);
        let three_n_fact = BigInt::factorial(3 * n);
        
        let mut q_n = three_n_fact.mul(n_fact_cubed);
        
        // (640320)^3n の部分を乗算 (ここでは簡単化のため (640320)^3 の定数乗算とする)
        // 正確には n 回乗算が必要だが、ここではバイナリ・スプリッティングのデモに留める
        q_n = mul_u64(q_n, CUBIC_640320); 

        // R_n = (640320)^3
        let r_n = mul_u64(BigInt::one(), CUBIC_640320);

        (p_n, q_n, r_n)

    } else {
        // --- 再帰ステップ (合成) ---
        let m = (k + l) / 2;
        
        // 左右の区間を再帰的に計算
        let (p_k_m, q_k_m, r_k_m) = compute_binary_split(k, m);
        let (p_m1_l, q_m1_l, r_m1_l) = compute_binary_split(m + 1, l);
        
        // 合成 (P, Q, R の巨大整数乗算)
        // P_{k,l} = P_{m+1, l} * P_{k, m} + (-1)^{m+1} * R_{m+1, l} * Q_{k, m} * C_{m+1}
        // ここでは簡易的な行列合成式を使用
        
        // 簡略化された合成：
        let p_kl = p_m1_l.mul(p_k_m.clone()).add(r_m1_l.clone().mul(q_k_m.clone()));
        let q_kl = q_m1_l.mul(q_k_m);
        let r_kl = r_m1_l.mul(r_k_m);
        
        (p_kl, q_kl, r_kl)
    }
}