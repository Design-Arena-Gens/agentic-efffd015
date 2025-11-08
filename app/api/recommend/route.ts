import { NextRequest } from "next/server";
import { z } from "zod";
import { recommend } from "@/lib/model";
import { Config, ContextMap, Row } from "@/lib/types";

export const runtime = 'nodejs';

const BodySchema = z.object({
  data: z.array(z.record(z.string(), z.string())),
  config: z.object({
    userCol: z.string(),
    itemCol: z.string(),
    ratingCol: z.string(),
    positiveThreshold: z.number().min(0)
  }),
  query: z.object({
    userId: z.string(),
    context: z.record(z.string(), z.string()).default({}),
    topK: z.number().min(1).max(100).default(10)
  })
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const { data, config, query } = BodySchema.parse(raw);

    const recs = recommend(data as Row[], config as Config, query.userId, query.context as ContextMap, query.topK);
    return Response.json({ recommendations: recs });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || 'bad_request' }), { status: 400 });
  }
}
