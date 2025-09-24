import { Box, Divider } from "@mui/material";
import { ChatsContent, ChatsTab } from "../components/chatsContents";
import { useEffect, useState } from "react";
import { ChatsContext, SocketContext, socket } from "../context/chatsContent";
import { getAppointments } from "../util/queries/authQueries";
import { useQuery } from "@tanstack/react-query";
import type { IRoomData } from "../util/Data Types/chats";

export const Chats = () => {
  const [selectedAppointment, setSelectedAppointment] =
    useState<IRoomData | null>(null);

  const { data } = useQuery({
    queryKey: ["getSlot"],
    queryFn: getAppointments,
    staleTime: 5000,
  });

  useEffect(() => {
    if (
      data?.data?.upcomingAppointments.length > 0 ||
      data?.data?.pastAppointments.length > 0
    ) {
      const initialAppointment =
        data.data.upcomingAppointments[0] ?? data.data.pastAppointments[0];

      setSelectedAppointment({
        appointmentId: initialAppointment.appointmentId,
        doctorId: initialAppointment.doctorId,
        userId: initialAppointment.userId,
        doctorName: initialAppointment.doctorName,
        speciality: initialAppointment.speciality,
        availableFrom: initialAppointment.availableFrom,
        availableTo: initialAppointment.availableTo,
      });

      socket.emit("join_room", {
        appointmentId: initialAppointment.appointmentId,
        doctorId: initialAppointment.doctorId,
        userId: initialAppointment.userId,
      });
    }
  }, [data]);

  const handleClick = (
    appointmentId: number,
    doctorId: number,
    userId: number,

    doctorName: string,
    speciality: string,
    availableFrom: Date,
    availableTo: Date
  ) => {
    setSelectedAppointment({
      appointmentId,
      doctorId,
      userId,
      doctorName,
      speciality,
      availableFrom,
      availableTo,
    });
    socket.emit("join_room", {
      appointmentId,
      doctorId,
      userId,
    });
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        height: "100%",
      }}
    >
      <Box
        sx={{
          display: "flex",
          width: "100%",
          maxHeight: "90%",
          minHeight: "700px",
          backgroundColor: "#ffffff",
          boxShadow: "0px 3px 8px rgba(0, 0, 0, 0.08)",
          borderRadius: "10px",
        }}
      >
        <SocketContext.Provider value={socket}>
          <ChatsContext.Provider
            value={{ handleClick, data, selectedAppointment }}
          >
            <ChatsTab />
            <Divider orientation="vertical" variant="middle" flexItem />
            <ChatsContent />
          </ChatsContext.Provider>
        </SocketContext.Provider>
      </Box>
    </Box>
  );
};
