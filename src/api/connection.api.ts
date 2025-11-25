import { http } from "./http";
import type { Connection } from "../types/Connection";

export async function getMyConnections(): Promise<Connection[]> {
  const { data } = await http.get<Connection[]>("/Connection/me");
  return data;
}

export async function getPendingRequests(): Promise<Connection[]> {
  const { data } = await http.get<Connection[]>("/Connection/pending/received");
  return data;
}

export async function getSentRequests(): Promise<Connection[]> {
  const { data } = await http.get<Connection[]>("/Connection/pending/sent");
  return data;
}

export async function getAcceptedConnections(): Promise<Connection[]> {
  const { data } = await http.get<Connection[]>("/Connection/accepted");
  return data;
}

export async function sendConnectionRequest(receiverId: string): Promise<Connection> {
  const { data } = await http.post<Connection>(`/Connection/send/${receiverId}`);
  return data;
}

export async function respondToRequest(id: string, accept: boolean): Promise<Connection> {
  const { data } = await http.put<Connection>(`/Connection/respond/${id}?accept=${accept}`);
  return data;
}

export async function removeConnection(id: string): Promise<void> {
  await http.delete(`/Connection/${id}`);
}

export async function getConnectionStatus(otherUserId: string): Promise<any> {
  const { data } = await http.get(`/Connection/status/${otherUserId}`);
  return data;
}
