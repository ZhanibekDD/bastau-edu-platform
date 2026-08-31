"use client";

import { useState } from "react";

export type AdminLead = {
  id: string;
  createdAt: string;
  parentName: string;
  phone: string;
  grade: string;
  learningLanguage: string;
  concerns: string[];
  district: string;
  preferredTime: string;
  source: string;
  landingPage: string;
  campaign: string;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Almaty"
  }).format(new Date(value));
}

export function AdminLeadQueue({ initialLeads }: { initialLeads: AdminLead[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function markProcessed(id: string) {
    setProcessingId(id);
    setError("");
    try {
      const response = await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (!response.ok) throw new Error("update_failed");
      setLeads((current) => current.filter((lead) => lead.id !== id));
    } catch {
      setError("Не удалось изменить статус. Обновите страницу и попробуйте снова.");
    } finally {
      setProcessingId(null);
    }
  }

  async function logout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    window.location.reload();
  }

  return (
    <div className="admin-queue-shell">
      <div className="admin-queue-heading">
        <div>
          <span className="eyebrow">Внутренняя очередь</span>
          <h1>Необработанные заявки</h1>
          <p>Всего новых: <strong>{leads.length}</strong>. Сначала отвечайте на самые ранние заявки.</p>
        </div>
        <button className="button button-ghost" type="button" onClick={logout}>Выйти</button>
      </div>

      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {leads.length === 0 ? (
        <div className="admin-empty"><strong>Новых заявок нет</strong><p>Страница показывает только лиды со статусом «не обработано».</p></div>
      ) : (
        <div className="admin-lead-list">
          {leads.map((lead) => {
            const phoneDigits = lead.phone.replace(/\D/g, "");
            return (
              <article className="admin-lead-card" key={lead.id}>
                <div className="admin-lead-topline">
                  <span>{formatDate(lead.createdAt)}</span>
                  <span className="admin-status">Новая</span>
                </div>
                <h2>{lead.parentName || "Имя не указано"}</h2>
                <a className="admin-phone" href={`tel:${lead.phone}`}>{lead.phone}</a>
                <dl>
                  <div><dt>Класс</dt><dd>{lead.grade}</dd></div>
                  <div><dt>Язык</dt><dd>{lead.learningLanguage}</dd></div>
                  <div><dt>Удобно</dt><dd>{lead.preferredTime}</dd></div>
                  <div><dt>Район</dt><dd>{lead.district || "—"}</dd></div>
                  <div className="full"><dt>Запрос</dt><dd>{lead.concerns.join(", ")}</dd></div>
                  <div className="full"><dt>Источник</dt><dd>{lead.campaign || lead.landingPage || lead.source || "Прямой заход"}</dd></div>
                </dl>
                <div className="admin-lead-actions">
                  {phoneDigits ? <a className="button button-ghost" href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noreferrer">WhatsApp</a> : null}
                  <button className="button button-primary" type="button" disabled={processingId === lead.id} onClick={() => markProcessed(lead.id)}>
                    {processingId === lead.id ? "Сохраняем…" : "Отметить обработанной"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
