export interface IAdd {
  category: string;
  description: string;
  content: string;
  location: string[];
  website?: string | null;
  cta?: string | null;
  friendShare: number;
  socialShare: number;
  checkLocation: number;
  storePurchase: number;
  budget: number;
  startDate: Date;
  endDate: Date;
  age: string;
}
