// Built-in richly formatted sample books matching the Estudy roadmap
// Each page is clean book HTML so users immediately enjoy a realistic 3D flipbook before adding their own PDFs.

const physicsFbdSvg = `
<svg viewBox="0 0 280 128" style="width:100%;max-width:260px;display:block;margin:10px auto;" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="280" height="128" rx="8" fill="currentColor" fill-opacity="0.05"/>
  <line x1="25" y1="100" x2="255" y2="100" stroke="currentColor" stroke-width="2" opacity="0.55"/>
  <line x1="25" y1="100" x2="45" y2="112" stroke="currentColor" stroke-width="1.2" opacity="0.3"/>
  <line x1="65" y1="100" x2="85" y2="112" stroke="currentColor" stroke-width="1.2" opacity="0.3"/>
  <line x1="105" y1="100" x2="125" y2="112" stroke="currentColor" stroke-width="1.2" opacity="0.3"/>
  <line x1="145" y1="100" x2="165" y2="112" stroke="currentColor" stroke-width="1.2" opacity="0.3"/>
  <line x1="185" y1="100" x2="205" y2="112" stroke="currentColor" stroke-width="1.2" opacity="0.3"/>
  <line x1="225" y1="100" x2="245" y2="112" stroke="currentColor" stroke-width="1.2" opacity="0.3"/>
  <rect x="108" y="54" width="64" height="46" rx="4" fill="#0d9488" fill-opacity="0.18" stroke="#0d9488" stroke-width="2"/>
  <text x="140" y="81" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">m</text>
  <!-- Normal force -->
  <line x1="140" y1="54" x2="140" y2="18" stroke="#0d9488" stroke-width="2.2"/>
  <polygon points="140,12 135,22 145,22" fill="#0d9488"/>
  <text x="150" y="24" font-size="11" font-weight="700" fill="#0d9488">N (Normal)</text>
  <!-- Weight -->
  <line x1="140" y1="100" x2="140" y2="121" stroke="#c2410c" stroke-width="2.2"/>
  <text x="150" y="121" font-size="11" font-weight="700" fill="#c2410c">mg</text>
  <!-- Applied force -->
  <line x1="172" y1="77" x2="225" y2="77" stroke="#0284c7" stroke-width="2.2"/>
  <polygon points="232,77 222,72 222,82" fill="#0284c7"/>
  <text x="200" y="69" text-anchor="middle" font-size="11" font-weight="700" fill="#0284c7">F</text>
  <!-- Friction -->
  <line x1="108" y1="95" x2="60" y2="95" stroke="#b45309" stroke-width="2.2"/>
  <polygon points="53,95 63,90 63,100" fill="#b45309"/>
  <text x="79" y="87" text-anchor="middle" font-size="11" font-weight="700" fill="#b45309">f = μN</text>
</svg>`;

const mathParabolaSvg = `
<svg viewBox="0 0 260 120" style="width:100%;max-width:250px;display:block;margin:10px auto;" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="260" height="120" rx="8" fill="currentColor" fill-opacity="0.05"/>
  <line x1="25" y1="96" x2="235" y2="96" stroke="currentColor" stroke-width="1.3" opacity="0.5"/>
  <line x1="130" y1="14" x2="130" y2="110" stroke="currentColor" stroke-width="1.3" opacity="0.5"/>
  <path d="M55 20 Q130 156 205 20" fill="none" stroke="#0284c7" stroke-width="2.5"/>
  <circle cx="130" cy="88" r="3.5" fill="#d97706"/>
  <text x="142" y="88" font-size="10" font-weight="600" fill="currentColor">Vertex (h, k)</text>
  <line x1="88" y1="45" x2="178" y2="90" stroke="#0d9488" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="190" y="34" font-size="11" font-weight="700" fill="#0284c7">y = ax² + bx + c</text>
  <text x="40" y="109" font-size="9.5" opacity="0.7" fill="currentColor">Tangent slope dy/dx = 2ax + b</text>
</svg>`;

