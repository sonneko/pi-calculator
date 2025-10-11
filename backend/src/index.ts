import { Hono } from 'hono'
import { cors } from "hono/cors";

type Contributer = {
  name: string,
  calclated_range: [bigint, bigint],
  time: string,
}

const app = new Hono({

})

app.use(cors({
    origin: 'https://upgraded-waddle-977j4r6x54xxf79wv-3000.app.github.dev'
}));

const welcomeStrings = [
  'Hello Hono!',
  'To learn more about Hono on Vercel, visit https://vercel.com/docs/frameworks/backend/hono'
]

app.get('/', (c) => {
  return c.text(welcomeStrings.join('\n\n'))
})

app.get('/contributers', (c) => {
  const data: Contributer[] = [{
    "name": "sonneko",
    "calclated_range": [1n, 100n],
    "time": "",
  }]
  return c.json(data);
})

export default app

// GET pi-api.sonneko.com/contributers: Contributer[]
// POST pi-api.sonneko.com/join { name: string, time: string }: { id: string, task_range: [number, number], status: "ok"} | { status: "error", message: string }
// POST pi-api.sonneko.com/report { id: string, result: number }: { status: "ok" | "error" }



