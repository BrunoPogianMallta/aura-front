import { useEffect, useState } from "react";
import api from "../services/api";
import "./Shop.css";

const API_URL = "http://localhost:3002";

function getRarityClass(rarity) {
  if (rarity === "LEGENDARY") return "rarity-legendary";
  if (rarity === "EPIC") return "rarity-epic";
  if (rarity === "RARE") return "rarity-rare";

  return "rarity-common";
}

export default function Shop({ onBack }) {

  const [students, setStudents] = useState([]);
  const [items, setItems] = useState([]);

  const [inventory, setInventory] = useState([]);
  const [equipped, setEquipped] = useState([]);

  const [selectedStudentId, setSelectedStudentId] =
    useState("");

  const [message, setMessage] = useState("");

  const selectedStudent = students.find(
    (s) => s.id === selectedStudentId
  );

  async function loadStudents() {

    try {

      const response = await api.get("/students");

      console.log("STUDENTS:", response.data);

      setStudents(response.data.students || []);

      if (response.data.students?.length > 0) {

        setSelectedStudentId(
          response.data.students[0].id
        );
      }

    } catch (error) {

      console.error("ERRO STUDENTS:", error);
    }
  }

  async function loadShop() {

    try {

      const response = await api.get("/shop/items");

      console.log("SHOP:", response.data);

      setItems(response.data.items || []);

    } catch (error) {

      console.error("ERRO SHOP:", error);
    }
  }

  async function loadInventory(studentId) {

    if (!studentId) return;

    try {

      const response = await api.get(
        `/students/${studentId}/inventory`
      );

      console.log("INVENTORY:", response.data);

      setInventory(response.data.inventory || []);
      setEquipped(response.data.equipped || []);

    } catch (error) {

      console.error("ERRO INVENTORY:", error);
    }
  }

  useEffect(() => {

    loadStudents();
    loadShop();

  }, []);

  useEffect(() => {

    loadInventory(selectedStudentId);

  }, [selectedStudentId]);

  function ownsItem(itemId) {

    return inventory.some(
      (entry) => entry.itemId === itemId
    );
  }

  function isEquipped(itemId) {

    return equipped.some(
      (entry) => entry.itemId === itemId
    );
  }

  async function buyItem(itemId) {

    try {

      setMessage("");

      await api.post("/shop/buy", {
        studentId: selectedStudentId,
        itemId,
      });

      setMessage(
        "Item comprado com sucesso!"
      );

      await loadStudents();
      await loadInventory(selectedStudentId);

    } catch (error) {

      console.error(error);

      setMessage(
        error.response?.data?.error ||
        "Erro ao comprar item."
      );
    }
  }

  async function equipItem(itemId) {

    try {

      setMessage("");

      await api.post(
        `/students/${selectedStudentId}/equip`,
        {
          itemId,
        }
      );

      setMessage(
        "Item equipado com sucesso!"
      );

      await loadInventory(selectedStudentId);

    } catch (error) {

      console.error(error);

      setMessage(
        error.response?.data?.error ||
        "Erro ao equipar item."
      );
    }
  }

  return (

    <div className="shop-screen">

      <header className="shop-header">

        <div>

          <span className="shop-badge">
            MARKETPLACE
          </span>

          <h1>
            🛒 Loja de Aura
          </h1>

          <p>
            Compre armaduras,
            armas, pets,
            auras e cosméticos.
          </p>

        </div>

        <button onClick={onBack}>
          Voltar
        </button>

      </header>

      <section className="shop-player-panel">

        <div>

          <label>
            Player
          </label>

          <select
            value={selectedStudentId}
            onChange={(e) =>
              setSelectedStudentId(
                e.target.value
              )
            }
          >

            {students.map((student) => (

              <option
                key={student.id}
                value={student.id}
              >
                {student.name}
              </option>

            ))}

          </select>

        </div>

        {selectedStudent && (

          <div className="wallet-card">

            <strong>
              {selectedStudent.name}
            </strong>

            <span>
              Credits:
              {" "}
              {selectedStudent.credits}
            </span>

            <span>
              Aura:
              {" "}
              {selectedStudent.aura}
            </span>

            <span>
              XP:
              {" "}
              {selectedStudent.xp}
            </span>

          </div>

        )}

      </section>

      {message && (

        <div className="shop-message">
          {message}
        </div>

      )}

      <main className="shop-grid">

        {items.length === 0 && (

          <div
            style={{
              color: "white",
              fontSize: 20,
            }}
          >
            Nenhum item encontrado.
          </div>

        )}

        {items.map((item) => (

          <article
            key={item.id}
            className={`
              shop-item-card
              ${getRarityClass(item.rarity)}
            `}
          >

            <div className="item-image">

              <img
                src={`${API_URL}${item.asset}`}
                alt={item.name}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                }}
              />

            </div>

            <div className="item-info">

              <span className="item-type">
                {item.type}
              </span>

              <h2>
                {item.name}
              </h2>

              <p>
                {item.description}
              </p>

            </div>

            <div className="item-footer">

              <strong>
                {item.price} credits
              </strong>

              {!ownsItem(item.id) && (

                <button
                  onClick={() =>
                    buyItem(item.id)
                  }
                >
                  Comprar
                </button>

              )}

              {ownsItem(item.id) &&
                !isEquipped(item.id) && (

                <button
                  className="equip-btn"
                  onClick={() =>
                    equipItem(item.id)
                  }
                >
                  Equipar
                </button>

              )}

              {isEquipped(item.id) && (

                <button
                  className="equipped-btn"
                  disabled
                >
                  Equipado
                </button>

              )}

            </div>

          </article>

        ))}

      </main>

    </div>
  );
}