const chemAtomSvg = `
<svg viewBox="0 0 240 120" style="width:100%;max-width:230px;display:block;margin:8px auto;" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="240" height="120" rx="8" fill="currentColor" fill-opacity="0.05"/>
  <ellipse cx="120" cy="60" rx="68" ry="22" fill="none" stroke="#0d9488" stroke-width="1.5" opacity="0.8"/>
  <ellipse cx="120" cy="60" rx="68" ry="22" fill="none" stroke="#0284c7" stroke-width="1.5" opacity="0.8" transform="rotate(60 120 60)"/>
  <ellipse cx="120" cy="60" rx="68" ry="22" fill="none" stroke="#d97706" stroke-width="1.5" opacity="0.8" transform="rotate(-60 120 60)"/>
  <circle cx="120" cy="60" r="10" fill="#0d9488"/>
  <text x="120" y="64" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">p⁺n⁰</text>
  <circle cx="188" cy="60" r="4" fill="#0d9488"/>
  <circle cx="86" cy="41" r="4" fill="#0284c7"/>
  <circle cx="154" cy="41" r="4" fill="#d97706"/>
  <text x="16" y="108" font-size="9.5" opacity="0.75" fill="currentColor">Quantized shells: n = 1 (K), 2 (L), 3 (M)</text>
</svg>`;

const bioDnaSvg = `
<svg viewBox="0 0 260 100" style="width:100%;max-width:250px;display:block;margin:8px auto;" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="260" height="100" rx="8" fill="currentColor" fill-opacity="0.05"/>
  <path d="M20 30 Q50 5 80 30 T140 30 T200 30 T240 30" fill="none" stroke="#059669" stroke-width="2.5"/>
  <path d="M20 70 Q50 95 80 70 T140 70 T200 70 T240 70" fill="none" stroke="#0284c7" stroke-width="2.5"/>
  <line x1="40" y1="20" x2="40" y2="80" stroke="#d97706" stroke-width="2"/>
  <line x1="60" y1="20" x2="60" y2="80" stroke="#059669" stroke-width="2"/>
  <line x1="100" y1="20" x2="100" y2="80" stroke="#dc2626" stroke-width="2"/>
  <line x1="120" y1="20" x2="120" y2="80" stroke="#0284c7" stroke-width="2"/>
  <line x1="160" y1="20" x2="160" y2="80" stroke="#d97706" stroke-width="2"/>
  <line x1="180" y1="20" x2="180" y2="80" stroke="#059669" stroke-width="2"/>
  <line x1="220" y1="20" x2="220" y2="80" stroke="#dc2626" stroke-width="2"/>
  <text x="130" y="95" text-anchor="middle" font-size="9.5" opacity="0.75" fill="currentColor">Base Pairing: A = T   •   G ≡ C</text>
</svg>`;

