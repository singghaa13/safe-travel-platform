import { useId } from 'react'

// Illustrations drawn in code. They stand in for photos on listings that have
// none, so the app never shows a broken image and works without internet.
const TONES = {
  dawn: { sky: ['#F7A88B', '#FFE3B8'], sun: '#FFF3CF', far: '#D796A0', mid: '#A0708F', near: '#5C4A73', water: ['#F3BFA0', '#B78AA5'], wall: '#FBE3CF', shade: '#E7B99F', roof: '#B5533C', lamp: '#FFE29A', leaf: '#4E7A63' },
  day: { sky: ['#A9DDE6', '#EFF8EC'], sun: '#FFE38F', far: '#A5CFC9', mid: '#5FA890', near: '#24705F', water: ['#8FD0D4', '#4A9FAA'], wall: '#FFF4E2', shade: '#EBCFA8', roof: '#C4573A', lamp: '#FFD978', leaf: '#2E8A63' },
  dusk: { sky: ['#54478A', '#F59A68'], sun: '#FFC867', far: '#94608E', mid: '#63487C', near: '#322C57', water: ['#E28B72', '#6C4A80'], wall: '#F0B08F', shade: '#B96E73', roof: '#7A3350', lamp: '#FFD173', leaf: '#3C4F5E' },
  night: { sky: ['#0E1A3D', '#354A85'], sun: '#F8EFD0', far: '#33477C', mid: '#223563', near: '#131F42', water: ['#2D4379', '#16244B'], wall: '#8E86B4', shade: '#5F5A8C', roof: '#3D3566', lamp: '#FFC95F', leaf: '#1E3F52' }
}

const Palm = ({ x, y, s = 1, flip = 1, p }) => (
  <g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>
    <path d="M-3 0C-1-32 2-62 14-92l5 2C9-60 5-30 4 0z" fill={p.near} />
    {[[-46, 4], [-34, -20], [-8, -32], [24, -28], [40, -6], [34, 18], [-26, 24]].map(([dx, dy], i) => (
      <path key={i} d={`M16-91Q${16 + dx * 0.6} ${-91 + dy * 0.4 - 16} ${16 + dx} ${-91 + dy + 8}Q${16 + dx * 0.5} ${-91 + dy * 0.5 - 2} 16-91z`} fill={p.leaf} />
    ))}
    <circle cx="13" cy="-87" r="3.4" fill={p.roof} /><circle cx="19" cy="-85" r="3" fill={p.roof} />
  </g>
)

// The pointed arch used for doors and windows
const Arch = ({ x, y, w, h, fill }) => <path fill={fill} d={`M${x} ${y + h}V${y + w * 0.6}Q${x} ${y + w * 0.12} ${x + w / 2} ${y}Q${x + w} ${y + w * 0.12} ${x + w} ${y + w * 0.6}V${y + h}z`} />

const Dome = ({ x, y, r, fill, tip }) => (
  <g>
    <path d={`M${x - r} ${y}C${x - r * 1.25} ${y - r * 0.8} ${x - r * 0.35} ${y - r * 1.15} ${x} ${y - r * 1.65}C${x + r * 0.35} ${y - r * 1.15} ${x + r * 1.25} ${y - r * 0.8} ${x + r} ${y}z`} fill={fill} />
    <path d={`M${x - 1} ${y - r * 1.6}h2v${-r * 0.5}h-2z`} fill={tip} />
  </g>
)

const Ripples = ({ p, rows, o = 0.45 }) => (
  <g stroke={p.sun} strokeWidth="1.6" strokeLinecap="round" opacity={o}>
    {rows.map(([x, y, w], i) => <path key={i} d={`M${x} ${y}h${w}`} />)}
  </g>
)

