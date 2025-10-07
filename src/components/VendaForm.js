import { useEffect, useState } from "react";

export default function VendaForm() {
  const [produtos, setProdutos] = useState([]);
  const [selecionados, setSelecionados] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/produtos")
      .then(res => res.json())
      .then(data => setProdutos(data));
  }, []);

  const adicionarProduto = (produto) => {
    const existente = selecionados.find(p => p.id === produto.id);
    if (existente) {
      setSelecionados(selecionados.map(p => 
        p.id === produto.id ? {...p, quantidade: p.quantidade + 1} : p
      ));
    } else {
      setSelecionados([...selecionados, {...produto, quantidade: 1}]);
    }
  };

  const total = selecionados.reduce((acc, p) => acc + p.preco * p.quantidade, 0);

  const handleVenda = () => {
    fetch("http://localhost:5000/vendas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ produtos: selecionados })
    })
    .then(res => res.json())
    .then(data => {
      alert(`Venda registrada! Total: R$ ${data.total}`);
      setSelecionados([]);
    });
  };

  return (
    <div className="row">
      {/* Lista de Produtos */}
      <div className="col-md-7">
        <div className="row">
          {produtos.map(p => (
            <div key={p.id} className="col-md-6 mb-3">
              <div className="card p-2 shadow-sm">
                <h6>{p.nome}</h6>
                <p>R$ {p.preco} | Estoque: {p.estoque}</p>
                <button className="btn btn-primary btn-sm" onClick={() => adicionarProduto(p)}>Adicionar</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Carrinho da Venda */}
      <div className="col-md-5">
        <div className="card p-3 shadow-sm">
          <h5>Carrinho</h5>
          <ul className="list-group mb-3">
            {selecionados.map(p => (
              <li key={p.id} className="list-group-item d-flex justify-content-between align-items-center">
                {p.nome} x {p.quantidade}
                <span>R$ {(p.preco * p.quantidade).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <h5>Total: R$ {total.toFixed(2)}</h5>
          <button className="btn btn-success w-100" onClick={handleVenda}>Finalizar Venda</button>
        </div>
      </div>
    </div>
  );
}
