// src/app/api/route.ts
export const dynamic = "force-dynamic";

export async function GET() {
  // Simple health check without database
  return Response.json({ 
    ok: true, 
    message: "TaskFlow API is running",
    timestamp: new Date().toISOString()
  });
}