const Stars = ({ p }) => (
  <g fill={p.sun}>
    {[[30, 30, 1.2], [74, 62, 0.9], [118, 24, 1.4], [160, 70, 0.8], [196, 34, 1], [236, 18, 1.3], [262, 66, 0.9], [352, 28, 1.2], [378, 84, 1], [20, 96, 0.9], [330, 104, 0.8], [104, 100, 1]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
  </g>
)

const Boat = ({ x, y, s = 1, p }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34-3Q0 6 34-3L24 8H-24z" fill={p.near} />
    <circle cx="10" cy="-15" r="3.6" fill={p.near} /><path d="M6-2l2-10h5l2 10z" fill={p.roof} />
    <path d="M14-10L34 12" stroke={p.near} strokeWidth="1.6" />
  </g>
)

const scenes = {
  backwaters: ({ p, id }) => (<>
    <path d="M0 168Q60 148 130 162T280 156T400 164V190H0z" fill={p.far} />
    <path d="M0 178Q90 162 180 176T400 172V200H0z" fill={p.mid} />
    {[22, 60, 318, 350, 386].map((x, i) => <Palm key={x} x={x} y={188} s={[0.75, 0.55, 0.6, 0.8, 0.62][i]} flip={i % 2 ? 1 : -1} p={p} />)}
    <rect y="184" width="400" height="116" fill={`url(#${id}w)`} />
    <g transform="translate(0 6)">
      <path d="M78 214Q190 236 326 208L300 240Q200 250 106 238z" fill={p.near} />
      <path d="M112 216V180Q112 150 150 146Q210 136 262 150Q290 158 290 184V213Q200 226 112 216z" fill={p.shade} />
      <path d="M104 182Q116 142 160 136Q214 128 264 142Q294 152 300 180Q200 160 104 182z" fill={p.roof} />
      <g stroke={p.near} strokeOpacity=".35" strokeWidth="1.5" fill="none"><path d="M140 144Q134 160 132 176M172 135Q168 152 167 170M206 132V167M240 136Q244 152 245 169M270 146Q278 160 280 175" /></g>
      {[128, 162, 196, 230, 262].map(x => <Arch key={x} x={x} y={184} w={20} h={26} fill={p.lamp} />)}
    </g>
    <Ripples p={p} rows={[[30, 226, 34], [120, 262, 60], [214, 272, 90], [330, 244, 44], [40, 280, 50], [300, 288, 40], [8, 250, 24]]} />
  </>),
  mountains: ({ p }) => (<>
    <path d="M0 190L60 112L104 150L170 60L232 138L276 96L352 168L400 130V300H0z" fill={p.far} />
    <path d="M170 60L142 98l16-5 12 12 14-14 17 10zM276 96l-19 18 14 1 9 8 10-13 10 5zM60 112l-18 23 13-3 8 9 9-13 9 3z" fill="#fff" opacity=".92" />
    <path d="M0 214Q80 160 150 196T300 178T400 200V300H0z" fill={p.mid} />
    <path d="M0 248Q110 208 220 236T400 226V300H0z" fill={p.near} />
    <path d="M250 182h74l-4 58h-64z" fill={p.wall} /><path d="M236 190L287 146L338 190l-10 4-41-34-41 34z" fill={p.roof} />
    <rect x="266" y="202" width="16" height="16" fill={p.lamp} /><rect x="296" y="200" width="16" height="36" fill={p.roof} />
    <path d="M312 160v-18h9v26z" fill={p.shade} />
    {[[30, 246, 1], [58, 254, 0.8], [96, 250, 1.15], [132, 258, 0.85], [196, 252, 1], [226, 260, 0.75], [360, 250, 1.1], [388, 258, 0.9]].map(([x, y, s], i) => (
      <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M0-66L13-40H7L18-18H10L22 4H-22L-10-18H-18L-7-40H-13z" fill={p.leaf} />
    ))}
  </>),
  haveli: ({ p }) => (<>
    <path d="M0 152h60v-26h40v16h70v158H0zM330 140h70v160h-70z" fill={p.far} />
    <path d="M62 120h276v180H62z" fill={p.shade} />
    <path d="M78 104h244v196H78z" fill={p.wall} />
    <path d="M70 98h260v10H70zM70 178h260v8H70z" fill={p.roof} />
    <Dome x={108} y={98} r={17} fill={p.roof} tip={p.near} /><Dome x={200} y={92} r={27} fill={p.roof} tip={p.near} /><Dome x={292} y={98} r={17} fill={p.roof} tip={p.near} />
    <rect x="168" y="90" width="64" height="9" fill={p.shade} />
    {[94, 142, 190, 238, 286].map((x, i) => <g key={x}>
      <Arch x={x - 4} y={120} w={28} h={54} fill={p.shade} /><Arch x={x} y={127} w={20} h={47} fill={i % 2 ? p.lamp : p.near} />
      <path d={`M${x - 7} 160h34v5h-34z`} fill={p.roof} />
    </g>)}
    {[96, 270].map(x => <g key={x}><Arch x={x - 5} y={202} w={46} h={98} fill={p.shade} /><Arch x={x} y={210} w={36} h={90} fill={p.near} /></g>)}
    <Arch x={160} y={196} w={80} h={104} fill={p.roof} /><Arch x={168} y={206} w={64} h={94} fill="#1E6F8C" />
    <path d="M199 214h2v86h-2z" fill={p.near} opacity=".5" /><circle cx="193" cy="262" r="2.6" fill={p.lamp} /><circle cx="207" cy="262" r="2.6" fill={p.lamp} />
    <g fill={p.near}><path d="M330 60l12 10-9 13-12-10z" fill={p.sun} /><path d="M331 83q8 20-6 40" fill="none" stroke={p.near} strokeOpacity=".4" /></g>
  </>),
  beach: ({ p, id }) => (<>
    <rect y="150" width="400" height="90" fill={`url(#${id}w)`} />
    <path d="M250 152q40-26 90-14t60 8v10H250z" fill={p.mid} />
    <Ripples p={p} rows={[[60, 166, 50], [150, 176, 70], [40, 190, 80], [190, 200, 60], [280, 182, 60]]} o={0.6} />
    <path d="M0 236Q100 206 220 222T400 204V300H0z" fill="#fff" opacity=".55" />
    <path d="M0 246Q100 214 220 230T400 212V300H0z" fill={p.wall} />
    <g transform="translate(20 8)">
      <path d="M226 236v-46h78v46z" fill={p.shade} /><path d="M212 194Q262 134 318 194q-12 6-22 0-10 7-22 0-12 7-22 0-10 7-22 0-10 6-18 0z" fill={p.roof} />
      <rect x="236" y="204" width="18" height="18" fill={p.lamp} /><rect x="270" y="202" width="20" height="36" fill={p.near} />
      <path d="M220 236h92v6h-92z" fill={p.near} /><path d="M230 242v14M302 242v14" stroke={p.near} strokeWidth="4" />
    </g>
    <Palm x={60} y={262} s={1.5} p={p} /><Palm x={112} y={258} s={1.1} flip={-1} p={p} /><Palm x={366} y={252} s={1.35} flip={-1} p={p} />
    <path d="M128 262l20-8 34 4-18 9z" fill={p.roof} /><path d="M140 266v8M172 264v8" stroke={p.near} strokeWidth="2" />
  </>),
  tea: ({ p }) => (<>
    <path d="M0 150Q70 96 140 132T290 104T400 140V300H0z" fill={p.far} />
    <path d="M0 190Q110 130 220 168T400 152V300H0z" fill={p.mid} />
    <g><path d="M92 160h72v28H92z" fill={p.wall} /><path d="M82 162l16-20h60l16 20z" fill={p.roof} /><path d="M100 170h10v10h-10zM118 170h10v10h-10zM136 170h10v18h-10z" fill={p.near} /><path d="M150 144v-14h7v14z" fill={p.shade} /></g>
    <path d="M0 226Q130 168 260 206T400 190V300H0z" fill={p.leaf} />
    {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M-10 ${236 + i * 14}Q${130 + i * 6} ${178 + i * 17} ${260 + i * 4} ${216 + i * 14}T410 ${200 + i * 16}`} fill="none" stroke={p.near} strokeOpacity=".5" strokeWidth={5 + i} strokeDasharray={`${15 + i * 2} 4`} strokeLinecap="round" />)}
    {[[238, 236], [292, 244]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M-7 14L-5-4h10l2 18z" fill={p.roof} /><circle cy="-9" r="4.6" fill={p.near} /><path d="M6-6h10v14H6z" fill={p.shade} /></g>)}
    <path d="M346 198v-58" stroke={p.near} strokeWidth="4" /><ellipse cx="346" cy="128" rx="28" ry="22" fill={p.near} /><ellipse cx="364" cy="142" rx="18" ry="13" fill={p.near} />
  </>),
  dunes: ({ p }) => (<>
    <path d="M0 190Q90 140 190 180T400 156V300H0z" fill={p.far} />
    <path d="M0 214Q60 222 150 192Q230 166 290 196T400 204V300H0z" fill={p.shade} />
    <path d="M0 250Q120 236 210 246T400 236V300H0z" fill={p.roof} opacity=".85" />
    {[[92, 250, 1.15], [196, 244, 1.35], [306, 248, 1.1]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-34 0L-28-28H28L34 0z" fill={p.wall} /><path d="M-38-26L0-58L38-26q-6 6-12 0-7 6-13 0-6 6-13 0-6 6-13 0-6 6-13 0-6 6-12 0z" fill={p.near} />
      <path d="M-9 0V-22h18V0z" fill={p.lamp} /><path d="M0-58v-9" stroke={p.near} strokeWidth="2" /><path d="M0-67l12 4-12 4z" fill={p.lamp} />
    </g>)}
    <g fill={p.near} transform="translate(34 186) scale(.62)"><path d="M0 0q2-20 16-20q5-16 14 0q16 0 18 10l10-20q6-6 12 0l-2 5h-7L52 4l-3 26h-5V10H12v20H7z" /></g>
    <path d="M150 284l8-14 8 14z" fill={p.lamp} /><path d="M144 285h28" stroke={p.near} strokeWidth="4" strokeLinecap="round" />
  </>),
  lake: ({ p, id }) => (<>
    <path d="M0 160Q60 108 130 144T270 118T400 152V190H0z" fill={p.far} />
    <path d="M0 176Q100 150 200 170T400 164V200H0z" fill={p.mid} />
    <rect y="188" width="400" height="112" fill={`url(#${id}w)`} />
    <g id={`${id}pal`}>
      <path d="M96 152h208v42H96zM132 128h136v30H132z" fill={p.wall} /><path d="M92 148h216v6H92zM128 124h144v6H128z" fill={p.shade} />
      <Dome x={200} y={124} r={22} fill={p.wall} tip={p.near} /><Dome x={146} y={124} r={11} fill={p.wall} tip={p.near} /><Dome x={254} y={124} r={11} fill={p.wall} tip={p.near} />
      <Dome x={106} y={148} r={10} fill={p.wall} tip={p.near} /><Dome x={294} y={148} r={10} fill={p.wall} tip={p.near} />
      {[106, 126, 146, 166, 222, 242, 262, 282].map(x => <Arch key={x} x={x} y={162} w={12} h={26} fill={p.near} />)}
      {[144, 162, 180, 208, 226, 244].map(x => <Arch key={x} x={x} y={134} w={10} h={13} fill={p.lamp} />)}
      <Arch x={188} y={156} w={24} h={38} fill={p.roof} /><path d="M86 192h228v5H86z" fill={p.near} />
    </g>
    <path d="M100 200h200l-14 34H114z" fill={p.wall} opacity=".28" />
    <Ripples p={p} rows={[[110, 212, 60], [210, 222, 80], [140, 238, 120], [20, 226, 40], [330, 232, 50], [60, 262, 70], [250, 268, 70]]} />
    <Boat x={326} y={258} s={1.1} p={p} />
  </>),
  ghats: ({ p, id }) => (<>
    <path d="M0 120h44v-22h30v30h40v-40h34v24h60v-18h40v30h46v-24h40v20h66v120H0z" fill={p.far} />
    {[[70, 138, 1], [176, 118, 1.35], [292, 134, 1.05]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-22 60V14Q-20-18-7-40L0-56L7-40Q20-18 22 14V60z" fill={p.roof} /><path d="M-22 60V26Q-20 8-13-6Q-9 8-9 26V60zM22 60V26Q20 8 13-6Q9 8 9 26V60z" fill={p.shade} />
      <path d="M0-56v-14" stroke={p.near} strokeWidth="2" /><path d="M0-70l13 4-13 5z" fill={p.lamp} /><Arch x={-6} y={30} w={12} h={30} fill={p.near} />
    </g>)}
    <path d="M110 150h30v50h-30zM222 144h34v56h-34zM330 150h70v50h-70zM0 156h40v44H0z" fill={p.wall} />
    {[116, 127, 228, 242, 340, 360, 380, 10, 24].map(x => <Arch key={x} x={x} y={162} w={8} h={14} fill={p.near} />)}
    {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M0 ${190 + i * 8}h400v9H0z`} fill={i % 2 ? p.shade : p.wall} />)}
    {[[60, 196], [148, 204], [270, 198], [356, 206]].map(([x, y]) => <g key={x}><path d={`M${x} ${y}v-26`} stroke={p.near} strokeWidth="2" /><path d={`M${x - 20} ${y - 24}q20-18 40 0z`} fill={p.lamp} /></g>)}
    <rect y="230" width="400" height="70" fill={`url(#${id}w)`} />
    <Ripples p={p} rows={[[20, 246, 50], [220, 242, 70], [130, 282, 70], [300, 284, 70]]} />
    <Boat x={120} y={262} s={1.15} p={p} /><Boat x={300} y={264} s={0.9} p={p} />
    {[[40, 276], [196, 258], [236, 284], [372, 256]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx="5" ry="2" fill={p.near} /><circle cx={x} cy={y - 3} r="2.4" fill={p.lamp} /></g>)}
  </>),
  forest: ({ p }) => (<>
    <path d="M0 130Q100 90 210 124T400 110V300H0z" fill={p.far} />
    {[18, 64, 338, 384].map((x, i) => <g key={x}><path d={`M${x - 5} 300V70h10v230z`} fill={p.mid} /><ellipse cx={x} cy={i % 2 ? 70 : 84} rx="46" ry="38" fill={p.mid} /></g>)}
    <path d="M186 300q10-90 4-150h30q-6 70 8 150z" fill={p.near} /><path d="M192 176Q160 150 140 104M214 168Q250 140 264 96" stroke={p.near} strokeWidth="10" fill="none" />
    {[[136, 84, 52, 38], [204, 58, 70, 44], [270, 80, 54, 40]].map(([x, y, rx, ry]) => <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} fill={p.leaf} />)}
    <path d="M144 146h116v52H144z" fill={p.wall} /><path d="M130 150L202 104L274 150l-8 5H138z" fill={p.roof} />
    <path d="M144 160h116M144 174h116M144 187h116" stroke={p.shade} strokeWidth="1.5" /><rect x="158" y="160" width="22" height="20" fill={p.lamp} /><path d="M169 160v20M158 170h22" stroke={p.near} strokeWidth="1.5" /><rect x="196" y="158" width="20" height="40" fill={p.near} />
    <path d="M126 198h154v7H126z" fill={p.near} /><path d="M126 182h18M260 182h20M128 182v18M278 182v18M268 182v18" stroke={p.near} strokeWidth="2.5" />
    <path d="M246 205L262 300M260 205L276 300" stroke={p.roof} strokeWidth="3" />{[220, 236, 252, 268, 284].map(y => <path key={y} d={`M${248 + (y - 205) / 6} ${y}h15`} stroke={p.roof} strokeWidth="3" />)}
    <path d="M0 276Q90 248 180 274T400 260V300H0z" fill={p.near} />{[30, 80, 320, 360].map(x => <path key={x} d={`M${x} 282q-18-14-22-30q16 4 20 18q0-20 8-28q8 12 2 28q8-12 20-12q-6 16-22 24z`} fill={p.leaf} />)}
  </>),
  city: ({ p, id }) => (<>
    {[[0, 96, 34], [38, 70, 26], [68, 110, 40], [112, 56, 28], [144, 92, 34], [182, 74, 24], [210, 104, 42], [256, 62, 30], [290, 90, 36], [330, 76, 28], [362, 104, 38]].map(([x, y, w], i) => <g key={x}>
      <rect x={x} y={y} width={w} height={220 - y} fill={i % 2 ? p.mid : p.far} />
      {Array.from({ length: 5 }, (_, r) => [0, 1, 2].map(c => ((r * 3 + c + i) % 4 ? null : <rect key={`${r}${c}`} x={x + 5 + c * (w - 10) / 3} y={y + 12 + r * 18} width="5" height="8" fill={p.lamp} />)))}
    </g>)}
    <rect y="206" width="400" height="60" fill={`url(#${id}w)`} /><Ripples p={p} rows={[[20, 220, 60], [140, 230, 90], [270, 222, 70], [60, 244, 70], [300, 246, 60]]} />
    <path d="M0 256Q160 222 400 250V300H0z" fill={p.near} /><path d="M0 262Q160 230 400 256" stroke={p.wall} strokeWidth="3" fill="none" opacity=".7" />
    {[24, 84, 146, 208, 270, 332, 390].map((x, i) => <g key={x}><path d={`M${x} ${[254, 247, 242, 241, 243, 247, 252][i]}v-30`} stroke={p.near} strokeWidth="2.4" /><circle cx={x} cy={[224, 217, 212, 211, 213, 217, 222][i]} r="4" fill={p.lamp} /></g>)}
    <g transform="translate(150 264)"><path d="M0 16V4Q2-10 18-10h26q10 0 14 14l6 2v10z" fill={p.lamp} /><path d="M0 4h62v5H0z" fill={p.leaf} /><path d="M12-5h14v9H12zM32-5h12l6 9H32z" fill={p.near} /><circle cx="14" cy="17" r="5" fill={p.sun} /><circle cx="50" cy="17" r="5" fill={p.sun} /></g>
  </>),
  ruins: ({ p }) => (<>
    <path d="M0 180Q80 130 160 164T320 140T400 166V300H0z" fill={p.far} />
    <g fill={p.mid}><ellipse cx="50" cy="180" rx="54" ry="36" /><ellipse cx="110" cy="196" rx="40" ry="26" /><ellipse cx="74" cy="138" rx="34" ry="24" /><ellipse cx="64" cy="106" rx="20" ry="15" /><ellipse cx="356" cy="186" rx="52" ry="34" /><ellipse cx="338" cy="146" rx="28" ry="20" /><ellipse cx="384" cy="152" rx="26" ry="19" /></g>
    <path d="M0 214Q140 190 260 206T400 200V300H0z" fill={p.shade} />
    <path d="M118 232h172v10H118zM126 222h156v10H126z" fill={p.roof} />
    {[134, 164, 194, 224, 258].map(x => <g key={x}><path d={`M${x} 222v-62h14v62z`} fill={p.wall} /><path d={`M${x - 3} 160h20v-7h-20zM${x - 2} 190h18v4h-18zM${x - 3} 222h20v-6h-20z`} fill={p.shade} /></g>)}
    <path d="M120 152h170v-9H120zM132 143h146l-10-12H142z" fill={p.wall} /><path d="M172 131h66l-8-16h-50zM184 115h42l-8-15h-26z" fill={p.shade} /><Dome x={205} y={100} r={9} fill={p.wall} tip={p.near} />
    <path d="M0 262Q120 242 240 256T400 246V300H0z" fill={p.near} />{[26, 58, 336, 372].map((x, i) => <path key={x} transform={`translate(${x} 276) scale(${i % 2 ? 1 : 1.3})`} d="M-2 0Q0-20 0-28Q-18-34-24-22Q-18-48 0-36Q4-54 22-42Q10-40 2-30Q18-34 24-18Q10-28 3-27Q4-12 3 0z" fill={p.leaf} />)}
  </>),
  river: ({ p, id }) => (<>
    <path d="M0 160Q70 70 150 130Q210 60 290 118Q350 84 400 130V300H0z" fill={p.far} /><path d="M0 190Q90 130 170 174T330 150T400 170V300H0z" fill={p.mid} />
    <path d="M0 196h400v104H0z" fill={`url(#${id}w)`} /><Ripples p={p} rows={[[30, 214, 70], [180, 208, 90], [300, 226, 60], [100, 232, 80]]} />
    <path d="M40 120Q200 188 360 112" stroke={p.near} strokeWidth="2" fill="none" /><path d="M40 168Q200 182 360 164" stroke={p.near} strokeWidth="4" fill="none" />{Array.from({ length: 13 }, (_, i) => { const x = 60 + i * 23; const t = (x - 40) / 320; return <path key={i} d={`M${x} ${120 * (1 - t) ** 2 + 2 * 188 * t * (1 - t) + 112 * t * t}V${168 * (1 - t) ** 2 + 2 * 182 * t * (1 - t) + 164 * t * t}`} stroke={p.near} /> })}
    <path d="M34 96h12v96H34zM354 88h12v104h-12z" fill={p.roof} />
    <path d="M60 262h280l26 38H34z" fill={p.shade} /><path d="M54 276h294M46 288h312" stroke={p.roof} strokeOpacity=".5" />
    {[[130, p.roof], [204, p.leaf], [278, '#D99A2B']].map(([x, c]) => <g key={x}><path d={`M${x - 30} 274h60l5 8h-70z`} fill={c} /><circle cx={x} cy="226" r="7" fill={p.near} /><path d={`M${x - 8} 236q8-5 16 0l3 24h-22z`} fill={p.wall} /><path d={`M${x - 28} 270q10-16 28-12q18-4 28 12q-28 8-56 0z`} fill={p.near} /><path d={`M${x - 8} 238l-14 24M${x + 8} 238l14 24`} stroke={p.wall} strokeWidth="4.5" strokeLinecap="round" /></g>)}
  </>),
  street: ({ p }) => (<>
    <path d="M0 60h110v240H0z" fill={p.wall} /><path d="M110 92h70v160h-70z" fill={p.shade} /><path d="M400 48H280v252h120z" fill={p.wall} /><path d="M280 88h-60v164h60z" fill={p.shade} />
    <path d="M0 52h118v12H0zM272 40h128v12H272z" fill={p.roof} /><path d="M106 86h78v8h-78zM216 82h68v8h-68z" fill={p.roof} />
    {[[18, 84], [62, 84], [308, 76], [352, 76]].map(([x, y]) => <g key={x}><path d={`M${x} ${y}h30v46h-30z`} fill={p.lamp} /><path d={`M${x - 9} ${y}h9v46h-9zM${x + 30} ${y}h9v46h-9z`} fill="#1E7A86" /><path d={`M${x + 14} ${y}h2v46h-2zM${x} ${y + 22}h30v2h-30z`} fill={p.near} /></g>)}
    {[[124, 116], [150, 116], [232, 112], [256, 112]].map(([x, y]) => <path key={x} d={`M${x} ${y}h14v28h-14z`} fill={p.near} />)}
    <Arch x={26} y={170} w={56} h={130} fill={p.roof} /><Arch x={316} y={164} w={56} h={136} fill={p.leaf} /><Arch x={130} y={180} w={30} h={74} fill={p.near} /><Arch x={236} y={178} w={30} h={76} fill={p.roof} />
    <path d="M180 252h40l130 48H50z" fill={p.mid} /><path d="M110 252h180v4H110z" fill={p.near} opacity=".4" />
    <path d="M110 108Q200 146 290 100" stroke={p.near} strokeWidth="1.5" fill="none" />{[[136, 118], [168, 125], [200, 127], [232, 124], [264, 113]].map(([x, y]) => <g key={x}><path d={`M${x - 6} ${y + 2}h12l-2 14h-8z`} fill={p.lamp} /><path d={`M${x - 4} ${y}h8v3h-8z`} fill={p.near} /></g>)}
    <g transform="translate(196 262)" stroke={p.near} strokeWidth="2.6" fill="none"><circle cx="-16" cy="10" r="12" /><circle cx="20" cy="10" r="12" /><path d="M-16 10L-6-8H12L20 10M-6-8L4 10H-16M4 10L12-8M12-8l-2-6h8M-10-10h8" /></g>
  </>),
  food: ({ p }) => (<>
    <rect width="400" height="300" fill="#F3C46A" /><path d="M0 0L400 300M-100 0L300 300M100 0L500 300M-200 0L200 300M200 0L600 300M400 0L0 300M300 0L-100 300M500 0L100 300M200 0L-200 300M600 0L200 300" stroke="#E9AE45" strokeWidth="2" />
    <circle cx="200" cy="156" r="126" fill="#00000018" /><circle cx="200" cy="150" r="124" fill="#D8DEE0" /><circle cx="200" cy="150" r="114" fill="#EFF2F2" />
    {[[126, 100, '#D9822B', '#F2B04F'], [176, 70, '#3E7F3C', '#8DBF58'], [234, 72, '#A52E1C', '#E0653A'], [280, 106, '#F0E9D8', '#fff'], [298, 160, '#C49A1C', '#F3D55B']].map(([x, y, a, b]) => <g key={x}><circle cx={x} cy={y} r="27" fill="#B9C2C5" /><circle cx={x} cy={y} r="22" fill={a} /><circle cx={x - 5} cy={y - 4} r="5" fill={b} /><circle cx={x + 7} cy={y + 5} r="3.6" fill={b} /><circle cx={x + 5} cy={y - 8} r="2.4" fill="#5E9B45" /></g>)}
    <ellipse cx="236" cy="200" rx="46" ry="32" fill="#fff" /><g fill="#E8E3D2">{[[214, 196], [226, 208], [238, 190], [250, 204], [262, 196], [236, 214]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="5" ry="1.8" transform={`rotate(${x} ${x} ${y})`} />)}</g><circle cx="238" cy="198" r="5" fill="#B83A22" />
    <circle cx="142" cy="186" r="42" fill="#E2A95E" /><circle cx="150" cy="180" r="42" fill="#EDBE7A" /><g fill="#B97832" opacity=".75">{[[136, 166, 6], [160, 160, 4], [168, 186, 7], [142, 196, 5], [126, 182, 4], [154, 178, 3]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.7} />)}</g>
    <path d="M196 232l20 8-22 12z" fill="#7DB54A" /><path d="M176 236q8-12 16 0-8 8-16 0z" fill="#C6301F" />
    <g transform="translate(352 60)"><circle r="30" fill="#A8552E" /><circle r="23" fill="#D9A26B" /><circle cx="-5" cy="-5" r="4" fill="#F0CDA2" /></g><g transform="translate(44 244)"><circle r="24" fill="#2E7D5B" /><circle r="17" fill="#79B86A" /><path d="M-6 0q6-9 12 0-6 8-12 0z" fill="#2E7D5B" /></g>
    <rect width="400" height="300" fill={p.sky[0]} opacity=".06" />
  </>),
  craft: () => (<>
    <rect width="400" height="300" fill="#F6EBDA" />
    {Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, c) => (r === 3 && c > 3) || (r === 2 && c > 4) ? null : (
      <g key={`${r}-${c}`} transform={`translate(${38 + c * 66 + (r % 2) * 33 - 16} ${36 + r * 70})`}>
        {[0, 60, 120, 180, 240, 300].map(a => <path key={a} transform={`rotate(${a})`} d="M0-5Q-8-16 0-27Q8-16 0-5z" fill="#A82A3C" />)}<circle r="4.6" fill="#1F4E79" />
        {[30, 90, 150, 210, 270, 330].map(a => <circle key={a} transform={`rotate(${a})`} cy="-22" r="2.3" fill="#1F4E79" />)}
      </g>)))}
    <path d="M0 0h400v8H0zM0 12h400v3H0z" fill="#1F4E79" />
    <g transform="translate(312 208) rotate(-14)"><rect x="-52" y="-32" width="108" height="74" rx="6" fill="#00000022" /><rect x="-56" y="-40" width="108" height="74" rx="6" fill="#8A5A34" /><path d="M-56-18h108M-56 4h108M-56 20h108" stroke="#754926" strokeWidth="2" /><rect x="-26" y="-22" width="48" height="36" rx="14" fill="#6A4122" /><path d="M-12-12h20" stroke="#A67548" strokeWidth="4" strokeLinecap="round" /></g>
    <g transform="translate(60 262)"><ellipse cx="4" cy="6" rx="48" ry="32" fill="#00000018" /><ellipse rx="48" ry="32" fill="#B9683F" /><ellipse rx="39" ry="25" fill="#A82A3C" /><ellipse cx="-9" cy="-7" rx="13" ry="5" fill="#C8505F" /></g>
  </>),
  room: ({ p, id }) => (<>
    <rect width="400" height="300" fill="#EFE4D3" /><rect y="226" width="400" height="74" fill="#C08A5B" /><path d="M0 244h400M0 266h400M80 226v18M220 244v22M140 266v34M320 226v18M310 266v34" stroke="#AB7749" strokeWidth="2" />
    <Arch x={36} y={36} w={122} h={168} fill="#fff" /><clipPath id={`${id}win`}><path d="M46 204V106Q46 60 97 48Q148 60 148 106V204z" /></clipPath>
    <g clipPath={`url(#${id}win)`}><rect x="40" y="40" width="114" height="170" fill={`url(#${id}s)`} /><circle cx="116" cy="92" r="14" fill={p.sun} /><path d="M40 150q30-26 60-8t60-10v80H40z" fill={p.far} /><path d="M40 172q40-18 70-4t50-4v50H40z" fill={p.leaf} /></g><path d="M96 46h3v158h-3zM46 122h102v3H46z" fill="#fff" />
    <path d="M28 202h138v8H28z" fill="#D6C0A0" /><rect x="236" y="54" width="62" height="78" fill="#0E7C82" /><path d="M267 66q-20 24 0 54q20-30 0-54z" fill="#F4B740" /><circle cx="267" cy="94" r="5" fill="#A82A3C" />
    <path d="M186 160q0-16 16-16h156q16 0 16 16v74H186z" fill="#8A5A34" /><rect x="186" y="190" width="190" height="52" rx="8" fill="#fff" /><path d="M186 208h190v30q0 8-8 8H194q-8 0-8-8z" fill="#0E7C82" /><path d="M186 216h190v6H186zM186 228h190v3H186z" fill="#F4B740" />
    <rect x="200" y="170" width="66" height="28" rx="10" fill="#FBF6EC" /><rect x="286" y="170" width="66" height="28" rx="10" fill="#FBF6EC" /><rect x="244" y="178" width="60" height="24" rx="9" fill="#A82A3C" />
    <path d="M192 246v22M368 246v22" stroke="#6A4122" strokeWidth="6" /><ellipse cx="110" cy="272" rx="84" ry="16" fill="#A82A3C" /><ellipse cx="110" cy="272" rx="66" ry="11" fill="none" stroke="#F4B740" strokeWidth="3" />
    <path d="M20 250h22l-4 26H24z" fill="#B9683F" /><path d="M31 250q-26-20-22-46q18 8 22 34q0-30 14-44q10 22-8 44q14-14 24-12q-4 18-30 24z" fill="#2E7D5B" />
    <path d="M386 0v60" stroke="#6A4122" strokeWidth="2" /><path d="M372 60h28v24h-34z" fill="#F4B740" />
  </>)
}
const FLAT = ['food', 'craft', 'room']

export const sceneNames = Object.keys(scenes)

const Scene = ({ name, tone = 'day', label, align = 'xMidYMid', className = '' }) => {
  const id = useId().replace(/:/g, '')
  const p = Object.hasOwn(TONES, tone) ? TONES[tone] : TONES.day
  const Draw = Object.hasOwn(scenes, name) ? scenes[name] : scenes.city
  const [sx, sy] = tone === 'day' ? [312, 62] : tone === 'night' ? [316, 58] : [236, 104]
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio={`${align} slice`} className={`block h-full w-full ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={p.sky[0]} /><stop offset=".72" stopColor={p.sky[1]} /></linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={p.water[0]} /><stop offset="1" stopColor={p.water[1]} /></linearGradient>
      </defs>
      {!FLAT.includes(name) && <>
        <rect width="400" height="300" fill={`url(#${id}s)`} />
        {tone === 'night' && <Stars p={p} />}
        <circle cx={sx} cy={sy} r="38" fill={p.sun} opacity=".25" /><circle cx={sx} cy={sy} r={tone === 'night' ? 17 : 25} fill={p.sun} />
      </>}
      <Draw p={p} id={id} />
    </svg>
  )
}

export default Scene
