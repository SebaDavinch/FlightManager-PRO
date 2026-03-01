/**
 * Helper утилита для установки admin роли пользователю
 * Используйте в консоли браузера:
 * 
 * import { setAdminRole } from './utils/adminHelper';
 * setAdminRole();
 * 
 * Или просто скопируйте код в консоль:
 * const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
 * user.role = 'admin';
 * localStorage.setItem('currentUser', JSON.stringify(user));
 * location.reload();
 */

export function setAdminRole() {
  const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
  if (!user.email) {
    console.error('No user found. Please login first.');
    return;
  }
  
  user.role = 'admin';
  localStorage.setItem('currentUser', JSON.stringify(user));
  console.log('✅ Admin role set! Reloading...');
  location.reload();
}

export function removeAdminRole() {
  const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
  if (!user.email) {
    console.error('No user found.');
    return;
  }
  
  user.role = 'user';
  localStorage.setItem('currentUser', JSON.stringify(user));
  console.log('✅ Admin role removed! Reloading...');
  location.reload();
}

// Для быстрого доступа из консоли
if (typeof window !== 'undefined') {
  (window as any).setAdminRole = setAdminRole;
  (window as any).removeAdminRole = removeAdminRole;
  console.log('🛠️ Admin helpers loaded! Use setAdminRole() or removeAdminRole() in console.');
}
