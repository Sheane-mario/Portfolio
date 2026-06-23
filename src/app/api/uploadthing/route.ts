import { createRouteHandler } from "uploadthing/next";

import { appFileRouter } from "@/app/api/uploadthing/core";
import { getServerEnvironment } from "@/lib/env";

export const runtime = "nodejs";

const environment = getServerEnvironment();
const uploadHandlers = environment.UPLOADS_ENABLED
  ? createRouteHandler({
      router: appFileRouter,
      config: {
        token: environment.UPLOADTHING_TOKEN,
        callbackUrl: new URL(
          "/api/uploadthing",
          environment.CANONICAL_URL,
        ).toString(),
      },
    })
  : null;

function uploadsDisabled() {
  return Response.json({ error: "Image uploads are disabled." }, { status: 503 });
}

export const GET = uploadHandlers?.GET ?? uploadsDisabled;
export const POST = uploadHandlers?.POST ?? uploadsDisabled;
