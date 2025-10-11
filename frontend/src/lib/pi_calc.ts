import { calculate_pi_task } from "pi_calc_core";

function calc_pi(range: [bigint, bigint]) {
    const output = calculate_pi_task(range[0], range[1]);
    return output;
}

self.onmessage = (event) => {
    const range = event.data.task_range;
    self.postMessage(calc_pi(range));
}