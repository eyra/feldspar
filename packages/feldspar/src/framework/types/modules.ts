import { Command, Response } from './commands'

export type { HostBridge } from '../bridge'

export interface CommandHandler {
  onCommand: (command: Command) => Promise<Response>
}
