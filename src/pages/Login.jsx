import { useState } from "react";
import { authApi } from "../services/api";
import "./Login.css";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await authApi.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem("aura_token", response.data.token);
      localStorage.setItem("aura_user", JSON.stringify(response.data.user));

      onLogin(response.data.user);
    } catch (err) {
      console.error(err);

      if (err.response?.status === 401) {
        setError("Email ou senha inválidos.");
      } else {
        setError("Erro ao autenticar.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-screen">
      <section className="login-hero">
        <span className="login-badge">AURA MAIS</span>

        <h1>
          Transforme sua sala em uma
          <strong> arena de evolução</strong>
        </h1>

        <p>
          Acesse sua conta institucional para gerenciar turmas, acompanhar
          ranking e evoluir sua jornada.
        </p>

        <div className="hero-stats">
          <div>
            <strong>ADM</strong>
            <span>Gestão</span>
          </div>

          <div>
            <strong>PROF</strong>
            <span>Turmas</span>
          </div>

          <div>
            <strong>ALUNO</strong>
            <span>Portal</span>
          </div>
        </div>
      </section>

      <section className="login-panel">
        <form className="login-card" onSubmit={handleSubmit}>
          <div className="login-logo">
            <div className="aura-core">⚡</div>

            <div>
              <h2>Entrar</h2>
              <p>Acesso institucional</p>
            </div>
          </div>

          <div className="field">
            <label>Email</label>
            <input
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Senha</label>
            <input
              type="password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <span className="login-error">{error}</span>}

          <button className="primary-login-btn" disabled={loading}>
            {loading ? "Carregando..." : "Entrar na arena"}
          </button>
        </form>
      </section>
    </main>
  );
}