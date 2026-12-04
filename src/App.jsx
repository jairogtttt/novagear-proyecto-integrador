import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000/api";

const ICONOS_CATEGORIA = {
  "perifericos-gaming": "⌨️",
  "monitores": "🖥️",
  "laptops": "💻",
  "accesorios": "🎧",
  "componentes": "⚡",
};

export default function App() {
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [catSel, setCatSel] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [carrito, setCarrito] = useState([]);
  const [direccion, setDireccion] = useState("Av. Universitaria 1801, San Miguel, Lima");
  const [metodoPago, setMetodoPago] = useState("yape_plin");
  const [mensaje, setMensaje] = useState(null);
  const [errorApi, setErrorApi] = useState(false);
  const [vista, setVista] = useState("tienda");
  const [productoModal, setProductoModal] = useState(null);

  const cargarDatos = async () => {
    try {
      const [resCat, resProd, resPed] = await Promise.all([
        axios.get(API + "/categorias/"),
        axios.get(API + "/productos/", {
          params: { categoria: catSel || undefined, search: busqueda || undefined },
        }),
        axios.get(API + "/pedidos/"),
      ]);
      setCategorias(resCat.data);
      setProductos(resProd.data);
      setPedidos(resPed.data);
      setErrorApi(false);
    } catch {
      setErrorApi(true);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [catSel, busqueda]);

  const agregarCarrito = (prod) => {
    setCarrito((prev) => {
      const existe = prev.find((i) => i.producto.id === prod.id);
      if (existe) {
        if (existe.cantidad >= prod.stock) return prev;
        return prev.map((i) =>
          i.producto.id === prod.id ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [...prev, { producto: prod, cantidad: 1 }];
    });
  };

  const cambiarCantidad = (id, delta) => {
    setCarrito((prev) =>
      prev
        .map((i) => {
          if (i.producto.id !== id) return i;
          const nueva = i.cantidad + delta;
          if (nueva <= 0) return null;
          if (nueva > i.producto.stock) return i;
          return { ...i, cantidad: nueva };
        })
        .filter(Boolean)
    );
  };

  const confirmarPedido = async () => {
    try {
      const payload = {
        direccion_envio: direccion,
        metodo_pago: metodoPago,
        items: carrito.map((i) => ({
          producto_id: i.producto.id,
          cantidad: i.cantidad,
        })),
      };
      const { data } = await axios.post(API + "/pedidos/", payload);
      setMensaje({
        tipo: "exito",
        texto:
          "Orden " +
          data.codigo +
          " registrada con éxito por S/ " +
          Number(data.total).toFixed(2) +
          ". El inventario se actualizó automáticamente en Django.",
      });
      setCarrito([]);
      cargarDatos();
    } catch (err) {
      setMensaje({
        tipo: "error",
        texto:
          err.response?.data?.detail ||
          "No se pudo procesar el pedido. Verifica que el servidor de Django esté activo.",
      });
    }
  };

  const totalCarrito = carrito.reduce(
    (acc, i) => acc + Number(i.producto.precio) * i.cantidad,
    0
  );
  const totalUnidades = carrito.reduce((acc, i) => acc + i.cantidad, 0);

  return (
    <div style={{ maxWidth: 1280, margin: "0 auto", padding: "24px 20px 64px" }}>
      {/* Barra de Navegación Superior */}
      <header
        className="glass-panel"
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          padding: "18px 26px",
          borderRadius: 18,
          marginBottom: 24,
          borderColor: "rgba(56, 189, 248, 0.32)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: "linear-gradient(135deg, #38bdf8, #4f46e5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              boxShadow: "0 10px 22px rgba(56, 189, 248, 0.42)",
            }}
          >
            ⚡
          </div>
          <div>
            <h1
              className="brand-font"
              style={{
                fontSize: 23,
                fontWeight: 800,
                background: "linear-gradient(90deg, #ffffff 0%, #38bdf8 55%, #818cf8 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              NOVAGEAR STORE
            </h1>
            <p style={{ fontSize: 12.5, color: "#94a3b8", marginTop: 2, fontWeight: 500 }}>
              E-Commerce Especializado en Hardware, Periféricos y Estaciones Gaming
            </p>
          </div>
        </div>

        <nav style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <button
            onClick={() => setVista("tienda")}
            style={{
              padding: "10px 16px",
              borderRadius: 11,
              border: vista === "tienda" ? "1px solid #38bdf8" : "1px solid rgba(148,163,184,0.25)",
              background: vista === "tienda" ? "rgba(56, 189, 248, 0.2)" : "rgba(15, 23, 42, 0.65)",
              color: "#f8fafc",
              fontWeight: 700,
              fontSize: 13.5,
              cursor: "pointer",
            }}
          >
            🛒 Catálogo ({productos.length})
          </button>

          <button
            onClick={() => setVista("pedidos")}
            style={{
              padding: "10px 16px",
              borderRadius: 11,
              border: vista === "pedidos" ? "1px solid #818cf8" : "1px solid rgba(148,163,184,0.25)",
              background: vista === "pedidos" ? "rgba(99, 102, 241, 0.22)" : "rgba(15, 23, 42, 0.65)",
              color: "#f8fafc",
              fontWeight: 700,
              fontSize: 13.5,
              cursor: "pointer",
            }}
          >
            📦 Órdenes y Trazabilidad ({pedidos.length})
          </button>

          <a
            href="http://127.0.0.1:8000/admin/"
            target="_blank"
            rel="noreferrer"
            className="btn-3d-primary"
            style={{
              padding: "10px 18px",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 13.5,
            }}
          >
            🛡️ Panel Admin Django ↗
          </a>
        </nav>
      </header>

      {/* Portada Académica y Técnica del Proyecto Integrador */}
      <section
        className="glass-panel"
        style={{
          borderRadius: 22,
          padding: "30px 34px",
          marginBottom: 26,
          background:
            "linear-gradient(125deg, rgba(15, 23, 42, 0.94) 0%, rgba(30, 27, 75, 0.88) 52%, rgba(14, 116, 144, 0.48) 100%)",
          borderColor: "rgba(99, 102, 241, 0.38)",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.7fr) minmax(280px, 1fr)",
          gap: 26,
          alignItems: "center",
        }}
      >
        <div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <span
              style={{
                padding: "4px 12px",
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                background: "rgba(56, 189, 248, 0.16)",
                color: "#38bdf8",
                border: "1px solid rgba(56, 189, 248, 0.35)",
              }}
            >
              Proyecto Integrador • Full-Stack Web
            </span>
            <span
              style={{
                padding: "4px 12px",
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 700,
                background: "rgba(16, 185, 129, 0.16)",
                color: "#34d399",
                border: "1px solid rgba(16, 185, 129, 0.35)",
              }}
            >
              Django 6 Admin + REST API + React
            </span>
          </div>

          <h2 style={{ fontSize: 29, fontWeight: 800, lineHeight: 1.22, marginBottom: 10 }}>
            Arquitectura Integral de Comercio Electrónico y Gestión Administrativa
          </h2>
          <p style={{ color: "#cbd5e1", fontSize: 14.5, lineHeight: 1.65, marginBottom: 16 }}>
            Sistema desarrollado con <strong>Django</strong> para el modelado relacional (Categorías,
            Productos, Pedidos, Líneas de Detalle y Reseñas) y administración centralizada mediante{" "}
            <strong>ModelAdmin e Inlines</strong>, integrado con una interfaz cliente interactiva en{" "}
            <strong>React</strong>.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 12.5, color: "#94a3b8" }}>
            <span>✅ Control de Stock Atómico</span>
            <span>✅ Filtros y Búsqueda Relacional</span>
            <span>✅ Auditoría de Órdenes en Tiempo Real</span>
          </div>
        </div>

        {/* Tarjetas de Indicadores en Vivo */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          <div className="card-3d" style={{ padding: "18px 12px", textAlign: "center" }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#38bdf8" }}>{categorias.length}</div>
            <div style={{ fontSize: 12, color: "#cbd5e1", fontWeight: 600 }}>Categorías</div>
            <div style={{ fontSize: 10.5, color: "#64748b", marginTop: 2 }}>Modeladas</div>
          </div>
          <div className="card-3d" style={{ padding: "18px 12px", textAlign: "center" }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#818cf8" }}>{productos.length}</div>
            <div style={{ fontSize: 12, color: "#cbd5e1", fontWeight: 600 }}>Productos</div>
            <div style={{ fontSize: 10.5, color: "#64748b", marginTop: 2 }}>En Catálogo</div>
          </div>
          <div className="card-3d" style={{ padding: "18px 12px", textAlign: "center" }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#10b981" }}>{pedidos.length}</div>
            <div style={{ fontSize: 12, color: "#cbd5e1", fontWeight: 600 }}>Órdenes</div>
            <div style={{ fontSize: 10.5, color: "#64748b", marginTop: 2 }}>Procesadas</div>
          </div>
        </div>
      </section>

      {/* Aviso de Estado de Conexión Backend */}
      {errorApi && (
        <div
          style={{
            background: "rgba(220, 38, 38, 0.18)",
            border: "1px solid rgba(248, 113, 113, 0.55)",
            color: "#fecaca",
            padding: "14px 18px",
            borderRadius: 12,
            marginBottom: 20,
            fontSize: 14,
          }}
        >
          ⚠️ <strong>Servidor Backend desconectado:</strong> Ejecuta{" "}
          <code style={{ background: "rgba(0,0,0,0.45)", padding: "2px 6px", borderRadius: 4 }}>
            .\venv\Scripts\python.exe manage.py runserver
          </code>{" "}
          en <code style={{ background: "rgba(0,0,0,0.45)", padding: "2px 6px", borderRadius: 4 }}>C:\Users\xd\proyecto-integrador-novagear</code> y actualiza la página.
        </div>
      )}

      {/* Alerta de Confirmación de Pedido */}
      {mensaje && (
        <div
          style={{
            background: mensaje.tipo === "exito" ? "rgba(16, 185, 129, 0.18)" : "rgba(220, 38, 38, 0.18)",
            border: mensaje.tipo === "exito" ? "1px solid #10b981" : "1px solid #ef4444",
            color: mensaje.tipo === "exito" ? "#a7f3d0" : "#fecaca",
            padding: "14px 18px",
            borderRadius: 12,
            marginBottom: 20,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 500,
          }}
        >
          <span>{mensaje.tipo === "exito" ? "✅ " : "❌ "}{mensaje.texto}</span>
          <button
            onClick={() => setMensaje(null)}
            style={{ background: "transparent", border: "none", color: "inherit", cursor: "pointer", fontWeight: 800, fontSize: 16 }}
          >
            ✕
          </button>
        </div>
      )}

      {vista === "tienda" ? (
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2.25fr) minmax(320px, 1fr)", gap: 24, alignItems: "start" }}>
          {/* Columna Izquierda: Filtros y Catálogo 3D */}
          <div>
            {/* Píldoras de Categorías Rápidas */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
              <button
                onClick={() => setCatSel("")}
                style={{
                  padding: "7px 14px",
                  borderRadius: 999,
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  border: catSel === "" ? "1px solid #38bdf8" : "1px solid rgba(148,163,184,0.22)",
                  background: catSel === "" ? "rgba(56, 189, 248, 0.2)" : "rgba(15, 23, 42, 0.7)",
                  color: catSel === "" ? "#38bdf8" : "#cbd5e1",
                }}
              >
                Todos los equipos
              </button>
              {categorias.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCatSel(c.slug)}
                  style={{
                    padding: "7px 14px",
                    borderRadius: 999,
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: "pointer",
                    border: catSel === c.slug ? "1px solid #38bdf8" : "1px solid rgba(148,163,184,0.22)",
                    background: catSel === c.slug ? "rgba(56, 189, 248, 0.2)" : "rgba(15, 23, 42, 0.7)",
                    color: catSel === c.slug ? "#38bdf8" : "#cbd5e1",
                  }}
                >
                  {ICONOS_CATEGORIA[c.slug] || "🔹"} {c.nombre}
                </button>
              ))}
            </div>

            {/* Buscador */}
            <div className="glass-panel" style={{ display: "flex", gap: 12, padding: 12, borderRadius: 14, marginBottom: 20 }}>
              <input
                className="input-cyber"
                placeholder="🔍 Filtrar catálogo por nombre, marca, procesador o código SKU..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                style={{ flex: 1 }}
              />
            </div>

            {/* Grid de Productos 3D con Imágenes Reales */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(275px, 1fr))", gap: 18 }}>
              {productos.map((p) => {
                const catObj = categorias.find((c) => c.id === p.categoria);
                const icono = ICONOS_CATEGORIA[catObj?.slug] || "🎮";
                const stockColor = p.stock === 0 ? "#f87171" : p.stock <= 5 ? "#fbbf24" : "#34d399";
                const stockTexto =
                  p.stock === 0
                    ? "Agotado (0)"
                    : p.stock <= 5
                    ? "Stock bajo (" + p.stock + " uds.)"
                    : "Disponible (" + p.stock + " uds.)";

                return (
                  <article
                    key={p.id}
                    className="card-3d"
                    style={{ padding: 18, display: "flex", flexDirection: "column", justifyContent: "space-between" }}
                  >
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: "4px 10px",
                            borderRadius: 8,
                            background: "rgba(56, 189, 248, 0.14)",
                            color: "#38bdf8",
                            border: "1px solid rgba(56, 189, 248, 0.28)",
                          }}
                        >
                          {p.categoria_nombre}
                        </span>
                        <span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 700 }}>{p.sku}</span>
                      </div>

                      {/* Escaparate Fotográfico Real */}
                      <div
                        onClick={() => setProductoModal(p)}
                        title="Haz clic para ver ficha técnica ampliada"
                        style={{
                          height: 165,
                          borderRadius: 14,
                          marginBottom: 14,
                          cursor: "pointer",
                          overflow: "hidden",
                          background: "radial-gradient(circle at 50% 35%, rgba(56, 189, 248, 0.2), rgba(15, 23, 42, 0.95))",
                          border: "1px solid rgba(255, 255, 255, 0.1)",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          position: "relative",
                        }}
                      >
                        {p.imagen_url ? (
                          <img
                            src={p.imagen_url}
                            alt={p.nombre}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              display: "block",
                            }}
                          />
                        ) : (
                          <span style={{ fontSize: 42 }}>{icono}</span>
                        )}

                        <span
                          style={{
                            position: "absolute",
                            bottom: 8,
                            left: 8,
                            fontSize: 11,
                            fontWeight: 800,
                            padding: "3px 9px",
                            borderRadius: 7,
                            background: "rgba(6, 9, 19, 0.82)",
                            backdropFilter: "blur(6px)",
                            color: "#f8fafc",
                            border: "1px solid rgba(255,255,255,0.14)",
                          }}
                        >
                          {p.marca}
                        </span>

                        {p.destacado && (
                          <span
                            style={{
                              position: "absolute",
                              top: 8,
                              right: 8,
                              fontSize: 10,
                              fontWeight: 800,
                              padding: "3px 8px",
                              borderRadius: 6,
                              background: "linear-gradient(90deg, #f59e0b, #ea580c)",
                              color: "#fff",
                              boxShadow: "0 4px 10px rgba(0,0,0,0.45)",
                            }}
                          >
                            ★ DESTACADO
                          </span>
                        )}
                      </div>

                      <h3 style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.35, marginBottom: 8 }}>{p.nombre}</h3>
                      <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.55, marginBottom: 14 }}>{p.descripcion}</p>
                    </div>

                    <div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          paddingTop: 12,
                          borderTop: "1px solid rgba(148, 163, 184, 0.16)",
                          marginBottom: 14,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 11, color: "#94a3b8" }}>Precio contado</div>
                          <div style={{ fontSize: 20, fontWeight: 800, color: "#f8fafc" }}>
                            S/ {Number(p.precio).toFixed(2)}
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: 11.5,
                            fontWeight: 700,
                            color: stockColor,
                            background: "rgba(15, 23, 42, 0.85)",
                            padding: "4px 10px",
                            borderRadius: 8,
                            border: "1px solid rgba(148,163,184,0.22)",
                          }}
                        >
                          {stockTexto}
                        </span>
                      </div>

                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          onClick={() => setProductoModal(p)}
                          style={{
                            padding: "10px 12px",
                            borderRadius: 11,
                            border: "1px solid rgba(148,163,184,0.28)",
                            background: "rgba(15, 23, 42, 0.7)",
                            color: "#e2e8f0",
                            fontSize: 12.5,
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          Ficha
                        </button>
                        <button
                          disabled={p.stock === 0}
                          onClick={() => agregarCarrito(p)}
                          className="btn-3d-primary"
                          style={{ flex: 1, padding: "10px 14px", fontSize: 13 }}
                        >
                          {p.stock === 0 ? "Sin stock" : "+ Agregar al carrito"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Columna Derecha: Carrito de Compra */}
          <aside className="glass-panel" style={{ borderRadius: 18, padding: 22, position: "sticky", top: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 800 }}>🛍️ Orden de Compra</h3>
              <span
                style={{
                  background: "rgba(56, 189, 248, 0.2)",
                  color: "#38bdf8",
                  fontSize: 12,
                  fontWeight: 700,
                  padding: "3px 10px",
                  borderRadius: 999,
                }}
              >
                {totalUnidades} {totalUnidades === 1 ? "ítem" : "ítems"}
              </span>
            </div>

            {carrito.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "34px 16px",
                  borderRadius: 14,
                  border: "1px dashed rgba(148, 163, 184, 0.28)",
                  color: "#94a3b8",
                  fontSize: 13.5,
                }}
              >
                Selecciona uno o más equipos del catálogo para generar una orden real en la base de datos de Django.
              </div>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
                  {carrito.map((i) => (
                    <div
                      key={i.producto.id}
                      style={{
                        background: "rgba(15, 23, 42, 0.8)",
                        border: "1px solid rgba(148, 163, 184, 0.16)",
                        borderRadius: 12,
                        padding: "10px 12px",
                      }}
                    >
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{i.producto.nombre}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <button
                            onClick={() => cambiarCantidad(i.producto.id, -1)}
                            style={{ width: 26, height: 26, borderRadius: 7, border: "1px solid #475569", background: "#1e293b", color: "#fff", cursor: "pointer", fontWeight: 700 }}
                          >
                            -
                          </button>
                          <span style={{ fontSize: 13.5, fontWeight: 800 }}>{i.cantidad}</span>
                          <button
                            onClick={() => cambiarCantidad(i.producto.id, 1)}
                            style={{ width: 26, height: 26, borderRadius: 7, border: "1px solid #475569", background: "#1e293b", color: "#fff", cursor: "pointer", fontWeight: 700 }}
                          >
                            +
                          </button>
                        </div>
                        <strong style={{ color: "#38bdf8", fontSize: 14 }}>
                          S/ {(Number(i.producto.precio) * i.cantidad).toFixed(2)}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
                  <label style={{ fontSize: 12, color: "#cbd5e1", fontWeight: 600 }}>
                    Dirección de despacho
                    <input
                      className="input-cyber"
                      value={direccion}
                      onChange={(e) => setDireccion(e.target.value)}
                      style={{ width: "100%", marginTop: 4 }}
                    />
                  </label>

                  <label style={{ fontSize: 12, color: "#cbd5e1", fontWeight: 600 }}>
                    Modalidad de pago
                    <select
                      className="input-cyber"
                      value={metodoPago}
                      onChange={(e) => setMetodoPago(e.target.value)}
                      style={{ width: "100%", marginTop: 4 }}
                    >
                      <option value="yape_plin">Yape / Plin Instantáneo</option>
                      <option value="tarjeta">Tarjeta de Crédito / Débito</option>
                      <option value="transferencia">Transferencia Bancaria</option>
                    </select>
                  </label>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "14px 0",
                    borderTop: "1px solid rgba(148, 163, 184, 0.22)",
                    marginBottom: 14,
                  }}
                >
                  <span style={{ color: "#cbd5e1", fontWeight: 700 }}>Total (incl. IGV)</span>
                  <span style={{ fontSize: 23, fontWeight: 800, color: "#10b981" }}>
                    S/ {totalCarrito.toFixed(2)}
                  </span>
                </div>

                <button onClick={confirmarPedido} className="btn-3d-emerald" style={{ width: "100%", padding: "12px 16px", fontSize: 14 }}>
                  Confirmar Orden en Django
                </button>
              </>
            )}
          </aside>
        </div>
      ) : (
        /* Vista de Órdenes y Trazabilidad */
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h2 style={{ fontSize: 22, fontWeight: 800 }}>📦 Historial y Trazabilidad de Órdenes</h2>
            <a
              href="http://127.0.0.1:8000/admin/tienda/pedido/"
              target="_blank"
              rel="noreferrer"
              style={{ color: "#38bdf8", fontSize: 13.5, fontWeight: 700, textDecoration: "none" }}
            >
              Gestionar estados en Django Admin ↗
            </a>
          </div>
          <div style={{ display: "grid", gap: 16 }}>
            {pedidos.map((ped) => (
              <div key={ped.id} className="card-3d" style={{ padding: 22 }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div>
                    <span style={{ fontSize: 17, fontWeight: 800, color: "#38bdf8", marginRight: 12 }}>{ped.codigo}</span>
                    <span style={{ fontSize: 13.5, color: "#cbd5e1" }}>
                      Cliente registrado: <strong>{ped.cliente_nombre}</strong>
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span
                      style={{
                        padding: "4px 12px",
                        borderRadius: 999,
                        fontSize: 11.5,
                        fontWeight: 800,
                        textTransform: "uppercase",
                        background: "rgba(16, 185, 129, 0.18)",
                        color: "#34d399",
                        border: "1px solid rgba(16, 185, 129, 0.38)",
                      }}
                    >
                      {ped.estado}
                    </span>
                    <strong style={{ fontSize: 19, color: "#f8fafc" }}>S/ {Number(ped.total).toFixed(2)}</strong>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 12 }}>📍 Dirección de entrega: {ped.direccion_envio}</p>
                <div style={{ background: "rgba(15, 23, 42, 0.78)", borderRadius: 12, padding: "12px 16px" }}>
                  {ped.detalles.map((d) => (
                    <div key={d.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, padding: "4px 0" }}>
                      <span>
                        <strong>{d.cantidad} ×</strong> {d.producto_nombre}
                      </span>
                      <span style={{ color: "#cbd5e1" }}>S/ {Number(d.precio_unitario).toFixed(2)} c/u</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal de Ficha Técnica del Producto con Fotografía */}
      {productoModal && (
        <div
          onClick={() => setProductoModal(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(2, 6, 23, 0.84)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
            zIndex: 50,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-3d"
            style={{ maxWidth: 560, width: "100%", padding: 26, borderColor: "#38bdf8" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 12, fontWeight: 800, color: "#38bdf8" }}>
                {productoModal.categoria_nombre} • {productoModal.sku}
              </span>
              <button
                onClick={() => setProductoModal(null)}
                style={{ background: "transparent", border: "none", color: "#94a3b8", fontSize: 18, cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            {productoModal.imagen_url && (
              <div style={{ height: 210, borderRadius: 14, overflow: "hidden", marginBottom: 16, border: "1px solid rgba(255,255,255,0.12)" }}>
                <img
                  src={productoModal.imagen_url}
                  alt={productoModal.nombre}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            )}

            <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>{productoModal.nombre}</h3>
            <p style={{ fontSize: 13.5, color: "#cbd5e1", lineHeight: 1.65, marginBottom: 18 }}>
              {productoModal.descripcion}
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 16px",
                borderRadius: 12,
                background: "rgba(15, 23, 42, 0.85)",
                marginBottom: 18,
              }}
            >
              <div>
                <div style={{ fontSize: 11.5, color: "#94a3b8" }}>Fabricante</div>
                <strong style={{ fontSize: 15 }}>{productoModal.marca}</strong>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: "#94a3b8" }}>Inventario</div>
                <strong style={{ fontSize: 15, color: productoModal.stock > 0 ? "#34d399" : "#f87171" }}>
                  {productoModal.stock} unidades
                </strong>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: "#94a3b8" }}>Precio</div>
                <strong style={{ fontSize: 18, color: "#38bdf8" }}>S/ {Number(productoModal.precio).toFixed(2)}</strong>
              </div>
            </div>
            <button
              disabled={productoModal.stock === 0}
              onClick={() => {
                agregarCarrito(productoModal);
                setProductoModal(null);
              }}
              className="btn-3d-primary"
              style={{ width: "100%", padding: "12px 16px", fontSize: 14 }}
            >
              {productoModal.stock === 0 ? "Agotado temporalmente" : "+ Añadir al carrito y cerrar"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
