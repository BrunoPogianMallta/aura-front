import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./StudentPortal.css";
import StudentAvatar from "../../components/avatar/StudentAvatar";

const API_URL = "http://localhost:3002";

function getItemIcon(type) {
  const normalized = String(type || "").toUpperCase();

  if (normalized === "AVATAR") return "🧑‍🚀";
  if (normalized === "TITLE") return "⚡";
  if (normalized === "PET") return "🐾";
  if (normalized === "FRAME") return "🏆";
  if (normalized === "EFFECT") return "🔥";
  if (normalized === "HEAD") return "🪖";
  if (normalized === "BODY") return "🛡️";
  if (normalized === "WEAPON") return "⚔️";
  if (normalized === "AURA") return "✨";

  return "🎁";
}

function getNextLevelXp(xp) {
  const currentLevelXp = xp % 100;

  return {
    current: currentLevelXp,
    required: 100,
    percent: Math.min(currentLevelXp, 100),
  };
}

export default function StudentPortal({
  onLogout,
}) {
  const [student, setStudent] =
    useState(null);

  const [shopItems, setShopItems] =
    useState([]);

  const [ranking, setRanking] =
    useState([]);

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState("info");

  const [loading, setLoading] =
    useState(true);

  const [actionLoading, setActionLoading] =
    useState("");

  const [activeTab, setActiveTab] =
    useState("profile");

  const progress = useMemo(() => {
    if (!student) {
      return {
        current: 0,
        required: 100,
        percent: 0,
      };
    }

    return getNextLevelXp(
      student.xp || 0
    );
  }, [student]);

  const equippedByType = useMemo(() => {
    const map = {};

    student?.equipped?.forEach((equip) => {
      const slot = String(
        equip.item?.slot ||
          equip.item?.type ||
          ""
      ).toUpperCase();

      map[slot] = equip;
    });

    return map;
  }, [student]);

  async function loadClassRanking(
    classRoomId
  ) {
    if (!classRoomId) return;

    try {
      const response = await axios.get(
        `${API_URL}/ranking/class/${classRoomId}`
      );

      setRanking(
        response.data.ranking || []
      );
    } catch (error) {
      console.error(
        "Erro ao carregar ranking:",
        error
      );
    }
  }

  async function loadProfile() {
    try {
      const token =
        localStorage.getItem(
          "aura_token"
        );

      const response = await axios.get(
        `${API_URL}/students/me/profile`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const loadedStudent =
        response.data.student;

      setStudent(loadedStudent);

      await loadClassRanking(
        loadedStudent.classRoomId
      );
    } catch (error) {
      console.error(
        "Erro ao carregar perfil:",
        error
      );

      setMessage(
        "Não foi possível carregar seu perfil."
      );

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  async function loadShop() {
    try {
      const response = await axios.get(
        `${API_URL}/shop/items`
      );

      setShopItems(
        response.data.items || []
      );
    } catch (error) {
      console.error(
        "Erro ao carregar loja:",
        error
      );
    }
  }

  async function buyItem(itemId) {
    try {
      const token =
        localStorage.getItem(
          "aura_token"
        );

      setActionLoading(`buy-${itemId}`);

      await axios.post(
        `${API_URL}/students/me/shop/buy`,
        { itemId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(
        "Item comprado com sucesso!"
      );

      setMessageType("success");

      await loadProfile();
    } catch (error) {
      setMessage(
        error.response?.data?.error ||
          "Erro ao comprar item."
      );

      setMessageType("error");
    } finally {
      setActionLoading("");
    }
  }

  async function equipItem(itemId) {
    try {
      const token =
        localStorage.getItem(
          "aura_token"
        );

      setActionLoading(
        `equip-${itemId}`
      );

      await axios.post(
        `${API_URL}/students/me/equip`,
        { itemId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(
        "Item equipado com sucesso!"
      );

      setMessageType("success");

      await loadProfile();
    } catch (error) {
      setMessage(
        error.response?.data?.error ||
          "Erro ao equipar item."
      );

      setMessageType("error");
    } finally {
      setActionLoading("");
    }
  }

  async function unequipItem(slot) {
    try {
      const token =
        localStorage.getItem(
          "aura_token"
        );

      setActionLoading(
        `unequip-${slot}`
      );

      await axios.post(
        `${API_URL}/students/me/unequip`,
        { slot },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage("Item removido!");
      setMessageType("success");

      await loadProfile();
    } catch (error) {
      setMessage(
        error.response?.data?.error ||
          "Erro ao remover item."
      );

      setMessageType("error");
    } finally {
      setActionLoading("");
    }
  }

  useEffect(() => {
    loadProfile();
    loadShop();
  }, []);

  if (loading) {
    return (
      <main className="student-shell">
        <div className="student-loading-card">
          <div className="loading-core">
            ⚡
          </div>

          <h1>
            Carregando Portal...
          </h1>
        </div>
      </main>
    );
  }

  if (!student) {
    return (
      <main className="student-shell">
        <div className="student-loading-card">
          <div className="loading-core">
            ❌
          </div>

          <h1>
            Perfil não encontrado
          </h1>

          <button
            className="danger-btn"
            onClick={onLogout}
          >
            Sair
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="student-shell">
      {/* TOPBAR */}

      <header className="student-topbar">
        <div className="topbar-left">
          <span className="student-badge">
            AURA+
          </span>

          <div className="topbar-player">
            <div className="topbar-avatar">
              ⚡
            </div>

            <div>
              <span className="topbar-label">
                PLAYER ONLINE
              </span>

              <h1>
                {student.nickname ||
                  student.name}
              </h1>
            </div>
          </div>

          <div className="topbar-meta">
            <div className="meta-pill aura">
              ✨ {student.aura}
            </div>

            <div className="meta-pill credits">
              🪙 {student.credits}
            </div>

            <div className="meta-pill">
              🏫{" "}
              {
                student.classRoom
                  ?.name
              }
            </div>
          </div>
        </div>

        <button
          className="danger-btn"
          onClick={onLogout}
        >
          Sair
        </button>
      </header>

      {/* TABS */}

      <nav className="portal-tabs">
        <button
          className={
            activeTab === "profile"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveTab("profile")
          }
        >
          Perfil
        </button>

        <button
          className={
            activeTab === "inventory"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveTab("inventory")
          }
        >
          Inventário
        </button>

        <button
          className={
            activeTab === "shop"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveTab("shop")
          }
        >
          Loja
        </button>

        <button
          className={
            activeTab === "ranking"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveTab("ranking")
          }
        >
          Ranking
        </button>
      </nav>

      {/* ALERT */}

      {message && (
        <div
          className={`student-alert ${messageType}`}
        >
          {message}
        </div>
      )}

      {/* PROFILE */}

      {activeTab === "profile" && (
        <>
          <section className="student-hero-premium">
            <div className="hero-left">
              <div className="hero-avatar-card">
                <div className="avatar-glow" />

                <StudentAvatar
                  equipped={
                    equippedByType
                  }
                  size={280}
                />

                <div className="hero-level-badge">
                  LVL {student.level}
                </div>
              </div>
            </div>

            <div className="hero-center">
              <span className="hero-kicker">
                PLAYER PROFILE
              </span>

              <h1>
                {student.nickname ||
                  student.name}
              </h1>

              <p className="hero-subtitle">
                {student.title ||
                  "Aluno Aura"}
              </p>

              <div className="hero-tags">
                <span>
                  {student.auraTier}
                </span>

                <span>
                  {
                    student
                      .classRoom?.name
                  }
                </span>

                <span>
                  {
                    student
                      .classRoom
                      ?.school?.name
                  }
                </span>
              </div>

              <div className="hero-progress-card">
                <div className="hero-progress-top">
                  <strong>
                    Progressão
                  </strong>

                  <span>
                    {
                      progress.current
                    }
                    /100 XP
                  </span>
                </div>

                <div className="hero-progress-bar">
                  <div
                    className="hero-progress-fill"
                    style={{
                      width: `${progress.percent}%`,
                    }}
                  />
                </div>
              </div>

              <div className="hero-metrics">
                <div className="metric-pill xp">
                  ⚡ {student.xp} XP
                </div>

                <div className="metric-pill aura">
                  ✨ {student.aura} Aura
                </div>

                <div className="metric-pill credits">
                  🪙 {student.credits} Credits
                </div>
              </div>
            </div>

            <div className="hero-right">
              <div className="rank-card">
                <span>
                  RANK DA TURMA
                </span>

                <strong>
                  #
                  {Math.max(
                    ranking.findIndex(
                      (p) =>
                        p.id ===
                        student.id
                    ) + 1,
                    1
                  )}
                </strong>

                <p>
                  Continue evoluindo
                  para subir no ranking.
                </p>
              </div>
            </div>
          </section>

          <section className="student-stats-grid">
            <article className="stat-card">
              <span>XP</span>

              <strong>
                {student.xp}
              </strong>

              <small>
                Progressão
              </small>
            </article>

            <article className="stat-card">
              <span>AURA</span>

              <strong>
                {student.aura}
              </strong>

              <small>
                Reputação
              </small>
            </article>

            <article className="stat-card">
              <span>CREDITS</span>

              <strong>
                {student.credits}
              </strong>

              <small>
                Loja
              </small>
            </article>

            <article className="stat-card">
              <span>ITENS</span>

              <strong>
                {student.inventory
                  ?.length || 0}
              </strong>

              <small>
                Inventário
              </small>
            </article>
          </section>
        </>
      )}

      {/* INVENTORY */}

      {activeTab ===
        "inventory" && (
        <section className="student-section">
          <div className="section-heading">
            <div>
              <span>BAG</span>

              <h2>
                Inventário
              </h2>
            </div>
          </div>

          <div className="student-items-grid">
            {student.inventory?.map(
              (inventory) => {
                const slot = String(
                  inventory.item
                    .slot ||
                    inventory.item
                      .type ||
                    ""
                ).toUpperCase();

                const isEquipped =
                  equippedByType[
                    slot
                  ]?.item?.id ===
                  inventory.item.id;

                return (
                  <article
                    key={
                      inventory.id
                    }
                    className="student-item-card"
                  >
                    <div className="item-preview">
                      {getItemIcon(
                        slot
                      )}
                    </div>

                    <div className="item-content">
                      <span>
                        {slot}
                      </span>

                      <h3>
                        {
                          inventory.item
                            .name
                        }
                      </h3>

                      <p>
                        {
                          inventory.item
                            .rarity
                        }
                      </p>
                    </div>

                    {isEquipped ? (
                      <button
                        className="danger-btn"
                        onClick={() =>
                          unequipItem(
                            slot
                          )
                        }
                      >
                        Remover
                      </button>
                    ) : (
                      <button
                        className="primary-btn"
                        onClick={() =>
                          equipItem(
                            inventory
                              .item.id
                          )
                        }
                      >
                        Equipar
                      </button>
                    )}
                  </article>
                );
              }
            )}
          </div>
        </section>
      )}

      {/* SHOP */}

      {activeTab === "shop" && (
        <section className="student-section">
          <div className="section-heading">
            <div>
              <span>
                MARKETPLACE
              </span>

              <h2>
                Loja Aura
              </h2>
            </div>
          </div>

          <div className="student-items-grid">
            {shopItems.map((item) => {
              const owned =
                student.inventory?.some(
                  (inv) =>
                    inv.itemId ===
                    item.id
                );

              return (
                <article
                  key={item.id}
                  className="shop-card"
                >
                  <div className="item-preview">
                    {getItemIcon(
                      item.type
                    )}
                  </div>

                  <div className="item-content">
                    <span>
                      {item.type}
                    </span>

                    <h3>
                      {item.name}
                    </h3>

                    <p>
                      {
                        item.description
                      }
                    </p>
                  </div>

                  <div className="shop-card-footer">
                    <strong>
                      {item.price} credits
                    </strong>

                    {owned ? (
                      <button className="equipped-btn">
                        Comprado
                      </button>
                    ) : (
                      <button
                        className="primary-btn"
                        onClick={() =>
                          buyItem(
                            item.id
                          )
                        }
                      >
                        Comprar
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* RANKING */}

      {activeTab ===
        "ranking" && (
        <section className="student-section">
          <div className="section-heading">
            <div>
              <span>
                RANKING
              </span>

              <h2>
                Minha Turma
              </h2>
            </div>
          </div>

          <div className="student-ranking-list">
            {ranking.map(
              (player, index) => (
                <article
                  key={player.id}
                  className={`student-ranking-row ${
                    player.id ===
                    student.id
                      ? "current-player"
                      : ""
                  }`}
                >
                  <strong>
                    #{index + 1}
                  </strong>

                  <div className="ranking-avatar">
                    {index === 0
                      ? "🏆"
                      : "⚡"}
                  </div>

                  <div>
                    <h3>
                      {player.name}
                    </h3>

                    <p>
                      {
                        player.auraTier
                      }
                    </p>
                  </div>

                  <span>
                    {player.aura} Aura
                  </span>
                </article>
              )
            )}
          </div>
        </section>
      )}
    </main>
  );
}