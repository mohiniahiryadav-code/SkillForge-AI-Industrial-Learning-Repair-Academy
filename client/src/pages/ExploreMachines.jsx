import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Cpu, RotateCw, Pause, Play, HelpCircle, CheckCircle2, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const INTERACTIVE_MACHINES = {
  motor: {
    name: '3-Phase AC Induction Motor',
    slug: '3-phase-ac-induction-motor',
    processFlow: ['3-Phase AC Supply (400V)', 'Stator Rotating Magnetic Field', 'Induced Rotor Current', 'Shaft Torque Output'],
    components: [
      { id: 'stator', name: 'Stator Frame & Windings', role: 'Generates the rotating magnetic field when energized.', color: '#123F36' },
      { id: 'rotor', name: 'Rotor & Drive Shaft', role: 'Rotates via electromagnetic slip to deliver mechanical torque.', color: '#E3B341' },
      { id: 'fan', name: 'NDE Cooling Fan', role: 'Forces air over cooling fins to prevent winding overheating.', color: '#4B5563' },
      { id: 'terminal', name: 'Terminal Box', role: 'Houses U1/V1/W1 Star or Delta power connections.', color: '#1F2937' },
    ],
    quiz: {
      question: 'Which highlighted part dissipates heat across the ribbed motor housing?',
      options: ['Terminal Box', 'NDE Cooling Fan', 'Drive Shaft'],
      correct: 1,
    },
  },
  conveyor: {
    name: 'Modular Belt Conveyor System',
    slug: 'modular-belt-conveyor-system',
    processFlow: ['Geared Drive Motor', 'Head (Drive) Pulley', 'Belt Friction Pull', 'Idler Rollers & Tail Take-Up'],
    components: [
      { id: 'head', name: 'Head (Drive) Pulley', role: 'Drives the conveyor belt using rubber-lagged friction.', color: '#123F36' },
      { id: 'belt', name: 'Conveyor Belt', role: 'Carries cartons and machined parts across the bed.', color: '#374151' },
      { id: 'tail', name: 'Tail Pulley & Take-Up', role: 'Maintains belt tension and centers belt tracking.', color: '#E3B341' },
      { id: 'sensor', name: 'Photo-Eye Jam Sensor', role: 'Detects product flow and triggers PLC jam alarms.', color: '#D94B45' },
    ],
    quiz: {
      question: 'Which component is adjusted in 1/4-turn increments to fix belt tracking drift?',
      options: ['Tail Pulley & Take-Up', 'Photo-Eye Jam Sensor', 'Drive Motor Fan'],
      correct: 0,
    },
  },
  hydraulic: {
    name: 'Hydraulic Power Pack & Press',
    slug: 'hydraulic-power-pack-press',
    processFlow: ['Oil Reservoir', 'Hydraulic Pump', '4/3 Directional Valve', 'Double-Acting Cylinder (F = P × A)'],
    components: [
      { id: 'tank', name: 'Hydraulic Reservoir', role: 'Stores ISO VG 46 oil and dissipates system heat.', color: '#123F36' },
      { id: 'pump', name: 'Gear/Vane Pump', role: 'Creates pressurized oil flow from mechanical rotation.', color: '#4B5563' },
      { id: 'valve', name: '4/3 Solenoid Valve', role: 'Directs oil to extend, retract, or hold the cylinder.', color: '#E3B341' },
      { id: 'cylinder', name: 'Press Cylinder & Ram', role: 'Converts hydraulic pressure into linear pressing force.', color: '#D94B45' },
    ],
    quiz: {
      question: 'Which component routes pressurized fluid to extend or retract the press cylinder?',
      options: ['Oil Sight Glass', '4/3 Solenoid Valve', 'Suction Strainer'],
      correct: 1,
    },
  },
  pneumatic: {
    name: 'Pneumatic Actuation Station',
    slug: 'pneumatic-actuation-station',
    processFlow: ['Plant Air (7 bar)', 'FRL Filter & Regulator (6 bar)', '5/2 Solenoid Valve', 'Pneumatic Cylinder Stroke'],
    components: [
      { id: 'frl', name: 'FRL Air Prep Unit', role: 'Filters moisture and regulates air to 6.0 bar.', color: '#123F36' },
      { id: 'valve', name: '5/2 Solenoid Valve', role: 'Switches air supply between extend and retract ports.', color: '#E3B341' },
      { id: 'cylinder', name: 'Double-Acting Air Cylinder', role: 'Delivers fast linear motion for clamping or sorting.', color: '#4B5563' },
      { id: 'reed', name: 'End-of-Stroke Reed Switch', role: 'Confirms cylinder position back to the PLC.', color: '#D94B45' },
    ],
    quiz: {
      question: 'Which unit removes water condensation and regulates plant air down to 6.0 bar?',
      options: ['Reed Switch', 'FRL Air Prep Unit', 'Exhaust Muffler'],
      correct: 1,
    },
  },
  cnc: {
    name: '3-Axis CNC Vertical Machining Center',
    slug: '3-axis-cnc-vmc',
    processFlow: ['G-Code Controller', 'X/Y/Z Servo & Ball Screws', 'High-Speed Spindle', 'ATC Tool Changer'],
    components: [
      { id: 'table', name: 'X/Y Worktable & Ball Screws', role: 'Positions workpiece with micron-level repeatability.', color: '#374151' },
      { id: 'spindle', name: 'Z-Axis Spindle Head', role: 'Rotates cutting tools up to 12,000 RPM.', color: '#123F36' },
      { id: 'atc', name: 'ATC Tool Carousel', role: 'Automatically swaps toolholders on M06 command.', color: '#E3B341' },
      { id: 'coolant', name: 'Coolant Nozzle & Sump', role: 'Cools cutting edge and flushes metal chips.', color: '#2563EB' },
    ],
    quiz: {
      question: 'Which mechanism converts servo motor rotation into backlash-free linear table motion?',
      options: ['Ball Screw', 'Coolant Nozzle', 'Fan Cowl'],
      correct: 0,
    },
  },
};

