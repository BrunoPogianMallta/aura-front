import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./AdminDashboard.css";

const API_URL = "http://localhost:3002";

const tabs = [
  { id: "schools", label: "Escolas", icon: "🏫" },
  { id: "classes", label: "Turmas", icon: "🎒" },
  { id: "teachers", label: "Professores", icon: "🧑‍🏫" },
  { id: "students", label: "Alunos", icon: "🧑‍🎓" },
];

export default function AdminDashboard({ onLogout }) {
  const [tab, setTab] = useState("schools");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [schools, setSchools] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);

  const [schoolName, setSchoolName] = useState("");
  const [className, setClassName] = useState("");
  const [selectedSchool, setSelectedSchool] = useState("");

  const [teacherName, setTeacherName] = useState("");
  const [teacherEmail, setTeacherEmail] = useState("");
  const [teacherPassword, setTeacherPassword] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [selectedTeacherSchool, setSelectedTeacherSchool] = useState("");
  const [selectedTeacherClass, setSelectedTeacherClass] = useState("");

  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentPassword, setStudentPassword] = useState("");
  const [selectedClass, setSelectedClass] = useState("");

  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  function getHeaders() {
    const token = localStorage.getItem("aura_token");
    return { Authorization: `Bearer ${token}` };
  }

  async function loadAll() {
    try {
      setLoading(true);

      const [schoolsResponse, classesResponse, teachersResponse, studentsResponse] =
        await Promise.all([
          axios.get(`${API_URL}/schools`),
          axios.get(`${API_URL}/classes`),
          axios.get(`${API_URL}/teachers`, { headers: getHeaders() }),
          axios.get(`${API_URL}/students`),
        ]);

      setSchools(schoolsResponse.data.schools || []);
      setClasses(classesResponse.data.classes || []);
      setTeachers(teachersResponse.data.teachers || []);
      setStudents(studentsResponse.data.students || []);
    } catch (error) {
      console.error(error);
      setMessage("Erro ao carregar dados.");
    } finally {
      setLoading(false);
    }
  }

  async function createSchool(e) {
    e.preventDefault();

    try {
      await axios.post(
        `${API_URL}/schools`,
        { name: schoolName },
        { headers: getHeaders() }
      );

      setSchoolName("");
      setMessage("Escola criada.");
      await loadAll();
    } catch (error) {
      console.error(error);
      setMessage("Erro ao criar escola.");
    }
  }

  async function createClass(e) {
    e.preventDefault();

    try {
      await axios.post(
        `${API_URL}/classes`,
        {
          name: className,
          schoolId: selectedSchool,
        },
        { headers: getHeaders() }
      );

      setClassName("");
      setSelectedSchool("");
      setMessage("Turma criada.");
      await loadAll();
    } catch (error) {
      console.error(error);
      setMessage("Erro ao criar turma.");
    }
  }

  async function createTeacher(e) {
    e.preventDefault();

    try {
      await axios.post(
        `${API_URL}/teachers`,
        {
          name: teacherName,
          email: teacherEmail,
          password: teacherPassword,
        },
        { headers: getHeaders() }
      );

      setTeacherName("");
      setTeacherEmail("");
      setTeacherPassword("");
      setMessage("Professor criado.");
      await loadAll();
    } catch (error) {
      console.error(error);
      setMessage("Erro ao criar professor.");
    }
  }

  async function linkTeacherToSchool(e) {
    e.preventDefault();

    try {
      await axios.post(
        `${API_URL}/teachers/${selectedTeacher}/schools/${selectedTeacherSchool}`,
        {},
        { headers: getHeaders() }
      );

      setSelectedTeacherSchool("");
      setMessage("Professor vinculado à escola.");
      await loadAll();
    } catch (error) {
      console.error(error);
      setMessage("Erro ao vincular professor à escola.");
    }
  }

  async function linkTeacherToClass(e) {
    e.preventDefault();

    try {
      await axios.post(
        `${API_URL}/teachers/${selectedTeacher}/classes/${selectedTeacherClass}`,
        {},
        { headers: getHeaders() }
      );

      setSelectedTeacherClass("");
      setMessage("Professor vinculado à turma.");
      await loadAll();
    } catch (error) {
      console.error(error);
      setMessage("Erro ao vincular professor à turma.");
    }
  }

  async function createStudent(e) {
    e.preventDefault();

    try {
      await axios.post(
        `${API_URL}/students`,
        {
          name: studentName,
          email: studentEmail,
          password: studentPassword,
          classRoomId: selectedClass,
        },
        { headers: getHeaders() }
      );

      setStudentName("");
      setStudentEmail("");
      setStudentPassword("");
      setSelectedClass("");
      setMessage("Aluno criado.");
      await loadAll();
    } catch (error) {
      console.error(error);
      setMessage("Erro ao criar aluno.");
    }
  }

  async function deleteSchool(id) {
    if (!confirm("Deseja realmente excluir esta escola?")) return;

    try {
      await axios.delete(`${API_URL}/schools/${id}`, {
        headers: getHeaders(),
      });

      setMessage("Escola excluída.");
      await loadAll();
    } catch (error) {
      console.error(error);
      setMessage("Erro ao excluir escola.");
    }
  }

  async function deleteClass(id) {
    if (!confirm("Deseja realmente excluir esta turma?")) return;

    try {
      await axios.delete(`${API_URL}/classes/${id}`, {
        headers: getHeaders(),
      });

      setMessage("Turma excluída.");
      await loadAll();
    } catch (error) {
      console.error(error);
      setMessage("Erro ao excluir turma.");
    }
  }

  async function deleteTeacher(id) {
    if (!confirm("Deseja realmente excluir este professor?")) return;

    try {
      await axios.delete(`${API_URL}/teachers/${id}`, {
        headers: getHeaders(),
      });

      setMessage("Professor excluído.");
      await loadAll();
    } catch (error) {
      console.error(error);
      setMessage("Erro ao excluir professor.");
    }
  }

  async function deleteStudent(id) {
    if (!confirm("Deseja realmente excluir este aluno?")) return;

    try {
      await axios.delete(`${API_URL}/students/${id}`, {
        headers: getHeaders(),
      });

      setMessage("Aluno excluído.");
      await loadAll();
    } catch (error) {
      console.error(error);
      setMessage("Erro ao excluir aluno.");
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const filteredSchools = useMemo(() => {
    return schools.filter((school) =>
      school.name?.toLowerCase().includes(query.toLowerCase())
    );
  }, [schools, query]);

  const filteredClasses = useMemo(() => {
    return classes.filter((item) =>
      `${item.name || ""} ${item.school?.name || ""}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  }, [classes, query]);

  const filteredTeachers = useMemo(() => {
    return teachers.filter((teacher) =>
      `${teacher.name || ""} ${teacher.email || ""}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  }, [teachers, query]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) =>
      `${student.name || ""} ${student.classRoom?.name || ""}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  }, [students, query]);

  return (
    <main className={`admin-console ${sidebarCollapsed ? "collapsed" : ""}`}>
      <aside className="admin-sidebar-premium">
        <div>
          <div className="brand-block">
            <div className="brand-icon">⚡</div>

            {!sidebarCollapsed && (
              <div>
                <strong>Aura Mais</strong>
                <span>Admin Console</span>
              </div>
            )}
          </div>

          <button
            className="collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            {sidebarCollapsed ? "➡" : "⬅"}
          </button>

          <nav className="side-nav">
            {tabs.map((item) => (
              <button
                key={item.id}
                className={`side-nav-btn ${tab === item.id ? "active" : ""}`}
                onClick={() => {
                  setTab(item.id);
                  setQuery("");
                  setMessage("");
                }}
              >
                <span>{item.icon}</span>
                {!sidebarCollapsed && item.label}
              </button>
            ))}
          </nav>
        </div>

        {!sidebarCollapsed && (
          <div className="sidebar-footer">
            <span>Status</span>
            <strong>{loading ? "Carregando..." : "Online"}</strong>
          </div>
        )}
      </aside>

      <section className="admin-main">
        <header className="admin-header-premium">
          <div>
            <span className="eyebrow">AURA MAIS ADMIN</span>
            <h1>Painel Administrativo</h1>
            <p>Controle total da plataforma gamificada.</p>
          </div>

          <div className="header-actions">
            <input
              className="search-input"
              type="text"
              placeholder="Buscar..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            <button className="ghost-btn" onClick={loadAll}>
              Atualizar
            </button>

            <button className="logout-premium-btn" onClick={onLogout}>
              Sair
            </button>
          </div>
        </header>

        <section className="metrics-grid">
          <article className="metric-card">
            <span>Escolas</span>
            <strong>{schools.length}</strong>
          </article>

          <article className="metric-card">
            <span>Turmas</span>
            <strong>{classes.length}</strong>
          </article>

          <article className="metric-card">
            <span>Professores</span>
            <strong>{teachers.length}</strong>
          </article>

          <article className="metric-card">
            <span>Alunos</span>
            <strong>{students.length}</strong>
          </article>
        </section>

        {message && <div className="toast-message">{message}</div>}

        <section className="workspace-grid">
          <article className="action-panel">
            {tab === "schools" && (
              <>
                <div className="panel-heading">
                  <span>Nova escola</span>
                  <h2>Criar Escola</h2>
                </div>

                <form className="premium-form" onSubmit={createSchool}>
                  <input
                    type="text"
                    placeholder="Nome da escola"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                  />

                  <button>Criar Escola</button>
                </form>
              </>
            )}

            {tab === "classes" && (
              <>
                <div className="panel-heading">
                  <span>Nova turma</span>
                  <h2>Criar Turma</h2>
                </div>

                <form className="premium-form" onSubmit={createClass}>
                  <input
                    type="text"
                    placeholder="Nome da turma"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                  />

                  <select
                    value={selectedSchool}
                    onChange={(e) => setSelectedSchool(e.target.value)}
                  >
                    <option value="">Selecione a escola</option>

                    {schools.map((school) => (
                      <option key={school.id} value={school.id}>
                        {school.name}
                      </option>
                    ))}
                  </select>

                  <button>Criar Turma</button>
                </form>
              </>
            )}

            {tab === "teachers" && (
              <>
                <div className="panel-heading">
                  <span>Novo professor</span>
                  <h2>Criar Professor</h2>
                </div>

                <form className="premium-form" onSubmit={createTeacher}>
                  <input
                    type="text"
                    placeholder="Nome do professor"
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                  />

                  <input
                    type="email"
                    placeholder="Email institucional"
                    value={teacherEmail}
                    onChange={(e) => setTeacherEmail(e.target.value)}
                  />

                  <input
                    type="password"
                    placeholder="Senha inicial"
                    value={teacherPassword}
                    onChange={(e) => setTeacherPassword(e.target.value)}
                  />

                  <button>Criar Professor</button>
                </form>

                <div className="panel-divider" />

                <div className="panel-heading">
                  <span>Vínculos</span>
                  <h2>Vincular Professor</h2>
                </div>

                <form className="premium-form" onSubmit={linkTeacherToSchool}>
                  <select
                    value={selectedTeacher}
                    onChange={(e) => setSelectedTeacher(e.target.value)}
                  >
                    <option value="">Selecione professor</option>

                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedTeacherSchool}
                    onChange={(e) => setSelectedTeacherSchool(e.target.value)}
                  >
                    <option value="">Selecione escola</option>

                    {schools.map((school) => (
                      <option key={school.id} value={school.id}>
                        {school.name}
                      </option>
                    ))}
                  </select>

                  <button>Vincular à Escola</button>
                </form>

                <form className="premium-form" onSubmit={linkTeacherToClass}>
                  <select
                    value={selectedTeacher}
                    onChange={(e) => setSelectedTeacher(e.target.value)}
                  >
                    <option value="">Selecione professor</option>

                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedTeacherClass}
                    onChange={(e) => setSelectedTeacherClass(e.target.value)}
                  >
                    <option value="">Selecione turma</option>

                    {classes.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} — {item.school?.name}
                      </option>
                    ))}
                  </select>

                  <button>Vincular à Turma</button>
                </form>
              </>
            )}

            {tab === "students" && (
              <>
                <div className="panel-heading">
                  <span>Novo aluno</span>
                  <h2>Criar Aluno</h2>
                </div>

                <form className="premium-form" onSubmit={createStudent}>
                  <input
                    type="text"
                    placeholder="Nome"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                  />

                  <input
                    type="email"
                    placeholder="Email"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                  />

                  <input
                    type="password"
                    placeholder="Senha"
                    value={studentPassword}
                    onChange={(e) => setStudentPassword(e.target.value)}
                  />

                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                  >
                    <option value="">Selecione a turma</option>

                    {classes.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>

                  <button>Criar Aluno</button>
                </form>
              </>
            )}
          </article>

          <article className="data-panel">
            <div className="data-panel-header">
              <h2>Registros</h2>
            </div>

            {tab === "schools" && (
              <div className="premium-table">
                {filteredSchools.map((school) => (
                  <div className="table-row" key={school.id}>
                    <div>
                      <strong>{school.name}</strong>
                    </div>

                    <button
                      className="danger-btn"
                      onClick={() => deleteSchool(school.id)}
                    >
                      Excluir
                    </button>
                  </div>
                ))}
              </div>
            )}

            {tab === "classes" && (
              <div className="premium-table">
                {filteredClasses.map((item) => (
                  <div className="table-row" key={item.id}>
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.school?.name}</span>
                    </div>

                    <button
                      className="danger-btn"
                      onClick={() => deleteClass(item.id)}
                    >
                      Excluir
                    </button>
                  </div>
                ))}
              </div>
            )}

            {tab === "teachers" && (
              <div className="premium-table">
                {filteredTeachers.map((teacher) => (
                  <div className="table-row" key={teacher.id}>
                    <div>
                      <strong>{teacher.name}</strong>
                      <span>{teacher.email}</span>
                      <small>
                        Escolas: {teacher.schools?.length || 0} • Turmas:{" "}
                        {teacher.classes?.length || 0}
                      </small>
                    </div>

                    <button
                      className="danger-btn"
                      onClick={() => deleteTeacher(teacher.id)}
                    >
                      Excluir
                    </button>
                  </div>
                ))}
              </div>
            )}

            {tab === "students" && (
              <div className="premium-table">
                {filteredStudents.map((student) => (
                  <div className="table-row" key={student.id}>
                    <div>
                      <strong>{student.name}</strong>
                      <span>{student.classRoom?.name}</span>
                    </div>

                    <button
                      className="danger-btn"
                      onClick={() => deleteStudent(student.id)}
                    >
                      Excluir
                    </button>
                  </div>
                ))}
              </div>
            )}
          </article>
        </section>

        <nav className="mobile-bottom-nav">
          {tabs.map((item) => (
            <button
              key={item.id}
              className={`mobile-nav-btn ${tab === item.id ? "active" : ""}`}
              onClick={() => setTab(item.id)}
            >
              <span>{item.icon}</span>
              <small>{item.label}</small>
            </button>
          ))}
        </nav>
      </section>
    </main>
  );
}