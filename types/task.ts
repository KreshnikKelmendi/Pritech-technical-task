export type Task = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  fromApi?: boolean;
  apiId?: number;
  userId?: number;
};

export type ApiTodo = {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
};

export type ApiUser = {
  id: number;
  name: string;
  email: string;
  phone: string;
  website: string;
  company: { name: string };
};
