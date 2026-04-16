export interface ProcessRequest {
  message: string;
}

export interface ProcessResponse {
  success: boolean;
  plan_summary: string;
  task_results: import("./task.types").TaskResult[];
  final_message: string;
}