import { useEffect, useState } from "react";

/* Modal de Venda (mantive seu estilo e lógica de renderização customizada) */
function VendaModal({ open, onClose, info }) {
  if (!open) return null;

  // Custom rendering to color product names in blue
  const renderInfo = () => {
    if (!info) return null;
    const lines = info.split('\n');
    return lines.map((line, idx) => {
      // Detect product lines: start with "-" and have " x "
      if (/^-.* x \d+ \(R\$/.test(line)) {
        // Highlight product name (after "-") in blue
        const match = line.match(/^-([^x]+) x (\d+) \((R\$ .*)\)$/);
        if (match) {
          const nome = match[1].trim();
          const qtd = match[2];
          const resto = match[3];
          return (
            <div key={idx} style={{ margin: 0, padding: 0 }}>
              - <span style={{ color: '#2563eb', fontWeight: 600 }}>{nome}</span> x {qtd} ({resto})
            </div>
          );
        }
      }
      // Default: render as normal text
      return <div key={idx}>{line}</div>;
    });
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div style={{
        background: 'white', borderRadius: 16, padding: 62, minWidth: 500, maxWidth: 520,
        boxShadow: '0 4px 32px rgba(0,0,0,0.20)', textAlign: 'center', position: 'relative'
      }}>
        <h4 style={{ color: '#2563eb', marginBottom: 16 }}>Venda Finalizada</h4>
        <div style={{ textAlign: 'left', background: '#f5f6fa', padding: 82, borderRadius: 8, fontSize: 15, marginBottom: 20, whiteSpace: 'pre-wrap' }}>
          {renderInfo()}
        </div>
        <button className="btn btn-primary" onClick={onClose}>OK</button>
      </div>
    </div>
  );
}

/* Modal de aviso genérico (estilo similar ao VendaModal) */
function AvisoModal({ open, onClose, titulo = "Aviso", info }) {
  if (!open) return null;

  const renderInfo = () => {
    if (!info) return null;
    return info.split('\n').map((line, idx) => <div key={idx} style={{ margin: 0 }}>{line}</div>);
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div style={{
        background: 'white', borderRadius: 16, padding: 40, minWidth: 400, maxWidth: 520,
        boxShadow: '0 4px 32px rgba(0,0,0,0.20)', textAlign: 'center', position: 'relative'
      }}>
        <h4 style={{ color: '#ef4444', marginBottom: 12 }}>{titulo}</h4>
        <div style={{ textAlign: 'left', background: '#fff5f5', padding: 20, borderRadius: 8, fontSize: 15, marginBottom: 16, whiteSpace: 'pre-wrap' }}>
          {renderInfo()}
        </div>
        <button className="btn btn-primary" onClick={onClose}>OK</button>
      </div>
    </div>
  );
}

export default function PdvPage() {
  const [produtos, setProdutos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [clienteSelecionado, setClienteSelecionado] = useState("");
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("codigo");
  const [carrinho, setCarrinho] = useState([]);
  const [formaPagamento, setFormaPagamento] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInfo, setModalInfo] = useState("");
  const [valorRecebido, setValorRecebido] = useState("");
  const [caixaAberto, setCaixaAberto] = useState(false);
  const [totalCaixa, setTotalCaixa] = useState(0);
  const [modalCaixa, setModalCaixa] = useState(false);
  const [produtosZerados, setProdutosZerados] = useState([]);
  const [showZerados, setShowZerados] = useState(false);

  // novo estado para avisos (ex: produto sem estoque)
  const [avisoOpen, setAvisoOpen] = useState(false);
  const [avisoInfo, setAvisoInfo] = useState("");

  // -----------------------
  // Carregar produtos e clientes
  // -----------------------
  useEffect(() => {
    fetch("http://localhost:5000/produtos")
      .then(res => res.json())
      .then(data => {
        setProdutos(data);
        setProdutosZerados(data.filter(p => Number(p.estoque) === 0));
      })
      .catch(err => console.error("Erro ao carregar produtos:", err));

    fetch("http://localhost:5000/clientes")
      .then(res => res.json())
      .then(data => setClientes(data))
      .catch(err => console.error("Erro ao carregar clientes:", err));

    // Restaurar estado do caixa e total do localStorage
    const caixa = localStorage.getItem('caixaAberto');
    const total = localStorage.getItem('totalCaixa');
    setCaixaAberto(caixa === 'true');
    setTotalCaixa(total ? Number(total) : 0);
  }, []);

  // Atualiza lista de produtos zerados quando produtos mudam
  useEffect(() => {
    setProdutosZerados(produtos.filter(p => Number(p.estoque) === 0));
  }, [produtos]);

  // Salvar estado do caixa e total no localStorage sempre que mudarem
  useEffect(() => {
    localStorage.setItem('caixaAberto', caixaAberto);
    localStorage.setItem('totalCaixa', totalCaixa);
  }, [caixaAberto, totalCaixa]);

  // -----------------------
  // Funções auxiliares
  // -----------------------

  // encontra produto pelo código (normaliza: trim + toLowerCase)
  const findProdutoByCodigo = (codigoRaw) => {
    if (!codigoRaw) return null;
    const chave = String(codigoRaw).trim().toLowerCase();
    return produtos.find(p => String(p.codigo).trim().toLowerCase() === chave) || null;
  };

  // Função que faz parsing do campo de busca para aceitar formatos:
  // "CODE", "CODE*3", "CODE:3", "CODEx3" (case-insensitive)
  // Retorna { codigo, quantidade }
  const parseCodigoComQuantidade = (input) => {
    if (!input) return null;
    const raw = String(input).trim();
    const m = raw.match(/^(.+?)(?:\s*[:\*xX]\s*(\d+))?$/);
    if (!m) return null;
    const codigo = m[1].trim();
    const qtd = m[2] ? Math.max(1, Number(m[2])) : 1;
    return { codigo, quantidade: qtd };
  };

  // -----------------------
  // Adicionar produto ao carrinho (respeita estoque) - agora usa modal de aviso
  // -----------------------
  const adicionarProduto = (produto, quantidade = 1) => {
    if (!produto) return;
    const estoqueDisponivel = produto.estoque === undefined ? Infinity : Number(produto.estoque);

    if (estoqueDisponivel <= 0) {
      // abre modal de aviso em vez de alert
      setAvisoInfo(`Produto: ${produto.nome}\n\nEste produto não possui estoque disponível no momento.`);
      setAvisoOpen(true);
      return;
    }

    setCarrinho(prevCarrinho => {
      const existente = prevCarrinho.find(p => p.id === produto.id);
      if (existente) {
        return prevCarrinho.map(p =>
          p.id === produto.id
            ? { ...p, quantidade: Math.min((p.quantidade || 0) + quantidade, estoqueDisponivel) }
            : p
        );
      } else {
        return [...prevCarrinho, { ...produto, quantidade: Math.min(quantidade, estoqueDisponivel) }];
      }
    });
  };

  // -----------------------
  // Caixa: abrir/fechar
  // -----------------------
  const abrirCaixa = () => {
    setCaixaAberto(true);
    localStorage.setItem('caixaAberto', true);
    fetch("http://localhost:5000/caixa/abrir", { method: "POST" })
      .then(res => res.json())
      .then(data => {
        // opcional: tratar resposta do backend
      })
      .catch(() => {
        // erro ao abrir; manter UX local como já feito
      });
  };

  const fecharCaixa = () => {
    setCaixaAberto(false);
    localStorage.setItem('caixaAberto', false);
    fetch("http://localhost:5000/caixa/fechar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ })
    })
      .then(res => res.json())
      .then(data => {
        setModalInfo(`Total vendido no caixa: R$ ${parseFloat(data.total_vendido || 0).toFixed(2)}`);
        setModalCaixa(true);
      })
      .catch(() => {
        // erro ao fechar
      });
  };

  const handleCaixa = () => {
    if (!caixaAberto) abrirCaixa();
    else fecharCaixa();
  };

  // -----------------------
  // Finalizar venda
  // -----------------------
  const total = carrinho.reduce((acc, p) => acc + (Number(p.preco) || 0) * (Number(p.quantidade) || 0), 0);

  const finalizarVenda = () => {
    if (!caixaAberto) return;
    if (carrinho.length === 0) return;
    if (!formaPagamento) return;
    if (formaPagamento === 'Fiado' && !clienteSelecionado) {
      alert('Selecione um cliente para usar o método Fiado.');
      return;
    }
    if (formaPagamento === 'Dinheiro') {
      if (!valorRecebido || isNaN(Number(valorRecebido)) || Number(valorRecebido) < total) {
        alert('Informe um valor recebido válido (maior ou igual ao total).');
        return;
      }
    }

    const info = `Cliente: ${clienteSelecionado || 'Sem cliente'}\nTotal: R$ ${total.toFixed(2)}\nForma de pagamento: ${formaPagamento}` +
      (formaPagamento === 'Dinheiro' ? `\nValor recebido: R$ ${Number(valorRecebido).toFixed(2)}\nTroco: R$ ${(Number(valorRecebido) - total).toFixed(2)}` : '') +
      `\nProdutos:\n` +
      carrinho.map(p => `-${p.nome} x ${p.quantidade} (R$ ${(p.preco * p.quantidade).toFixed(2)})`).join('\n');

    setModalInfo(info);
    setModalOpen(true);
    setTotalCaixa(prev => prev + total);

    fetch("http://localhost:5000/finalizar-venda", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cliente_id: clienteSelecionado || null,
        itens: carrinho,
        forma_pagamento: formaPagamento
      })
    })
      .then(res => res.json())
      .then(data => {
        setCarrinho([]); // limpa carrinho
        setFormaPagamento('');
        setValorRecebido("");
      })
      .catch(err => console.error("Erro ao finalizar venda:", err));
  };

  // -----------------------
  // Produtos filtrados (usando p.codigo quando filtro === 'codigo')
  // -----------------------
  const produtosFiltrados = produtos.filter(p => {
    if (filtro === "nome") return String(p.nome || "").toLowerCase().includes(String(busca || "").toLowerCase());
    if (filtro === "codigo") return String(p.codigo || "").toLowerCase().includes(String(busca || "").toLowerCase());
    return true;
  });

  // -----------------------
  // Manipulação do input de busca (com auto-add por código)
  // -----------------------
  const handleBuscaChange = (valor) => {
    setBusca(valor);

    // Somente faz auto-add quando filtro for 'codigo'
    if (filtro !== 'codigo') return;

    const parsed = parseCodigoComQuantidade(valor);
    if (!parsed) return;

    const { codigo, quantidade } = parsed;
    // encontra produto pelo código exato
    const produtoAchado = findProdutoByCodigo(codigo);
    if (produtoAchado) {
      // adiciona respeitando estoque e evita repetição: incrementar e limpar campo
      adicionarProduto(produtoAchado, quantidade);
      setBusca(''); // limpa campo para evitar re-add involuntário
    }
  };

  // Se pressionar Enter: também tenta adicionar (caso não tenha sido adicionado já)
  const handleBuscaKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    if (filtro !== 'codigo') return;

    const parsed = parseCodigoComQuantidade(busca);
    if (!parsed) return;
    const { codigo, quantidade } = parsed;
    const produtoAchado = findProdutoByCodigo(codigo);
    if (produtoAchado) {
      adicionarProduto(produtoAchado, quantidade);
      setBusca('');
    }
  };

  // -----------------------
  // UI
  // -----------------------
  return (
    <div>
      {/* Sininho de alerta de estoque zerado (SVG, sem dependências) */}
      <div style={{ position: 'fixed', top: 24, right: 32, zIndex: 10000 }}>
        <svg
          width="32" height="32" viewBox="0 0 24 24"
          fill={produtosZerados.length > 0 ? '#ef4444' : '#2563eb'}
          style={{ cursor: 'pointer' }}
          onClick={() => setShowZerados(!showZerados)}
        >
          <path d="M12 2C8.13 2 5 5.13 5 9v5H3v2h18v-2h-2V9c0-3.87-3.13-7-7-7zm0 19c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2z" />
        </svg>
        {showZerados && (
          <div style={{ background: 'white', border: '1px solid #eee', borderRadius: 8, boxShadow: '0 2px 12px rgba(0,0,0,0.12)', padding: 16, minWidth: 260, marginTop: 8 }}>
            <h5 style={{ color: '#ef4444' }}>Produtos zerados</h5>
            {produtosZerados.length === 0 ? (
              <div style={{ color: '#2563eb' }}>Nenhum produto zerado!</div>
            ) : (
              <ul style={{ paddingLeft: 16 }}>
                {produtosZerados.map(p => (
                  <li key={p.id} style={{ color: '#ef4444', fontWeight: 600 }}>{p.nome}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
        <button
          className="btn"
          style={{ background: caixaAberto ? '#22c55e' : '#ef4444', color: 'white', fontWeight: 'bold', marginRight: 16 }}
          onClick={handleCaixa}
        >
          {caixaAberto ? 'Caixa ON' : 'Caixa OFF'}
        </button>
        <span style={{ fontWeight: 'bold', color: caixaAberto ? '#22c55e' : '#ef4444' }}>
          {caixaAberto ? 'Caixa aberto' : 'Caixa fechado'}
        </span>
      </div>
      <h2 className="mb-4">💻 Ponto de Venda</h2>

      {/* Selecionar Cliente (opcional) */}
      <div className="mb-3">
        <label className="form-label">Cliente (opcional)</label>
        <select
          className="form-select"
          value={clienteSelecionado}
          onChange={e => setClienteSelecionado(e.target.value)}
        >
          <option value="">Venda sem cliente</option>
          {clientes.map(c => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
      </div>

      {/* Barra de busca */}
      <div className="input-group mb-3">
        <select className="form-select" value={filtro} onChange={e => setFiltro(e.target.value)}>
          <option value="codigo">Pesquisar por Código</option>
          <option value="nome">Pesquisar por Nome</option>
        </select>
        <input
          type="text"
          className="form-control"
          placeholder={`Digite o ${filtro}`}
          value={busca}
          onChange={e => handleBuscaChange(e.target.value)}
          onKeyDown={handleBuscaKeyDown}
          autoFocus
        />
      </div>

      <div className="row">
        {/* Produtos */}
        <div className="col-md-7">
          <div className="row">
            {produtosFiltrados.map(p => (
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

        {/* Carrinho */}
        <div className="col-md-5">
          <div className="card p-3 shadow-sm">
            <h5>Carrinho</h5>
            <ul className="list-group mb-3">
              {carrinho.map(p => (
                <li key={p.id} className="list-group-item d-flex justify-content-between align-items-center">
                  <span>{p.nome} x
                    <input
                      type="number"
                      min={1}
                      value={p.quantidade}
                      style={{ width: 40, marginLeft: 4, marginRight: 4, textAlign: 'center' }}
                      onChange={e => {
                        const qtd = Math.max(1, Number(e.target.value));
                        setCarrinho(carrinho.map(item => item.id === p.id ? { ...item, quantidade: qtd } : item));
                      }}
                    />
                  </span>
                  <span>R$ {(p.preco * p.quantidade).toFixed(2)}</span>
                  <button
                    className="btn btn-sm btn-danger ms-2"
                    style={{ fontWeight: 'bold', fontSize: 16, lineHeight: '16px', padding: '2px 8px' }}
                    onClick={() => setCarrinho(carrinho.filter(item => item.id !== p.id))}
                    title="Remover do carrinho"
                  >X</button>
                </li>
              ))}
            </ul>
            <h5>Total: R$ {total.toFixed(2)}</h5>

            {/* Botões de forma de pagamento */}
            <div className="mb-3 d-flex gap-2">
              {['Débito', 'Crédito', 'Dinheiro', 'Fiado', 'Pix', 'Cheque', 'Vale Refeição'].map(fp => (
                <button
                  key={fp}
                  type="button"
                  className={`btn btn-outline-primary${formaPagamento === fp ? ' active' : ''}`}
                  style={{ fontWeight: formaPagamento === fp ? 'bold' : 'normal', opacity: (fp === 'Fiado' && !clienteSelecionado) ? 0.5 : 1, pointerEvents: (fp === 'Fiado' && !clienteSelecionado) ? 'none' : 'auto' }}
                  onClick={() => { setFormaPagamento(fp); if (fp !== 'Dinheiro') { setValorRecebido(""); } }}
                  disabled={fp === 'Fiado' && !clienteSelecionado}
                >
                  {fp}
                </button>
              ))}
            </div>

            {formaPagamento === 'Dinheiro' && (
              <div className="mb-3">
                <label className="form-label">Valor Recebido</label>
                <input
                  type="number"
                  className="form-control"
                  min={total}
                  value={valorRecebido}
                  onChange={e => setValorRecebido(e.target.value)}
                  placeholder="Digite o valor recebido"
                />
                {valorRecebido && Number(valorRecebido) >= total && (
                  <div className="mt-2">Troco: <strong>R$ {(Number(valorRecebido) - total).toFixed(2)}</strong></div>
                )}
              </div>
            )}
            <button className="btn btn-success w-100" onClick={finalizarVenda} disabled={!caixaAberto}>
              Finalizar Venda
            </button>
          </div>

          <VendaModal open={modalOpen} info={modalInfo} onClose={() => setModalOpen(false)} />
          <VendaModal open={modalCaixa} info={modalInfo} onClose={() => setModalCaixa(false)} />
          <AvisoModal open={avisoOpen} info={avisoInfo} titulo="Produto sem estoque" onClose={() => setAvisoOpen(false)} />
        </div>
      </div>
    </div>
  );
}
