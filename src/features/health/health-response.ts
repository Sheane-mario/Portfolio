type DatabaseProbe = () => Promise<unknown>;

const responseHeaders = {
  "Cache-Control": "no-store",
} as const;

export async function createHealthResponse(checkDatabase: DatabaseProbe) {
  try {
    await checkDatabase();

    return Response.json(
      { status: "ok" },
      { status: 200, headers: responseHeaders },
    );
  } catch {
    return Response.json(
      { status: "unavailable" },
      { status: 503, headers: responseHeaders },
    );
  }
}
