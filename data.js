const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
// Keep the portfolio usable when private browsing blocks storage access.
const store = (() => {
  try {
    const key = "pilulaazul-storage-check";
    localStorage.setItem(key, "1");
    localStorage.removeItem(key);
    return localStorage;
  } catch {
    return Object.create(null);
  }
})();
let en = store.lang === "en";
const t = (pt, us) => (en ? us : pt),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const art = (i, c = "") =>
  `<img src="assets/${typeof i === "number" ? "i" + i : i}.webp" alt="" class="icon ${c}" draggable="false">`;
const email = "guiruqui2@gmail.com",
  gh = "https://github.com/guiruqui22";
const quote = "Paranoia is going to devour me yet";
const socials = [
  [
    "Instagram",
    "@pilulaazul",
    "https://www.instagram.com/pilulaazul/",
    "#d23c79",
  ],
  ["TikTok", "@guiruqui2", "https://www.tiktok.com/@guiruqui2", "#12202f"],
  ["GitHub", "guiruqui22", gh, "#423c53"],
  [
    "Spotify",
    "Clouds",
    "https://open.spotify.com/user/31qxbczdlhf72fe7ar6u4ym54c5e",
    "#119953",
  ],
  ["YouTube", "@vonfelipeg", "https://www.youtube.com/@vonfelipeg", "#d62626"],
  ["X / Twitter", "@pilulaazule", "https://x.com/pilulaazule", "#247ec5"],
  ["Steam", "guiruqui2", "https://steamcommunity.com/id/guiruqui2/", "#174068"],
  ["E-mail", email, "mailto:" + email, "#199deb"],
];
const certificates = [
  ["HTML5: Fundamentos para Páginas Web Modernas", 40, "IFRS"],
  ["Python Fundamental 1 e 2", 40, "IFSC"],
  ["Redes de Computadores", 30, "IFRS"],
  ["Banco de Dados 1: fundamentos", 20, "IFRS"],
  ["Excel na Prática", 20, "IFRS"],
  ["Web Design", 20, "IFRS"],
  ["Sistemas Operacionais", 20, "IFRS"],
];
const projects = [
  [
    "VISUS",
    "Beta · Windows / Linux",
    "Beta · Windows / Linux",
    "Comunicador assistivo que transforma o olhar em letras, palavras e mensagens faladas. Inclui calibração, tempo de seleção ajustável e frases personalizadas pela família. Processamento local. Em desenvolvimento, sem validação clínica.",
    "An assistive communication project that turns gaze into letters, words and spoken messages. It supports calibration, adjustable dwell time, family-defined phrases and on-device processing. Under development and not clinically validated.",
    "Intel OpenVINO",
    "https://guiruqui22.github.io/visus/",
  ],
  [
    "DOMÍNIO MUNDIAL",
    "Publicado",
    "Released",
    "Jogo de estratégia geopolítica 2D com countryballs. Escolha um país, administre o ouro, fortaleça as forças armadas, negocie nos portos e dispute o mapa com mísseis. Jogue sozinho ou em multiplayer.",
    "A 2D geopolitical strategy game with countryballs. Choose a country, manage gold, upgrade your armed forces, trade at ports and use missiles to conquer the map. Single-player and multiplayer.",
    "HTML · CSS · JavaScript · Firebase Realtime Database · Netlify",
    "https://dominiomundial-13e1a9.netlify.app/",
  ],
  [
    "PROJETO DW1",
    "Trabalho em equipe",
    "Team project",
    "Página criada em trio para a disciplina Desenvolvimento Web I. Fiquei responsável pelo HTML.",
    "A three-person Web Development I class project. I wrote the HTML.",
    "HTML5 · CSS3",
    gh + "/Projeto-DW-I-",
  ],
  [
    "GRAVADORA TYCOON",
    "Funcional · Não lançado",
    "Working · Unreleased",
    "Jogo musical em que você começa tocando violão na rua. Contrate músicos, lance músicas, chegue a palcos maiores e renasça com bônus. Áudio gerado no navegador.",
    "A music tycoon game that starts with a guitar on the street. Hire musicians, release songs, unlock bigger venues and start over with bonuses. Browser-generated audio.",
    "HTML · CSS · JavaScript · Web Audio API",
  ],
];
const skills = [
  "C++",
  "HTML",
  "CSS",
  "JavaScript",
  "TypeScript",
  "TSX",
  "React",
  "Tailwind CSS",
  "Node.js",
  "Firebase",
  "PostgreSQL",
  "Git",
  "Figma",
  "Bash",
  "Linux",
  "Python",
];
const songs = [
  ["Wii", "Wii U Mii Maker Theme", "The Greatest Bits", 151],
  ["Takeshi", "LEASE", "Takeshi Abo", 104],
  ["alyzea", "crystal settings", "alyzea", 125],
  [
    "Secret",
    "New Look (Wii U Mii Maker Lofi Mix)",
    "Secret Potion, Lofi Beats To Chill Study Sleep",
    163,
  ],
  ["j1gggs-ipanema", "the cat from ipanema", "j1gggs", 99],
  ["cat-corp-office", "Online Office V4.20", "猫 シ Corp.", 98],
  ["strxwberrymilk-earth", "Earth, As We Know It", "strxwberrymilk", 87],
  ["tsundere-morning-alarm", "Morning Alarm", "Tsundere Twintails", 51],
  ["macabre-plaza-old-smile", "An Old Smile", "Macabre Plaza", 71],
  ["infinity-frequencies-identification", "Identification", "Infinity Frequencies", 113],
];
const apps = {
  home: [15, "pilulaazul", "pilulaazul"],
  about: ["felipe", "Sobre mim", "About me"],
  setup: [0, "Computador", "Computer"],
  social: [3, "Redes sociais", "Socials", "Meus contatos", "My contacts"],
  projects: [2, "Projetos", "Projects", "4 projetos", "4 projects"],
  github: [8, "GitHub", "GitHub", "guiruqui22", "guiruqui22"],
  cert: [
    4,
    "Certificados",
    "Certificates",
    "7 cursos • 190 h",
    "7 courses • 190 h",
  ],
  wish: [5, "Wishlist", "Wishlist", "Lista de desejos", "My wish list"],
  skills: [
    7,
    "Habilidades",
    "Skills",
    "Ferramentas e linguagens",
    "Tools and languages",
  ],
  settings: [7, "Personalizar", "Personalize"],
  bin: [6, "Lixeira", "Recycle Bin"],
  music: [11, "Tocando agora", "Now playing"],
  calendar: ["calendar", "Calendário", "Calendar"],
  terminal: [8, "Terminal", "Terminal"],
  calc: [10, "Calculadora", "Calculator"],
  notes: ["diary", "Bloco de notas", "Notepad"],
  book: [9, "Livro de visitas", "Guestbook"],
  fish: [12, "Aquário", "Aquarium"],
  game: ["bubbles", "Bolhas de cristal", "Crystal Bubbles"],
  breaker: ["breaker", "Aero Breaker", "Aero Breaker"],
  contact: [13, "Contato", "Contact"],
};
const title = (k) => apps[k][en ? 2 : 1];
const launch = (k, c = "") =>
  `<button class="${c}" data-go="${k}">${art(apps[k][0])}<span>${title(k)}</span></button>`;
const link = (url, content, c = "") =>
  `<a class="${c}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${content}</a>`;
const locale = () => t("pt-BR", "en-US");

const wallpapers = [
  ["paradise", "Paraíso", "Paradise"],
  ["lake", "Lago", "Lake"],
  ["lagoon", "Recife", "Reef"],
  ["aurora", "Aurora", "Aurora"],
  ["deep", "Oceano", "Ocean"],
  ["classic", "Clássico", "Classic"],
];
const wallChoice = () =>
  wallpapers.some(([wall]) => wall === store.wall) ? store.wall : "paradise";
