import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import { socket } from "../services/socket";
import Podium from "../components/ranking/Podium";
import RankingRow from "../components/ranking/RankingRow";

import "./RankingLive.css";

export default function RankingLive({ onBack }) {
  const [schools, setSchools] = useState([]);
  const [classes, setClasses] = useState([]);

  const [schoolId, setSchoolId] = useState("");
  const [classRoomId, setClassRoomId] = useState("");

  const [ranking, setRanking] = useState([]);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [highlightedStudentId, setHighlightedStudentId] = useState(null);

  const selectedSchool = schools.find((school) => school.id === schoolId);
  const selectedClass = classes.find((item) => item.id === classRoomId);

  const sortedRanking = useMemo(() => {
    return [...ranking].sort(
      (a, b) => b.aura - a.aura || b.xp - a.xp || a.name.localeCompare(b.name)
    );
  }, [ranking]);

  const topThree = sortedRanking.slice(0, 3);
  const others = sortedRanking.slice(3);

  async function loadSchools() {
    const response = await api.get("/schools");
    const list = response.data.schools || [];

    setSchools(list);

    if (list.length > 0 && !schoolId) {
      setSchoolId(list[0].id);
      await loadClasses(list[0].id);
    }
  }

  async function loadClasses(selectedSchoolId) {
    const response = await api.get(`/classes?schoolId=${selectedSchoolId}`);
    const list = response.data.classes || [];

    setClasses(list);

    if (list.length > 0) {
      setClassRoomId(list[0].id);
      await loadRankingByClass(list[0].id);
    } else {
      setClassRoomId("");
      setRanking([]);
    }
  }

  async function loadRankingByClass(selectedClassRoomId) {
    if (!selectedClassRoomId) {
      setRanking([]);
      return;
    }

    const response = await api.get(`/ranking/class/${selectedClassRoomId}`);
    setRanking(response.data.ranking || []);
  }

  async function handleSchoolChange(value) {
    setSchoolId(value);
    setClassRoomId("");
    setRanking([]);
    await loadClasses(value);
  }

  async function handleClassChange(value) {
    setClassRoomId(value);
    await loadRankingByClass(value);
  }

  useEffect(() => {
    loadSchools();
  }, []);

  useEffect(() => {
    function handleUpdate(data) {
      if (classRoomId && data.classRoomId !== classRoomId) {
        return;
      }

      setLastUpdate(data);
      setHighlightedStudentId(data.studentId);

      setRanking((current) => {
        const updated = {
          id: data.studentId,
          name: data.name,
          xp: data.xp,
          aura: data.aura,
          credits: data.credits,
          classRoomId: data.classRoomId,
        };

        const exists = current.some((item) => item.id === data.studentId);

        return exists
          ? current.map((item) => (item.id === data.studentId ? updated : item))
          : [...current, updated];
      });

      setTimeout(() => {
        setHighlightedStudentId(null);
      }, 900);
    }

    socket.on("aura_changed", handleUpdate);
    socket.on("ranking:update", handleUpdate);

    return () => {
      socket.off("aura_changed", handleUpdate);
      socket.off("ranking:update", handleUpdate);
    };
  }, [classRoomId]);

  return (
    <div className="ranking-live-screen">
      <header className="ranking-live-header">
        <div>
          <span className="arena-badge">ARENA DA SALA</span>
          <h1>⚡ Aura Mais</h1>

          <p>
            {selectedSchool?.name || "Selecione uma escola"} •{" "}
            {selectedClass?.name || "Selecione uma turma"}
          </p>
        </div>

        <div className="ranking-header-actions">
          <select value={schoolId} onChange={(e) => handleSchoolChange(e.target.value)}>
            <option value="">Escola</option>
            {schools.map((school) => (
              <option key={school.id} value={school.id}>
                {school.name}
              </option>
            ))}
          </select>

          <select value={classRoomId} onChange={(e) => handleClassChange(e.target.value)}>
            <option value="">Turma</option>
            {classes.map((classRoom) => (
              <option key={classRoom.id} value={classRoom.id}>
                {classRoom.name}
              </option>
            ))}
          </select>

          <button onClick={onBack}>Voltar</button>
        </div>
      </header>

      {lastUpdate && (
        <div className="live-event">
          🔥 {lastUpdate.name} recebeu atualização:{" "}
          <strong>{lastUpdate.aura} Aura</strong>
        </div>
      )}

      {sortedRanking.length === 0 && (
        <div className="empty-live-ranking">
          Nenhum player nesta turma ainda.
        </div>
      )}

      {topThree.length > 0 && <Podium players={topThree} />}

      {others.length > 0 && (
        <section className="ranking-list-live">
          {others.map((player, index) => (
            <RankingRow
              key={player.id}
              player={player}
              position={index + 4}
              highlighted={highlightedStudentId === player.id}
            />
          ))}
        </section>
      )}
    </div>
  );
}