"use client";

import { FormEvent, useState } from "react";

export function AdminLogin() {
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token })
      });
      if (!response.ok) throw new Error("unauthorized");
      window.location.reload();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="admin-login-card" onSubmit={submit}>
      <span className="eyebrow">Закрытый раздел</span>
      <h1>Очередь заявок OQY BALAM</h1>
      <p>Введите серверный токен администратора. Токен не сохраняется в браузере: после проверки устанавливается HttpOnly-сессия на 8 часов.</p>
      <label>
        Токен администратора
        <input
          required
          type="password"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          autoComplete="current-password"
        />
      </label>
      {status === "error" ? <p className="form-error" role="alert">Неверный токен или временная ошибка.</p> : null}
      <button className="button button-primary" type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Проверяем…" : "Войти"}
      </button>
    </form>
  );
}
