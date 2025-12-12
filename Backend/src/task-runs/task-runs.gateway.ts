import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*', // cho nhanh, sau muốn thì fix domain FE lại
  },
})
export class TaskRunsGateway {
  @WebSocketServer()
  server: Server;

  // Broadcast khi 1 run được cập nhật
  emitRunUpdated(run: any) {
    this.server.emit('task_run_updated', {
      id: Number(run.id),
      task_id: Number(run.task_id),
      status: run.status,
      started_at: run.started_at,
      finished_at: run.finished_at,
      duration_ms: run.duration_ms,
      error_message: run.error_message,
    });
  }
}
