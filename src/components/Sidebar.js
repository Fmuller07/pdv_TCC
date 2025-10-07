import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <div className="bg-dark text-white vh-100 p-3" style={{ width: "250px", position: "fixed" }}>
      <h2 className="h4 mb-4">PDV TCC</h2>
      <ul className="nav flex-column">
        <li className="nav-item mb-2">
          <Link to="/" className="nav-link text-white">🛒 PDV</Link>
        </li>
        <li className="nav-item mb-2">
          <Link to="/estoque" className="nav-link text-white">📦 Estoque</Link>
        </li>
        <li className="nav-item mb-2">
          <Link to="/clientes" className="nav-link text-white">👥 Clientes</Link>
        </li>
        <li className="nav-item mb-2">
          <Link to="/consultar-vendas" className="nav-link text-white">📑 Consultar Vendas</Link>
        </li>
        <li className="nav-item mb-2">
          <Link to="/fiado" className="nav-link text-white">💸 Devedores</Link>
        </li>
        <li className="nav-item mb-2">
          <a href="/relatorios" className="nav-link text-white">📊 Relatórios</a>
        </li>
      </ul>
    </div>
  );
}
