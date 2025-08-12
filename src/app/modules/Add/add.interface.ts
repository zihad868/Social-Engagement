export interface IAdd {
  type: string;
  description: string;
  image?: string | null;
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
