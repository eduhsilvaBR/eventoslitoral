// src/sections.jsx — Nav, Hero, About, Contact, Footer
const { useEffect, useState, useRef } = React;

const PROXIMO_DEFAULT = {
  nome: "Sunset Beats Litoral",
  dataFull: "15 Jun · Sáb",
  local: "Arena Guarujá — SP",
  tag: "Festival",
};

function Nav() {
  const [open, setOpen] = useState(false);
  const toggle = () => setOpen(o => !o);
  const close  = () => setOpen(false);

  return (
    <>
      <nav className="nav">
        <div className="nav-inner">
          <a href="#top" aria-label="Eventos Litoral">
            <img className="nav-logo" src="LOGO.png" alt="Eventos Litoral" />
          </a>
          <div className="nav-links">
            <a href="#eventos">Eventos</a>
            <a href="#sobre">Sobre</a>
            <a href="fotos.html">Fotos</a>
            <a href="#contato">Contato</a>
          </div>
          <button className="nav-burger" onClick={toggle} aria-label="Menu" aria-expanded={open}>
            <span style={open ? {transform:'rotate(45deg) translate(5px,5px)'} : {}}></span>
            <span style={open ? {opacity:0} : {}}></span>
            <span style={open ? {transform:'rotate(-45deg) translate(5px,-5px)'} : {}}></span>
          </button>
        </div>
      </nav>

      <div className={`nav-mobile${open ? ' open' : ''}`}>
        <a href="#eventos" onClick={close}>Eventos</a>
        <a href="#sobre"   onClick={close}>Sobre</a>
        <a href="fotos.html" onClick={close}>Fotos</a>
        <a href="#contato" onClick={close}>Contato</a>
      </div>
    </>
  );
}

const MESES = { jan:0, fev:1, mar:2, abr:3, mai:4, jun:5, jul:6, ago:7, set:8, out:9, nov:10, dez:11 };

// "20 JUNHO 2026" / "15 de Junho · Sábado" → Date (20h) ou null
function parseDataEvento(txt) {
  if (!txt) return null;
  const m = String(txt).toLowerCase().match(/(\d{1,2})\D+?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\D*(\d{4})?/);
  if (!m) return null;
  const ano = m[3] ? +m[3] : new Date().getFullYear();
  const h = String(txt).toLowerCase().match(/(\d{1,2})\s*h(\d{2})?\b/);
  return new Date(ano, MESES[m[2]], +m[1], h ? +h[1] : 20, h && h[2] ? +h[2] : 0, 0);
}

