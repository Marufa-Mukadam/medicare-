export interface ISignupDataUser {
  role: "U1";
  email: string;
  pass: string;
  name: string;
}

export type ISignupData = ISignupDataUser | IDrSignupData;

export interface IDrSignupData {
  role: "D2";
  email: string;
  pass: string;
  name: string;
  speciality: string;
  availability: [
    {
      availableFrom: Date;
      availableTo: Date;
      capacity: number;
    }
  ];
}

export interface ILoginData {
  email: string;
  password: string;
}

export enum role {
  U1 = "U1",
  D2 = "D2",
}



export type IAvailability = {
  availableFrom: Date;
  availableTo: Date;
  capacity: number;
}[];

export type ExpiresIn = `${number}${"s" | "m" | "h" | "d" | "y"}` | number;
