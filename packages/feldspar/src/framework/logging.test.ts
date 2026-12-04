import type { CommandSystem } from './types/commands'
import { LogLevel, Logger, WindowLogSource, sendLogs } from './logging'

describe('WindowLogSource', () => {
  const logged: { level: LogLevel, message: string }[] = []
  const logger: Logger = { log: (level, message) => { logged.push({ level, message }) }, flush: () => {} }
  const windowTarget = new EventTarget()

  beforeAll(() => {
    ;(globalThis as any).window = windowTarget
    new WindowLogSource(logger)
  })
  afterAll(() => { delete (globalThis as any).window })
  beforeEach(() => { logged.length = 0 })

  const windowError = (message: string): void => {
    windowTarget.dispatchEvent(Object.assign(new Event('error'), { message }))
  }

  it('does not forward the harmless ResizeObserver loop notification', () => {
    windowError('ResizeObserver loop completed with undelivered notifications.')
    expect(logged).toEqual([])
  })

  it('forwards every other window error as error', () => {
    windowError('Uncaught TypeError: x is undefined')
    windowError('ResizeObserver loop completed with undelivered notifications. And more')
    expect(logged).toEqual([
      { level: 'error', message: 'Uncaught TypeError: x is undefined' },
      { level: 'error', message: 'ResizeObserver loop completed with undelivered notifications. And more' },
    ])
  })
})

describe('sendLogs', () => {
  const entry = { level: 'warn' as const, message: 'm', timestamp: '2026-12-04T10:00:00.000Z' }

  it('sends each entry as a CommandSystemLog', () => {
    const sent: CommandSystem[] = []
    sendLogs({ send: async (command) => { sent.push(command); return undefined } }, [entry, { ...entry, level: 'error', message: 'n' }])
    expect(sent).toEqual([
      { __type__: 'CommandSystemLog', level: 'warn', message: 'm', json_string: '{"level":"warn","message":"m"}' },
      { __type__: 'CommandSystemLog', level: 'error', message: 'n', json_string: '{"level":"error","message":"n"}' },
    ])
  })

  it('does not let a rejected send go unhandled', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {})
    sendLogs({ send: async () => { throw new Error('boom') } }, [entry])
    await new Promise((resolve) => setImmediate(resolve))
    expect(error).toHaveBeenCalledTimes(1)
    error.mockRestore()
  })
})
