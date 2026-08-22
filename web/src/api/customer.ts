import { api } from "./client";

export type Customer = {
  id: string;
  name: string;
  email: string;
  status: string;
};

export function register(name: string, email: string, password: string) {
  return api<Customer>("/register", "", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function login(email: string, password: string) {
  return api<{ token: string }>("/login", "", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function me(token: string) {
  return api<Customer>("/me", token);
}
