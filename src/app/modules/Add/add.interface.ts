export interface IAdd {
  category: string;
  description: string;
  content: string;
  location: string[];
  website?: string | null;
  cta?: string | null;
  appShare: number;
  mediaShare: number;
  checkInLocation: number;
  storePurchase: number;
  budget: number;
  startDate: Date;
  endDate: Date;
  age: string;
}
