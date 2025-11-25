import { http } from "./http";
import type { EventDto, CreateEventDto } from "../types/Event";

export async function getEvents(): Promise<EventDto[]> {
  const { data } = await http.get<EventDto[]>("/Event");
  return data;
}

export async function getEventById(id: number): Promise<EventDto> {
  const { data } = await http.get<EventDto>(`/Event/${id}`);
  return data;
}

export async function createEvent(event: CreateEventDto): Promise<EventDto> {
  const formData = new FormData();
  formData.append("title", event.title);
  formData.append("description", event.description);
  formData.append("startsAt", event.startsAt.toISOString());
  formData.append("endsAt", event.endsAt.toISOString());
  if (event.image) {
    formData.append("image", event.image);
  }

  const { data } = await http.post<EventDto>("/Event/create", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function updateEvent(id: number, event: Partial<CreateEventDto>): Promise<EventDto> {
  const formData = new FormData();
  if (event.title) formData.append("title", event.title);
  if (event.description) formData.append("description", event.description);
  if (event.startsAt) formData.append("startsAt", event.startsAt.toISOString());
  if (event.endsAt) formData.append("endsAt", event.endsAt.toISOString());
  if (event.image) formData.append("image", event.image);

  const { data } = await http.put<EventDto>(`/Event/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function approveEvent(id: number, event: EventDto): Promise<EventDto> {
  const formData = new FormData();
  formData.append("Title", event.title);
  formData.append("Description", event.description);
  formData.append("StartsAt", event.startsAt);
  formData.append("EndsAt", event.endsAt);
  formData.append("IsApproved", "true");
  formData.append("IsPublic", "true");
  
  const { data } = await http.put<EventDto>(`/Event/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function rejectEvent(id: number, event: EventDto, reason: string): Promise<EventDto> {
  const formData = new FormData();
  formData.append("Title", event.title);
  formData.append("Description", event.description);
  formData.append("StartsAt", event.startsAt);
  formData.append("EndsAt", event.endsAt);
  if (reason) formData.append("RejectionReason", reason);
  
  const { data } = await http.put<EventDto>(`/Event/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function deleteEventById(id: number): Promise<void> {
  await http.delete(`/Event/${id}`);
}

export async function deleteEvent(id: number): Promise<void> {
  await http.delete(`/Event/${id}`);
}
