export type Wish = {
  id: string;
  destination: string;
  date?: string;
  budget?: number;
  notes?: string;
  userId?: string | null;
};

export type User = {
  id: string;
  name: string;
  email: string;
};