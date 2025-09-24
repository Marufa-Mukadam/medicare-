export type IRoomData = {
  appointmentId: number;
  doctorId: number;
  userId: number;
  doctorName: string;
  speciality: string;
  availableFrom: Date;
  availableTo: Date;
};

export interface IChatsContext {
  selectedAppointment: IRoomData | null;
  data: IChatData | null;
  handleClick: (
    appointmentId: number,
    doctorId: number,
    userId: number,
    doctorName: string,
    speciality: string,
    availableFrom: Date,
    availableTo: Date // Optional, in case the name is not provided initially
  ) => void;
}

export interface IChatData {
  data: {
    success: boolean;
    message: string;
    upcomingAppointments: appointmentsBooked[];
    pastAppointments: appointmentsBooked[];
  };
}

export interface MessageType {
  appointmentId: number;
  doctorId: number;
  userId: number;
  message: string;
  time: string;
  role: string;
}

export type appointmentsBooked = {
  appointmentId: number;
  doctorId: number;
  userId: number;
  availableFrom: Date;
  availableTo: Date;
  doctorEmail: string;
  doctorName: string;
  speciality: string;
};
