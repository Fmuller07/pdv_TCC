import { useEffect, useState } from "react";

export default function ProdutoList() {
  const [produtos, setProdutos] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/produtos")
      .then(res => res.json())
      .then(data => setProdutos(data));
  }, []);

  return (
    <div>
      <h2>Produtos</h2>
      <ul>
        {produtos.map(p => (
          <li key={p.id}>{p.nome} - {p.codigo} - R$ {p.precocusto} - R$ {p.preco} - Estoque: {p.estoque}</li>
        ))}
      </ul>
    </div>
  );
}
