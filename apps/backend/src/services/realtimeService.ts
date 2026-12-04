import { getIO } from '../socket.js';
import { logger } from '../utils/logger.js';

export const emitAdminUpdate = (type: string, message?: string, payload?: any) => {
  try {
    const io = getIO();
    io.emit('adminUpdate', { type, message, payload });
  } catch (err) {
    logger.error({ err }, `Failed to emit adminUpdate via socket: ${type}`);
  }
};
