import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000/api";

const ICONOS_CATEGORIA = {
  "perifericos-gaming": "⌨️",
  "monitores": "🖥️",
  "laptops": "💻",
  "accesorios": "🔌",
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
        texto: "Orden " + data.codigo + " confirmada correctamente por un total de S/ " + Number(data.total).toFixed(2) + ".",
      });
      setCarrito([]);
      cargarDatos();
    } catch (err) {
      setMensaje({
        tipo: "error",
        texto: err.response?.data?.detail || "No se pudo procesar el pedido. Verifica la conexión con el servidor.",
      });
    }
  };

  const totalCarrito = carrito.reduce(
    (acc, i) => acc + Number(i.producto.precio) * i.cantidad,
    0
  );
  const totalUnidades = carrito.reduce((acc, i) => acc + i.cantidad, 0);

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: "24px 20px 60px" }}>
      {/* Barra de Navegación Superior 3D */}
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
          marginBottom: 26,
          borderColor: "rgba(56, 189, 248, 0.3)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              background: "linear-gradient(135deg, #38bdf8, #6366f1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              boxShadow: "0 8px 20px rgba(56, 189, 248, 0.4)",
            }}
          >
            ⚡
          </div>
          <div>
            <h1
              className="brand-font"
              style={{
                fontSize: 24,
                fontWeight: 800,
                background: "linear-gradient(90deg, #f8fafc, #38bdf8, #818cf8)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              NOVAGEAR STORE
            </h1>
            <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
              Plataforma E-Commerce de Hardware, Gaming y Estaciones de Trabajo
            </p>
          </div>
        </div>

        <nav style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <button
            onClick={() => setVista("tienda")}
            style={{
              padding: "10px 16px",
              borderRadius: 10,
              border: vista === "tienda" ? "1px solid #38bdf8" : "1px solid rgba(148,163,184,0.25)",
              background: vista === "tienda" ? "rgba(56, 189, 248, 0.18)" : "rgba(15, 23, 42, 0.6)",
              color: "#f8fafc",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            🛒 Catálogo ({productos.length})
          </button>

          <button
            onClick={() => setVista("pedidos")}
            style={{
              padding: "10px 16px",
              borderRadius: 10,
              border: vista === "pedidos" ? "1px solid #818cf8" : "1px solid rgba(148,163,184,0.25)",
              background: vista === "pedidos" ? "rgba(129, 140, 248, 0.2)" : "rgba(15, 23, 42, 0.6)",
              color: "#f8fafc",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            📦 Historial de Pedidos ({pedidos.length})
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
              fontSize: 14,
            }}
          >
            🛡️ Administración Django ↗
          </a>
        </nav>
      </header>

      {/* Banner Hero 3D */}
      <section
        className="glass-panel"
        style={{
          borderRadius: 20,
          padding: "28px 32px",
          marginBottom: 26,
          background: "linear-gradient(120deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 27, 75, 0.85) 55%, rgba(14, 116, 144, 0.45) 100%)",
          borderColor: "rgba(129, 140, 248, 0.35)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 20,
        }}
      >
        <div style={{ maxWidth: 660 }}>
          <span
            style={{
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              background: "rgba(56, 189, 248, 0.16)",
              color: "#38bdf8",
              border: "1px solid rgba(56, 189, 248, 0.35)",
              marginBottom: 10,
            }}
          >
            Proyecto Integrador • Arquitectura Full-Stack Django + React
          </span>
          <h2 style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.25, marginBottom: 8 }}>
            Equipamiento de Alto Rendimiento con Gestión Centralizada
          </h2>
          <p style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.6 }}>
            Explora nuestro catálogo sincronizado en tiempo real con la API REST de Django. Cada orden actualiza el inventario de forma atómica y se audita desde el panel administrativo.
          </p>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          <div className="card-3d" style={{ padding: "14px 20px", textAlign: "center", minWidth: 115 }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#38bdf8" }}>{categorias.length}</div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>Categorías</div>
          </div>
          <div className="card-3d" style={{ padding: "14px 20px", textAlign: "center", minWidth: 115 }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#818cf8" }}>{productos.length}</div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>Productos</div>
          </div>
          <div className="card-3d" style={{ padding: "14px 20px", textAlign: "center", minWidth: 115 }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#10b981" }}>{pedidos.length}</div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>Órdenes</div>
          </div>
        </div>
      </section>

      {/* Aviso si Django no está encendido */}
      {errorApi && (
        <div
          style={{
            background: "rgba(220, 38, 38, 0.16)",
            border: "1px solid rgba(248, 113, 113, 0.5)",
            color: "#fecaca",
            padding: "14px 18px",
            borderRadius: 12,
            marginBottom: 20,
            fontSize: 14,
          }}
        >
          ⚠️ <strong>Servidor Backend desconectado:</strong> Enciende Django ejecutando{" "}
          <code style={{ background: "rgba(0,0,0,0.4)", padding: "2px 6px", borderRadius: 4 }}>
            .\venv\Scripts\python.exe manage.py runserver
          </code>{" "}
          en <code style={{ background: "rgba(0,0,0,0.4)", padding: "2px 6px", borderRadius: 4 }}>C:\Users\xd\proyecto-integrador-novagear</code> y recarga esta página.
        </div>
      )}

      {/* Notificación de pedido */}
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
          }}
        >
          <span>{mensaje.tipo === "exito" ? "✅ " : "❌ "}{mensaje.texto}</span>
          <button
            onClick={() => setMensaje(null)}
            style={{ background: "transparent", border: "none", color: "inherit", cursor: "pointer", fontWeight: 700 }}
          >
            ✕
          </button>
        </div>
      )}

      {vista === "tienda" ? (
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2.2fr) minmax(310px, 1fr)", gap: 24, alignItems: "start" }}>
          {/* Columna Catálogo */}
          <div>
            {/* Barra de Filtros */}
            <div
              className="glass-panel"
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
                padding: 14,
                borderRadius: 14,
                marginBottom: 20,
              }}
            >
              <input
                className="input-cyber"
                placeholder="🔍 Buscar por nombre, marca o especificación..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                style={{ flex: 1, minWidth: 220 }}
              />
              <select
                className="input-cyber"
                value={catSel}
                onChange={(e) => setCatSel(e.target.value)}
                style={{ minWidth: 210 }}
              >
                <option value="">Todas las categorías ({categorias.length})</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Cuadrícula de Productos 3D */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 18 }}>
              {productos.map((p) => {
                const icono = ICONOS_CATEGORIA[categorias.find((c) => c.id === p.categoria)?.slug] || "🎮";
                const stockColor = p.stock === 0 ? "#f87171" : p.stock <= 5 ? "#fbbf24" : "#34d399";
                const stockTexto = p.stock === 0 ? "Agotado" : p.stock <= 5 ? "Últimas " + p.stock + " uds." : "En stock (" + p.stock + ")";

                return (
                  <article key={p.id} className="card-3d" style={{ padding: 20, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: "4px 10px",
                            borderRadius: 8,
                            background: "rgba(56, 189, 248, 0.14)",
                            color: "#38bdf8",
                            border: "1px solid rgba(56, 189, 248, 0.25)",
                          }}
                        >
                          {p.categoria_nombre}
                        </span>
                        <span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>{p.sku}</span>
                      </div>

                      {/* Escaparate visual 3D del hardware */}
                      <div
                        style={{
                          height: 105,
                          borderRadius: 12,
                          marginBottom: 14,
                          background: "radial-gradient(circle at center, rgba(56, 189, 248, 0.22), rgba(15, 23, 42, 0.9))",
                          border: "1px solid rgba(255, 255, 255, 0.08)",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          position: "relative",
                        }}
                      >
                        <span style={{ fontSize: 38, filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.6))" }}>{icono}</span>
                        <span style={{ fontSize: 11, color: "#cbd5e1", marginTop: 4, fontWeight: 600 }}>{p.marca}</span>
                        {p.destacado && (
                          <span
                            style={{
                              position: "absolute",
                              top: 8,
                              right: 8,
                              fontSize: 10,
                              fontWeight: 700,
                              padding: "2px 8px",
                              borderRadius: 6,
                              background: "linear-gradient(90deg, #f59e0b, #ea580c)",
                              color: "#fff",
                            }}
                          >
                            ★ DESTACADO
                          </span>
                        )}
                      </div>

                      <h3 style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.35, marginBottom: 8 }}>{p.nombre}</h3>
                      <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.5, marginBottom: 14 }}>{p.descripcion}</p>
                    </div>

                    <div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          paddingTop: 12,
                          borderTop: "1px solid rgba(148, 163, 184, 0.15)",
                          marginBottom: 14,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 11, color: "#94a3b8" }}>Precio unitario</div>
                          <div style={{ fontSize: 20, fontWeight: 800, color: "#f8fafc" }}>
                            S/ {Number(p.precio).toFixed(2)}
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: stockColor,
                            background: "rgba(15, 23, 42, 0.8)",
                            padding: "4px 10px",
                            borderRadius: 8,
                            border: "1px solid rgba(148,163,184,0.2)",
                          }}
                        >
                          {stockTexto}
                        </span>
                      </div>

                      <button
                        disabled={p.stock === 0}
                        onClick={() => agregarCarrito(p)}
                        className="btn-3d-primary"
                        style={{ width: "100%", padding: "11px 14px", fontSize: 13 }}
                      >
                        {p.stock === 0 ? "Sin disponibilidad" : "+ Agregar al carrito"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Columna Carrito de Compra 3D */}
          <aside className="glass-panel" style={{ borderRadius: 18, padding: 22, position: "sticky", top: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>🛍️ Resumen de Compra</h3>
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
                {totalUnidades} {totalUnidades === 1 ? "artículo" : "artículos"}
              </span>
            </div>

            {carrito.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "32px 16px",
                  borderRadius: 12,
                  border: "1px dashed rgba(148, 163, 184, 0.25)",
                  color: "#94a3b8",
                  fontSize: 13,
                }}
              >
                Tu carrito está vacío. Selecciona productos del catálogo para generar una orden de prueba.
              </div>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
                  {carrito.map((i) => (
                    <div
                      key={i.producto.id}
                      style={{
                        background: "rgba(15, 23, 42, 0.75)",
                        border: "1px solid rgba(148, 163, 184, 0.15)",
                        borderRadius: 10,
                        padding: "10px 12px",
                      }}
                    >
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>{i.producto.nombre}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <button
                            onClick={() => cambiarCantidad(i.producto.id, -1)}
                            style={{ width: 24, height: 24, borderRadius: 6, border: "1px solid #475569", background: "#1e293b", color: "#fff", cursor: "pointer" }}
                          >
                            -
                          </button>
                          <span style={{ fontSize: 13, fontWeight: 700 }}>{i.cantidad}</span>
                          <button
                            onClick={() => cambiarCantidad(i.producto.id, 1)}
                            style={{ width: 24, height: 24, borderRadius: 6, border: "1px solid #475569", background: "#1e293b", color: "#fff", cursor: "pointer" }}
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
                  <label style={{ fontSize: 12, color: "#cbd5e1" }}>
                    Dirección de entrega
                    <input
                      className="input-cyber"
                      value={direccion}
                      onChange={(e) => setDireccion(e.target.value)}
                      style={{ width: "100%", marginTop: 4 }}
                    />
                  </label>

                  <label style={{ fontSize: 12, color: "#cbd5e1" }}>
                    Método de pago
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
                    borderTop: "1px solid rgba(148, 163, 184, 0.2)",
                    marginBottom: 14,
                  }}
                >
                  <span style={{ color: "#cbd5e1", fontWeight: 600 }}>Total a pagar</span>
                  <span style={{ fontSize: 22, fontWeight: 800, color: "#10b981" }}>
                    S/ {totalCarrito.toFixed(2)}
                  </span>
                </div>

                <button onClick={confirmarPedido} className="btn-3d-emerald" style={{ width: "100%", padding: "12px 16px", fontSize: 14 }}>
                  Confirmar Pedido en Django
                </button>
              </>
            )}
          </aside>
        </div>
      ) : (
        /* Vista de Historial de Pedidos */
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 16 }}>📦 Órdenes Registradas en Base de Datos</h2>
          <div style={{ display: "grid", gap: 16 }}>
            {pedidos.map((ped) => (
              <div key={ped.id} className="card-3d" style={{ padding: 20 }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div>
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#38bdf8", marginRight: 10 }}>{ped.codigo}</span>
                    <span style={{ fontSize: 13, color: "#cbd5e1" }}>Cliente: <strong>{ped.cliente_nombre}</strong></span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span
                      style={{
                        padding: "4px 12px",
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 700,
                        textTransform: "uppercase",
                        background: "rgba(16, 185, 129, 0.18)",
                        color: "#34d399",
                        border: "1px solid rgba(16, 185, 129, 0.35)",
                      }}
                    >
                      {ped.estado}
                    </span>
                    <strong style={{ fontSize: 18, color: "#f8fafc" }}>S/ {Number(ped.total).toFixed(2)}</strong>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 10 }}>📍 Envío: {ped.direccion_envio}</p>
                <div style={{ background: "rgba(15, 23, 42, 0.7)", borderRadius: 10, padding: "10px 14px" }}>
                  {ped.detalles.map((d) => (
                    <div key={d.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "4px 0" }}>
                      <span>{d.cantidad} × {d.producto_nombre}</span>
                      <span style={{ color: "#cbd5e1" }}>S/ {Number(d.precio_unitario).toFixed(2)} c/u</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
