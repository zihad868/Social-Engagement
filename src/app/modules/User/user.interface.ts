export interface IUserUpdate {
  name?: string;
  image?: string;
  contactNumber?: string;
  address?: string;
  location?: string[];
  interests?: string;
  dateOfBirth?: string;
  gender?: string;
  profileCompleted?: boolean;
}

export interface ICryptoWalletInput {
  userId: string;
  walletType: string;
  walletAddress: string;
}
