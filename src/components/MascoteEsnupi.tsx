import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const LUPA = 112; // tamanho (px) da janelinha de zoom

// Mascote 3D "Dr. Enupi": beagle de jaleco, em pé.
// Arraste para girar. Clique para alternar o zoom: corpo, rosto, peito, costas, prancheta.
export default function MascoteEsnupi() {
  const box = useRef<HTMLDivElement>(null);
  const lupaRef = useRef(false);
  const [lupa, setLupa] = useState(false);
  const [lupaSize, setLupaSize] = useState(LUPA);

  useEffect(() => {
    const el = box.current!;
    const W = el.clientWidth;
    const H = el.clientHeight;
    const tamanhoLupa = Math.min(LUPA, W - 12, H - 12);
    setLupaSize(tamanhoLupa);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 100);
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const sun = new THREE.DirectionalLight(0xffffff, 0.8);
    sun.position.set(4, 8, 6);
    scene.add(sun);

    const mat = (c: number, metal = 0) =>
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 - metal * 0.5, metalness: metal });
    const CREME = mat(0xf3ebdc), PRETO = mat(0x1b1b1f), JALECO = mat(0xfbfbfb);
    const CINZA = mat(0xcfd8dc, 0.7), ROSA = mat(0xe88a9a), TUBO = mat(0x2a2d31);

    const dog = new THREE.Group();
    scene.add(dog);

    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const add = (m: THREE.Object3D, p: THREE.Object3D = dog) => { p.add(m); return m; };
    const esfera = (
      r: number, m: THREE.Material, x: number, y: number, z: number,
      sx = 1, sy = 1, sz = 1, p: THREE.Object3D = dog
    ) => {
      const o = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), m);
      o.position.set(x, y, z);
      o.scale.set(sx, sy, sz);
      return add(o, p) as THREE.Mesh;
    };
    // cilindro entre dois pontos (pernas, braços, pescoço)
    const membro = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => {
      const d = b.clone().sub(a);
      const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 20), m);
      o.position.copy(a).add(b).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
      return add(o);
    };
    const tubo = (pts: THREE.Vector3[], r: number, m: THREE.Material, p: THREE.Object3D = dog) =>
      add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 10), m), p);

    // Superfície do jaleco (pontos na frente), para colar detalhes nele
    const cz = (x: number, y: number) => {
      const r = 0.98 - (y - 1.6) * 0.0833;
      return 0.8 * r * Math.sqrt(Math.max(0, 1 - (x / r) ** 2));
    };

    // Pernas e patas
    [-1, 1].forEach((s) => {
      membro(V(s * 0.4, 1.8, 0), V(s * 0.38, 0.3, 0.05), 0.24, CREME);
      esfera(0.32, CREME, s * 0.38, 0.18, 0.25, 1, 0.55, 1.5);
    });

    // Jaleco
    const jaleco = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.98, 2.4, 40), JALECO);
    jaleco.position.set(0, 2.8, 0);
    jaleco.scale.z = 0.8;
    add(jaleco);
    const gola = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.13, 14, 40), JALECO);
    gola.position.set(0, 4.0, 0);
    gola.rotation.x = Math.PI / 2;
    gola.scale.y = 0.85;
    add(gola);
    [3.45, 2.95, 2.45].forEach((y) => esfera(0.06, mat(0xdfe3e6), 0, y, cz(0, y) + 0.02));

    // Prancheta médica, segurada longe do corpo, com a folha virada para ele
    const prancheta = new THREE.Group();
    prancheta.position.set(-0.45, 2.95, 1.45);
    prancheta.rotation.x = -0.15;
    dog.add(prancheta);
    // a folha fica virada para ele (como se fosse ler); o verso (madeira) leva o nome
    const lado = new THREE.Group();
    lado.rotation.set(0, Math.PI - 0.75, 0); // folha virada para ele, presilha em cima
    prancheta.add(lado);
    const caixa = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      lado.add(b);
    };
    const MADEIRA = mat(0xb7824a), PAPEL = mat(0xffffff), LINHA = mat(0x9aa5ab), VERMELHO = mat(0xd62839);
    caixa(0.78, 1.0, 0.05, MADEIRA, 0, 0, 0);          // base
    caixa(0.66, 0.86, 0.02, PAPEL, 0, -0.02, 0.04);    // folha
    caixa(0.32, 0.12, 0.08, CINZA, 0, 0.5, 0.03);      // presilha
    caixa(0.16, 0.05, 0.006, VERMELHO, 0.2, 0.28, 0.056); // cruz
    caixa(0.05, 0.16, 0.006, VERMELHO, 0.2, 0.28, 0.056);
    [0.12, -0.01, -0.14, -0.27, -0.4].forEach((y, i) =>
      caixa(i === 4 ? 0.3 : 0.46, 0.035, 0.006, LINHA, -0.05, y, 0.056)
    );

    // Bolsos curvos colados no jaleco + ombros
    [-1, 1].forEach((s) => {
      const bolso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.937, 0.983, 0.56, 24, 1, true, s * 0.5 - 0.34, 0.68),
        new THREE.MeshStandardMaterial({ color: 0xe3e8ea, roughness: 0.9, side: THREE.DoubleSide })
      );
      bolso.position.set(0, 2.2, 0);
      bolso.scale.z = 0.8;
      add(bolso);
      esfera(0.3, JALECO, s * 0.82, 3.75, 0.05);
    });

    // Braço direito (da tela): mão no bolso
    membro(V(0.82, 3.75, 0.05), V(0.52, 2.7, cz(0.5, 2.7) + 0.06), 0.27, JALECO);
    esfera(0.2, CREME, 0.5, 2.55, cz(0.5, 2.55) + 0.1);

    // Braço esquerdo (da tela): dobrado, segurando a prancheta pela borda
    prancheta.updateMatrix();
    lado.updateMatrix();
    const noLado = (x: number, y: number, z: number) =>
      V(x, y, z).applyMatrix4(lado.matrix).applyMatrix4(prancheta.matrix);
    const mao = noLado(0.38, -0.15, -0.12);
    const polegar = noLado(0.34, -0.15, 0.1);
    const cotovelo = V(-1.02, 2.85, 0.5);
    membro(V(-0.82, 3.75, 0.05), cotovelo, 0.27, JALECO);        // braço
    esfera(0.27, JALECO, cotovelo.x, cotovelo.y, cotovelo.z);    // cotovelo
    membro(cotovelo, mao, 0.24, JALECO);                         // antebraço
    esfera(0.19, CREME, mao.x, mao.y, mao.z);                    // mão
    esfera(0.08, CREME, polegar.x, polegar.y, polegar.z);        // polegar

    // Etiqueta com o nome no verso da prancheta
    const etiq = document.createElement("canvas");
    etiq.width = 256;
    etiq.height = 128;
    const g2 = etiq.getContext("2d")!;
    g2.fillStyle = "#ffffff";
    g2.fillRect(0, 0, 256, 128);
    g2.fillStyle = "#201D39";
    g2.font = "bold 62px 'Trebuchet MS', Verdana, sans-serif";
    g2.textAlign = "center";
    g2.textBaseline = "middle";
    g2.fillText("Esnupi", 128, 68);
    const tex = new THREE.CanvasTexture(etiq);
    tex.colorSpace = THREE.SRGBColorSpace;
    const nome = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshBasicMaterial({ map: tex }));
    nome.position.set(0, 0.1, -0.028);
    nome.rotation.y = Math.PI;
    lado.add(nome);

    // Coração nas costas do jaleco
    const sh = new THREE.Shape();
    sh.moveTo(0, -0.5);
    sh.bezierCurveTo(-0.9, 0.1, -0.5, 0.8, 0, 0.35);
    sh.bezierCurveTo(0.5, 0.8, 0.9, 0.1, 0, -0.5);
    const gc = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false });
    gc.scale(0.42, 0.42, 1);
    const coracao = new THREE.Mesh(gc, PRETO);
    coracao.position.set(0, 3.2, -cz(0, 3.2) + 0.02);
    coracao.rotation.y = Math.PI;
    add(coracao);

    // Estetoscópio
    // Tubo grosso, passando por fora da gola e do jaleco
    tubo([
      V(-0.45, 2.95, cz(0.45, 2.95) + 0.12), V(-0.6, 3.5, cz(0.6, 3.5) + 0.12),
      V(-0.68, 4.0, 0.38), V(-0.45, 4.25, -0.2), V(0, 4.3, -0.5),
      V(0.45, 4.25, -0.2), V(0.68, 4.0, 0.38),
      V(0.55, 3.6, cz(0.55, 3.6) + 0.12), V(0.3, 3.15, cz(0.3, 3.15) + 0.12),
    ], 0.065, TUBO);
    esfera(0.1, CINZA, -0.45, 2.9, cz(0.45, 2.9) + 0.12);              // ponta do ouvido
    const peca = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 32), CINZA);
    peca.position.set(0.3, 3.1, cz(0.3, 3.1) + 0.14);
    peca.rotation.x = Math.PI / 2;
    add(peca);                                                          // peça do peito
    const miolo = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 32), TUBO);
    miolo.position.set(0.3, 3.1, cz(0.3, 3.1) + 0.2);
    miolo.rotation.x = Math.PI / 2;
    add(miolo);

    // Pescoço e cabeça
    membro(V(0, 3.9, 0), V(0, 4.5, 0.05), 0.4, CREME);
    const cabeca = new THREE.Group();
    cabeca.position.set(0, 5.3, 0.05);
    dog.add(cabeca);
    esfera(0.95, CREME, 0, 0, 0, 1, 1, 1, cabeca);
    esfera(0.5, CREME, 0, -0.28, 0.78, 0.82, 0.7, 1.2, cabeca);   // focinho
    esfera(0.2, PRETO, 0, -0.06, 1.38, 1.1, 0.8, 0.9, cabeca);    // nariz
    esfera(0.16, ROSA, 0, -0.52, 1.05, 1, 0.4, 1.3, cabeca);      // língua

    const pupilas: THREE.Object3D[] = [];
    [-1, 1].forEach((s) => {
      esfera(0.21, mat(0xffffff), s * 0.38, 0.28, 0.8, 1, 1.15, 0.5, cabeca);
      const g = new THREE.Group();
      g.position.set(s * 0.38, 0.28, 0.86);
      cabeca.add(g);
      esfera(0.15, mat(0x6b3a1e), 0, 0, 0, 1, 1.1, 0.5, g);
      esfera(0.085, PRETO, 0, 0, 0.05, 1, 1.1, 0.5, g);
      esfera(0.035, mat(0xffffff), 0.05, 0.06, 0.09, 1, 1, 0.5, g);
      pupilas.push(g);
      const sob = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.05), PRETO);
      sob.position.set(s * 0.38, 0.66, 0.68);
      sob.rotation.z = s * -0.2;
      cabeca.add(sob);
    });

    const orelhas: THREE.Group[] = [];
    [-1, 1].forEach((s) => {
      const g = new THREE.Group();
      g.position.set(s * 0.88, 0.35, -0.05);
      cabeca.add(g);
      esfera(0.45, PRETO, s * 0.08, -0.62, 0, 0.38, 1.45, 0.85, g);
      orelhas.push(g);
    });

    // Rabo: pivô na base para balançar de um lado a outro
    const rabo = new THREE.Group();
    rabo.position.set(0, 1.95, -0.6);
    dog.add(rabo);
    tubo([V(0, 0, 0), V(0, -0.05, -0.5), V(0, 0.3, -0.9)], 0.13, PRETO, rabo);
    tubo([V(0, 0.3, -0.9), V(0, 0.65, -1.0), V(0, 1.1, -0.95)], 0.12, CREME, rabo);

    // Câmera: corpo inteiro, rosto, peito
    const planos = [
      { p: V(0, 3.4, 12.5), l: V(0, 3.1, 0) },
      { p: V(0, 5.5, 4.8), l: V(0, 5.25, 0.3) },
      { p: V(0.2, 3.5, 5), l: V(0.2, 3.3, 0.5) },
      { p: V(0, 3.6, -5.5), l: V(0, 3.3, -0.4) },                  // costas (coração)
      { p: V(-2.6, 3.1, 5.8), l: V(-0.45, 2.9, 1.3) },             // prancheta (verso, com o nome)
      { p: V(2.6, 3.4, 3.2), l: V(-0.45, 2.9, 1.4) },              // prancheta (folha, de lado)
    ];
    let idx = 0;
    const pos = planos[0].p.clone();
    const olhar = planos[0].l.clone();

    let arrastando = false, moveu = 0, ultimoX = 0, giro = 0;
    const cv = renderer.domElement;
    cv.style.touchAction = "none";
    // Recorte: a janelinha mostra de perto o ponto onde você aponta
    const raio = new THREE.Raycaster();
    const lenteCam = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    const alvoLente = V(0, 4.6, 0.5);
    const alvoSuave = alvoLente.clone();
    const marcador = new THREE.Mesh(
      new THREE.RingGeometry(0.2, 0.27, 32),
      new THREE.MeshBasicMaterial({ color: 0xe58500, side: THREE.DoubleSide, depthTest: false })
    );
    marcador.renderOrder = 10;
    marcador.visible = false;
    scene.add(marcador);
    const mirar = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      raio.setFromCamera(
        new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1),
        camera
      );
      const hit = raio.intersectObject(dog, true)[0];
      if (hit) alvoLente.copy(hit.point);
    };

    const down = (e: PointerEvent) => {
      if (lupaRef.current) { mirar(e); return; }
      arrastando = true; moveu = 0; ultimoX = e.clientX; cv.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (lupaRef.current) { mirar(e); return; }
      if (!arrastando) return;
      giro += (e.clientX - ultimoX) * 0.01;
      moveu += Math.abs(e.clientX - ultimoX);
      ultimoX = e.clientX;
    };
    const up = () => { arrastando = false; if (!lupaRef.current && moveu < 5) idx = (idx + 1) % planos.length; };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);

    const t0 = performance.now();
    let raf = 0;
    const loop = () => {
      const T = (performance.now() - t0) / 1000;
      const olha = Math.sin(T * 0.8);                    // olhar para os lados
      dog.position.y = Math.sin(T * 2) * 0.04;
      dog.rotation.y = giro + (arrastando ? 0 : Math.sin(T * 0.5) * 0.15);
      cabeca.rotation.y = olha * 0.5;
      cabeca.rotation.z = Math.sin(T * 1.3) * 0.05;
      pupilas.forEach((p) => { p.position.x += (Math.sign(p.position.x) * 0.38 + olha * 0.07 - p.position.x) * 0.2; });
      orelhas.forEach((o, i) => { o.rotation.z = (i === 0 ? -1 : 1) * (0.08 + Math.abs(olha) * 0.05) + Math.sin(T * 3 + i) * 0.03; });
      rabo.rotation.y = Math.sin(T * 9) * 0.55;          // rabinho balançando
      pos.lerp(planos[idx].p, 0.06);
      olhar.lerp(planos[idx].l, 0.06);
      camera.position.copy(pos);
      camera.lookAt(olhar);
      const ligada = lupaRef.current;
      if (ligada) {
        alvoSuave.lerp(alvoLente, 0.25);
        marcador.position.copy(alvoSuave);
        marcador.lookAt(camera.position);
      }
      marcador.visible = ligada;
      renderer.render(scene, camera);
      if (ligada) {
        // janelinha de zoom no canto superior esquerdo
        marcador.visible = false;
        const dir = camera.position.clone().sub(alvoSuave).normalize();
        lenteCam.position.copy(alvoSuave).addScaledVector(dir, 1.8);
        lenteCam.lookAt(alvoSuave);
        const y = H - 6 - tamanhoLupa;
        renderer.setScissorTest(true);
        renderer.setViewport(6, y, tamanhoLupa, tamanhoLupa);
        renderer.setScissor(6, y, tamanhoLupa, tamanhoLupa);
        renderer.setClearColor(0xeaf3f6, 1);
        renderer.render(scene, lenteCam);
        renderer.setClearColor(0x000000, 0);
        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, W, H);
      }
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      renderer.dispose();
      el.removeChild(cv);
    };
  }, []);

  const alternar = () => {
    lupaRef.current = !lupaRef.current;
    setLupa(lupaRef.current);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 h-96 w-64 max-sm:bottom-auto max-sm:right-0 max-sm:top-4 max-sm:h-[120px] max-sm:w-20 max-[800px]:invisible max-[800px]:pointer-events-none">
      <div
        ref={box}
        title="Dr. Enupi: arraste para girar, clique para dar zoom"
        className="h-full w-full cursor-grab"
      />
      <button
        type="button"
        onClick={alternar}
        style={{
          position: "absolute", top: 0, right: 0, border: "none", borderRadius: 999,
          padding: "6px 12px", fontSize: 12, cursor: "pointer", color: "#fff",
          background: lupa ? "#201D39" : "#E58500",
        }}
      >
        {lupa ? "Voltar ao normal" : "Ver o Esnupi de perto"}
      </button>
      {lupa && (
        <>
          <div
            style={{
              position: "absolute", left: 6, top: 6, width: lupaSize, height: lupaSize,
              border: "2px solid #E58500", borderRadius: 8, boxSizing: "border-box", pointerEvents: "none",
            }}
          />
          <span
            style={{
              position: "absolute", left: 6, top: lupaSize + 12, fontSize: 11, color: "#201D39",
              background: "rgba(255,255,255,.85)", padding: "2px 6px", borderRadius: 6, pointerEvents: "none",
            }}
          >
            Aponte para uma parte do Enupi
          </span>
        </>
      )}
    </div>
  );
}