function Machine3DScene({ type, animate, selectedId, onSelect }) {
  const rotorRef = useRef();
  const ramRef = useRef();
  const tableRef = useRef();

  useFrame((_, delta) => {
    if (!animate) return;
    if (rotorRef.current) rotorRef.current.rotation.x += delta * 3.5;
    if (ramRef.current) {
      ramRef.current.position.y = Math.sin(Date.now() * 0.0025) * 0.45 + 0.2;
    }
    if (tableRef.current) {
      tableRef.current.position.x = Math.sin(Date.now() * 0.0018) * 0.7;
    }
  });

  const highlight = (id, base) => (selectedId === id ? '#E3B341' : base);

  if (type === 'motor') {
    return (
      <group>
        {/* Stator housing */}
        <mesh onClick={() => onSelect('stator')} position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.0, 1.0, 2.0, 24]} />
          <meshStandardMaterial color={highlight('stator', '#123F36')} metalness={0.4} roughness={0.4} />
        </mesh>
        {/* Terminal Box */}
        <mesh onClick={() => onSelect('terminal')} position={[0, 1.15, 0]}>
          <boxGeometry args={[0.65, 0.4, 0.65]} />
          <meshStandardMaterial color={highlight('terminal', '#1F2937')} />
        </mesh>
        {/* Rotor + Shaft */}
        <group ref={rotorRef}>
          <mesh onClick={() => onSelect('rotor')} position={[1.45, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 1.1, 16]} />
            <meshStandardMaterial color={highlight('rotor', '#CBD5E1')} metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Cooling Fan */}
          <mesh onClick={() => onSelect('fan')} position={[-1.25, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.85, 0.85, 0.2, 12]} />
            <meshStandardMaterial color={highlight('fan', '#4B5563')} />
          </mesh>
        </group>
      </group>
    );
  }

  if (type === 'conveyor') {
    return (
      <group>
        {/* Belt */}
        <mesh onClick={() => onSelect('belt')} position={[0, 0.2, 0]}>
          <boxGeometry args={[3.6, 0.25, 1.2]} />
          <meshStandardMaterial color={highlight('belt', '#374151')} />
        </mesh>
        {/* Head Pulley */}
        <mesh onClick={() => onSelect('head')} position={[1.8, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 1.3, 20]} />
          <meshStandardMaterial color={highlight('head', '#123F36')} />
        </mesh>
        {/* Tail Pulley */}
        <mesh onClick={() => onSelect('tail')} position={[-1.8, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 1.3, 20]} />
          <meshStandardMaterial color={highlight('tail', '#E3B341')} />
        </mesh>
        {/* Photo-Eye */}
        <mesh onClick={() => onSelect('sensor')} position={[0.8, 0.65, 0.7]}>
          <boxGeometry args={[0.25, 0.35, 0.2]} />
          <meshStandardMaterial color={highlight('sensor', '#D94B45')} />
        </mesh>
      </group>
    );
  }

  if (type === 'hydraulic' || type === 'pneumatic') {
    const isHyd = type === 'hydraulic';
    return (
      <group>
        <mesh onClick={() => onSelect(isHyd ? 'tank' : 'frl')} position={[-1.3, -0.4, 0]}>
          <boxGeometry args={[1.2, 1.0, 1.0]} />
          <meshStandardMaterial color={highlight(isHyd ? 'tank' : 'frl', '#123F36')} />
        </mesh>
        <mesh onClick={() => onSelect('valve')} position={[0, -0.4, 0]}>
          <boxGeometry args={[0.7, 0.6, 0.7]} />
          <meshStandardMaterial color={highlight('valve', '#E3B341')} />
        </mesh>
        <mesh onClick={() => onSelect('cylinder')} position={[1.3, 0.3, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 1.4, 20]} />
          <meshStandardMaterial color={highlight('cylinder', '#4B5563')} />
        </mesh>
        <mesh ref={ramRef} onClick={() => onSelect(isHyd ? 'cylinder' : 'reed')} position={[1.3, -0.2, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 1.2, 16]} />
          <meshStandardMaterial color={highlight(isHyd ? 'cylinder' : 'reed', '#D94B45')} metalness={0.7} />
        </mesh>
      </group>
    );
  }

  // CNC Machine
  return (
    <group>
      <mesh position={[0, -1.0, 0]}>
        <boxGeometry args={[3.2, 0.4, 2.0]} />
        <meshStandardMaterial color="#1F2937" />
      </mesh>
      <mesh ref={tableRef} onClick={() => onSelect('table')} position={[0, -0.6, 0]}>
        <boxGeometry args={[1.8, 0.25, 1.2]} />
        <meshStandardMaterial color={highlight('table', '#4B5563')} />
      </mesh>
      <mesh onClick={() => onSelect('spindle')} position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.35, 0.25, 1.4, 20]} />
        <meshStandardMaterial color={highlight('spindle', '#123F36')} />
      </mesh>
      <mesh onClick={() => onSelect('atc')} position={[-1.3, 0.7, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.3, 16]} />
        <meshStandardMaterial color={highlight('atc', '#E3B341')} />
      </mesh>
    </group>
  );
}

