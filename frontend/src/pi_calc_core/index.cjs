const gmp = require("../../node_modules/gmp-wasm");

gmp.init().then(({ calculate }) => {
  const result = calculate((g) => {
    const six = g.Float(1).add(5);
    return g.Pi().div(six).sin(); // sin(Pi/6) = 0.5
  });
  console.log(result);
});

// gmp-wasm.js のインポート例 (ご自身のプロジェクトに合わせてパスを調整してください)
// import { initGmp } from './gmp-wasm.js';

/**
 * Chudnovskyの公式とバイナリスプレディングを使って円周率を計算します。
 * gmp-wasmライブラリが必要です。
 *
 * @param {number} digits 計算したい円周率の桁数。
 * @returns {Promise<string>} 計算された円周率の文字列。
 */
async function calculatePiChudnovsky(digits) {
  return gmp.init().then(({ calculate }) => {
    calculate((gmp) => {
      // 目標桁数に加えて安全のためのビット数を設定
      const PRECISION_BITS = Math.ceil(digits * Math.log2(10)) + 64;
      gmp.set_default_prec(PRECISION_BITS);

      // Chudnovskyの公式の定数
      // A = 13591409
      // B = 545140134
      // C_val = 262537412640768000 (これは 640320^3 に相当)
      const A = gmp.mpz_set_str("13591409", 10);
      const B = gmp.mpz_set_str("545140134", 10);
      const C_val = gmp.mpz_set_str("262537412640768000", 10);

      // 各項がおよそ14.18桁の精度を提供するため、必要な項数を計算
      const N_TERMS = Math.ceil(digits / 14.18);

      // Chudnovskyの公式の外部定数: 426880 * sqrt(10005)
      const CONST_FACTOR_TERM1 = gmp.mpf_set_str("426880", 10);
      const CONST_FACTOR_TERM_SQRT_ARG = gmp.mpz_set_str("10005", 10);
      const CONST_FACTOR_TERM_SQRT = gmp.mpf_sqrt(gmp.mpf_set_z(CONST_FACTOR_TERM_SQRT_ARG));
      const CONST_FACTOR = gmp.mpf_mul(CONST_FACTOR_TERM1, CONST_FACTOR_TERM_SQRT);

      /**
       * バイナリスプレディングアルゴリズムの実装。
       * sum_{k=a}^{b-1} ((-1)^k * (6k)! * (A + B*k)) / ((3k)! * (k!)^3 * C_val^k)
       * の分子と分母を計算します。
       *
       * @param {number} a シリーズの開始インデックス。
       * @param {number} b シリーズの終了インデックス (排他的)。
       * @returns {{P: GmpMpz, Q: GmpMpz}} 計算された和の分子Pと分母Q。
       */
      function binary_split(a, b) {
        // ベースケース: 単一の項を計算
        if (a + 1 === b) {
          const k = a;
          let num; // 項の分子
          let den; // 項の分母

          // (-1)^k * (6k)! * (A + B*k) の計算
          if (k === 0) {
            num = gmp.mpz_set(A); // k=0 の場合: (-1)^0 * (0)! * (A + 0) = A
          } else {
            const fact_6k = gmp.mpz_fac_ui(6 * k); // (6k)!
            const term_A_plus_Bk = gmp.mpz_add(A, gmp.mpz_mul_ui(B, k)); // (A + B*k)
            num = gmp.mpz_mul(fact_6k, term_A_plus_Bk);
          }

          // (3k)! * (k!)^3 * C_val^k の計算
          if (k === 0) {
            den = gmp.mpz_set_ui(1); // k=0 の場合: (0)! * (0!)^3 * C_val^0 = 1
          } else {
            const fact_3k = gmp.mpz_fac_ui(3 * k); // (3k)!
            const fact_k_cubed = gmp.mpz_pow_ui(gmp.mpz_fac_ui(k), 3); // (k!)^3
            const C_val_k = gmp.mpz_pow_ui(C_val, k); // C_val^k
            den = gmp.mpz_mul(gmp.mpz_mul(fact_3k, fact_k_cubed), C_val_k);
          }

          // (-1)^k の符号を適用
          if (k % 2 === 1) {
            num = gmp.mpz_neg(num);
          }
          return { P: num, Q: den };
        }

        // 再帰ステップ
        const m = Math.floor((a + b) / 2); // 中間点
        const { P: P_L, Q: Q_L } = binary_split(a, m); // 左半分の和
        const { P: P_R, Q: Q_R } = binary_split(m, b); // 右半分の和

        // P/Q = P_L/Q_L + P_R/Q_R = (P_L * Q_R + P_R * Q_L) / (Q_L * Q_R)
        const P_sum = gmp.mpz_add(gmp.mpz_mul(P_L, Q_R), gmp.mpz_mul(P_R, Q_L));
        const Q_sum = gmp.mpz_mul(Q_L, Q_R);

        return { P: P_sum, Q: Q_sum };
      }

      // 全ての項の和をバイナリスプレディングで計算
      const { P: total_P, Q: total_Q } = binary_split(0, N_TERMS);

      // シリーズの和 S = total_P / total_Q を浮動小数点数で計算
      const sum_series = gmp.mpf_div(gmp.mpf_set_z(total_P), gmp.mpf_set_z(total_Q));

      // 最終的な円周率の計算: PI = CONST_FACTOR / sum_series
      const pi_val = gmp.mpf_div(CONST_FACTOR, sum_series);

      // 結果を文字列として取得
      return gmp.mpf_get_str(10, 0, pi_val); // 基数10、全ての桁数を文字列で
    });
  })
}

// 使用例 (この部分は実際の実行環境に合わせて調整してください)
/*
// HTMLファイルなどでの使用例:
// <script type="module">
//   import { initGmp } from 'https://unpkg.com/gmp-wasm@latest/gmp-wasm.js'; // またはローカルパス
//   window.initGmp = initGmp; // グローバルスコープに公開するか、直接使用

//   document.addEventListener('DOMContentLoaded', async () => {
//     const digitsToCalculate = 1000;
//     console.log(`円周率を ${digitsToCalculate} 桁で計算中...`);
//     try {
//       const pi = await calculatePiChudnovsky(digitsToCalculate);
//       console.log(`計算結果 (${digitsToCalculate} 桁):`);
//       console.log(pi);
//     } catch (error) {
//       console.error("円周率の計算中にエラーが発生しました:", error);
//     }
//   });
// </script>
*/

calculatePiChudnovsky(100);
