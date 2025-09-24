export interface IReportStatus {
  id: number;
  status: "pending" | "reviewed";
  doctorI: number;
  reportId: 13;
  doctor: {
    name: string;
    speciality: {
        tags:string
    };
  };
}
