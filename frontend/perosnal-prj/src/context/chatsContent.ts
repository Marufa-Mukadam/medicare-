// socket.js
import { createContext } from "react";
import { io, Socket } from "socket.io-client";
import type { IChatsContext } from "../util/Data Types/chats";

export const socket = io("http://localhost:3000");
export const SocketContext = createContext<Socket | null>(null);

export const ChatsContext = createContext<IChatsContext>({
  handleClick: () => {},
  data: null,
  selectedAppointment: null,
});
