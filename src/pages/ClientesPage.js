import { useEffect, useState } from "react";

export default function ClientesPage() {
  const [clientes, setClientes] = useState([]);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [endereco, setEndereco] = useState("");
  const [editando, setEditando] = useState(null);

  // Carregar clientes
  const carregarClientes = () => {
    fetch("http://localhost:5000/clientes")
      .then(res => res.json())
      .then(data => setClientes(data));
  };

  useEffect(() => {
    carregarClientes();
  }, []);

  // Adicionar ou Editar
  const salvarCliente = () => {
    if (!nome) return alert("Nome é obrigatório!");

    const cliente = { nome, email, telefone, endereco };

    if (editando) {
      fetch(`http://localhost:5000/clientes/${editando}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cliente),
      }).then(() => {
        carregarClientes();
        resetarForm();
      });
    } else {
      fetch("http://localhost:5000/clientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cliente),
      }).then(() => {
        carregarClientes();
        resetarForm();
      });
    }
  };

  const deletarCliente = (id) => {
  if (!window.confirm("Deseja excluir este cliente?")) return;

  fetch(`http://localhost:5000/clientes/${id}`, { method: "DELETE" })
    .then(async (res) => {
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Erro ao excluir cliente");
      }
      carregarClientes();
    })
    .catch((e) => alert(e.message));
};


  // Resetar form
  const resetarForm = () => {
    setNome("");
    setEmail("");
    setTelefone("");
    setEndereco("");
    setEditando(null);
  };

  // Editar cliente
  const editarCliente = (cliente) => {
    setNome(cliente.nome);
    setEmail(cliente.email);
    setTelefone(cliente.telefone);
    setEndereco(cliente.endereco);
    setEditando(cliente.id);
  };

  return (
    <div>
      <h2>👥 Clientes</h2>

      {/* Formulário */}
      <div className="card p-3 mb-4 shadow-sm">
        <h5>{editando ? "Editar Cliente" : "Cadastrar Cliente"}</h5>
        <div className="row">
          <div className="col-md-3">
            <input type="text" className="form-control mb-2" placeholder="Nome" value={nome} onChange={e => setNome(e.target.value)} />
          </div>
          <div className="col-md-3">
            <input type="email" className="form-control mb-2" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="col-md-2">
            <input type="text" className="form-control mb-2" placeholder="Telefone" value={telefone} onChange={e => setTelefone(e.target.value)} />
          </div>
          <div className="col-md-3">
            <input type="text" className="form-control mb-2" placeholder="Endereço" value={endereco} onChange={e => setEndereco(e.target.value)} />
          </div>
          <div className="col-md-1">
            <button className="btn btn-primary w-100 mb-2" onClick={salvarCliente}>
              {editando ? "Salvar" : "Add"}
            </button>
            {editando && (
              <button className="btn btn-secondary w-100" onClick={resetarForm}>
                Cancelar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Lista de Clientes */}
      <table className="table table-striped table-bordered shadow-sm">
        <thead className="table-dark">
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Email</th>
            <th>Telefone</th>
            <th>Endereço</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map(c => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.nome}</td>
              <td>{c.email}</td>
              <td>{c.telefone}</td>
              <td>{c.endereco}</td>
              <td>
                <button className="btn btn-sm btn-warning me-2" onClick={() => editarCliente(c)}>Editar</button>
                <button className="btn btn-sm btn-danger" onClick={() => deletarCliente(c.id)}>Excluir</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
