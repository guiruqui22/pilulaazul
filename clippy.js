// One instance per desktop. The eyes and brows move independently of the page.
const clipArt = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="244 0 790 724" width="790" height="724" aria-hidden="true">
<defs>
  <linearGradient id="padPaper" x1="48%" y1="0" x2="38%" y2="99%">
    <stop stop-color="#a18f56"/><stop offset=".16" stop-color="#cabe76"/>
    <stop offset=".34" stop-color="#d8cf84"/><stop offset=".66" stop-color="#fff4a0"/>
    <stop offset=".89" stop-color="#fffdbe"/><stop offset="1" stop-color="#fff8a6"/>
  </linearGradient>
  <linearGradient id="wireMetal" x1="20%" y1="0" x2="77%" y2="100%">
    <stop stop-color="#9993af"/><stop offset=".07" stop-color="#d8d1ef"/><stop offset=".22" stop-color="#858297"/>
    <stop offset=".34" stop-color="#1d1939"/><stop offset=".56" stop-color="#494677"/>
    <stop offset=".69" stop-color="#817ca7"/><stop offset=".84" stop-color="#302b5f"/>
    <stop offset=".97" stop-color="#8f88af"/><stop offset="1" stop-color="#b6aec8"/>
  </linearGradient>
  <linearGradient id="wireShine" x1="28%" x2="69%" y1="4%" y2="92%">
    <stop stop-color="#fff5ff"/><stop offset=".2" stop-color="#e2e0f3"/><stop offset=".35" stop-color="#484473"/>
    <stop offset=".58" stop-color="#9894b9"/><stop offset=".79" stop-color="#f6f1fa"/><stop offset="1" stop-color="#dfd7eb"/>
  </linearGradient>
  <radialGradient id="clipWhite" cx=".39" cy=".29" r=".72">
    <stop stop-color="white"/><stop offset=".54" stop-color="#fff"/><stop offset=".78" stop-color="#f2edf3"/>
    <stop offset=".93" stop-color="#c6bed7"/><stop offset="1" stop-color="#8d86a8"/>
  </radialGradient>
  <radialGradient id="clipBlack" cx=".28" cy=".24" r=".67">
    <stop stop-color="#585452"/><stop offset=".52" stop-color="#1d1b1a"/><stop offset="1" stop-color="#080706"/>
  </radialGradient>
  <filter id="wireBlur" x="-.4" y="-.4" width="1.8" height="1.8"><feGaussianBlur stdDeviation="3.5"/></filter>
  <filter id="padShadow" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation="14"/></filter>
  <path id="clipPage" d="M667 164L1016 155C865 258 983 540 750 714L263 615C521 449 489 304 667 164Z"/>
  <clipPath id="pageEdge"><use xlink:href="#clipPage"/></clipPath>
  <path id="clipSpine" d="M530 313C526 360 519 451 547 486C568 514 631 510 631 450C628 346 640 194 660 108C683 11 540 -2 522 84C484 197 480 408 506 530C520 600 545 632 599 630C750 624 628 432 701 320"/>
  <g id="eyePair">
    <ellipse rx="70" ry="55" fill="url(#clipWhite)" stroke="#9996a8" stroke-width="1.6"/>
    <g class="clipPupil">
      <ellipse rx="36" ry="28" fill="url(#clipBlack)" stroke="#070606" stroke-width="2.5"/>
      <path d="M-32 -7Q-25 -25 -3 -25" stroke="#b6b0ae" stroke-width="2" opacity=".56" fill="none"/>
    </g>
  </g>
</defs>
<g clip-path="url(#pageEdge)">
  <use xlink:href="#clipPage" fill="url(#padPaper)"/>
  <path stroke="#588c73" fill="none" stroke-width="3" opacity=".46" d="M576 178L1016 170M562 192L1006 191M562 209L1006 211M557 226L1006 231M550 244L1006 254M530 260L990 277M523 278L978 302M511 297L974 326M501 316L970 349M490 335L971 372M480 355L965 398M460 373L957 424M450 395L960 450M432 414L951 475M410 434L943 504M390 453L938 533M370 475L928 563M350 496L927 595M330 516L903 622M303 536L895 655M280 559L865 684M247 581L832 710M220 602L772 725"/>
  <path d="M709 149C572 281 599 460 335 647" stroke="#e79070" opacity=".47" fill="none" stroke-width="6"/>
  <g filter="url(#padShadow)" opacity=".42" fill="none" stroke="#322615" stroke-linecap="round">
    <path d="M652 370Q591 476 656 493Q713 501 723 462L801 340M626 362C544 514 542 578 651 578S747 511 834 386" stroke-width="28"/>
    <path d="M682 384L802 405" stroke-width="56" stroke-dasharray="15 65"/>
  </g>
