import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AdminLeadQueue, type AdminLead } from "@/components/admin-lead-queue";
import { AdminLogin } from "@/components/admin-login";
import { adminCookieName, isAdminAccessConfigured, verifyAdminSession } from "@/lib/admin-auth";
import { getLeadStorageStatus, listPendingLeads, type StoredLead } from "@/lib/lead-store";
import { localizedLeadDetails } from "@/lib/leads";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Очередь заявок | OQY BALAM",
  robots: { index: false, follow: false, nocache: true }
};

const storageMessages = {
  missing_path: "Не задан абсолютный LEAD_STORAGE_PATH.",
  invalid_path: "LEAD_STORAGE_PATH должен быть абсолютным путём вне каталога релиза.",
  ephemeral_platform: "SQLite намеренно отключён на Netlify: файловая система функций не гарантирует постоянное хранение.",
  ready: "Хранилище готово."
} as const;

export default async function AdminLeadsPage() {
  if (!isAdminAccessConfigured()) {
    return (
      <main className="admin-page"><section className="admin-config-card">
        <span className="eyebrow">Требуется настройка</span>
        <h1>Доступ администратора отключён</h1>
        <p>Добавьте серверный <code>ADMIN_API_TOKEN</code> длиной не менее 24 символов. Не используйте этот токен в переменных <code>NEXT_PUBLIC_*</code>.</p>
      </section></main>
    );
  }

  const cookieStore = await cookies();
  if (!verifyAdminSession(cookieStore.get(adminCookieName)?.value)) {
    return <main className="admin-page"><AdminLogin /></main>;
  }

  const storageStatus = getLeadStorageStatus();
  if (!storageStatus.configured) {
    return (
      <main className="admin-page"><section className="admin-config-card">
        <span className="eyebrow">Хранилище недоступно</span>
        <h1>Очередь заявок не подключена</h1>
        <p>{storageMessages[storageStatus.reason]}</p>
      </section></main>
    );
  }

  let pendingLeads: StoredLead[];
  try {
    pendingLeads = listPendingLeads();
  } catch {
    return (
      <main className="admin-page"><section className="admin-config-card">
        <span className="eyebrow">Ошибка хранилища</span>
        <h1>Не удалось открыть очередь</h1>
        <p>Проверьте права на каталог и файл SQLite, затем перезапустите приложение. Персональные данные в журнал не выводились.</p>
      </section></main>
    );
  }

  const leads: AdminLead[] = pendingLeads.map(({ id, createdAt, lead }) => {
    const labels = localizedLeadDetails(lead);
    const campaign = [lead.utmSource, lead.utmMedium, lead.utmCampaign, lead.referrerHost]
      .filter(Boolean)
      .join(" · ");
    return {
      id,
      createdAt,
      parentName: lead.parentName,
      phone: lead.phone,
      grade: labels.grade,
      learningLanguage: labels.learningLanguage,
      concerns: labels.concerns,
      district: lead.district,
      preferredTime: labels.preferredTime,
      source: lead.source,
      landingPage: lead.landingPage,
      campaign
    };
  });

  return <main className="admin-page"><AdminLeadQueue initialLeads={leads} /></main>;
}
