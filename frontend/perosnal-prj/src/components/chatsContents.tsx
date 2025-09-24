import {
  Avatar,
  Box,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import { SendIcon } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { ChatsContext, SocketContext } from "../context/chatsContent";
import type { appointmentsBooked, MessageType } from "../util/Data Types/chats";
import { getRole } from "../util/auth";
import { useQuery } from "@tanstack/react-query";
import { getUserChats } from "../util/queries/authQueries";
import { formatAmPmWithTime } from "../util/formatDate";

export const ChatsTab = () => {
  const { handleClick, data, selectedAppointment } = useContext(ChatsContext);

  return (
    <>
      <Box
        sx={{
          display: "flex",
          height: "100%",
          flexDirection: "column",
          width: "25%",
        }}
      >
        <Toolbar
          disableGutters
          sx={{ pl: "20px", minHeight: "60px !important" }}
        >
          <Typography
            fontWeight={600}
            fontSize={"16px"}
            variant="h2"
            color="black"
          >
            Your doctors
          </Typography>
        </Toolbar>
        <Divider />
        <List disablePadding sx={{ width: "100%", height: "100%" }}>
          {data &&
            data.data.upcomingAppointments.map((item: appointmentsBooked) => {
              return (
                <>
                  <ListItem
                    disableGutters
                    disablePadding
                    key={item.appointmentId}
                  >
                    <ListItemButton
                      selected={
                        item.appointmentId ===
                        selectedAppointment?.appointmentId
                      }
                      onClick={() => {
                        handleClick(
                          item.appointmentId,
                          item.doctorId,
                          item.userId,
                          item.doctorName,
                          item.speciality,
                          item.availableFrom,
                          item.availableTo
                        );
                      }}
                      sx={{
                        p: "15px",
                        "&.Mui-selected": {
                          backgroundColor: "#DBE9FE", // custom selected bg
                        },
                      }}
                    >
                      <ListItemAvatar sx={{ mr: "6px" }}>
                        <Box
                          sx={{
                            width: "50px",
                            height: "50px",
                            borderRadius: "50%",
                            backgroundColor: "#F3F4F6",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <img
                            src="https://randomuser.me/api/portraits/women/76.jpg"
                            alt="Doctor Avatar"
                            style={{
                              width: "100%",
                              height: "100%",
                              borderRadius: "50%",
                            }}
                          />
                        </Box>
                      </ListItemAvatar>
                      <Box sx={{ display: "flex", flexDirection: "column" }}>
                        <ListItemText
                          primary={
                            <Typography
                              fontSize="17px"
                              fontWeight={600}
                              color="#040404ff"
                            >
                              {item.doctorName}
                            </Typography>
                          }
                          secondary={
                            <Typography
                              fontSize="14px"
                              fontWeight={500}
                              color="#343232ff"
                            >
                              {item.speciality}{" "}
                            </Typography>
                          }
                        />
                      </Box>
                    </ListItemButton>
                  </ListItem>
                </>
              );
            })}
          {data &&
            data.data.pastAppointments.map((item: appointmentsBooked) => {
              return (
                <>
                  <ListItem disableGutters disablePadding>
                    <ListItemButton
                      selected={
                        item.appointmentId ===
                        selectedAppointment?.appointmentId
                      }
                      onClick={() => {
                        handleClick(
                          item.appointmentId,
                          item.doctorId,
                          item.userId,
                          item.doctorName,
                          item.speciality,
                          item.availableFrom,
                          item.availableTo
                        );
                      }}
                      sx={{
                        p: "15px",
                        "&.Mui-selected": {
                          backgroundColor: "#DBE9FE", // custom selected bg
                        },
                      }}
                    >
                      <ListItemAvatar sx={{ mr: "6px" }}>
                        <Box
                          sx={{
                            width: "50px",
                            height: "50px",
                            borderRadius: "50%",
                            backgroundColor: "#F3F4F6",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <img
                            src="https://randomuser.me/api/portraits/women/76.jpg"
                            alt="Doctor Avatar"
                            style={{
                              width: "100%",
                              height: "100%",
                              borderRadius: "50%",
                            }}
                          />
                        </Box>
                      </ListItemAvatar>
                      <Box sx={{ display: "flex", flexDirection: "column" }}>
                        <ListItemText
                          primary={
                            <Typography
                              fontSize="17px"
                              fontWeight={600}
                              color="#040404ff"
                            >
                              {item.doctorName}
                            </Typography>
                          }
                          secondary={
                            <Typography
                              fontSize="14px"
                              fontWeight={500}
                              color="#343232ff"
                            >
                              {item.speciality}
                            </Typography>
                          }
                        />
                      </Box>
                    </ListItemButton>
                  </ListItem>
                </>
              );
            })}
        </List>
      </Box>
    </>
  );
};

export const ChatsContent = () => {
  const chatRef = useRef<HTMLInputElement>(null);
  const [messageList, setMessageList] = useState<MessageType[]>([]);
  const [chatClosed, setIsChatClosed] = useState(false);
  const { selectedAppointment } = useContext(ChatsContext);
  const socket = useContext(SocketContext);
  useEffect(() => {
    setMessageList([]);
    const now = Date.now();
    if (selectedAppointment) {
      const fifteenMinutesBefore =
        new Date(selectedAppointment.availableFrom).getTime() - 15 * 60 * 1000;

      const chatClosed =
        now < fifteenMinutesBefore ||
        now > new Date(selectedAppointment.availableTo).getTime();
      setIsChatClosed(chatClosed);
    }
  }, [selectedAppointment?.appointmentId]);

  useEffect(() => {
    if (!socket) return;
    console.log("in socket effect");
    const handleReceive = (receivedData: any) => {
      console.log("received message", receivedData);
      setMessageList((prev) => [...prev, { ...receivedData }]);
    };

    socket.on("receive_message", handleReceive);
  }, [socket]);

  const { data } = useQuery({
    queryKey: ["getChat", getRole(), selectedAppointment?.appointmentId],
    queryFn: () => getUserChats(selectedAppointment!.appointmentId),
    enabled: getRole() === "user" && !!selectedAppointment?.appointmentId,
    refetchOnWindowFocus: false,
  });

  // When data changes, update message list
  useEffect(() => {
    if (data?.chats) {
      setMessageList(data.chats);
    }
  }, [data]);

  const sendChat = () => {
    if (chatRef?.current?.value && selectedAppointment) {
      const now = new Date();
      const messageData = {
        doctorId: selectedAppointment.doctorId,
        userId: selectedAppointment.userId,
        appointmentId: selectedAppointment.appointmentId,
        message: chatRef.current.value,
        time: `${now.getHours().toString().padStart(2, "0")}:${now
          .getMinutes()
          .toString()
          .padStart(2, "0")}`,
        role: getRole(),
      };
      chatRef.current.value = "";

      socket?.emit("send_message", messageData);
      setMessageList((prev) => [...prev, messageData]);
    }
  };

  return (
    <>
      <Box
        sx={{
          display: "flex",
          height: "100%",
          flexDirection: "column",
          width: "75%",
        }}
      >
        <Toolbar
          disableGutters
          sx={{
            pl: "20px",
            pr: 2,
            minHeight: "60px !important",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", p: "17px 0px" }}>
            <Avatar
              alt="Dr. Sarah Johnson"
              src="https://randomuser.me/api/portraits/women/76.jpg" // Replace with your image path or leave blank for initials
              sx={{ width: 40, height: 40, mr: 2 }}
            />
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <Typography fontSize="17px" fontWeight={600} color="#040404ff">
                {selectedAppointment?.doctorName || "Dr."}
              </Typography>
              <Typography fontSize="14px" fontWeight={500} color="#343232ff">
                {selectedAppointment?.speciality}
              </Typography>
            </Box>
          </Box>
        </Toolbar>
        <Divider />

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            maxHeight: "83%",
            minHeight: "83%",
          }}
        >
          {messageList.map((item, index) => {
            return (
              //box 1 here -> how is the width calculated for this box
              <Box
                key={index}
                sx={{
                  display: "inline-flex",
                  alignSelf:
                    getRole() === item.role ? "flex-end" : "flex-start",
                  maxWidth: "70%",

                  borderTopLeftRadius: "8px",
                  borderBottomLeftRadius:
                    getRole() === item.role ? "8px" : "0px",
                  borderTopRightRadius: "8px",
                  borderBottomRightRadius:
                    getRole() === item.role ? "0px" : "8px",
                  m: "10px",
                  backgroundColor:
                    getRole() === item.role ? "#2463EB" : "#F3F4F6",
                  px: "7px",
                  py: "3px",
                  color: getRole() === item.role ? "#ffffffff" : "#000000ff",
                  fontSize: "16px",
                }}
              >
                <Box>
                  <Box>{item.message}</Box>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-end",
                      fontSize: "12px",
                      p: "0px",
                      color: getRole() === item.role ? "#ffffffff" : "#6A7280",
                    }}
                  >
                    {formatAmPmWithTime(item.time)}
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>

        <Box
          sx={{
            display: "flex",
            height: "calc(100%  - 60px)",
            flexDirection: "column",
            width: "100%",
          }}
        >
          <Divider sx={{ mt: "auto", mb: "8px" }} />
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            <TextField
              inputRef={chatRef}
              disabled={chatClosed}
              placeholder={
                chatClosed
                  ? "Chats are enabled only during appointment time"
                  : "Type your message"
              }
              size="small"
              variant="outlined"
              sx={{
                width: "92%",

                ml: "2%",
                mb: "1%",
                fontSize: "8px",

                "& .MuiOutlinedInput-root": {
                  "& fieldset": {
                    border: "none", // Hide border by default
                  },
                  "&:hover fieldset": {
                    border: "none", // No border on hover either
                  },
                  "&.Mui-focused fieldset": {
                    border: "1px solid #1976d2", // Show border on focus
                  },
                },
              }}
            />{" "}
            <Box
              sx={{
                height: "70%",
                width: "3.5%",
                borderRadius: "50%",
                backgroundColor: "#2463EB",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                mb: "1%",
              }}
            >
              <SendIcon
                onClick={chatClosed ? undefined : sendChat}
                size={22}
                style={{
                  cursor: chatClosed ? "not-allowed" : "pointer",
                  color: "#FFFFFF",
                }}
              />
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
};
