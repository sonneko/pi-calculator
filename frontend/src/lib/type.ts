import { z } from "zod";

export const BACKEND_URL = "https://upgraded-waddle-977j4r6x54xxf79wv-3000.app.github.dev";

export type AppState = "calculatoring" | "wait" | "request_task" | "report_result" | "error";

export const contributerSchema = z.object({
    name: z.string(),
    calclated_range: z.tuple([z.bigint(), z.bigint()]),
    time: z.date(),
});
export type Contributer = z.infer<typeof contributerSchema>;

// GET ~/contributers: Contributer[]
export const contributersEndpointResSchema = z.array(contributerSchema);
export type ContributersEndpointRes = z.infer<typeof contributerSchema>;

// POST ~/join { name: string, time: string }: {id: string, task_range: [bigint, bigint], status: "ok"} | { message: string, status: "error" }
export const joinEndpointResSchema = z.union([
    z.object({
        id: z.string(),
        task_range: z.tuple([z.bigint(), z.bigint()]),
        status: z.literal(["ok"]),
    }),
    z.object({
        message: z.string(),
        status: z.literal(["error"]),
    }),
])
export type JoinEndPointRes = z.infer<typeof joinEndpointResSchema>;

// POST ~/report { id: string, result: bigint }: { status: "ok" | "error" }
export const reportEndpointResSchema = z.object({
    status: z.literal(["error", "ok"]),
});
export type ReportEndpointRes = z.infer<typeof reportEndpointResSchema>;
