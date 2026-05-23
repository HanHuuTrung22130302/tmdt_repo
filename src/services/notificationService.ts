const API_BASE_URL = "http://localhost:8080/api/notifications";

export interface Notification {
  id: number;
  message: string;
  type: 'SUCCESS' | 'DANGER' | 'INFO' | 'WARNING';
  read: boolean;
  createdAt: string;
}

export const notificationService = {
  getUserNotifications: async (userId: number): Promise<Notification[]> => {
    const response = await fetch(`${API_BASE_URL}/user/${userId}`);
    if (!response.ok) throw new Error('Failed to fetch notifications');
    return response.json();
  },

  markAsRead: async (notificationId: number) => {
    const response = await fetch(`${API_BASE_URL}/${notificationId}/read`, {
      method: 'PUT'
    });
    if (!response.ok) throw new Error('Failed to mark notification as read');
  }
};
