import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import * as THREE from 'three'
import { palette } from '../lib/colors'

/** Tamanho (px) da janelinha de zoom. A caixa do mascote tem sempre mais que isso. */
const LUPA = 112

const MENOS_MOVIMENTO = '(prefers-reduced-motion: reduce)'

interface MascoteCenaProps {
  /** Na página de um pet: tira a mão do bolso e escreve na prancheta. */
  escrevendo?: boolean
  /** Balão de fala, mostrado embaixo do mascote. */
  balao?: ReactNode
}

/**
 * Cena 3D do Esnupi: beagle de jaleco, em pé. Carregada sob demanda pelo MascoteEsnupi.
 * Arraste para girar; clique para trocar o ângulo (corpo, rosto, peito, costas, prancheta);
 * com o mouse no focinho, ele mostra a língua.
 * Só desenha enquanto está visível, e fica parado para quem pediu menos movimento.
 */
const MascoteCena = ({ escrevendo = false, balao }: MascoteCenaProps) => {
  const box = useRef<HTMLDivElement>(null)
  const lupaRef = useRef(false)
  const escrevendoRef = useRef(escrevendo)
  const redesenhar = useRef<() => void>(() => {})
  const [lupa, setLupa] = useState(false)

  useEffect(() => {
    escrevendoRef.current = escrevendo
    redesenhar.current()
  }, [escrevendo])

  useEffect(() => {
    const el = box.current
    if (!el) return

    const animar = !window.matchMedia(MENOS_MOVIMENTO).matches
    // Sem animação, a câmera pula direto para o ângulo escolhido.
    const suave = animar ? 0.06 : 1
    let W = el.clientWidth
    let H = el.clientHeight

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(W, H)
    const cv = renderer.domElement
    cv.setAttribute('aria-hidden', 'true')
    cv.style.touchAction = 'none'
    cv.style.display = 'block'
    el.appendChild(cv)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 100)
    scene.add(new THREE.AmbientLight(0xffffff, 0.85))
    const sun = new THREE.DirectionalLight(0xffffff, 0.8)
    sun.position.set(4, 8, 6)
    scene.add(sun)

    // Cores do modelo (pelo, jaleco, objetos), não da interface.
    const mat = (c: THREE.ColorRepresentation, metal = 0) =>
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 - metal * 0.5, metalness: metal })
    const CREME = mat(0xf3ebdc)
    const PRETO = mat(0x1b1b1f)
    const JALECO = mat(0xfbfbfb)
    const CINZA = mat(0xcfd8dc, 0.7)
    const ROSA = mat(0xe88a9a)
    const TUBO = mat(0x2a2d31)
    const BOTAO = mat(0xdfe3e6)
    const BRANCO = mat(0xffffff)
    const IRIS = mat(0x6b3a1e)

    const dog = new THREE.Group()
    scene.add(dog)

    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
    const add = <T extends THREE.Object3D>(m: T, p: THREE.Object3D = dog) => {
      p.add(m)
      return m
    }
    const esfera = (
      r: number,
      m: THREE.Material,
      x: number,
      y: number,
      z: number,
      sx = 1,
      sy = 1,
      sz = 1,
      p: THREE.Object3D = dog,
    ) => {
      const o = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), m)
      o.position.set(x, y, z)
      o.scale.set(sx, sy, sz)
      return add(o, p)
    }
    // Cilindro entre dois pontos (pernas, braços, pescoço).
    const membro = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => {
      const d = b.clone().sub(a)
      const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 20), m)
      o.position.copy(a).add(b).multiplyScalar(0.5)
      o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize())
      return add(o)
    }
    const tubo = (pts: THREE.Vector3[], r: number, m: THREE.Material, p: THREE.Object3D = dog) =>
      add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 10), m), p)

    // Superfície da frente do jaleco, para colar detalhes nele.
    const cz = (x: number, y: number) => {
      const r = 0.98 - (y - 1.6) * 0.0833
      return 0.8 * r * Math.sqrt(Math.max(0, 1 - (x / r) ** 2))
    }

    // Pernas e patas
    ;[-1, 1].forEach((s) => {
      membro(V(s * 0.4, 1.8, 0), V(s * 0.38, 0.3, 0.05), 0.24, CREME)
      esfera(0.32, CREME, s * 0.38, 0.18, 0.25, 1, 0.55, 1.5)
    })

    // Jaleco
    const jaleco = add(new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.98, 2.4, 40), JALECO))
    jaleco.position.set(0, 2.8, 0)
    jaleco.scale.z = 0.8
    const gola = add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.13, 14, 40), JALECO))
    gola.position.set(0, 4.0, 0)
    gola.rotation.x = Math.PI / 2
    gola.scale.y = 0.85
    ;[3.45, 2.95, 2.45].forEach((y) => esfera(0.06, BOTAO, 0, y, cz(0, y) + 0.02))

    // Prancheta, segurada longe do corpo, com a folha virada para ele; o verso leva o nome.
    const prancheta = new THREE.Group()
    prancheta.position.set(-0.45, 2.95, 1.45)
    prancheta.rotation.x = -0.15
    dog.add(prancheta)
    const lado = new THREE.Group()
    lado.rotation.set(0, Math.PI - 0.75, 0)
    prancheta.add(lado)
    const caixa = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
      b.position.set(x, y, z)
      lado.add(b)
    }
    const MADEIRA = mat(0xb7824a)
    const LINHA = mat(0x9aa5ab)
    const VERMELHO = mat(0xd62839)
    caixa(0.78, 1.0, 0.05, MADEIRA, 0, 0, 0) // base
    caixa(0.66, 0.86, 0.02, BRANCO, 0, -0.02, 0.04) // folha
    caixa(0.32, 0.12, 0.08, CINZA, 0, 0.5, 0.03) // presilha
    caixa(0.16, 0.05, 0.006, VERMELHO, 0.2, 0.28, 0.056) // cruz
    caixa(0.05, 0.16, 0.006, VERMELHO, 0.2, 0.28, 0.056)
    ;[0.12, -0.01, -0.14, -0.27, -0.4].forEach((y, i) =>
      caixa(i === 4 ? 0.3 : 0.46, 0.035, 0.006, LINHA, -0.05, y, 0.056),
    )

    // Bolsos curvos colados no jaleco + ombros
    const BOLSO = new THREE.MeshStandardMaterial({ color: 0xe3e8ea, roughness: 0.9, side: THREE.DoubleSide })
    ;[-1, 1].forEach((s) => {
      const bolso = add(
        new THREE.Mesh(new THREE.CylinderGeometry(0.937, 0.983, 0.56, 24, 1, true, s * 0.5 - 0.34, 0.68), BOLSO),
      )
      bolso.position.set(0, 2.2, 0)
      bolso.scale.z = 0.8
      esfera(0.3, JALECO, s * 0.82, 3.75, 0.05)
    })

    // Braço esquerdo (da tela): dobrado, segurando a prancheta pela borda
    prancheta.updateMatrix()
    lado.updateMatrix()
    const noLado = (x: number, y: number, z: number) =>
      V(x, y, z).applyMatrix4(lado.matrix).applyMatrix4(prancheta.matrix)
    const mao = noLado(0.38, -0.15, -0.12)
    const polegar = noLado(0.34, -0.15, 0.1)
    const cotovelo = V(-1.02, 2.85, 0.5)
    membro(V(-0.82, 3.75, 0.05), cotovelo, 0.27, JALECO) // braço
    esfera(0.27, JALECO, cotovelo.x, cotovelo.y, cotovelo.z) // cotovelo
    membro(cotovelo, mao, 0.24, JALECO) // antebraço
    esfera(0.19, CREME, mao.x, mao.y, mao.z) // mão
    esfera(0.08, CREME, polegar.x, polegar.y, polegar.z) // polegar

    // Braço direito (da tela): mão no bolso; na página de um pet, escreve na prancheta.
    // As peças têm altura 1 e são esticadas a cada quadro entre dois pontos.
    const ligar = (o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) => {
      const d = b.clone().sub(a)
      o.position.copy(a).add(b).multiplyScalar(0.5)
      o.scale.set(1, d.length(), 1)
      o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize())
    }
    const haste = (r: number, m: THREE.Material) => add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 20), m))
    const ombroD = V(0.82, 3.75, 0.05)
    const maoBolso = V(0.5, 2.55, cz(0.5, 2.55) + 0.1)
    const cotoveloBolso = ombroD.clone().lerp(maoBolso, 0.5)
    const cotoveloEscrita = V(0.62, 2.85, 1.0)
    const bracoD = haste(0.27, JALECO)
    const antebracoD = haste(0.27, JALECO)
    const cotoveloD = esfera(0.27, JALECO, 0, 0, 0)
    const maoD = esfera(0.2, CREME, 0, 0, 0)
    const caneta = haste(0.05, mat(palette.darkPurple))
    const cotoveloAtual = V(0, 0, 0)
    const maoAtual = V(0, 0, 0)
    let escrita = 0 // 0: mão no bolso; 1: escrevendo
    const poseBracoDireito = (T: number) => {
      // A ponta da caneta faz zigue-zague na folha, descendo linha a linha.
      const u = -0.05 + Math.sin(T * 7) * 0.12
      const v = 0.08 - ((T * 0.35) % 1) * 0.4
      const ponta = noLado(u, v, 0.07)
      const maoEscrita = noLado(u + 0.06, v - 0.1, 0.4)
      cotoveloAtual.lerpVectors(cotoveloBolso, cotoveloEscrita, escrita)
      maoAtual.lerpVectors(maoBolso, maoEscrita, escrita)
      ligar(bracoD, ombroD, cotoveloAtual)
      cotoveloD.position.copy(cotoveloAtual)
      ligar(antebracoD, cotoveloAtual, maoAtual)
      maoD.position.copy(maoAtual)
      caneta.visible = escrita > 0.6
      if (caneta.visible) ligar(caneta, maoAtual, ponta)
    }

    // Etiqueta com o nome no verso da prancheta
    const etiqueta = document.createElement('canvas')
    etiqueta.width = 256
    etiqueta.height = 128
    const ctx = etiqueta.getContext('2d')
    if (ctx) {
      ctx.fillStyle = palette.white
      ctx.fillRect(0, 0, 256, 128)
      ctx.fillStyle = palette.darkBlue
      ctx.font = "bold 62px 'Trebuchet MS', Verdana, sans-serif"
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Esnupi', 128, 68)
    }
    const textura = new THREE.CanvasTexture(etiqueta)
    textura.colorSpace = THREE.SRGBColorSpace
    const nome = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshBasicMaterial({ map: textura }))
    nome.position.set(0, 0.1, -0.028)
    nome.rotation.y = Math.PI
    lado.add(nome)

    // Coração nas costas do jaleco
    const sh = new THREE.Shape()
    sh.moveTo(0, -0.5)
    sh.bezierCurveTo(-0.9, 0.1, -0.5, 0.8, 0, 0.35)
    sh.bezierCurveTo(0.5, 0.8, 0.9, 0.1, 0, -0.5)
    const gc = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false })
    gc.scale(0.42, 0.42, 1)
    const coracao = add(new THREE.Mesh(gc, PRETO))
    coracao.position.set(0, 3.2, -cz(0, 3.2) + 0.02)
    coracao.rotation.y = Math.PI

    // Estetoscópio: tubo grosso, passando por fora da gola e do jaleco
    tubo(
      [
        V(-0.45, 2.95, cz(0.45, 2.95) + 0.12),
        V(-0.6, 3.5, cz(0.6, 3.5) + 0.12),
        V(-0.68, 4.0, 0.38),
        V(-0.45, 4.25, -0.2),
        V(0, 4.3, -0.5),
        V(0.45, 4.25, -0.2),
        V(0.68, 4.0, 0.38),
        V(0.55, 3.6, cz(0.55, 3.6) + 0.12),
        V(0.3, 3.15, cz(0.3, 3.15) + 0.12),
      ],
      0.065,
      TUBO,
    )
    esfera(0.1, CINZA, -0.45, 2.9, cz(0.45, 2.9) + 0.12) // ponta do ouvido
    const peca = add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 32), CINZA)) // peça do peito
    peca.position.set(0.3, 3.1, cz(0.3, 3.1) + 0.14)
    peca.rotation.x = Math.PI / 2
    const miolo = add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 32), TUBO))
    miolo.position.set(0.3, 3.1, cz(0.3, 3.1) + 0.2)
    miolo.rotation.x = Math.PI / 2

    // Pescoço e cabeça
    membro(V(0, 3.9, 0), V(0, 4.5, 0.05), 0.4, CREME)
    const cabeca = new THREE.Group()
    cabeca.position.set(0, 5.3, 0.05)
    dog.add(cabeca)
    esfera(0.95, CREME, 0, 0, 0, 1, 1, 1, cabeca)
    const focinho = esfera(0.5, CREME, 0, -0.28, 0.78, 0.82, 0.7, 1.2, cabeca)
    const nariz = esfera(0.2, PRETO, 0, -0.06, 1.38, 1.1, 0.8, 0.9, cabeca)
    const lingua = esfera(0.16, ROSA, 0, -0.52, 1.05, 1, 0.4, 1.3, cabeca)
    const partesDoFocinho = new Set<THREE.Object3D>([focinho, nariz, lingua])
    let mouseNoFocinho = false
    let linguaFora = 0 // 0: só a pontinha; 1: língua para fora

    const pupilas: THREE.Object3D[] = []
    ;[-1, 1].forEach((s) => {
      esfera(0.21, BRANCO, s * 0.38, 0.28, 0.8, 1, 1.15, 0.5, cabeca)
      const g = new THREE.Group()
      g.position.set(s * 0.38, 0.28, 0.86)
      cabeca.add(g)
      esfera(0.15, IRIS, 0, 0, 0, 1, 1.1, 0.5, g)
      esfera(0.085, PRETO, 0, 0, 0.05, 1, 1.1, 0.5, g)
      esfera(0.035, BRANCO, 0.05, 0.06, 0.09, 1, 1, 0.5, g)
      pupilas.push(g)
      const sobrancelha = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.05), PRETO)
      sobrancelha.position.set(s * 0.38, 0.66, 0.68)
      sobrancelha.rotation.z = s * -0.2
      cabeca.add(sobrancelha)
    })

    const orelhas: THREE.Group[] = []
    ;[-1, 1].forEach((s) => {
      const g = new THREE.Group()
      g.position.set(s * 0.88, 0.35, -0.05)
      cabeca.add(g)
      esfera(0.45, PRETO, s * 0.08, -0.62, 0, 0.38, 1.45, 0.85, g)
      orelhas.push(g)
    })

    // Rabo: pivô na base para balançar de um lado a outro
    const rabo = new THREE.Group()
    rabo.position.set(0, 1.95, -0.6)
    dog.add(rabo)
    tubo([V(0, 0, 0), V(0, -0.05, -0.5), V(0, 0.3, -0.9)], 0.13, PRETO, rabo)
    tubo([V(0, 0.3, -0.9), V(0, 0.65, -1.0), V(0, 1.1, -0.95)], 0.12, CREME, rabo)

    // Ângulos da câmera, trocados a cada clique
    const planos = [
      { p: V(0, 3.4, 12.5), l: V(0, 3.1, 0) }, // corpo inteiro
      { p: V(0, 5.5, 4.8), l: V(0, 5.25, 0.3) }, // rosto
      { p: V(0.2, 3.5, 5), l: V(0.2, 3.3, 0.5) }, // peito
      { p: V(0, 3.6, -5.5), l: V(0, 3.3, -0.4) }, // costas (coração)
      { p: V(-2.6, 3.1, 5.8), l: V(-0.45, 2.9, 1.3) }, // prancheta (verso, com o nome)
      { p: V(2.6, 3.4, 3.2), l: V(-0.45, 2.9, 1.4) }, // prancheta (folha, de lado)
      // Fora do ciclo de cliques: por cima do ombro, vendo a folha enquanto ele escreve
      { p: V(2.9, 5.0, 1.3), l: V(-0.2, 3.0, 1.2) },
    ]
    const PLANOS_DO_CLIQUE = 6
    const PLANO_INICIAL = 0
    const PLANO_FOLHA = 6
    let plano = escrevendoRef.current ? PLANO_FOLHA : PLANO_INICIAL
    let escrevia = escrevendoRef.current
    const pos = planos[plano].p.clone()
    const olhar = planos[plano].l.clone()

    // Lupa: a janelinha mostra de perto o ponto para onde o ponteiro aponta
    const raio = new THREE.Raycaster()
    const ponteiro = new THREE.Vector2()
    const lenteCam = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
    const alvoLente = V(0, 4.6, 0.5)
    const alvoSuave = alvoLente.clone()
    const marcador = new THREE.Mesh(
      new THREE.RingGeometry(0.2, 0.27, 32),
      new THREE.MeshBasicMaterial({ color: palette.darkPurple, side: THREE.DoubleSide, depthTest: false }),
    )
    marcador.renderOrder = 10
    marcador.visible = false
    scene.add(marcador)

    // Laço de desenho: roda só com a cena na tela e a aba aberta.
    let raf = 0
    let naTela = true
    const agendar = () => {
      if (!raf && naTela && !document.hidden) raf = requestAnimationFrame(quadro)
    }
    redesenhar.current = agendar

    const apontar = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      ponteiro.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      raio.setFromCamera(ponteiro, camera)
      return raio.intersectObject(dog, true)[0]
    }
    const mirar = (e: PointerEvent) => {
      const hit = apontar(e)
      if (hit) {
        alvoLente.copy(hit.point)
        agendar()
      }
    }

    let arrastando = false
    let moveu = 0
    let ultimoX = 0
    let giro = 0
    const down = (e: PointerEvent) => {
      if (lupaRef.current) return mirar(e)
      arrastando = true
      moveu = 0
      ultimoX = e.clientX
      cv.setPointerCapture(e.pointerId)
    }
    const sobreFocinho = (valor: boolean) => {
      if (valor === mouseNoFocinho) return
      mouseNoFocinho = valor
      agendar()
    }
    const move = (e: PointerEvent) => {
      if (lupaRef.current) return mirar(e)
      if (!arrastando) {
        const hit = apontar(e)
        return sobreFocinho(Boolean(hit && partesDoFocinho.has(hit.object)))
      }
      giro += (e.clientX - ultimoX) * 0.01
      moveu += Math.abs(e.clientX - ultimoX)
      ultimoX = e.clientX
      agendar()
    }
    const up = () => {
      if (arrastando && !lupaRef.current && moveu < 5) plano = (plano + 1) % PLANOS_DO_CLIQUE
      arrastando = false
      agendar()
    }
    const cancel = () => {
      arrastando = false
    }
    const leave = () => sobreFocinho(false)
    cv.addEventListener('pointerdown', down)
    cv.addEventListener('pointermove', move)
    cv.addEventListener('pointerup', up)
    cv.addEventListener('pointercancel', cancel)
    cv.addEventListener('pointerleave', leave)

    const t0 = performance.now()
    function quadro() {
      raf = 0
      const T = animar ? (performance.now() - t0) / 1000 : 0
      // Sem animação, as poses mudam de uma vez.
      const passo = animar ? 0.12 : 1
      if (escrevendoRef.current !== escrevia) {
        // Ao começar a escrever, a câmera vai para a folha; ao parar, volta ao corpo inteiro.
        escrevia = escrevendoRef.current
        plano = escrevia ? PLANO_FOLHA : PLANO_INICIAL
      }
      escrita += ((escrevia ? 1 : 0) - escrita) * passo
      poseBracoDireito(T)

      // Escrevendo, ele para de olhar em volta e de balançar: cabeça parada,
      // levemente abaixada e virada para a prancheta.
      const solto = 1 - escrita
      const olha = Math.sin(T * 0.8) * solto // olhar para os lados
      dog.position.y = Math.sin(T * 2) * 0.04
      dog.rotation.y = giro + (arrastando ? 0 : Math.sin(T * 0.5) * 0.15 * solto)
      cabeca.rotation.x = 0.3 * escrita
      cabeca.rotation.y = olha * 0.5 - 0.25 * escrita
      cabeca.rotation.z = Math.sin(T * 1.3) * 0.05 * solto
      pupilas.forEach((p) => {
        p.position.x = Math.sign(p.position.x) * 0.38 + olha * 0.07
      })
      orelhas.forEach((o, i) => {
        o.rotation.z = (i === 0 ? -1 : 1) * (0.08 + Math.abs(olha) * 0.05) + Math.sin(T * 3 + i) * 0.03 * solto
      })
      rabo.rotation.y = Math.sin(T * 9) * 0.55 // rabinho balançando
      linguaFora += ((mouseNoFocinho ? 1 : 0) - linguaFora) * (animar ? 0.3 : 1)
      // Para fora, a língua desce e fica comprida, pendurada na boca.
      lingua.position.set(0, -0.52 - 0.24 * linguaFora, 1.05 + 0.12 * linguaFora)
      lingua.scale.set(1 + 0.15 * linguaFora, 0.4 + 0.6 * linguaFora, 1.3 - 0.3 * linguaFora)
      pos.lerp(planos[plano].p, suave)
      olhar.lerp(planos[plano].l, suave)
      camera.position.copy(pos)
      camera.lookAt(olhar)

      const ligada = lupaRef.current
      if (ligada) {
        alvoSuave.lerp(alvoLente, animar ? 0.25 : 1)
        marcador.position.copy(alvoSuave)
        marcador.lookAt(camera.position)
      }
      marcador.visible = ligada
      renderer.render(scene, camera)

      if (ligada) {
        // Janelinha de zoom no canto superior esquerdo (o WebGL conta y de baixo para cima)
        marcador.visible = false
        const dir = camera.position.clone().sub(alvoSuave).normalize()
        lenteCam.position.copy(alvoSuave).addScaledVector(dir, 1.8)
        lenteCam.lookAt(alvoSuave)
        const y = H - 6 - LUPA
        renderer.setScissorTest(true)
        renderer.setViewport(6, y, LUPA, LUPA)
        renderer.setScissor(6, y, LUPA, LUPA)
        renderer.setClearColor(palette.white, 1)
        renderer.render(scene, lenteCam)
        renderer.setClearColor(0x000000, 0)
        renderer.setScissorTest(false)
        renderer.setViewport(0, 0, W, H)
      }
      if (animar) agendar()
    }

    const redimensionar = new ResizeObserver(() => {
      W = el.clientWidth
      H = el.clientHeight
      if (!W || !H) return
      renderer.setSize(W, H)
      camera.aspect = W / H
      camera.updateProjectionMatrix()
      agendar()
    })
    redimensionar.observe(el)

    const visibilidade = new IntersectionObserver(([entrada]) => {
      naTela = entrada.isIntersecting
      agendar()
    })
    visibilidade.observe(el)
    document.addEventListener('visibilitychange', agendar)

    agendar()

    return () => {
      cancelAnimationFrame(raf)
      redesenhar.current = () => {}
      redimensionar.disconnect()
      visibilidade.disconnect()
      document.removeEventListener('visibilitychange', agendar)
      cv.removeEventListener('pointerdown', down)
      cv.removeEventListener('pointermove', move)
      cv.removeEventListener('pointerup', up)
      cv.removeEventListener('pointercancel', cancel)
      cv.removeEventListener('pointerleave', leave)
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return
        o.geometry.dispose()
        const materiais: THREE.Material[] = Array.isArray(o.material) ? o.material : [o.material]
        materiais.forEach((m) => m.dispose())
      })
      textura.dispose()
      renderer.dispose()
      el.removeChild(cv)
    }
  }, [])

  const alternarLupa = () => {
    lupaRef.current = !lupaRef.current
    setLupa(lupaRef.current)
    redesenhar.current()
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <div
        ref={box}
        role="img"
        aria-label="Esnupi, o mascote: um beagle de jaleco com estetoscópio e prancheta"
        title={lupa ? 'Esnupi: aponte para uma parte para ver de perto' : 'Esnupi: arraste para girar, clique para trocar o ângulo'}
        className={`min-h-0 w-full flex-1 overflow-hidden ${lupa ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`}
      />
      {balao}
      <button
        type="button"
        onClick={alternarLupa}
        className={`absolute right-0 top-0 rounded-full px-3 py-1.5 text-xs font-medium text-white transition-colors ${
          lupa ? 'bg-dark-blue hover:bg-dark-purple' : 'bg-dark-green hover:bg-dark-green/90'
        }`}
      >
        {lupa ? 'Voltar ao normal' : 'Ver o Esnupi de perto'}
      </button>
      {lupa && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1.5 top-1.5 rounded-lg border-2 border-dark-purple"
            style={{ width: LUPA, height: LUPA }}
          />
          <span
            className="pointer-events-none absolute left-1.5 rounded-md bg-white/85 px-1.5 py-0.5 text-xs text-black"
            style={{ top: LUPA + 12 }}
          >
            Aponte para uma parte do Esnupi
          </span>
        </>
      )}
    </div>
  )
}

export default MascoteCena
