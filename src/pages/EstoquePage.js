import { useEffect, useState } from "react";

export default function EstoquePage() {
  const [produtos, setProdutos] = useState([]);
  const [nome, setNome] = useState("");
  const [codigo, setCodigo] = useState("");
  const [preco, setPreco] = useState("");
  const [precocusto, setPrecoCusto] =useState("");
  const [estoque, setEstoque] = useState("");
  const [editando, setEditando] = useState(null);

  // Carregar produtos
  const carregarProdutos = () => {
    fetch("http://localhost:5000/produtos")
      .then((res) => res.json())
      .then((data) => setProdutos(data))
      .catch((err) => console.error("Erro ao carregar produtos:", err));
  };

  useEffect(() => {
    carregarProdutos();
  }, []);

  // Adicionar ou Editar Produto
  const salvarProduto = () => {
    if (!nome || !codigo || !precocusto || !preco || !estoque) {
      alert("Preencha todos os campos!");
      return;
    }

    const produto = { nome, codigo, precocusto, preco, estoque };

    const url = editando
      ? `http://localhost:5000/produtos/${editando}`
      : "http://localhost:5000/produtos";

    const method = editando ? "PUT" : "POST";

    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(produto),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Erro ao salvar produto");
        carregarProdutos();
        resetarForm();
      })
      .catch((err) => alert(err.message));
  };

  // Excluir produto
  const deletarProduto = (id) => {
    if (!window.confirm("Tem certeza que deseja excluir este produto?")) return;

    fetch(`http://localhost:5000/produtos/${id}`, { method: "DELETE" })
      .then((res) => {
        if (!res.ok) throw new Error("Erro ao excluir produto");
        carregarProdutos();
      })
      .catch((err) => alert(err.message));
  };

  // Resetar formulário
  const resetarForm = () => {
    setNome("");
    setCodigo("");
    setPrecoCusto("");
    setPreco("");
    setEstoque("");
    setEditando(null);
  };

  // Preencher form para editar
  const editarProduto = (produto) => {
    setNome(produto.nome);
    setCodigo(produto.codigo);
    setPrecoCusto(produto.precocusto);
    setPreco(produto.preco);
    setEstoque(produto.estoque);
    setEditando(produto.id);
  };

  return (
    <div>
      <h2>📦 Estoque</h2>

      {/* Formulário */}
      <div className="card p-3 mb-4 shadow-sm">
        <h5>{editando ? "Editar Produto" : "Cadastrar Produto"}</h5>
        <div className="row">
          <div className="col-md-4">
            <input
              type="text"
              className="form-control mb-2"
              placeholder="Nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <input
              type="number"
              className="form-control mb-2"
              placeholder="Código"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
            />
          </div>
           <div className="col-md-3">
            <input
              type="number"
              className="form-control mb-2"
              placeholder="Preço de Custo"
              value={precocusto}
              onChange={(e) => setPrecoCusto(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <input
              type="number"
              className="form-control mb-2"
              placeholder="Preço"
              value={preco}
              onChange={(e) => setPreco(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <input
              type="number"
              className="form-control mb-2"
              placeholder="Estoque"
              value={estoque}
              onChange={(e) => setEstoque(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <button
              className="btn btn-primary w-100 mb-2"
              onClick={salvarProduto}
            >
              {editando ? "Salvar Alterações" : "Adicionar"}
            </button>
            {editando && (
              <button className="btn btn-secondary w-100" onClick={resetarForm}>
                Cancelar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tabela de Produtos */}
      <table className="table table-striped table-bordered shadow-sm">
        <thead className="table-dark">
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Código</th>
            <th>Preço de Custo</th>
            <th>Preço</th>
            <th>Estoque</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {produtos.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.nome}</td>
              <td>{p.codigo}</td>
              <td>R$ {p.precocusto}</td>
              <td>R$ {p.preco}</td>
              <td>{p.estoque}</td>
              <td>
                <button
                  className="btn btn-sm btn-warning me-2"
                  onClick={() => editarProduto(p)}
                >
                  Editar
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => deletarProduto(p.id)}
                >
                  Excluir
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
