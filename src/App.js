import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import PdvPage from "./pages/PdvPage";
import EstoquePage from "./pages/EstoquePage";
import ClientesPage from "./pages/ClientesPage";
import ConsultarVendasPage from "./pages/ConsultarVendasPage";
import FiadoPage from "./pages/FiadoPage";
import RelatoriosPage from "./pages/RelatoriosPage";

function App() {
  return (
    <Router>
      <div className="d-flex">
        {/* Menu Lateral */}
        <Sidebar />

        {/* Conteúdo */}
        <div className="flex-grow-1 p-4" style={{ marginLeft: "250px" }}>
          <Routes>
            <Route path="/" element={<PdvPage />} />
            <Route path="/estoque" element={<EstoquePage />} />
            <Route path="/clientes" element={<ClientesPage />} />
            <Route path="/consultar-vendas" element={<ConsultarVendasPage />} />
            <Route path="/fiado" element={<FiadoPage />} />
            <Route path="/relatorios" element={<RelatoriosPage />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
