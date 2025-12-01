import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { Debt } from '../types';

// Configurar como se muestran las notificaciones cuando la app esta en primer plano
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const requestPermissions = async (): Promise<boolean> => {
  if (!Device.isDevice) {
    console.log('Las notificaciones solo funcionan en dispositivos fisicos');
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Permisos de notificacion denegados');
    return false;
  }

  // Configuracion especifica para Android
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('debt-reminders', {
      name: 'Recordatorios de Deudas',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#667eea',
    });
  }

  return true;
};

export const scheduleDebtReminder = async (
  debt: Debt,
  personName: string,
  daysBeforeDue: number = 1
): Promise<string | null> => {
  if (!debt.dueDate) return null;

  const dueDate = new Date(debt.dueDate);
  const reminderDate = new Date(dueDate);
  reminderDate.setDate(reminderDate.getDate() - daysBeforeDue);
  reminderDate.setHours(9, 0, 0, 0); // Notificar a las 9 AM

  // Si la fecha de recordatorio ya paso, no programar
  if (reminderDate <= new Date()) {
    return null;
  }

  const isOwed = debt.type === 'owe';
  const title = isOwed
    ? `Recordatorio de pago`
    : `Cobro pendiente`;
  const body = isOwed
    ? `Tienes que pagar a ${personName}: ${debt.description}`
    : `${personName} te debe: ${debt.description}`;

  try {
    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { debtId: debt.id, personName },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
      },
    });

    return identifier;
  } catch (error) {
    console.error('Error programando notificacion:', error);
    return null;
  }
};

export const scheduleDueDateNotification = async (
  debt: Debt,
  personName: string
): Promise<string | null> => {
  if (!debt.dueDate) return null;

  const dueDate = new Date(debt.dueDate);
  dueDate.setHours(9, 0, 0, 0);

  if (dueDate <= new Date()) {
    return null;
  }

  const isOwed = debt.type === 'owe';
  const title = isOwed
    ? `Hoy vence tu pago`
    : `Vencimiento de cobro`;
  const body = isOwed
    ? `Debes pagar hoy a ${personName}: ${debt.description}`
    : `Hoy vence el cobro a ${personName}: ${debt.description}`;

  try {
    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { debtId: debt.id, personName, isDueDate: true },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: dueDate,
      },
    });

    return identifier;
  } catch (error) {
    console.error('Error programando notificacion:', error);
    return null;
  }
};

export const cancelNotification = async (identifier: string): Promise<void> => {
  try {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  } catch (error) {
    console.error('Error cancelando notificacion:', error);
  }
};

export const cancelAllNotifications = async (): Promise<void> => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Error cancelando todas las notificaciones:', error);
  }
};

export const getScheduledNotifications = async () => {
  return await Notifications.getAllScheduledNotificationsAsync();
};

// Hook para escuchar notificaciones
export const addNotificationReceivedListener = (
  callback: (notification: Notifications.Notification) => void
) => {
  return Notifications.addNotificationReceivedListener(callback);
};

export const addNotificationResponseReceivedListener = (
  callback: (response: Notifications.NotificationResponse) => void
) => {
  return Notifications.addNotificationResponseReceivedListener(callback);
};
