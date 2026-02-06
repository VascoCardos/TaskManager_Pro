export interface Task {
  id: any;
  title: string;
  description: string;
  status: number;
  userId: string;
  user?: {
    email: string;
  };
}