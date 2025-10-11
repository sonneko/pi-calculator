<script lang="ts">
    import { onMount } from "svelte";
    import { nowState, contributers, loadContributers, joinContribute } from "./lib/store";

    onMount(loadContributers);

    // join関数をシンプルにし、ストアのロジックを呼び出すだけにする
    const handleJoin = () => {
        const nameInputEle = document.getElementById("input-name") as HTMLInputElement;
        if (nameInputEle) {
            joinContribute(nameInputEle);
        }
    };
</script>

<main>
    <h1>円周率計算機 --<i>PI_CALCULATOR</i>--</h1>
    <p class="description">
        あなたの<b>今持っているこのスマホ</b
        >を使ってAoristosによる円周率の計算に貢献しましょう！！
    </p>
    <div class="button-container">
        <a href="#join" class="button">円周率計算に貢献する</a>
        <a href="#contributers" class="button">貢献者リストを見る</a>
        <a href="#about" class="button">仕組みを知る</a>
    </div>
    <div id="join">
        <div class="name-input">
            <input type="text" required disabled={$nowState !== "wait"} />
            <span class="highlight"></span>
            <span class="bar"></span>
            <label for="">Your Name or Nickname</label>
        </div>
        <button on:click={handleJoin} disabled={$nowState !== "wait"}>参加する</button>
    </div>
    <div>
        {#if $nowState === "calculatoring"}
            <p>計算中...(5分ほどこのまま放置してください)</p>
        {:else if $nowState === "report_result"}
            <p>結果を報告しています...</p>
        {:else if $nowState === "request_task"}
            <p>貢献をリクエストしました...</p>
        {:else if $nowState === "wait"}
            <p></p>
        {:else if $nowState === "error"}
            <p>何らかのエラーが発生しました</p>
        {/if}
    </div>
    <div id="contributers">
        {#if $contributers !== null && $contributers !== "error"}
            <table>
                <caption>貢献者リスト</caption>
                <thead>
                    <tr>
                        <th>ニックネーム</th>
                        <th>計算した桁数</th>
                        <th>時刻</th>
                    </tr>
                </thead>
                <tbody>
                    {#each $contributers as contributer}
                        <tr>
                            <th>{contributer.name}</th>
                            <th>{contributer.calclated_range}</th>
                            <th>{contributer.time}</th>
                        </tr>
                    {/each}
                </tbody>
            </table>
        {:else if $contributers === "error"}
            <p style="color: red;">Something go wrong. try again.</p>
        {:else}
            <p>Now Loading...</p>
        {/if}
    </div>
</main>

<footer>
    &copy <code>Aoristos Developer Sonneko</code>
</footer>
