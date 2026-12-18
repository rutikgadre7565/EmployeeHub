import { EventEmitter } from 'node:events';

class EmployeeHubEventBus extends EventEmitter {}

export const eventBus = new EmployeeHubEventBus();
