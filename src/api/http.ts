export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export async function requestJson(url: string, init?: RequestInit): Promise<unknown> {
  let response: Response

  try {
    response = await fetch(url, init)
  } catch {
    throw new Error('Unable to reach the API. Check your internet connection and try again.')
  }

  const payload: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.message === 'string'
        ? payload.message
        : `The API request failed with status ${response.status}.`
    throw new Error(message)
  }

  return payload
}
