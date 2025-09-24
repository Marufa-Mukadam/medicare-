import { Box } from "@mui/material";
import {
  AppointmentDetails,
  AppointmentSearchTab,
  AvailableDoctors,
} from "../components/bookAppointment";
import { useQuery } from "@tanstack/react-query";
import { getAvailableDrAppointmentsSlots } from "../util/queries/authQueries";
import { useRef, useState } from "react";
import type { TimeSlot } from "../util/Data Types/appointment";

export const BookAppointment = () => {
  const searchDoctor = useRef<HTMLInputElement>(null);
  const [speciality, setSpeciality] = useState<string>();
  const [doctor, setDoctor] = useState<string>();
  const [selectedDoctor, setSelectedDoctor] = useState<TimeSlot | undefined>();
  const handleSpeciality = (specialityInput?: string) => {
    setSpeciality(specialityInput);
  };
  const handleDoctor = () => {
    setDoctor(searchDoctor?.current?.value);
  };
  const handleSelectedDoctor = (timeSlots: TimeSlot | undefined) => {
    setSelectedDoctor(timeSlots);
  };
  const { data } = useQuery({
    queryKey: ["doctorsAvailability", doctor, speciality],
    queryFn: () =>
      getAvailableDrAppointmentsSlots({ name: doctor, cardiology: speciality }),
  });
  
  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",

          gap: 3,
          flex: 2,
        }}
      >
        <AppointmentSearchTab
          ref={searchDoctor}
          handleSpeciality={handleSpeciality}
          handleDoctor={handleDoctor}
        />
        {data && (
          <AvailableDoctors
            data={data}
            handleSelectedDoctor={handleSelectedDoctor}
          />
        )}
      </Box>
      <AppointmentDetails selectedDoctorSlot={selectedDoctor} />
    </>
  );
};
