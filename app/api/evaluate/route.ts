import { NextRequest } from "next/server";
import { z } from "zod";
import { evaluateLOCO } from "@/lib/model";
import { Config, Row } from "@/lib/types";

export const runtime = 'nodejs';

const BodySchema = z.object({
  data: z.array(z.record(z.string(), z.string())),
  config: z.object({
    userCol: z.string(),
    itemCol: z.string(),
    ratingCol: z.string(),
    positiveThreshold: z.number().min(0),
    topK: z.number().min(1).max(100).default(10)
  })
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const { data, config } = BodySchema.parse(raw);
    const { metrics } = evaluateLOCO(data as Row[], config as Config);
    return Response.json({ metrics });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || 'bad_request' }), { status: 400 });
  }
}
