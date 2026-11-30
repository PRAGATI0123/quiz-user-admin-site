// The admin shape that is safe to send to the browser (no password)
export interface PublicAdmin {
  id: string;
  username: string;
  createdAt: string;
}

// One row in the admins list on the admin dashboard
export interface AdminListItem extends PublicAdmin {
  lastLoginAt: string | null;
}

// One row in the users table on the admin Users page
export interface UserListItem {
  id: string;
  username: string;
  email: string;
  createdAt: string;
  lastLoginAt: string | null;
}