function Countdown({ alvo }) {
  const [agora, setAgora] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!alvo) return null;
  const diff = alvo.getTime() - agora;
  if (diff <= 0) return null;
  const s = Math.floor(diff / 1000);
  const partes = [
    [Math.floor(s / 86400), "dias"],
    [Math.floor(s / 3600) % 24, "horas"],
    [Math.floor(s / 60) % 60, "min"],
    [s % 60, "seg"],
  ];
  return (
    <div className="cd">
      {partes.map(([v, l]) => (
        <div className="cd-u" key={l}>
          <b>{String(v).padStart(2, "0")}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  );
}

function CountUp({ to, prefix = "", suffix = "" }) {
  const ref = useRef(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), dur = 1600;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <b ref={ref}>{prefix}{v}{suffix}</b>;
}

function Hero() {
  const canvasRef = useRef(null);
  const [proximo, setProximo] = React.useState(PROXIMO_DEFAULT);
  const [flyerUrl, setFlyerUrl] = useState(null);
  const [flyerRatio, setFlyerRatio] = useState(null);

  useEffect(() => {
    if (!flyerUrl) return;
    const img = new Image();
    img.onload = () => {
      const r = img.naturalWidth / img.naturalHeight;
      if (r) setFlyerRatio(Math.min(1.25, Math.max(0.6, r)));
    };
    img.src = flyerUrl;
  }, [flyerUrl]);

  useEffect(() => {
    fetch('cms.json?_=' + Date.now())
      .then(r => r.json())
      .then(d => { if (d.proximo && d.proximo.nome) setProximo(d.proximo); })
      .catch(() => {});
    // mesma imagem do flyer, usada como luz ambiente desfocada atrás do hero
    fetch('.image-slots.state.json')
      .then(r => r.json())
      .then(d => { const f = d && d['hero-ev-flyer']; if (f && f.u) setFlyerUrl(f.u); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let W = 0, H = 0;

    function resize() {
      W = canvas.width = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    }

    const particles = Array.from({ length: 70 }, () => ({
      x: Math.random() * 1400,
      y: Math.random() * 900,
      r: Math.random() * 1.4 + 0.3,
      vy: Math.random() * 0.45 + 0.08,
      vx: (Math.random() - 0.5) * 0.15,
      opacity: Math.random() * 0.55 + 0.08,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: Math.random() * 0.018 + 0.004,
    }));

    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (const p of particles) {
        p.y -= p.vy;
        p.x += p.vx;
        p.phase += p.phaseSpeed;
        if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W; }
        if (p.x < -20) p.x = W + 20;
        if (p.x > W + 20) p.x = -20;
        const alpha = p.opacity * (0.65 + 0.35 * Math.sin(p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212,175,55,${alpha})`;
        ctx.fill();
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(0, `rgba(212,175,55,${alpha * 0.28})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      }
      animId = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);

  const alvo = parseDataEvento(proximo.dataFull);
  const linkIngresso = proximo.link || "#eventos";

  return (
    <section className="hero" id="top">
      <div className="hero-bg"></div>
      {flyerUrl && <div className="hero-ambient" style={{ backgroundImage: `url(${flyerUrl})` }}></div>}
      <div className="hero-spots" aria-hidden>
        <span className="hs hs-1"></span>
        <span className="hs hs-2"></span>
        <span className="hs hs-3"></span>
      </div>

      <canvas ref={canvasRef} className="hero-canvas" />

      <div className="hero-inner hero-grid">
        <div className="hero-copy">
          <div className="hero-mark">
            <span className="line"></span>
            <span>Litoral · SP · Desde 2018</span>
          </div>

          <h1 className="display hero-title">
            Os melhores<br/>
            eventos do <em>litoral</em><br/>
            começam aqui.
          </h1>

          <p className="hero-sub">
            Shows, festivais e experiências exclusivas produzidas com excelência — música,
            atmosfera e momentos que ficam para sempre.
          </p>

          <div className="hero-ctas">
            <a href="#eventos" className="btn btn-gold">
              Ver próximos eventos <span className="arrow">→</span>
            </a>
            <a href="fotos.html" className="btn btn-ghost">
              Galeria de fotos
            </a>
          </div>

          <div className="hero-meta">
            <div className="m"><CountUp to={120} prefix="+" /><span>Eventos produzidos</span></div>
            <div className="m"><CountUp to={50} suffix="k" /><span>Pessoas impactadas</span></div>
            <div className="m"><CountUp to={7} /><span>Anos no litoral</span></div>
          </div>
        </div>

        {/* próximo evento — flyer em destaque */}
        <div className="hero-feature">
          <a className="hero-poster" href={linkIngresso}
             style={flyerRatio ? { aspectRatio: String(flyerRatio) } : undefined}
             target={proximo.link ? "_blank" : "_self"} rel="noopener noreferrer">
            <image-slot id="hero-ev-flyer" shape="rect" placeholder="Flyer do evento"></image-slot>
            <span className="hero-live"><span className="hero-ev-dot"></span>Próximo evento</span>
          </a>

          <div className="hero-ticket">
            <span className="hero-ev-tag">{proximo.tag}</span>
            <h3 className="hero-ev-name display">{proximo.nome}</h3>
            <div className="hero-ev-details">
              <span>{proximo.dataFull}</span>
              <span className="hero-ev-sep">·</span>
              <span className="hero-ev-local">{proximo.local}</span>
            </div>
            <Countdown alvo={alvo} />
            <a href={linkIngresso} target={proximo.link ? "_blank" : "_self"}
               rel="noopener noreferrer" className="btn btn-gold hero-ev-cta">
              Garantir ingresso <span className="arrow">→</span>
            </a>
          </div>
        </div>
      </div>

      <a href="#eventos" className="hero-scroll" aria-label="Rolar para eventos">
        <span></span>
      </a>
    </section>
  );
}

function Marquee() {
  const itens = ["Shows ao vivo", "Festivais", "Festas premium", "Sunset sessions", "Eventos corporativos", "Beira-mar"];
  const linha = (
    <div className="mq-row" aria-hidden>
      {itens.map((t) => (
        <React.Fragment key={t}><span>{t}</span><i>✦</i></React.Fragment>
      ))}
    </div>
  );
  return (
    <div className="marquee">
      <div className="mq-track">{linha}{linha}</div>
    </div>
  );
}

const SERVICOS = [
  { n: "01", t: "Shows & turnês", d: "Produção completa de grandes shows, da negociação com o artista ao último acorde." },
  { n: "02", t: "Festivais", d: "Line-ups, palcos e estrutura para milhares de pessoas — com segurança e fluidez." },
  { n: "03", t: "Festas premium", d: "Ambientação, iluminação e experiência sob medida para noites exclusivas." },
  { n: "04", t: "Corporativo", d: "Ativações de marca, confraternizações e eventos de empresa no litoral." },
];

function About() {
  return (
    <section className="about" id="sobre">
      <div className="container about-grid">
        <div className="reveal">
          <div className="eyebrow"><span className="dot"></span>Sobre a Eventos Litoral</div>
          <h2 className="display">Música, atmosfera e produção que faz a noite acontecer.</h2>
          <p>
            Há mais de sete anos transformamos o litoral paulista em palco de experiências marcantes. Da concepção
            à execução, cuidamos de cada detalhe: estrutura, sonorização, line-up, ambientação e segurança — para
            que você só precise viver o momento.
          </p>
          <p>
            Trabalhamos com shows de grande porte, festas premium, festivais a beira-mar e eventos corporativos
            sob medida. Cada projeto é único; o padrão de qualidade, sempre o mesmo.
          </p>

          <div className="about-stats">
            <div className="s"><CountUp to={120} suffix="+" /><span>Produções</span></div>
            <div className="s"><CountUp to={50} suffix="k" /><span>Público</span></div>
            <div className="s"><CountUp to={40} suffix="+" /><span>Artistas</span></div>
          </div>
        </div>

        <div className="about-img reveal">
          <image-slot id="about-photo" shape="rect" placeholder="Foto da equipe / bastidor"></image-slot>
        </div>
      </div>

      <div className="container">
        <div className="services">
          {SERVICOS.map((s, i) => (
            <div className="svc reveal" key={s.n} style={{ transitionDelay: `${i * 90}ms` }}>
              <span className="svc-n">{s.n}</span>
              <h3 className="display">{s.t}</h3>
              <p>{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const IG_URL = "https://www.instagram.com/eventoslitoraloficial/";

function Contact() {
  return (
    <section className="contact" id="contato">
      <div className="contact-bigword" aria-hidden>LITORAL</div>
      <div className="container contact-inner reveal">
        <div className="eyebrow"><span className="dot"></span>Vamos conversar</div>
        <h2 className="display">Pronto para o próximo evento <em>inesquecível?</em></h2>
        <p>
          Conte com a Eventos Litoral para produzir, divulgar e realizar a sua próxima experiência.
          Shows, festas privadas, ativações de marca e eventos corporativos.
        </p>

        <div className="contact-cta">
          <a href={IG_URL} target="_blank" rel="noopener" className="btn btn-gold">
            Falar no Instagram <span className="arrow">→</span>
          </a>
          <a href="#eventos" className="btn btn-ghost">Ver eventos</a>
        </div>

        <a href={IG_URL} target="_blank" rel="noopener" className="ig-card">
          <span className="ic">IG</span>
          <span className="txt">
            <b>@eventoslitoraloficial</b>
            <span>Instagram oficial</span>
          </span>
        </a>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <div className="container ft-top">
        <div className="ft-brand">
          <img className="ft-logo" src="LOGO.png" alt="Eventos Litoral" />
          <p>Shows, festivais e experiências exclusivas no litoral paulista desde 2018.</p>
        </div>
        <nav className="ft-links">
          <span className="ft-h">Navegação</span>
          <a href="#eventos">Eventos</a>
          <a href="#sobre">Sobre</a>
          <a href="fotos.html">Fotos</a>
          <a href="#contato">Contato</a>
        </nav>
        <div className="ft-links">
          <span className="ft-h">Redes</span>
          <a href={IG_URL} target="_blank" rel="noopener">Instagram</a>
          <span className="ft-note">@eventoslitoraloficial</span>
        </div>
      </div>
      <div className="container ft">
        <div className="ft-meta">
          © {new Date().getFullYear()} Eventos Litoral · Litoral Paulista · Todos os direitos reservados
        </div>
        <a href="#top" className="ft-meta ft-up">Voltar ao topo ↑</a>
      </div>
    </footer>
  );
}

Object.assign(window, { Nav, Hero, Marquee, About, Contact, Footer });
