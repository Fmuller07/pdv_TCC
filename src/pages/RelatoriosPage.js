import { useEffect, useState } from "react";

export default function RelatoriosPage() {
  const [relatorios, setRelatorios] = useState([]);
  const [vendas, setVendas] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/relatorios")
      .then(res => res.json())
      .then(data => setRelatorios(data));
  }, []);

  const verVendas = (id) => {
    setSelectedId(id);
    fetch(`http://localhost:5000/relatorios/${id}/vendas`)
      .then(res => res.json())
      .then(data => setVendas(data));
  };

  return (
    <div>
      <h2>Relatórios de Fechamento de Caixa</h2>
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Data/Hora</th>
            <th>Total Vendido</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {relatorios.map(r => (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{new Date(r.data_fechamento).toLocaleString()}</td>
              <td>R$ {parseFloat(r.total_vendido).toFixed(2)}</td>
              <td>
                <button className="btn btn-primary btn-sm" onClick={() => verVendas(r.id)}>
                  Ver Vendas
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {selectedId && (
        <div style={{marginTop:32}}>
          <h4>Vendas do Fechamento #{selectedId}</h4>
          <table className="table">
            <thead>
              <tr>
                <th>ID Venda</th>
                <th>Cliente</th>
                <th>Total</th>
                <th>Forma Pagamento</th>
                <th>Data</th>
              </tr>
            </thead>
            <tbody>
              {vendas.map(v => (
                <tr key={v.id}>
                  <td>{v.id}</td>
                  <td>{v.cliente_id|| 'Sem cliente'}</td>
                  <td>R$ {parseFloat(v.total).toFixed(2)}</td>
                  <td>{v.forma_pagamento}</td>
                  <td>{new Date(v.data_venda).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
