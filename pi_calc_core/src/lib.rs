pub mod big_int;
pub mod chudnovsky;

use wasm_bindgen::prelude::*;
use chudnovsky::compute_binary_split;

#[wasm_bindgen]
pub fn calculate_pi_task(start_n: u64, end_n: u64) -> String {
    // 巨大整数演算が可能な環境であれば実行
    // 例外処理はここでは省略
    
    let (p, q, r) = compute_binary_split(start_n, end_n);

    // デバッグのため、結果を文字列として返す
    // 実際には、より効率的なバイナリ形式 (Vec<u8>) にシリアライズすべき
    format!("P:{:?}, Q:{:?}, R:{:?}", p.digits, q.digits, r.digits)
}