import type { HostBridge, LogEntry, LogLevel } from './bridge'

export type { LogEntry, LogLevel }

const LOG_LEVEL_SEVERITY: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 }

type FlushCallback = (entries: LogEntry[]) => void

// Browsers report this when a ResizeObserver callback changes layout; it is harmless and
// is not forwarded (Chromium and Firefox use this text).
const RESIZE_OBSERVER_LOOP = 'ResizeObserver loop completed with undelivered notifications.'

// HostBridge has no sendLogs: each entry goes out as a CommandSystemLog.
export function sendLogs(bridge: HostBridge, entries: LogEntry[]): void {
  entries.forEach((entry) => {
    bridge
      .send({
        __type__: 'CommandSystemLog',
        level: entry.level,
        message: entry.message,
        json_string: JSON.stringify({ level: entry.level, message: entry.message }),
      })
      .catch((error) => console.error('[sendLogs] sending log failed:', error))
  })
}

export interface Logger {
  log(level: LogLevel, message: string, context?: Record<string, unknown>): void
  flush(): void
}

export class WindowLogSource {
  constructor(logger: Logger) {
    const memoryContext = (): Record<string, unknown> => {
      const perf = performance as any
      if (perf?.memory) {
        return {
          jsHeapSizeLimit: perf.memory.jsHeapSizeLimit,
          totalJSHeapSize: perf.memory.totalJSHeapSize,
          usedJSHeapSize: perf.memory.usedJSHeapSize,
        }
      }
      return {}
    }

    window.addEventListener('error', (event) => {
      if (event.message === RESIZE_OBSERVER_LOOP) return
      logger.log('error', event.message, {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error?.toString(),
        ...memoryContext(),
      })
    })

    window.addEventListener('unhandledrejection', (event) => {
      logger.log('error', `Unhandled promise rejection: ${String(event.reason)}`, {
        reason: String(event.reason),
        ...memoryContext(),
      })
    })
  }
}

export class LogForwarder implements Logger {
  private buffer: LogEntry[] = []
  private readonly onFlush: FlushCallback
  private readonly minLevel: LogLevel

  constructor(onFlush: FlushCallback, minLevel: LogLevel = 'info') {
    this.onFlush = onFlush
    this.minLevel = minLevel
  }

  private capture(level: LogLevel, message: string, context?: Record<string, unknown>): void {
    if (LOG_LEVEL_SEVERITY[level] < LOG_LEVEL_SEVERITY[this.minLevel]) return
    const entry: LogEntry = {
      level,
      message,
      context,
      timestamp: new Date().toISOString(),
    }
    this.buffer.push(entry)
    if (LOG_LEVEL_SEVERITY[level] >= LOG_LEVEL_SEVERITY['error']) {
      this.flush()
    }
  }

  log(level: LogLevel, message: string, context?: Record<string, unknown>): void {
    this.capture(level, message, context)
  }

  /**
   * Drains the buffer and delivers all pending entries to the onFlush
   * callback. Error-level entries trigger an automatic flush immediately, so those are
   * never delayed. All other levels rely on the caller.
   */
  flush(): void {
    if (this.buffer.length === 0) return
    const entries = [...this.buffer]
    this.buffer = []
    this.onFlush(entries)
  }
}
