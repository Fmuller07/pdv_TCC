import { useEffect, useState } from "react";

export default function ConsultarVendasPage() {
  const [vendas, setVendas] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/vendas")
      .then(res => res.json())
      .then(data => setVendas(data));
  }, []);

  return (
    <div>
      <h2>📑 Consultar Vendas</h2>

      {vendas.length === 0 ? (
        <p>Nenhuma venda registrada.</p>
      ) : (
        [...vendas].sort((a, b) => b.id - a.id).map(venda => (
          <div key={venda.id} className="card p-3 mb-3 shadow-sm">
            <h5>Venda #{venda.id} – Cliente: {venda.cliente}</h5>
            <p><strong>Data:</strong> {new Date(venda.data).toLocaleString()}</p>
            <p><strong>Total:</strong> R$ {parseFloat(venda.total).toFixed(2)}</p>

            <table className="table table-sm table-bordered">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Qtd</th>
                  <th>Preço Unit.</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {venda.itens.map((item, i) => (
                  <tr key={i}>
                    <td>{item.produto}</td>
                    <td>{item.quantidade}</td>
                    <td>R$ {parseFloat(item.preco).toFixed(2)}</td>
                    <td>R$ {(item.quantidade * item.preco).toFixed(2)}</td>
                  </tr>
                ))}
                
              </tbody>
            </table>
          </div>
        ))
      )}
    </div>
  );
}
