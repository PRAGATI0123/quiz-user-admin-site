// The user shape that is safe to send to the browser (no password)
export interface PublicUser {
  id: string;
  username: string;
  email: string;
  createdAt: string;
}
