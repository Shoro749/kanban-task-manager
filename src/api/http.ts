export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function requestJson(
  url: string,
  init?: RequestInit,
  signal?: AbortSignal,
): Promise<unknown> {
  let response: Response

  try {
    response = await fetch(url, signal ? { ...init, signal } : init)
  } catch (error) {
    if ((signal ?? init?.signal)?.aborted) throw error
    throw new Error('Unable to reach the API. Check your internet connection and try again.', {
      cause: error,
    })
  }

  const payload: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.message === 'string'
        ? payload.message
        : `The API request failed with status ${response.status}.`
    throw new ApiError(message, response.status)
  }

  return payload
}