</g>
<g class="wireBody">
  <g fill="none" stroke-linecap="round">
    <use xlink:href="#clipSpine" stroke="url(#wireMetal)" stroke-width="24"/>
    <use xlink:href="#clipSpine" stroke="#201945" stroke-width="20" opacity=".68" transform="translate(-2.5 2)"/>
    <g filter="url(#wireBlur)">
      <use xlink:href="#clipSpine" stroke="url(#wireShine)" stroke-width="17" transform="translate(2.8 -2)"/>
      <use xlink:href="#clipSpine" stroke="#fcf5ff" stroke-width="5" opacity=".52" transform="translate(3 -4)"/>
    </g>
  </g>
  <g transform="translate(485 196) rotate(9)"><g class="clipEye"><use xlink:href="#eyePair"/></g></g>
  <g transform="translate(656 233) rotate(13)"><g class="clipEye"><use xlink:href="#eyePair"/></g></g>
  <g fill="url(#clipBlack)" stroke="black" stroke-width="2" class="clipBrow">
    <path d="M435 134Q492 69 548 97C561 103 555 123 544 117Q492 91 435 134Z"/>
    <path d="M742 202Q705 128 655 132C639 132 638 154 651 153Q710 147 742 202Z"/>
  </g>
  <path fill="none" d="M472 106Q501 87 533 100M651 138Q678 132 709 158" stroke="#ffffff" opacity=".18" stroke-width="3"/>
</g>
</svg>`;

let hintIndex = 0;
function setClipPopups(enabled) {
  store.hideClip = enabled ? "no" : "yes";
  const pref = $("#clipPopups");
  if (pref) pref.checked = enabled;
  if (!enabled) $("#buddy").hidden = true;
}

function showClip(manual = true) {
  const node = $("#buddy");
  if (!manual && !node.hidden) return;
  const first = node.hidden;
  award("clip");
  const remaining = ids.filter((k) => !earned.has(k));
  const pick =
    remaining.length && badges[remaining[hintIndex++ % remaining.length]];
  if (!node.firstChild) {
    node.innerHTML = `<div class="speech"><button data-extra="bye">×</button>
      <b></b><p aria-live="polite"></p>
      <button data-extra="hint"></button><button class="quiet" data-extra="quiet"></button></div>
      <button class="clippy" data-extra="hint">${clipArt}</button>`;
  }
  const close = $("#buddy [data-extra=bye]"),
    next = $(".speech [data-extra=hint]");
  close.setAttribute("aria-label", t("Fechar", "Close"));
  $(".speech b").textContent = t("Oi, sou o Clippy!", "Hi, I’m Clippy!");
  $(".speech p").textContent = pick
    ? t(pick[3], pick[4])
    : t("Você achou todos os segredos!", "You found every secret!");
  next.hidden = !pick;
  next.textContent = t("Outra pista", "Another hint");
  $(".clippy").setAttribute(
    "aria-label",
    "Clippy · " + (pick ? next.textContent : close.getAttribute("aria-label")),
  );
  $(".clippy").dataset.extra = pick ? "hint" : "bye";
  $(".speech .quiet").textContent =
    store.hideClip === "yes"
      ? t("Voltar a aparecer", "Show automatically")
      : t("Não aparecer sozinho", "Turn off pop-ups");
  node.hidden = false;
  if (!skipMotion()) {
    $(".wireBody").animate(
      [
        {
          transform: first
            ? "translateY(55px) rotate(-13deg)"
            : "rotate(-4deg)",
        },
        { transform: "translateY(-32px) rotate(7deg)" },
        { transform: "translateY(4px) rotate(-3deg)" },
        { transform: "none" },
      ],
      { duration: 530, easing: "ease-out" },
    );
  }
  clearTimeout(clipHide);
  if (!manual)
    clipHide = setTimeout(() => {
      if (!node.matches(":hover, :focus-within")) node.hidden = true;
    }, 18000);
}

document.addEventListener(
  "pointermove",
  (e) => {
    const node = $("#buddy");
    if (node.hidden || e.pointerType === "touch" || skipMotion()) return;
    const { x, y, width, height } = $(".clippy").getBoundingClientRect();
    const dx = e.clientX - x - width * 0.43,
      dy = e.clientY - y - height * 0.3;
    const distance = Math.max(95, Math.hypot(dx, dy));
    node.style.setProperty("--gaze-x", (18 * dx) / distance + "px");
    node.style.setProperty("--gaze-y", (13 * dy) / distance + "px");
  },
  { passive: true },
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#buddy").hidden && !$("dialog[open]")) {
    $("#buddy").hidden = true;
    e.stopImmediatePropagation();
  }
});
