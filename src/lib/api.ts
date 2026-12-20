
export async function api<T = Record<string, unknown>>(
  path: string,
  {
    method = "GET",
    body,
    file,
  }: {
    method?: string;
    body?: unknown;
    file?: FormData;
  } = {},
): Promise<T> {
  const headers: HeadersInit = {};
  let payload: BodyInit | undefined;

  if (file) {
    payload = file;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let res: Response;

  try {
    res = await fetch(path, {
      method,
      headers,
      body: payload,
      credentials: "same-origin",
    });
  } catch {
    throw new Error("Unable to connect to the server. Please try again.");
  }

  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
  } & T;

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  return data;
}
