import { useState } from "react";

export default function ProdutoForm({ onAdd }) {
  const [nome, setNome] = useState("");
  const [codigo, setCodigo] = useState("");
  const [precocusto, setPrecoCusto] =useState("");
  const [preco, setPreco] = useState("");
  const [estoque, setEstoque] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:5000/produtos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, codigo, precocusto, preco, estoque })
    });
    const data = await res.json();
    onAdd(data);
     setNome(""); setCodigo(""); setPrecoCusto(""); setPreco(""); setEstoque("");
  };

  return (
    <form className="row g-2" onSubmit={handleSubmit}>
      <div className="col-md-4">
        <input className="form-control" placeholder="Nome" value={nome} onChange={e => setNome(e.target.value)} />
      </div>
      <div className="col-md-3">
        <input className="form-control" placeholder="Código" value={codigo} onChange={e => setCodigo(e.target.value)} />
      </div>
      <div className="col-md-4">
        <input className="form-control" placeholder="Preço de Custo" value={precocusto} onChange={e => setPrecoCusto(e.target.value)} />
      </div>
      <div className="col-md-3">
        <input className="form-control" placeholder="Preço" type="number" value={preco} onChange={e => setPreco(e.target.value)} />
      </div>
      <div className="col-md-3">
        <input className="form-control" placeholder="Estoque" type="number" value={estoque} onChange={e => setEstoque(e.target.value)} />
      </div>
      <div className="col-md-2">
        <button className="btn btn-success w-100" type="submit">Adicionar</button>
      </div>
    </form>
  );
}
