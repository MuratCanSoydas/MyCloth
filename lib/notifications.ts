import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { useSettingsStore } from "../store/settingsStore";

// Bildirim geldiğinde uygulama ön plandayken de banner/liste olarak göster.
// (SDK 57: shouldShowAlert yerine shouldShowBanner/shouldShowList kullanılır.)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const WASH_CHANNEL_ID = "yikama-hatirlatma";
const DAILY_CHANNEL_ID = "gunluk-hatirlatma";
const DAILY_HOUR = 9;
const DAILY_MINUTE = 0     // Günlük hatırlatıcı saati: 09:00

// Sabit identifier kullanıyoruz: aynı türden yeni bir bildirim planlandığında
// Android, bildirim çubuğunda eskisinin üzerine yazar (yeni bir satır olarak
// birikmez). Böylece kullanıcı bildirime dokunup uygulamayı açmasa bile
// art arda gelen hatırlatıcılar üst üste yığılmaz.
const WASH_NOTIFICATION_ID = "wash-reminder";
const DAILY_NOTIFICATION_ID = "daily-reminder";

// Android'de bildirimlerin gösterilebilmesi için kanalların tanımlı olması gerekir.
export async function ensureNotificationChannels() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(WASH_CHANNEL_ID, {
    name: "Yıkama hatırlatıcıları",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 150, 250],
    lightColor: "#38C99E",
    sound: "default",
  });
  await Notifications.setNotificationChannelAsync(DAILY_CHANNEL_ID, {
    name: "Günlük hatırlatıcılar",
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 200],
    lightColor: "#38C99E",
    sound: "default",
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

// Kıyafet yıkama limitine ulaştığında bir kez bildirim planla.
// Gecikme süresi kullanıcı ayarından okunur (settingsStore.washReminderDelayHours).
// data.clothIds sayesinde "yıkandı" dendiğinde bu bildirim iptal edilebilir.
export async function scheduleWashReminder(clothNames: string[], clothIds: string[]) {
  const settings = useSettingsStore.getState();
  if (!settings.pushNotificationsEnabled || !settings.washReminderEnabled) return;
  const granted = await requestNotificationPermission();
  if (!granted) return;
  await ensureNotificationChannels();

  // Bekleyen bir yıkama bildirimi varsa (henüz tıklanmamış/zamanı gelmemiş), onu
  // yeni kıyafetlerle birleştiriyoruz; aksi halde aynı identifier ile yeniden
  // planlama öncekini tamamen unutup kaybetmiş olurdu.
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const prior = scheduled.find((n) => n.identifier === WASH_NOTIFICATION_ID);
  const priorData = prior?.content.data as { clothIds?: string[]; clothNames?: string[] } | undefined;
  const mergedIds = Array.from(new Set([...(priorData?.clothIds ?? []), ...clothIds]));
  const mergedNames = Array.from(new Set([...(priorData?.clothNames ?? []), ...clothNames]));

  const delayMs = settings.washReminderDelayHours * 60 * 60 * 1000;
  await Notifications.scheduleNotificationAsync({
    identifier: WASH_NOTIFICATION_ID,
    content: {
      title: "🧺 Yıkama zamanı geldi",
      body: `${mergedNames.join(", ")} yıkanma limitine ulaştı. Çamaşır Sepeti'ne ekle.`,
      data: { clothIds: mergedIds, clothNames: mergedNames, kind: "wash" },
      color: "#38C99E",
      vibrate: [0, 250, 150, 250],
      autoDismiss: true,
      priority: "high",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(Date.now() + delayMs),
      channelId: WASH_CHANNEL_ID,
    },
  });
}

// Verilen kıyafetler için bekleyen yıkama hatırlatıcılarını iptal et
// ("Bu Grubu Yıkadım" dendiğinde çağrılır).
export async function cancelWashRemindersForCloths(clothIds: string[]) {
  if (clothIds.length === 0) return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const toCancel = scheduled.filter((n) => {
    const data = n.content.data as { clothIds?: string[] } | undefined;
    return data?.clothIds?.some((id) => clothIds.includes(id));
  });
  await Promise.all(toCancel.map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
}

// Günlük hatırlatıcı: her gün 09:00'da "bugün ne giydin?" bildirimi.
export async function scheduleDailyReminder() {
  const settings = useSettingsStore.getState();
  if (!settings.pushNotificationsEnabled) return;
  const granted = await requestNotificationPermission();
  if (!granted) return;
  await ensureNotificationChannels();

  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_NOTIFICATION_ID,
    content: {
      title: "👕 Bugün ne giydin?",
      body: "Kombinini kaydetmeyi unutma — böylece giyim geçmişin eksiksiz kalır.",
      data: { kind: "daily" },
      color: "#38C99E",
      vibrate: [0, 200],
      autoDismiss: true,
      priority: "default",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: DAILY_HOUR,
      minute: DAILY_MINUTE,
      channelId: DAILY_CHANNEL_ID,
    },
  });
}

export async function cancelDailyReminder() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const daily = scheduled.filter((n) => n.content.data?.kind === "daily");
  await Promise.all(daily.map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
}

// Uygulama açılışında ayarlara göre bildirimleri senkronize et:
// push açıksa günlük hatırlatıcıyı (yeniden) planla, kapalıysa iptal et.
export async function syncNotificationSettings() {
  const settings = useSettingsStore.getState();
  if (settings.pushNotificationsEnabled) {
    await scheduleDailyReminder();
  } else {
    await cancelDailyReminder();
  }
}