export default function ExploreMachines() {
  const [activeType, setActiveType] = useState('motor');
  const [selectedCompId, setSelectedCompId] = useState('stator');
  const [animate, setAnimate] = useState(true);
  const [quizAnswer, setQuizAnswer] = useState(null);

  const model = INTERACTIVE_MACHINES[activeType];
  const selectedComp = model.components.find((c) => c.id === selectedCompId) || model.components[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
            <Cpu className="w-6 h-6 text-primary" />
            Interactive 3D Machine Explorer
          </h1>
          <p className="text-sm text-muted mt-1">
            Click 3D components to inspect their function, observe working principles, and test your component knowledge.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.entries(INTERACTIVE_MACHINES).map(([key, val]) => (
            <button
              key={key}
              onClick={() => {
                setActiveType(key);
                setSelectedCompId(val.components[0].id);
                setQuizAnswer(null);
              }}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeType === key
                  ? 'bg-primary text-white'
                  : 'bg-white border border-[#D4DBD3] text-ink hover:border-primary'
              }`}
            >
              {val.name.split(' ')[0]} {val.name.split(' ')[1]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* 3D Canvas */}
        <div className="lg:col-span-2 industrial-card overflow-hidden">
          <div className="p-3 bg-secondary text-white flex items-center justify-between text-xs">
            <span className="font-bold">{model.name} — Interactive 3D Assembly</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAnimate((a) => !a)}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 flex items-center gap-1"
              >
                {animate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {animate ? 'Pause Motion' : 'Animate'}
              </button>
              <span className="hidden sm:flex items-center gap-1 text-white/70 font-mono">
                <RotateCw className="w-3 h-3" /> Drag to orbit
              </span>
            </div>
          </div>

          <div className="h-[380px] bg-gradient-to-b from-[#EDF0EA] to-[#DDE3DA]">
            <Canvas camera={{ position: [3.2, 2.2, 4.2], fov: 45 }}>
              <ambientLight intensity={0.75} />
              <directionalLight position={[5, 8, 5]} intensity={1.1} />
              <Machine3DScene
                type={activeType}
                animate={animate}
                selectedId={selectedCompId}
                onSelect={setSelectedCompId}
              />
              <OrbitControls enablePan={false} />
            </Canvas>
          </div>

          {/* Process Flow Diagram */}
          <div className="p-4 bg-white border-t border-[#E2E6DF]">
            <div className="text-xs font-mono uppercase text-primary font-semibold mb-2">Working Principle Flow</div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {model.processFlow.map((step, i) => (
                <React.Fragment key={step}>
                  <span className="px-3 py-1.5 rounded-lg bg-background border border-[#D4DBD3] font-medium text-ink">
                    {step}
                  </span>
                  {i < model.processFlow.length - 1 && <span className="text-primary font-bold">→</span>}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel: Component Inspector & Mini Quiz */}
        <div className="space-y-4">
          <div className="industrial-card p-5 space-y-3">
            <div className="text-xs font-mono text-primary font-semibold uppercase">Component Inspector</div>
            <div className="flex flex-wrap gap-1.5">
              {model.components.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCompId(c.id)}
                  className={`px-2.5 py-1 rounded text-xs font-medium ${
                    selectedCompId === c.id ? 'bg-accent text-ink font-semibold' : 'bg-background text-muted'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
            <div className="p-3.5 rounded-xl bg-background border border-[#E6EBE4] space-y-1">
              <div className="font-bold text-ink">{selectedComp.name}</div>
              <p className="text-xs text-muted leading-relaxed">{selectedComp.role}</p>
            </div>
            <Link to={`/knowledge-bank/${model.slug}`} className="btn-primary w-full text-xs">
              Open Full Knowledge Bank Page
            </Link>
          </div>

          <div className="industrial-card p-5 space-y-3">
            <div className="font-bold text-ink text-sm flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-primary" /> Component Identification Check
            </div>
            <p className="text-xs text-ink">{model.quiz.question}</p>
            <div className="space-y-2">
              {model.quiz.options.map((opt, idx) => {
                const picked = quizAnswer === idx;
                const correct = idx === model.quiz.correct;
                return (
                  <button
                    key={opt}
                    onClick={() => setQuizAnswer(idx)}
                    className={`w-full text-left p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                      picked
                        ? correct
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'bg-danger/10 border-danger text-danger'
                        : 'bg-background border-[#D4DBD3] hover:border-primary'
                    }`}
                  >
                    <span>{opt}</span>
                    {picked && (correct ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
