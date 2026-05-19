import { useEffect, useState } from "react";
import api from "../services/api";
import "./TeacherDashboard.css";

function getAuraInfo(aura) {
  if (aura >= 1000) return { label: "Aura Lendária", icon: "🔥", className: "aura-legendary" };
  if (aura >= 500) return { label: "Aura Épica", icon: "💜", className: "aura-epic" };
  if (aura >= 250) return { label: "Aura Azul", icon: "💙", className: "aura-blue" };
  if (aura >= 100) return { label: "Aura Verde", icon: "💚", className: "aura-green" };
  return { label: "Aura Inicial", icon: "✨", className: "aura-basic" };
}

export default function TeacherDashboard({ user, onLogout, onOpenRanking,onOpenShop}) {
  const [schools, setSchools] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);

  const [schoolId, setSchoolId] = useState("");
  const [classRoomId, setClassRoomId] = useState("");

  const [newStudentName, setNewStudentName] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [amount, setAmount] = useState(10);
  const [reason, setReason] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadSchools() {
    const response = await api.get("/schools");
    setSchools(response.data.schools || []);
  }

  async function loadClasses(selectedSchoolId) {
    if (!selectedSchoolId) {
      setClasses([]);
      setClassRoomId("");
      return;
    }

    const response = await api.get(`/classes?schoolId=${selectedSchoolId}`);
    setClasses(response.data.classes || []);
  }

  async function loadStudents(selectedClassRoomId) {
    if (!selectedClassRoomId) {
      setStudents([]);
      setSelectedStudent("");
      return;
    }

    const response = await api.get(`/students?classRoomId=${selectedClassRoomId}`);
    setStudents(response.data.students || []);
  }

  useEffect(() => {
    loadSchools();
  }, []);

  async function handleSchoolChange(value) {
    setSchoolId(value);
    setClassRoomId("");
    setStudents([]);
    setSelectedStudent("");
    await loadClasses(value);
  }

  async function handleClassChange(value) {
    setClassRoomId(value);
    setSelectedStudent("");
    await loadStudents(value);
  }

  async function createStudent() {
    try {
      setMessage("");

      if (!classRoomId) {
        setMessage("Selecione uma turma antes de criar o aluno.");
        return;
      }

      if (!newStudentName.trim()) {
        setMessage("Digite o nome do aluno.");
        return;
      }

      await api.post("/students", {
        name: newStudentName.trim(),
        nickname: newStudentName.trim(),
        classRoomId,
      });

      setNewStudentName("");
      setMessage("Player criado com sucesso.");
      await loadStudents(classRoomId);
    } catch (error) {
      console.error("Erro ao criar aluno:", error);
      setMessage("Erro ao criar player.");
    }
  }

  async function handleAction(type) {
    try {
      setLoading(true);
      setMessage("");

      const student = students.find((item) => item.id === selectedStudent);

      if (!student) {
        setMessage("Selecione um aluno.");
        return;
      }

      if (!amount || Number(amount) <= 0) {
        setMessage("Informe um valor válido.");
        return;
      }

      await api.post("/actions/score", {
        studentId: student.id,
        type,
        amount: Number(amount),
        reason: reason || "Ação aplicada pelo professor",
      });

      setMessage(
        type === "XP_GAIN"
          ? `+${amount} Aura aplicada para ${student.name}.`
          : `-${amount} Aura aplicada para ${student.name}.`
      );

      setReason("");
      await loadStudents(classRoomId);
    } catch (error) {
      console.error("Erro ao aplicar ação:", error);
      setMessage("Erro ao aplicar ação.");
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("aura_token");
    localStorage.removeItem("aura_user");
    onLogout();
  }

  const sortedStudents = [...students].sort(
    (a, b) => b.aura - a.aura || b.xp - a.xp || a.name.localeCompare(b.name)
  );

  return (
    <div className="teacher-dashboard">
      <div className="teacher-header">
        <div>
          <span className="game-badge">AURA MAIS</span>
          <h1>⚡ Painel do Mestre</h1>
          <p>Bem-vindo, {user?.name || "Professor"}</p>
        </div>

        <div className="header-actions">
  <button
    className="ranking-btn"
    onClick={() =>
      onOpenRanking({
        schoolId,
        classRoomId,
      })
    }
  >
    🏆 Ranking Live
  </button>

  {/* <button
    className="shop-btn"
    onClick={() =>
      onOpenShop({
        schoolId,
        classRoomId,
      })
    }
  >
    🛒 Loja
  </button> */}

  <button className="logout-btn" onClick={logout}>
    Sair
  </button>
</div>
      </div>

      <div className="dashboard-grid">
        <section className="action-card">
          <h2>🏫 Arena Escolar</h2>
          <p className="card-subtitle">Escolha a escola e a turma ativa.</p>

          <div className="action-form">
            <label>Escola</label>
            <select value={schoolId} onChange={(e) => handleSchoolChange(e.target.value)}>
              <option value="">Selecione uma escola</option>
              {schools.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.name}
                </option>
              ))}
            </select>

            <label>Turma</label>
            <select value={classRoomId} onChange={(e) => handleClassChange(e.target.value)}>
              <option value="">Selecione uma turma</option>
              {classes.map((classRoom) => (
                <option key={classRoom.id} value={classRoom.id}>
                  {classRoom.name} — {classRoom.grade || "Série"} — {classRoom.shift || "Turno"}
                </option>
              ))}
            </select>
          </div>

          <hr className="card-divider" />

          <h2>🧱 Criar Player</h2>
          <p className="card-subtitle">Adicione alunos à turma selecionada.</p>

          <div className="action-form">
            <label>Nome do aluno</label>

            <input
              type="text"
              placeholder="Ex: Steve Craft"
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
            />

            <button className="create-player-btn" onClick={createStudent}>
              + Adicionar Player
            </button>
          </div>

          <hr className="card-divider" />

          <h2>✨ Controle de Aura</h2>
          <p className="card-subtitle">Recompense ou aplique penalidades na turma ativa.</p>

          <div className="action-form">
            <label>Aluno</label>

            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
            >
              <option value="">Selecione um player</option>

              {sortedStudents.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} — Aura {student.aura}
                </option>
              ))}
            </select>

            <label>Quantidade</label>

            <input
              type="number"
              value={amount}
              min="1"
              onChange={(e) => setAmount(e.target.value)}
            />

            <label>Motivo</label>

            <input
              type="text"
              placeholder="Ex: entregou atividade, ajudou a turma..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />

            <div className="quick-actions">
              {[5, 10, 25, 50, 100].map((value) => (
                <button key={value} type="button" onClick={() => setAmount(value)}>
                  {value}
                </button>
              ))}
            </div>

            <div className="action-buttons">
              <button
                className="btn-positive"
                disabled={loading}
                onClick={() => handleAction("XP_GAIN")}
              >
                🔥 + Aura
              </button>

              <button
                className="btn-negative"
                disabled={loading}
                onClick={() => handleAction("AURA_LOSS")}
              >
                ❄️ - Aura
              </button>
            </div>

            {message && <span className="success-message">{message}</span>}
          </div>
        </section>

        <section className="ranking-card">
          <div className="ranking-title">
            <div>
              <h2>🏆 Ranking da Turma</h2>
              <p>{sortedStudents.length} players ativos</p>
            </div>

            <button className="refresh-btn" onClick={() => loadStudents(classRoomId)}>
              Atualizar
            </button>
          </div>

          <div className="ranking-table">
            {!classRoomId && (
              <div className="empty-ranking">
                Selecione uma escola e uma turma para visualizar o ranking.
              </div>
            )}

            {classRoomId && sortedStudents.length === 0 && (
              <div className="empty-ranking">
                Nenhum aluno nesta turma ainda.
              </div>
            )}

            {sortedStudents.map((student, index) => {
              const auraInfo = getAuraInfo(student.aura);

              return (
                <div className={`ranking-row ${auraInfo.className}`} key={student.id}>
                  <span className="rank-position">#{index + 1}</span>

                  <div className="player-info">
                    <div className="avatar">
                      {student.name?.charAt(0)?.toUpperCase() || "?"}
                    </div>

                    <div>
                      <span className="student-name">{student.name}</span>
                      <small>{auraInfo.icon} {auraInfo.label}</small>
                    </div>
                  </div>

                  <span className="student-xp">XP {student.xp}</span>

                  <span className="student-aura">
                    {auraInfo.icon} Aura {student.aura}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}