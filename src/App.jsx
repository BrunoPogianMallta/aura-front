import { useEffect, useState } from "react";

import Login from "./pages/Login";

import TeacherDashboard from "./pages/TeacherDashboard";
import RankingLive from "./pages/RankingLive";
import Shop from "./pages/Shop";

import StudentPortal from "./pages/student/StudentPortal";
import AdminDashboard from "./pages/AdminDashboard";

import "./index.css";

export default function App() {
  const [user, setUser] = useState(null);

  const [screen, setScreen] = useState("dashboard");

  const [activeSchoolId, setActiveSchoolId] = useState("");
  const [activeClassRoomId, setActiveClassRoomId] = useState("");

  useEffect(() => {
    const savedUser = localStorage.getItem("aura_user");

    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);

      setUser(parsedUser);

      if (parsedUser.role === "STUDENT") {
        setScreen("student");
      } else if (parsedUser.role === "ADMIN") {
        setScreen("admin");
      } else {
        setScreen("dashboard");
      }
    }
  }, []);

  function handleLogin(loggedUser) {
    setUser(loggedUser);

    if (loggedUser.role === "STUDENT") {
      setScreen("student");
      return;
    }

    if (loggedUser.role === "ADMIN") {
      setScreen("admin");
      return;
    }

    setScreen("dashboard");
  }

  function logout() {
    localStorage.removeItem("aura_token");
    localStorage.removeItem("aura_user");

    setUser(null);

    setScreen("dashboard");

    setActiveSchoolId("");
    setActiveClassRoomId("");
  }

  function openRankingLive({ schoolId, classRoomId }) {
    setActiveSchoolId(schoolId || "");
    setActiveClassRoomId(classRoomId || "");

    setScreen("ranking");
  }

  function openShop({ schoolId, classRoomId }) {
    setActiveSchoolId(schoolId || "");
    setActiveClassRoomId(classRoomId || "");

    setScreen("shop");
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  /* ADMIN */

  if (user.role === "ADMIN") {
    return (
      <AdminDashboard
        user={user}
        onLogout={logout}
      />
    );
  }

  /* STUDENT */

  if (user.role === "STUDENT") {
    return (
      <StudentPortal
        user={user}
        onLogout={logout}
      />
    );
  }

  /* TEACHER */

  return (
    <>
      {screen === "dashboard" && (
        <TeacherDashboard
          user={user}
          onLogout={logout}
          onOpenRanking={openRankingLive}
          onOpenShop={openShop}
        />
      )}

      {screen === "ranking" && (
        <RankingLive
          initialSchoolId={activeSchoolId}
          initialClassRoomId={activeClassRoomId}
          onBack={() => setScreen("dashboard")}
        />
      )}

      {screen === "shop" && (
        <Shop
          initialSchoolId={activeSchoolId}
          initialClassRoomId={activeClassRoomId}
          onBack={() => setScreen("dashboard")}
        />
      )}
    </>
  );
}