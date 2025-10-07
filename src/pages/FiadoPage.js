


import { useEffect, useState } from "react";

export default function FiadoPage() {
  const [fiados, setFiados] = useState([]);

  useEffect(() => {
    // Sempre buscar do backend na porta 5000 e rota /fiados
    fetch("http://localhost:5000/fiados")
      .then(res => res.json())
      .then(data => setFiados((data || []).filter(f => Number(f.fiado) > 0)));
  }, []);

  return (
    <div>
      <h2>💸 Clientes em Fiado</h2>
      <table className="table table-striped table-bordered shadow-sm">
        <thead className="table-dark">
          <tr>
            <th>Cliente</th>
            <th>Valor em aberto</th>
          </tr>
        </thead>
        <tbody>
          {fiados.length === 0 && (
            <tr><td colSpan={2}>Nenhum cliente com fiado.</td></tr>
          )}
          {fiados.map(f => (
            <tr key={f.id}>
              <td>{f.nome}</td>
              <td>R$ {Number(f.fiado).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
