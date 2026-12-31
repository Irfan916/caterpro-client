import { getAuth, isTopologyError, resetAuth } from "@/lib/auth";

// Retry once with a fresh Mongo client if the cached topology died
// (Atlas primary election): sign-in must self-heal inside the same
// request instead of returning 500 until the next redeploy. Better
// Auth turns DB failures into a 500 response rather than throwing,
// so a 5xx is retried too.
async function handler(request: Request): Promise<Response> {
  const retry = request.clone();
  try {
    const response = await getAuth().handler(request);
    if (response.status < 500) return response;
    console.error(`Auth handler returned ${response.status}, rebuilding Mongo client and retrying`);
  } catch (error) {
    if (!isTopologyError(error)) throw error;
    console.error("Auth handler topology error, rebuilding client:", error);
  }
  resetAuth();
  return getAuth().handler(retry);
}

export const GET = handler;
export const POST = handler;
