function calc_pi(range: [bigint, bigint]) {
    alert("calc_pi called with: " + range);
}

self.onmessage = (event) => {
    const range = event.data.task_range;
    self.postMessage(calc_pi(range));
}