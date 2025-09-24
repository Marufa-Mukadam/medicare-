export type availableDoctor = {
  id: number;
  name: string;
  specialty: string;
  timeSlots: TimeSlot;
};

export type TimeSlot = {
  id: number;
  availableFrom: string;
  availableTo: string;
  capacity: number;
}[];

export interface CustomChipRef {
  getSelectedIndex: number|null;
}
