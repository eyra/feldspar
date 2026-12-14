import { HostBridge } from "./types/modules";
import ReactEngine from "./visualization/react/engine";
import ReactFactory from "./visualization/react/factory";
import { PageFactory } from "./visualization/react/factories/base";
import CommandRouter from './command_router'
import WorkerProcessingEngine from "./processing/worker_engine";
import { LogForwarder, LogLevel, WindowLogSource, sendLogs } from "./logging";

export default class Assembly {
  processingEngine: WorkerProcessingEngine;
  visualizationEngine: ReactEngine;
  router: CommandRouter
  logForwarder: LogForwarder
  windowLogSource: WindowLogSource

  constructor(worker: Worker, bridge: HostBridge, locale: string = "en", factories: PageFactory[] = [], logLevel: LogLevel = 'warn') {
    const sessionId = String(Date.now())
    const visualizationFactory = new ReactFactory(factories);
    this.visualizationEngine = new ReactEngine(visualizationFactory);
    this.router = new CommandRouter(bridge, this.visualizationEngine)
    this.logForwarder = new LogForwarder((entries) => sendLogs(bridge, entries), logLevel)
    this.windowLogSource = new WindowLogSource(this.logForwarder)
    this.processingEngine = new WorkerProcessingEngine(sessionId, locale, worker, this.router, this.logForwarder)
  }
}
