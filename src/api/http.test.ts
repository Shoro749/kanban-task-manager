import { afterEach, describe, expect, it, vi } from 'vitest'
import { requestJson } from './http'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('requestJson', () => {
  it('passes AbortSignal through to fetch', async () => {
    const controller = new AbortController()
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(requestJson('/api/tasks', undefined, controller.signal)).resolves.toEqual({
      ok: true,
    })
    expect(fetchMock).toHaveBeenCalledWith('/api/tasks', { signal: controller.signal })
  })

  it('preserves abort errors and reports HTTP status errors', async () => {
    const controller = new AbortController()
    controller.abort()
    const abortError = new DOMException('Aborted', 'AbortError')
    const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(abortError)
    vi.stubGlobal('fetch', fetchMock)

    await expect(requestJson('/api/tasks', undefined, controller.signal)).rejects.toBe(abortError)

    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ message: 'Not found' }), { status: 404 }),
    )
    await expect(requestJson('/api/tasks')).rejects.toMatchObject({
      message: 'Not found',
      status: 404,
    })
  })
})