export function getSeedBooks() {
  return [
    {
      id: 'seed-physics-vol1',
      title: 'Physics Vol. 1',
      subtitle: 'Concepts of Mechanics & Motion',
      author: 'H.C. Verma',
      category: 'Science',
      fileType: 'BOOK',
      rating: 4.9,
      totalPages: 10,
      lastPage: 1,
      coverGradient: 'linear-gradient(155deg, #0f3a4d 0%, #0b2230 58%, #07151f 100%)',
      coverAccent: '#2dd4bf',
      coverGlyph: 'Φ',
      description:
        'A crystal-clear foundation of classical mechanics covering kinematics, Newton’s laws, friction, work-energy theorem, and rotational dynamics with free-body diagrams.',
      isSeed: true,
      addedAt: Date.now() - 86400000 * 5,
      chapters: [
        { id: 'c1', title: 'Motion & Kinematics', page: 2, pages: 2 },
        { id: 'c2', title: 'Laws of Motion', page: 4, pages: 2 },
        { id: 'c3', title: 'Work & Energy', page: 6, pages: 2 },
        { id: 'c4', title: 'System of Particles', page: 8, pages: 1 },
        { id: 'c5', title: 'Rotational Motion', page: 9, pages: 2 },
      ],
      pages: [
        `<div class="bp-title-page">
          <div class="bp-kicker">ESTUDY CLASSIC EDITION</div>
          <div class="bp-emblem" style="color:#0d9488;">Φ</div>
          <h2>Physics Vol. 1</h2>
          <p class="bp-sub">Concepts of Mechanics &amp; Motion</p>
          <div class="bp-rule"></div>
          <p class="bp-author">H.C. Verma</p>
          <p class="bp-meta">5 Chapters • Annotated Study Edition</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 1 • MOTION</div>
          <h3>1.1 Understanding Kinematics</h3>
          <p>Motion is always described relative to a chosen <em>frame of reference</em>. A passenger sitting inside a moving train is at rest relative to the cabin, yet in rapid motion relative to trees standing along the embankment.</p>
          <p>When acceleration remains constant along a straight line, three foundational equations connect displacement <strong>s</strong>, initial velocity <strong>u</strong>, final velocity <strong>v</strong>, and time <strong>t</strong>:</p>
          <div class="bp-formula">v = u + at &nbsp;&nbsp;|&nbsp;&nbsp; s = ut + ½at² &nbsp;&nbsp;|&nbsp;&nbsp; v² = u² + 2as</div>
          <p>Notice that displacement depends only on the start and end positions, while total distance measures the entire path traced by the moving object.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 1 • MOTION</div>
          <h3>1.2 Vectors &amp; Projectile Paths</h3>
          <p>Physical quantities such as velocity, acceleration, and force carry both magnitude and direction. Splitting a projectile’s initial velocity into horizontal and vertical components reveals why its trajectory forms a symmetric parabola.</p>
          <div class="bp-callout"><strong>Key Insight:</strong> Ignoring air resistance, the horizontal velocity component <em>u cos θ</em> remains completely unchanged throughout flight, while gravity accelerates only the vertical component.</div>
          <p>Maximum horizontal range on level ground occurs at a launch angle of <strong>θ = 45°</strong>, giving <strong>R = u² sin(2θ) / g</strong>. Complementary angles such as 30° and 60° always land at the same range.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 2 • LAWS OF MOTION</div>
          <h3>2.1 Newton’s Three Laws</h3>
          <p>Newton’s First Law defines <strong>inertia</strong>: a body persists in its state of rest or uniform straight-line motion unless acted upon by an unbalanced external force.</p>
          <p>The Second Law quantifies how force transforms momentum: <strong>F<sub>net</sub> = dp/dt = ma</strong> for constant mass. The Third Law reminds us that forces always arise in equal, opposite pairs acting on <em>different</em> bodies.</p>
          ${physicsFbdSvg}
          <p class="bp-caption">Figure 2.1 — Free-body diagram showing normal force (N), weight (mg), applied force (F), and friction (f = μN).</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 2 • LAWS OF MOTION</div>
          <h3>2.2 Friction &amp; Real Surfaces</h3>
          <p>Microscopic interlocking ridges between surfaces oppose relative sliding. Static friction automatically adjusts itself up to a threshold value <strong>f<sub>s,max</sub> = μ<sub>s</sub>N</strong> before the block begins to move.</p>
          <div class="bp-callout"><strong>Quick Practice:</strong> A 5 kg block rests on a horizontal floor with μ<sub>s</sub> = 0.4 and g = 10 m/s². What minimum horizontal push starts motion?<br/><em>Solution:</em> N = mg = 50 N → f<sub>max</sub> = 0.4 × 50 = <strong>20 N</strong>.</div>
          <p>Once sliding commences, kinetic friction takes over and is almost always slightly smaller than limiting static friction.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 3 • WORK &amp; ENERGY</div>
          <h3>3.1 The Work-Energy Theorem</h3>
          <p>Work measures energy transferred by a force acting across a displacement: <strong>W = ∫ F · dr</strong>. If force acts perpendicular to motion—like the normal force on a flat table—it performs zero work.</p>
          <div class="bp-formula">W<sub>net</sub> = ΔK = ½mv² − ½mu²</div>
          <p>This single theorem often solves motion problems far faster than computing accelerations, especially when paths curve or forces vary with position.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 3 • WORK &amp; ENERGY</div>
          <h3>3.2 Conservation of Mechanical Energy</h3>
          <p>Forces such as gravity and ideal springs are <strong>conservative</strong>: their work around any closed loop vanishes. For such systems, the sum of kinetic energy <em>K</em> and potential energy <em>U</em> stays invariant:</p>
          <div class="bp-formula">K<sub>i</sub> + U<sub>i</sub> = K<sub>f</sub> + U<sub>f</sub></div>
          <p>When a pendulum swings to its lowest point, stored gravitational energy converts completely into kinetic energy—explaining why its speed peaks right at the bottom of the arc.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 4 • SYSTEM OF PARTICLES</div>
          <h3>4.1 Centre of Mass &amp; Momentum</h3>
          <p>Every extended object behaves translationally as if its entire mass were concentrated at a single weighted point called the <strong>Centre of Mass (COM)</strong>:</p>
          <div class="bp-formula">R<sub>cm</sub> = (Σ m<sub>i</sub>r<sub>i</sub>) / M</div>
          <p>When no net external force acts on a system—even during violent explosions or elastic collisions—the total linear momentum <strong>P = MV<sub>cm</sub></strong> remains strictly conserved.</p>
          <div class="bp-callout"><strong>Remember:</strong> Kinetic energy is conserved only in <em>elastic</em> collisions, whereas momentum is conserved in both elastic and inelastic collisions.</div>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 5 • ROTATIONAL MOTION</div>
          <h3>5.1 Torque &amp; Moment of Inertia</h3>
          <p>Just as force changes linear velocity, <strong>torque (τ = r × F)</strong> produces angular acceleration <em>α</em>. Resistance to rotational change depends not just on mass, but on how far mass spreads from the axis:</p>
          <div class="bp-formula">I = Σ m<sub>i</sub>r<sub>i</sub>² &nbsp;&nbsp;|&nbsp;&nbsp; τ<sub>net</sub> = Iα</div>
          <p>A hollow ring therefore resists spinning more strongly than a solid disc of the exact same mass and radius.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">SUMMARY &amp; CHECKLIST</div>
          <h3>Formula Revision Sheet</h3>
          <ul class="bp-list">
            <li><strong>Kinematics:</strong> v = u + at, s = ut + ½at², v² − u² = 2as</li>
            <li><strong>Dynamics:</strong> F = ma, f<sub>max</sub> = μ<sub>s</sub>N</li>
            <li><strong>Energy:</strong> K = ½mv², U<sub>g</sub> = mgh, U<sub>s</sub> = ½kx²</li>
            <li><strong>Momentum:</strong> p = mv, J = Δp</li>
            <li><strong>Rotation:</strong> τ = Iα, L = Iω, K<sub>rot</sub> = ½Iω²</li>
          </ul>
          <div class="bp-callout"><strong>Tip:</strong> Tap the Bookmark icon above to save this formula sheet for quick exam-night revision!</div>
        </div>`,
      ],
    },
    {
      id: 'seed-mathematics',
      title: 'Mathematics',
      subtitle: 'Calculus, Algebra & Geometry',
      author: 'R.D. Sharma',
      category: 'Maths',
      fileType: 'BOOK',
      rating: 4.8,
      totalPages: 8,
      lastPage: 1,
      coverGradient: 'linear-gradient(155deg, #1d4e89 0%, #16335b 60%, #0d1f3a 100%)',
      coverAccent: '#7dd3fc',
      coverGlyph: 'π',
      description:
        'A visual journey through quadratic functions, limits, derivatives, definite integrals, and coordinate geometry with step-by-step solved patterns.',
      isSeed: true,
      addedAt: Date.now() - 86400000 * 4,
      chapters: [
        { id: 'm1', title: 'Quadratic Equations', page: 2, pages: 2 },
        { id: 'm2', title: 'Limits & Derivatives', page: 4, pages: 2 },
        { id: 'm3', title: 'Integral Calculus', page: 6, pages: 2 },
        { id: 'm4', title: 'Vectors & Proofs', page: 8, pages: 1 },
      ],
      pages: [
        `<div class="bp-title-page">
          <div class="bp-kicker">ESTUDY CLASSIC EDITION</div>
          <div class="bp-emblem" style="color:#0284c7;">π</div>
          <h2>Mathematics</h2>
          <p class="bp-sub">Calculus, Algebra &amp; Geometry</p>
          <div class="bp-rule"></div>
          <p class="bp-author">R.D. Sharma</p>
          <p class="bp-meta">4 Chapters • Visual Problem Guide</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 1 • ALGEBRA</div>
          <h3>1.1 Quadratic Functions</h3>
          <p>A quadratic curve <strong>f(x) = ax² + bx + c</strong> (with a ≠ 0) paints a smooth parabola opening upward when a &gt; 0 and downward when a &lt; 0.</p>
          ${mathParabolaSvg}
          <div class="bp-formula">x = (−b ± √(b² − 4ac)) / 2a</div>
          <p>The discriminant <strong>D = b² − 4ac</strong> tells you instantly whether roots are real and distinct (D &gt; 0), equal (D = 0), or complex conjugates (D &lt; 0).</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 1 • ALGEBRA</div>
          <h3>1.2 Vieta’s Relationships</h3>
          <p>Without ever solving for the roots individually, their sum and product pop straight out of the coefficients:</p>
          <div class="bp-formula">α + β = −b/a &nbsp;&nbsp;|&nbsp;&nbsp; αβ = c/a</div>
          <div class="bp-callout"><strong>Exam Trick:</strong> Whenever a problem asks for α² + β², rewrite it cleanly as <em>(α + β)² − 2αβ</em> to finish in two lines.</div>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 2 • CALCULUS</div>
          <h3>2.1 The Intuition of Limits</h3>
          <p>A limit asks where a function is <em>heading</em> as x approaches a point c, even if f(c) itself is undefined or forms 0/0. One famous cornerstone is:</p>
          <div class="bp-formula">lim<sub>θ→0</sub> (sin θ) / θ = 1</div>
          <p>Limits bridge static algebra and the dynamic mathematics of instantaneous motion and smooth curves.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 2 • CALCULUS</div>
          <h3>2.2 Derivatives as Slope</h3>
          <p>The derivative <strong>f′(x)</strong> gives the exact slope of the tangent line touching a curve at x. Remember these core rules:</p>
          <ul class="bp-list">
            <li>d/dx (xⁿ) = n·xⁿ⁻¹</li>
            <li>d/dx (sin x) = cos x &nbsp;|&nbsp; d/dx (cos x) = −sin x</li>
            <li>d/dx (eˣ) = eˣ &nbsp;|&nbsp; d/dx (ln x) = 1/x</li>
            <li><strong>Chain rule:</strong> d/dx [f(g(x))] = f′(g(x)) · g′(x)</li>
          </ul>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 3 • INTEGRATION</div>
          <h3>3.1 Area Under the Curve</h3>
          <p>Integration sums infinitely thin vertical slices of width <em>dx</em> to calculate exact area, accumulated distance, or volume:</p>
          <div class="bp-formula">∫<sub>a</sub><sup>b</sup> f(x) dx = F(b) − F(a)</div>
          <p>This remarkable link between slopes (derivatives) and areas (integrals) is the <strong>Fundamental Theorem of Calculus</strong>.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 3 • INTEGRATION</div>
          <h3>3.2 Integration by Parts</h3>
          <p>When integrating a product of two functions such as <em>x · eˣ</em>, reverse the product rule using the classic ILATE priority guide:</p>
          <div class="bp-formula">∫ u dv = uv − ∫ v du</div>
          <div class="bp-callout"><strong>ILATE Order:</strong> Inverse trig → Logarithmic → Algebraic → Trigonometric → Exponential.</div>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 4 • VECTORS</div>
          <h3>4.1 Dot &amp; Cross Products</h3>
          <p>Two vectors <strong>a</strong> and <strong>b</strong> separated by angle θ combine in two distinct ways:</p>
          <ul class="bp-list">
            <li><strong>Dot Product (scalar):</strong> a · b = |a||b| cos θ (zero when perpendicular)</li>
            <li><strong>Cross Product (vector):</strong> |a × b| = |a||b| sin θ (area of parallelogram)</li>
          </ul>
          <p>Together they power 3D geometry, computer graphics lighting, and rotational physics.</p>
        </div>`,
      ],
    },
    {
      id: 'seed-chemistry',
      title: 'Chemistry',
      subtitle: 'Atomic Structure & Organic Basics',
      author: 'O.P. Tandon',
      category: 'Science',
      fileType: 'BOOK',
      rating: 4.7,
      totalPages: 6,
      lastPage: 1,
      coverGradient: 'linear-gradient(155deg, #0c5f55 0%, #093b37 60%, #06211f 100%)',
      coverAccent: '#5eead4',
      coverGlyph: 'C₆',
      description:
        'Explore quantized atomic orbitals, chemical bonding, thermodynamics, equilibrium constants, and the elegance of carbon chemistry.',
      isSeed: true,
      addedAt: Date.now() - 86400000 * 3,
      chapters: [
        { id: 'ch1', title: 'Structure of Atom', page: 2, pages: 2 },
        { id: 'ch2', title: 'Chemical Bonding', page: 4, pages: 1 },
        { id: 'ch3', title: 'Thermodynamics & pH', page: 5, pages: 2 },
      ],
      pages: [
        `<div class="bp-title-page">
          <div class="bp-kicker">ESTUDY CLASSIC EDITION</div>
          <div class="bp-emblem" style="color:#0d9488;">C₆</div>
          <h2>Chemistry</h2>
          <p class="bp-sub">Atomic Structure &amp; Organic Basics</p>
          <div class="bp-rule"></div>
          <p class="bp-author">O.P. Tandon</p>
          <p class="bp-meta">3 Chapters • Essentials Series</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 1 • ATOMIC STRUCTURE</div>
          <h3>1.1 Quantized Energy Levels</h3>
          <p>Electrons occupy discrete shells around a dense positively charged nucleus. Jumping between shells absorbs or emits a photon whose energy equals <strong>ΔE = hν = hc/λ</strong>.</p>
          ${chemAtomSvg}
          <p>Each principal shell <em>n</em> can hold at most <strong>2n²</strong> electrons (2 in K, 8 in L, 18 in M).</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 1 • ATOMIC STRUCTURE</div>
          <h3>1.2 Quantum Numbers</h3>
          <p>No two electrons in an atom share the exact same set of four quantum numbers (Pauli Exclusion Principle):</p>
          <ul class="bp-list">
            <li><strong>n</strong> — Principal (shell size &amp; energy)</li>
            <li><strong>l</strong> — Azimuthal (s, p, d, f orbital shape)</li>
            <li><strong>m<sub>l</sub></strong> — Magnetic (spatial orientation)</li>
            <li><strong>m<sub>s</sub></strong> — Spin (+½ or −½)</li>
          </ul>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 2 • BONDING</div>
          <h3>2.1 Covalent vs Ionic Bonds</h3>
          <p>Ionic bonds arise when metals transfer electrons completely to non-metals, forming rigid electrostatic lattices like NaCl. Covalent bonds share electron pairs to attain noble-gas stability.</p>
          <div class="bp-callout"><strong>VSEPR Shape Tip:</strong> Lone pairs repel more strongly than bond pairs, compressing H₂O from 109.5° down to <strong>104.5°</strong>.</div>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 3 • THERMODYNAMICS</div>
          <h3>3.1 Gibbs Free Energy</h3>
          <p>Whether a chemical reaction proceeds spontaneously depends on both enthalpy change (ΔH) and entropy change (ΔS):</p>
          <div class="bp-formula">ΔG = ΔH − TΔS</div>
          <p>A negative ΔG guarantees a spontaneous forward process at constant temperature and pressure.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 3 • EQUILIBRIUM</div>
          <h3>3.2 Acids, Bases &amp; pH</h3>
          <p>The pH scale condenses vast proton concentrations into a simple logarithmic number: <strong>pH = −log₁₀[H⁺]</strong>. Pure water at 25°C holds pH 7.0, acids sit below 7, and bases above 7.</p>
          <p>Buffer solutions resist sudden shifts in pH—keeping human blood narrowly steady around pH 7.35–7.45.</p>
        </div>`,
      ],
    },
    {
      id: 'seed-biology',
      title: 'Biology',
      subtitle: 'Cell Systems & Molecular Genetics',
      author: 'Dr. S.K. Singh',
      category: 'Science',
      fileType: 'BOOK',
      rating: 4.8,
      totalPages: 6,
      lastPage: 1,
      coverGradient: 'linear-gradient(155deg, #1b5e3d 0%, #123e2a 60%, #0b2419 100%)',
      coverAccent: '#86efac',
      coverGlyph: 'Ψ',
      description:
        'Understand the architecture of living cells, DNA replication, photosynthesis, and human physiology in concise visual spreads.',
      isSeed: true,
      addedAt: Date.now() - 86400000 * 2.5,
      chapters: [
        { id: 'b1', title: 'The Living Cell', page: 2, pages: 2 },
        { id: 'b2', title: 'DNA & Genetics', page: 4, pages: 2 },
        { id: 'b3', title: 'Photosynthesis', page: 6, pages: 1 },
      ],
      pages: [
        `<div class="bp-title-page">
          <div class="bp-kicker">ESTUDY CLASSIC EDITION</div>
          <div class="bp-emblem" style="color:#059669;">✦</div>
          <h2>Biology</h2>
          <p class="bp-sub">Cell Systems &amp; Molecular Genetics</p>
          <div class="bp-rule"></div>
          <p class="bp-author">Dr. S.K. Singh</p>
          <p class="bp-meta">3 Chapters • Visual Reader</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 1 • CELL BIOLOGY</div>
          <h3>1.1 Eukaryotic Organelles</h3>
          <p>Every living cell operates like a microscopic walled city. Specialized organelles divide labor cleanly:</p>
          <ul class="bp-list">
            <li><strong>Nucleus:</strong> Houses genomic DNA and directs transcription.</li>
            <li><strong>Mitochondria:</strong> Synthesizes ATP through cellular respiration.</li>
            <li><strong>Ribosomes:</strong> Translates mRNA instructions into proteins.</li>
            <li><strong>Golgi Apparatus:</strong> Packages and ships proteins across membranes.</li>
          </ul>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 1 • CELL BIOLOGY</div>
          <h3>1.2 Mitosis vs Meiosis</h3>
          <p><strong>Mitosis</strong> produces two genetically identical daughter cells for growth and tissue repair. <strong>Meiosis</strong> halves chromosome count across two divisions to create four diverse gametes.</p>
          <div class="bp-callout"><strong>Remember:</strong> Crossing over during Prophase I of meiosis is the primary engine of genetic variation.</div>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 2 • GENETICS</div>
          <h3>2.1 Structure of DNA</h3>
          <p>Deoxyribonucleic acid forms a double helix stabilized by hydrogen bonds between complementary nitrogenous bases: Adenine pairs with Thymine (two bonds), and Guanine pairs with Cytosine (three bonds).</p>
          ${bioDnaSvg}
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 2 • GENETICS</div>
          <h3>2.2 The Central Dogma</h3>
          <p>Information flows inside every organism along one disciplined pathway:</p>
          <div class="bp-formula">DNA &nbsp;→(transcription)→&nbsp; mRNA &nbsp;→(translation)→&nbsp; Protein</div>
          <p>Triplets of mRNA bases called <em>codons</em> specify individual amino acids, starting with AUG (Methionine).</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 3 • PLANT PHYSIOLOGY</div>
          <h3>3.1 Capturing Sunlight</h3>
          <p>Inside chloroplasts, chlorophyll harvests red and blue wavelengths to convert carbon dioxide and water into energy-rich glucose:</p>
          <div class="bp-formula">6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂</div>
          <p>Light reactions occur on thylakoid membranes, while the Calvin Cycle builds sugars in the surrounding stroma.</p>
        </div>`,
      ],
    },
    {
      id: 'seed-history',
      title: 'World History',
      subtitle: 'Civilizations to Modern Era',
      author: 'Bipan Chandra',
      category: 'History',
      fileType: 'BOOK',
      rating: 4.8,
      totalPages: 6,
      lastPage: 1,
      coverGradient: 'linear-gradient(155deg, #6b3f1d 0%, #442510 60%, #261409 100%)',
      coverAccent: '#fcd34d',
      coverGlyph: '🏛',
      description:
        'Trace turning points from ancient river-valley civilizations and trade routes to the Industrial Revolution and modern independence movements.',
      isSeed: true,
      addedAt: Date.now() - 86400000 * 2,
      chapters: [
        { id: 'h1', title: 'Ancient Civilizations', page: 2, pages: 2 },
        { id: 'h2', title: 'Trade & Renaissance', page: 4, pages: 1 },
        { id: 'h3', title: 'Modern Revolutions', page: 5, pages: 2 },
      ],
      pages: [
        `<div class="bp-title-page">
          <div class="bp-kicker">ESTUDY CLASSIC EDITION</div>
          <div class="bp-emblem" style="color:#b45309;">I</div>
          <h2>World History</h2>
          <p class="bp-sub">Civilizations to Modern Era</p>
          <div class="bp-rule"></div>
          <p class="bp-author">Bipan Chandra</p>
          <p class="bp-meta">3 Chapters • Timeline Companion</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 1 • ANTIQUITY</div>
          <h3>1.1 River Valley Cradles</h3>
          <p>Around 3500–2500 BCE, fertile floodplains along the Indus, Nile, Tigris-Euphrates, and Yellow rivers enabled permanent agriculture, urban planning, and the invention of writing.</p>
          <div class="bp-callout"><strong>Indus Valley Highlight:</strong> Cities like Mohenjo-Daro and Harappa pioneered grid-patterned streets, baked-brick drainage networks, and standardized weights.</div>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 1 • ANTIQUITY</div>
          <h3>1.2 Classical Thought</h3>
          <p>Between 600 BCE and 300 CE, great intellectual traditions flourished concurrently: geometry and philosophy in Greece, astronomy and medicine across India, and governance scholarship in China.</p>
          <p>Ashoka’s edicts carved on stone pillars remain among humanity’s earliest declarations of public welfare and religious tolerance.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 2 • CONNECTIONS</div>
          <h3>2.1 Silk Road &amp; Printing Press</h3>
          <p>Caravan trails and Indian Ocean monsoons wove Asia, Africa, and Europe into one shared exchange of spices, textiles, paper, and mathematical numerals.</p>
          <p>When movable type spread across Europe in the 1450s, literacy surged—sparking the Renaissance and Scientific Revolution.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 3 • MODERN ERA</div>
          <h3>3.1 Age of Industry</h3>
          <p>Steam engines, mechanized looms, and railway networks reshaped human work in the 18th and 19th centuries. Cities expanded faster than ever before, giving rise to modern economics and labor rights movements.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 3 • MODERN ERA</div>
          <h3>3.2 Constitutional Democracies</h3>
          <p>The 20th century witnessed anti-colonial movements across Asia and Africa establishing sovereign republics founded on universal suffrage, fundamental rights, and secular constitutions.</p>
          <p>Studying history reveals that progress is rarely accidental—it is built by curious minds questioning old limits.</p>
        </div>`,
      ],
    },
    {
      id: 'seed-english',
      title: 'English Literature',
      subtitle: 'Grammar, Essays & Classic Prose',
      author: 'Wren & Martin',
      category: 'English',
      fileType: 'BOOK',
      rating: 4.9,
      totalPages: 6,
      lastPage: 1,
      coverGradient: 'linear-gradient(155deg, #6e283b 0%, #471825 60%, #2a0d15 100%)',
      coverAccent: '#fda4af',
      coverGlyph: 'A',
      description:
        'Sharpen writing clarity, master active voice and literary devices, and explore timeless short passages with close-reading notes.',
      isSeed: true,
      addedAt: Date.now() - 86400000,
      chapters: [
        { id: 'e1', title: 'Clarity & Style', page: 2, pages: 2 },
        { id: 'e2', title: 'Literary Devices', page: 4, pages: 1 },
        { id: 'e3', title: 'Reading Comprehension', page: 5, pages: 2 },
      ],
      pages: [
        `<div class="bp-title-page">
          <div class="bp-kicker">ESTUDY CLASSIC EDITION</div>
          <div class="bp-emblem" style="color:#be123c;">Aa</div>
          <h2>English Literature</h2>
          <p class="bp-sub">Grammar, Essays &amp; Classic Prose</p>
          <div class="bp-rule"></div>
          <p class="bp-author">Wren &amp; Martin</p>
          <p class="bp-meta">3 Chapters • Reader’s Edition</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 1 • STYLE</div>
          <h3>1.1 Active Voice &amp; Precision</h3>
          <p>Strong writing removes clutter so ideas step forward sharply. Prefer active verbs over buried nouns and tangled passives:</p>
          <div class="bp-callout"><strong>Weak:</strong> A decision was made by the committee to delay the launch.<br/><strong>Strong:</strong> The committee delayed the launch.</div>
          <p>Vary sentence length naturally: crisp short sentences deliver impact; longer rhythmic clauses carry nuance.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 1 • STYLE</div>
          <h3>1.2 Building Persuasive Essays</h3>
          <p>An engaging essay opens with a clear thesis, unfolds through focused topic sentences, and closes by showing <em>why</em> the insight matters—never merely repeating the introduction word for word.</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 2 • CRAFT</div>
          <h3>2.1 Figures of Speech</h3>
          <ul class="bp-list">
            <li><strong>Metaphor:</strong> Direct comparison (“Time is a quiet thief”).</li>
            <li><strong>Simile:</strong> Comparison using <em>like</em> or <em>as</em>.</li>
            <li><strong>Personification:</strong> Giving human traits to wind, dawn, or cities.</li>
            <li><strong>Irony:</strong> A sharp contrast between expectation and outcome.</li>
          </ul>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 3 • CLOSE READING</div>
          <h3>3.1 Reading Between the Lines</h3>
          <p>Skilled readers ask three quiet questions of every paragraph: What is the author explicitly saying? What tone colors the diction? And what evidence backs the central claim?</p>
        </div>`,
        `<div class="bp-body">
          <div class="bp-chapter-tag">CHAPTER 3 • CLOSE READING</div>
          <h3>3.2 Daily Vocabulary Habit</h3>
          <p>Collect unfamiliar words inside the <strong>Estudy Notes</strong> panel as you read. Seeing a word inside a memorable sentence cements it ten times faster than memorizing dry dictionary lists.</p>
          <p><em>“A reader lives a thousand lives before he dies.”</em> — Happy reading.</p>
        </div>`,
      ],
    },
  ];
}
