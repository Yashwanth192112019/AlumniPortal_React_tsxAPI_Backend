import { http } from "./http";
import type { EventRegistrationDto, CreateEventRegistrationDto, UpdateEventRegistrationDto } from "../types/EventRegistration";

export async function getEventRegistrations(eventId?: number): Promise<EventRegistrationDto[]> {
  const url = eventId ? `/EventRegistration?eventId=${eventId}` : "/EventRegistration";
  const { data } = await http.get<EventRegistrationDto[]>(url);
  return data;
}

export async function getMyRegistrations(): Promise<EventRegistrationDto[]> {
  const { data } = await http.get<EventRegistrationDto[]>("/EventRegistration/my-registrations");
  return data;
}

export async function getRegistrationsByEvent(eventId: number): Promise<EventRegistrationDto[]> {
  const { data } = await http.get<EventRegistrationDto[]>(`/EventRegistration/event/${eventId}`);
  return data;
}

export async function cancelRegistration(eventId: number, userId: string): Promise<void> {
  await http.delete(`/EventRegistration/cancel/${eventId}/${userId}`);
}

export async function registerForEvent(eventId: number): Promise<EventRegistrationDto> {
  const { data } = await http.post<EventRegistrationDto>(`/EventRegistration/register/${eventId}`);
  return data;
}

export async function updateRegistrationStatus(id: number, update: UpdateEventRegistrationDto): Promise<EventRegistrationDto> {
  const { data } = await http.put<EventRegistrationDto>(`/EventRegistration/${id}`, update);
  return data;
}
