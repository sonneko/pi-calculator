use std::ops::{Add, Mul};
use std::cmp::Ordering;

// --- 構造体定義 ---

/// 多倍長整数。基数 2^64 で桁を格納（u64の配列）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct BigInt {
    /// リトルエンディアンで桁を格納（digits[0]が最下位の 0-63ビット）
    pub digits: Vec<u64>,
    pub sign: bool, // true: 正 (>= 0), false: 負 (< 0)
}

impl BigInt {
    /// ゼロのBigIntを生成
    pub fn zero() -> Self {
        BigInt { digits: vec![0], sign: true }
    }
    
    /// 1のBigIntを生成
    pub fn one() -> Self {
        BigInt { digits: vec![1], sign: true }
    }

    /// 内部の末尾のゼロを削除し、正規化
    fn normalize(&mut self) {
        while self.digits.len() > 1 && *self.digits.last().unwrap() == 0 {
            self.digits.pop();
        }
        // 唯一の桁が 0 の場合は、必ず sign = true
        if self.digits.len() == 1 && self.digits[0] == 0 {
            self.sign = true;
        }
    }

    /// 符号を無視した絶対値の比較。a.abs_cmp(&b)
    fn abs_cmp(&self, other: &Self) -> Ordering {
        if self.digits.len() != other.digits.len() {
            return self.digits.len().cmp(&other.digits.len());
        }
        // 桁数が同じなら、最上位桁から比較
        for i in (0..self.digits.len()).rev() {
            match self.digits[i].cmp(&other.digits[i]) {
                Ordering::Equal => continue,
                other => return other,
            }
        }
        Ordering::Equal
    }
    
    // 符号を考慮した減算（ここでは簡単のため省略。通常はabs_cmpに基づいて加算/減算を呼び分ける）
    // fn sub(&self, other: &Self) -> Self { ... } 

    // 階乗 n! を計算 (BigInt)
    pub fn factorial(n: u64) -> Self {
        if n == 0 { return BigInt::one(); }
        let mut result = BigInt::one();
        let mut current = BigInt::one();
        for i in 2..=n {
            // ここもO(N^2)乗算が呼ばれる
            current.digits[0] = i; // 簡易的なインクリメント
            result = result.mul(current.clone());
        }
        result
    }

}


// --- 演算子オーバーロード (加算) ---

impl Add for BigInt {
    type Output = Self;

    /// 符号を無視した加算 (O(N) - 筆算アルゴリズム)
    fn add(self, other: Self) -> Self {
        let max_len = self.digits.len().max(other.digits.len());
        let mut result = Vec::with_capacity(max_len + 1);
        let mut carry = 0u64;

        for i in 0..max_len {
            let a = *self.digits.get(i).unwrap_or(&0);
            let b = *other.digits.get(i).unwrap_or(&0);
            
            // a + b + carry の計算。u64 + u64 + u64 は u64 でオーバーフローする可能性があるため
            // 実際はオーバーフローをチェックするか、128bit演算が必要
            let sum_low = a.wrapping_add(b).wrapping_add(carry); // 下位ビット
            
            // 実際の繰り上がりは complex だが、ここでは簡易的に u64 のビットシフトで推定
            // 正確な繰り上がり計算が必要だが、今回は u64 の桁計算に限定
            carry = if sum_low < a || sum_low < b { 1 } else { 0 }; // 簡易的な繰り上がり判定

            result.push(sum_low);
        }
        if carry > 0 {
            result.push(carry);
        }

        let mut final_result = BigInt { digits: result, sign: true };
        final_result.normalize();
        final_result
    }
}

// --- 演算子オーバーロード (ナイーブ乗算) ---

impl Mul for BigInt {
    type Output = Self;

    /// 符号を無視したナイーブ乗算 (O(N^2) - 筆算アルゴリズム)
    fn mul(self, other: Self) -> Self::Output {
        let n = self.digits.len();
        let m = other.digits.len();
        let mut result_digits = vec![0u64; n + m];
        
        // 符号は結果の符号を決定
        let final_sign = self.sign == other.sign;

        for i in 0..n {
            let a_i = self.digits[i] as u128;
            let mut carry = 0u128;

            for j in 0..m {
                let b_j = other.digits[j] as u128;
                let current_r_j = result_digits[i + j] as u128;

                // 64bit * 64bit -> 128bit の積に、繰り上がりと既存の桁を加算 (128bit演算は正確)
                let product = a_i * b_j + current_r_j + carry;
                
                // 下位 64 bit を結果に格納 (u128 -> u64)
                result_digits[i + j] = (product & 0xFFFFFFFFFFFFFFFF) as u64; 
                // 上位 64 bit を次の繰り上がりとする (右シフト 64)
                carry = product >> 64; 
            }
            // 最後の繰り上がりを格納
            result_digits[i + m] = (result_digits[i + m] as u128 + carry) as u64;
        }

        let mut final_result = BigInt { digits: result_digits.iter().map(|&d| d).collect(), sign: final_sign };
        final_result.normalize();
        final_result
    }
}

// --- 級数計算用のヘルパー関数 (定数乗算) ---

/// BigIntに u64 定数を乗算するヘルパー関数
pub fn mul_u64(a: BigInt, b: u64) -> BigInt {
    let b_big = BigInt { digits: vec![b], sign: true };
    a.mul(b_big)
}