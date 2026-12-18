// src/events.jsx — Próximos eventos cards (3 estilos) — dados lidos do cms.json

const DEFAULT_EVENTOS = [
  { id:"ev1", nome:"Sunset Beats Litoral",    dia:"15", mes:"Jun", ano:"2026", dataFull:"15 de Junho · Sábado",  local:"Arena Guarujá — SP",    atracao:"DJ convidado + Open Sunset",  tag:"Festival" },
  { id:"ev2", nome:"Noite Sertaneja Premium", dia:"22", mes:"Jun", ano:"2026", dataFull:"22 de Junho · Sábado",  local:"Espaço Litoral Eventos", atracao:"Dupla sertaneja ao vivo",     tag:"Show"     },
  { id:"ev3", nome:"Baile do Litoral",        dia:"06", mes:"Jul", ano:"2026", dataFull:"06 de Julho · Sábado",  local:"Praia Club Santos",      atracao:"Funk, eletrônico e convidados", tag:"Festa"  },
  { id:"ev4", nome:"Festival Verão Litoral",  dia:"20", mes:"Jul", ano:"2026", dataFull:"20 de Julho · Sábado",  local:"Marina · Área Externa",  atracao:"Shows ao vivo + DJs",         tag:"Festival" },
];

const EV_MESES = { jan:0, fev:1, mar:2, abr:3, mai:4, jun:5, jul:6, ago:7, set:8, out:9, nov:10, dez:11 };

// Evento já passou? (vale até o fim do dia seguinte, pra cobrir festas que viram a madrugada)
function eventoPassou(ev) {
  const mes = EV_MESES[String(ev.mes || "").toLowerCase().slice(0, 3)];
  if (mes === undefined || !ev.dia || !ev.ano) return false;
  const fim = new Date(+ev.ano, mes, +ev.dia + 1, 23, 59, 59);
  return fim.getTime() < Date.now();
}

// ID canônico por evento — todos os estilos de card usam o mesmo slot
function evImgId(ev) { return `ev-img-${ev.id}`; }

function EventCardA({ ev }) {
  return (
    <article className="card-A">
      <div className="art">
        <image-slot id={evImgId(ev)} shape="rect" placeholder={`Arte de ${ev.nome}`}></image-slot>
      </div>
      <div className="body">
        <div className="date-row">
          <span>{ev.dataFull}</span><span className="sep"></span><span>{ev.tag}</span>
        </div>
        <h3>{ev.nome}</h3>
        <div className="meta"><span className="lbl">Local</span><span>{ev.local}</span></div>
        <div className="meta"><span className="lbl">Atração</span><span>{ev.atracao}</span></div>
        <div className="foot">
          <a href={ev.link || "#contato"} target={ev.link ? "_blank" : "_self"} rel="noopener noreferrer">
            Garantir ingresso <span>→</span>
          </a>
          <span style={{ color:"var(--ink-mute)", fontSize:11, letterSpacing:".2em", textTransform:"uppercase" }}>{ev.dia}.{ev.mes}</span>
        </div>
      </div>
    </article>
  );
}

function EventCardB({ ev }) {
  return (
    <article className="card-B">
      <div className="stub">
        <div className="day">{ev.dia}</div>
        <div className="mo">{ev.mes}</div>
        <div className="yr">{ev.ano}</div>
      </div>
      <div className="body">
        <div className="art-mini">
          <image-slot id={evImgId(ev)} shape="rect" placeholder={`Arte ${ev.nome}`}></image-slot>
        </div>
        <h3>{ev.nome}</h3>
        <div className="meta">
          <div><b>Local · </b>{ev.local}</div>
          <div><b>Atração · </b>{ev.atracao}</div>
        </div>
        <div className="foot">
          <span>{ev.tag}</span>
          <a href={ev.link || "#contato"} target={ev.link ? "_blank" : "_self"} rel="noopener noreferrer">Ingresso →</a>
        </div>
      </div>
    </article>
  );
}

function EventCardC({ ev }) {
  const temLink = !!ev.link;
  return (
    <article className="card-C">
      <image-slot id={evImgId(ev)} shape="rect" placeholder={`Arte de ${ev.nome}`}></image-slot>
      <div className="badge">{ev.tag}</div>
      <div className="datechip"><b>{ev.dia}</b><span>{ev.mes}</span></div>
      <div className="overlay"></div>
      <div className="info">
        <div className="date">{ev.dataFull}</div>
        <h3>{ev.nome}</h3>
        <div className="meta">{ev.local}</div>
        {ev.atracao && <div className="meta meta-dim">{ev.atracao}</div>}
        <a
          className="card-C-cta"
          href={ev.link || "#contato"}
          target={temLink ? "_blank" : "_self"}
          rel="noopener noreferrer"
        >
          {temLink ? "Garantir ingresso" : "Mais informações"} <span>→</span>
        </a>
      </div>
    </article>
  );
}

function Events({ cardStyle }) {
  const [eventos, setEventos] = React.useState(DEFAULT_EVENTOS);

  React.useEffect(() => {
    fetch('cms.json?_=' + Date.now())
      .then(r => r.json())
      .then(d => { if (d.eventos) setEventos(d.eventos); })
      .catch(() => {});
  }, []);

  const futuros = eventos.filter(ev => !eventoPassou(ev));
  const lista = futuros.length ? futuros : [];
  const Card = cardStyle === "ticket" ? EventCardB : cardStyle === "poster" ? EventCardC : EventCardA;
  const gridStyle = cardStyle === "poster"
    ? { display:"grid", gridTemplateColumns: lista.length >= 4 ? "repeat(4, 1fr)" : `repeat(${Math.max(1, lista.length)}, minmax(0, 340px))`, gap:20 }
    : null;

  return (
    <section className="sec" id="eventos">
      <div className="container">
        <div className="sec-head reveal">
          <div className="left">
            <div className="eyebrow"><span className="dot"></span>Agenda 2026</div>
            <h2 className="display">Próximos eventos</h2>
            <p>
              Confira os próximos eventos que vão movimentar o litoral. Shows, festas, experiências
              exclusivas e atrações especiais em uma programação feita para quem busca diversão,
              música boa e momentos inesquecíveis.
            </p>
          </div>
          <div className="right">
            <span>{lista.length.toString().padStart(2,'0')} {lista.length === 1 ? "evento confirmado" : "eventos confirmados"}</span>
          </div>
        </div>

        <div className={(cardStyle === "poster" ? "" : "events-grid") + " reveal"}
             style={gridStyle ? { ...gridStyle } : undefined}>
          {lista.map(ev => <Card key={ev.id} ev={ev} />)}
        </div>

        {lista.length === 0 && (
          <div className="ev-empty reveal">
            Novas datas em breve — acompanhe no{" "}
            <a href="https://www.instagram.com/eventoslitoraloficial/" target="_blank" rel="noopener">Instagram</a>.
          </div>
        )}
      </div>

      <style>{`
        @media (max-width:880px){ [style*="repeat(4"], [style*="minmax(0, 340px)"] { grid-template-columns:repeat(2,1fr) !important } }
        @media (max-width:520px){ [style*="repeat(4"], [style*="minmax(0, 340px)"] { grid-template-columns:1fr !important } }
        .ev-empty{padding:48px;text-align:center;border:1px dashed var(--line);color:var(--ink-dim);font-size:14px;border-radius:var(--radius-card)}
        .ev-empty a{color:var(--gold)}
      `}</style>
    </section>
  );
}

Object.assign(window, { Events });
