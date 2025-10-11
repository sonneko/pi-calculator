import { writable } from 'svelte/store';

// 状態と型の定義を移動
export type State = "calculatoring" | "wait" | "request_task" | "report_result" | "error";

export type Contributer = {
    name: string;
    calclated_range: [number, number];
    time: string;
};

// 現在の状態を管理するストア
export const nowState = writable<State>("wait");
export const contributers = writable<Contributer[] | null | "error">(null);

// ロジックを抽象化する関数（エスケープ関数はここでは省略）
const escape_html = (str: string) => str; // 実際の関数をインポートまたは定義してください

// 貢献者リストの初期ロード
export async function loadContributers() {
    contributers.set(null); // ローディング状態
    try {
        const fetched = await fetch("pi-api.sonneko.com/contributers");
        const json = (await fetched.json()) as Contributer[];
        contributers.set(json);
    } catch (err) {
        contributers.set("error");
    }
}

// 参加処理（メインのFSMロジック）
export async function joinContribute(nameInput: HTMLInputElement): Promise<void> {
    const name = escape_html(nameInput.value);
    
    // バリデーションと初期の状態遷移
    if (name.length === 0) {
        alert("名前を入力してください。");
        return;
    } else if (name.length < 5 || name.length > 10) {
        alert(`名前の長さが${name.length < 5 ? '短すぎます' : '長すぎます'}。`);
        return;
    }

    nowState.set("request_task");
    
    try {
        // 1. 参加リクエスト
        const time = new Date().toLocaleTimeString("ja-JP", { timeZone: "Asia/Tokyo" });
        const res = await fetch("pi-api.sonneko.com/join", {
            method: "POST",
            body: JSON.stringify({ name, time }),
        });
        const json: { id?: string, task_range?: [number, number], status: "ok" | "error", message?: string } = await res.json();
        
        if (json.status !== "ok" || !json.id || !json.task_range) {
            alert(`参加リクエストエラー: ${json.message || "不明なエラー"}`);
            nowState.set("wait");
            return;
        }

        const { id, task_range } = json as { id: string, task_range: [number, number] };
        
        // 2. 計算 (本来は非同期で時間のかかる処理)
        nowState.set("calculatoring");
        
        // TODO: ここに円周率計算のロジックを実装する
        // 5分間の待機をシミュレート
        await new Promise(resolve => setTimeout(resolve, 5000)); 
        const result: number = 1; // プレースホルダーの計算結果
        
        // 3. 結果報告
        nowState.set("report_result");
        const reportRes = await fetch("pi-api.sonneko.com/report", {
            method: "POST",
            body: JSON.stringify({ id, result }),
        });
        const reportJson = await reportRes.json();
        
        if (reportJson.status !== "ok") {
            alert("結果の報告中に何らかのエラーが発生しました。");
        }
        
        // 4. 完了
        nowState.set("wait");
        await loadContributers(); // 貢献者リストを更新
        
    } catch (err) {
        console.error(err);
        nowState.set("error");
        setTimeout(() => nowState.set("wait"), 3000); // 3秒後にリセット
    }
}