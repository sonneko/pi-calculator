<script lang="ts">
    import { onMount } from "svelte";
    import { escape_html } from "./lib/ulit";
    import Worker from "./lib/pi_calc?worker";
    
    const BACKEND_URL = "https://upgraded-waddle-977j4r6x54xxf79wv-3000.app.github.dev";

    type Contributer = {
        name: string;
        calclated_range: [bigint, bigint];
        time: string;
    };

    type State = "calculatoring" | "wait" | "request_task" | "report_result" | "error";

    let contributers: Contributer[] | null | "error" = null;
    let nowState: State = "wait";

    onMount(async () => {
        window.addEventListener("error", (e) => {
            alert(e);
        })
        try {
            const fetched = await fetch(BACKEND_URL + "/contributers");
            contributers = (await fetched.json()) as Contributer[];
        } catch (err) {
            contributers = "error";
            alert(JSON.stringify(err))
        } finally {
            alert()
        }
    });

    const join = () => {
        // nowState = "request_task";
        const nameInputEle = document.getElementById(
            "input-name",
        ) as HTMLInputElement;
        const name = escape_html(nameInputEle.value);
        nowState = "calculatoring"
        if (name.length <= 10 && name.length >= 5) {
            const time = new Date().toLocaleTimeString("ja-JP", {
                timeZone: "Asia/Tokyo",
            });
            nowState = "request_task"
            fetch(BACKEND_URL + "/join", {
                method: "POST",
                body: JSON.stringify({
                    name,
                    time,
                }),
            })
                .then((res) => res.json())
                .then((json) => {
                    const {
                        task_range,
                        id,
                    }: { task_range: [number, number]; id: string } =
                        json.task_range;
                    nowState = "calculatoring";
                    const worker = new Worker();
                    worker.postMessage({task_range});
                    worker.onmessage = (event) => {
                        alert(event.data);
                    }
                    () => {
                        const result: number = 1;
                        nowState = "report_result";
                        fetch(BACKEND_URL + "/report", {
                            method: "POST",
                            body: JSON.stringify({
                                id,
                                result,
                            }),
                        })
                            .then((res) => res.json())
                            .then((json) => {
                                const { status } = json;
                                if (status !== "ok") {
                                    alert("結果の報告中に何らかのエラーが発生しました。")
                                }
                                nowState = "wait";
                            });
                    };
                })
                .catch(() => {
                    nowState = "error";
                    setTimeout(() => {
                        nowState = "wait";
                    }, 10)
                });
        } else if (name.length > 10) {
            alert("名前の長さが長すぎます。");
            nowState = "wait";
        } else if (name.length < 5 && name.length !== 0) {
            alert("名前の長さが短すぎます。");
            nowState = "wait";
        } else if (name.length === 0) {
            alert("名前を入力してください。");
            nowState = "wait";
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
            <input type="text" required disabled={nowState !== "wait"} />
            <span class="highlight"></span>
            <span class="bar"></span>
            <label for="">Your Name or Nickname</label>
        </div>
        <button on:click={join} disabled={nowState !== "wait"}>参加する</button>
    </div>
    <div>
        {#if nowState === "calculatoring"}
            <p>計算中...(5分ほどこのまま放置してください)</p>
        {:else if nowState === "report_result"}
            <p>結果を報告しています...</p>
        {:else if nowState === "request_task"}
            <p>貢献をリクエストしました...</p>
        {:else if nowState === "wait"}
            <p></p>
        {:else if nowState === "error"}
            <p>何らかのエラーが発生しました</p>
        {/if}
    </div>
    <div id="contributers">
        {#if contributers !== null && contributers !== "error"}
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
                    {#each contributers as contributer}
                        <tr>
                            <th>{contributer.name}</th>
                            <th>{contributer.calclated_range}</th>
                            <th>{contributer.time}</th>
                        </tr>
                    {/each}
                </tbody>
            </table>
        {:else if contributers === "error"}
            <p style="color: red;">Something go wrong. try again.</p>
        {:else}
            <p>Now Loading...</p>
        {/if}
    </div>
</main>

<footer>
    &copy <code>Aoristos Developer Sonneko</code>
</footer>

<style>
    main {
        text-align: center;
    }
    .description {
        font-size: 1.4rem;
    }
    .button-container {
        text-align: center;
    }
    .button {
        font-size: 2rem;
        margin: 20px 3rem;
    }
    #join {
        margin-top: 5rem;
        display: flex;
        max-width: 980px;
        justify-content: space-around;
        align-items: first baseline;
    }
    #contributers {
        margin-top: 5rem;
    }

    .name-input {
        position: relative;
    }

    input {
        font-size: 18px;
        padding: 10px 10px 10px 5px;
        display: block;
        width: 300px;
        border: none;
        border-bottom: 1px solid #757575;
    }
    input:focus {
        outline: none;
    }

    label {
        color: #999;
        font-size: 18px;
        font-weight: normal;
        position: absolute;
        pointer-events: none;
        left: 5px;
        top: 10px;
        transition: 0.2s ease all;
        -moz-transition: 0.2s ease all;
        -webkit-transition: 0.2s ease all;
    }

    /* active state */
    input:focus ~ label,
    input:valid ~ label {
        top: -20px;
        font-size: 14px;
        color: #5264ae;
    }

    /* BOTTOM BARS ================================= */
    .bar {
        position: relative;
        display: block;
        width: 300px;
    }
    .bar:before,
    .bar:after {
        content: "";
        height: 2px;
        width: 0;
        bottom: 1px;
        position: absolute;
        background: #5264ae;
        transition: 0.2s ease all;
        -moz-transition: 0.2s ease all;
        -webkit-transition: 0.2s ease all;
    }
    .bar:before {
        left: 50%;
    }
    .bar:after {
        right: 50%;
    }

    /* active state */
    input:focus ~ .bar:before,
    input:focus ~ .bar:after {
        width: 50%;
    }

    /* HIGHLIGHTER ================================== */
    .highlight {
        position: absolute;
        height: 60%;
        width: 100px;
        top: 25%;
        left: 0;
        pointer-events: none;
        opacity: 0.5;
    }

    /* active state */
    input:focus ~ .highlight {
        -webkit-animation: inputHighlighter 0.3s ease;
        -moz-animation: inputHighlighter 0.3s ease;
        animation: inputHighlighter 0.3s ease;
    }

    @-webkit-keyframes inputHighlighter {
        from {
            background: #5264ae;
        }
        to {
            width: 0;
            background: transparent;
        }
    }
    @-moz-keyframes inputHighlighter {
        from {
            background: #5264ae;
        }
        to {
            width: 0;
            background: transparent;
        }
    }
    @keyframes inputHighlighter {
        from {
            background: #5264ae;
        }
        to {
            width: 0;
            background: transparent;
        }
    }
</style>
