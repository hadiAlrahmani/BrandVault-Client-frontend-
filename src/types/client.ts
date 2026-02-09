export interface CreateClientRequest {
  name: string;
  company: string;
  email: string;
  phone?: string;
  industry?: string;
}

export interface UpdateClientRequest {
  name: string;
  company: string;
  email: string;
  phone?: string;
  industry?: string;
}

export interface ClientResponse {
  id: string;
  name: string;
  company: string;
  email: string;
  phone?: string;
  industry?: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
}
