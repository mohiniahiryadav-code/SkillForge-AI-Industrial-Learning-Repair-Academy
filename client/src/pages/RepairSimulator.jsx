import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wrench, ShieldAlert, CheckCircle2, XCircle, Lightbulb, RotateCcw, ArrowRight } from 'lucide-react';

const SCENARIOS = [
  {
    id: 'conveyor-stopped',
    title: 'Conveyor Belt Troubleshooting (Belt Not Moving)',
    machine: 'Modular Belt Conveyor System',
    steps: [
      {
        step: 1,
        title: 'Identify the Reported Issue',
        prompt: 'Operator reports: "Line 2 conveyor stopped mid-shift, but the drive motor hums softly." What is your first classification?',
        options: [
          'Electrical or mechanical power-transmission fault preventing belt motion',
          'Normal scheduled lunch break mode',
          'Coolant Brix concentration issue',
        ],
        correct: 0,
        hint: 'Notice both the stopped belt and motor hum.',
        explanation: 'A stopped belt with an energized or humming motor points to a mechanical jam, broken drive chain/key, or tripped safety/overload.',
      },
      {
        step: 2,
        title: 'Understand the Machine Layout',
        prompt: 'Where is torque transferred from the geared motor to the conveyor belt?',
        options: ['Tail Pulley', 'Head (Drive) Pulley', 'Photo-Eye Reflector'],
        correct: 1,
        hint: 'The discharge end houses the drive assembly.',
        explanation: 'The geared motor drives the rubber-lagged Head Pulley at the discharge end, which pulls the belt.',
      },
      {
        step: 3,
        title: 'Review Safety Requirements',
        prompt: 'Before opening the chain guard to inspect the head pulley drive, what is mandatory?',
        options: [
          'Press Pause on the HMI',
          'Apply 6-Step Lockout/Tagout (LOTO) and perform a Try-Test',
          'Ask a coworker to watch the Start button',
        ],
        correct: 1,
        hint: 'Control circuits are never a substitute for energy isolation.',
        explanation: 'Only a personal LOTO padlock on the main disconnect + Try-Test guarantees the conveyor cannot start unexpectedly.',
      },
      {
        step: 4,
        title: 'Select the Suspected Component',
        prompt: 'Under LOTO, you spin the motor fan by hand and notice the gearbox output sprocket turns, but the head pulley shaft stays still. Which component failed?',
        options: ['Photo-eye lens', 'Head-pulley drive key or roller chain', 'Tail take-up bracket'],
        correct: 1,
        hint: 'Torque is leaving the gearbox but not reaching the head pulley.',
        explanation: 'A sheared keyway or broken roller chain disconnects the gearbox from the head pulley.',
      },
      {
        step: 5,
        title: 'Review Diagnostic Possibilities',
        prompt: 'Why might a drive key shear or chain snap in the first place?',
        options: [
          'A jammed carton or seized idler roller caused sudden overload torque',
          'The belt was too clean',
          'The room temperature was 22°C',
        ],
        correct: 0,
        hint: 'Think about mechanical resistance downstream.',
        explanation: 'Always check for seized rollers or jammed product before replacing a sheared key, or the new key will shear again.',
      },
      {
        step: 6,
        title: 'Choose the Correct Diagnostic Procedure',
        prompt: 'How should you verify whether an idler roller is seized?',
        options: [
          'Energize the conveyor and listen closely',
          'Under LOTO, spin each carrier and return roller by hand to check for binding',
          'Spray water on the drive motor',
        ],
        correct: 1,
        hint: 'Manual inspection under LOTO.',
        explanation: 'Spinning rollers by hand while locked out safely reveals seized bearings or wedged debris.',
      },
      {
        step: 7,
        title: 'Review Approved Repair Instructions',
        prompt: 'After clearing the jam and installing a new drive key, what must be done before removing LOTO?',
        options: [
          'Reinstall and bolt the chain guard securely',
          'Leave the guard off so you can watch the chain run',
          'Tighten only one side of the tail take-up',
        ],
        correct: 0,
        hint: 'Never run unguarded rotating machinery.',
        explanation: 'All guards must be bolted in place before LOTO removal and test-run.',
      },
      {
        step: 8,
        title: 'Complete Knowledge Check',
        prompt: 'During the 60-second unloaded test run, the belt drifts slightly left. How do you correct it?',
        options: [
          'Adjust tail take-up screws in small 1/4-turn increments',
          'Push the moving belt with a crowbar',
          'Bypass the pull-cord switch',
        ],
        correct: 0,
        hint: 'Small, controlled adjustments at the tail pulley.',
        explanation: 'Quarter-turn take-up adjustments center belt tracking safely without over-tensioning bearings.',
      },
    ],
  },
  {
    id: 'motor-overheat',
    title: '3-Phase Motor Overheating Diagnostics',
    machine: '3-Phase AC Induction Motor (TEFC 15 kW)',
    steps: [
      {
        step: 1,
        title: 'Identify the Reported Issue',
        prompt: 'Thermal overload relay trips every 15 minutes on Pump Motor P-04. Frame measures 92°C. What does this indicate?',
        options: ['Sustained motor overheating', 'Normal break-in temperature', 'Dead voltmeter battery'],
        correct: 0,
        hint: 'Standard TEFC frames should stay well below 85°C.',
        explanation: '92°C frame temperature with repeated overload trips indicates cooling loss, phase unbalance, or mechanical overload.',
      },
      {
        step: 2,
        title: 'Check Safety & Cool-Down',
        prompt: 'Before removing the NDE fan shroud, what two steps are required?',
        options: [
          'Apply LOTO and allow motor frame to cool below burn threshold',
          'Run motor at 50% speed',
          'Spray cold water onto hot stator housing',
        ],
        correct: 0,
        hint: 'Thermal shock can crack cast iron; LOTO prevents startup.',
        explanation: 'Always lock out power and let the motor cool safely before servicing.',
      },
      {
        step: 3,
        title: 'Inspect Cooling Path',
        prompt: 'You find thick cardboard dust blocking the fan intake screen and cooling fins. What is the fix?',
        options: [
          'Brush fins clean and verify fan blades are intact',
          'Remove the fan permanently',
          'Increase overload relay dial by 50%',
        ],
        correct: 0,
        hint: 'Never defeat thermal overload protection.',
        explanation: 'Restoring airflow through fins and fan blades fixes thermal dissipation.',
      },
      {
        step: 4,
        title: 'Verify Phase Current Balance',
        prompt: 'After cleaning and restoring power, you clamp L1=24A, L2=24A, L3=25A (Nameplate FLA=28A). What is your conclusion?',
        options: [
          'Phase currents are balanced and below FLA—motor is healthy',
          'Motor is single-phasing',
          'Bearings are seized',
        ],
        correct: 0,
        hint: 'Compare L1/L2/L3 balance and nameplate FLA.',
        explanation: 'Balanced currents below nameplate FLA confirm healthy electrical operation.',
      },
    ],
  },
];

export default function RepairSimulator() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const scenario = SCENARIOS[scenarioIdx];
  const currentStep = scenario.steps[stepIdx];

  function selectScenario(idx) {
    setScenarioIdx(idx);
    setStepIdx(0);
    setSelectedOpt(null);
    setShowHint(false);
    setScore(0);
    setCompleted(false);
  }

  function handleAnswer(optIdx) {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    if (optIdx === currentStep.correct) {
      setScore((s) => s + 1);
    }
  }

  function nextStep() {
    if (stepIdx + 1 < scenario.steps.length) {
      setStepIdx((i) => i + 1);
      setSelectedOpt(null);
      setShowHint(false);
    } else {
      setCompleted(true);
    }
  }

  const pct = Math.round(((stepIdx + (completed ? 1 : 0)) / scenario.steps.length) * 100);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
            <Wrench className="w-6 h-6 text-primary" />
            Step-by-Step Repair Simulator
          </h1>
          <p className="text-sm text-muted mt-1">
            Practice safe industrial fault diagnosis in an interactive guided simulation.
          </p>
        </div>

        <div className="flex gap-2">
          {SCENARIOS.map((sc, i) => (
            <button
              key={sc.id}
              onClick={() => selectScenario(i)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold ${
                scenarioIdx === i ? 'bg-primary text-white' : 'bg-white border border-[#D4DBD3] text-ink'
              }`}
            >
              {sc.title.split('(')[0].trim()}
            </button>
          ))}
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-accent/15 border border-accent text-ink text-xs flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-ink" />
        <span>
          <strong>Educational Simulation Notice:</strong> This simulator trains diagnostic decision-making. It is not a
          replacement for site-specific Lockout/Tagout procedures, OEM manuals, or supervised practical training.
        </span>
      </div>

      {completed ? (
        <div className="industrial-card p-8 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
          <h2 className="text-2xl font-bold text-ink">Simulation Complete!</h2>
          <p className="text-sm text-muted">
            You answered <strong>{score}</strong> of <strong>{scenario.steps.length}</strong> steps correctly on{' '}
            <strong>{scenario.title}</strong>.
          </p>
          <button onClick={() => selectScenario(scenarioIdx)} className="btn-primary">
            <RotateCcw className="w-4 h-4" /> Restart Simulation
          </button>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${scenario.id}-${stepIdx}`}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.22 }}
            className="industrial-card p-6 space-y-5"
          >
          {/* Progress */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono text-muted">
              <span>{scenario.machine}</span>
              <span>
                Step {currentStep.step} of {scenario.steps.length} ({pct}%)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#E6EBE4] overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <div>
            <span className="badge-pill bg-primary/10 text-primary font-mono mb-2">
              STEP {currentStep.step}: {currentStep.title.toUpperCase()}
            </span>
            <h2 className="text-lg font-bold text-ink">{currentStep.prompt}</h2>
          </div>

          <div className="space-y-2.5">
            {currentStep.options.map((opt, idx) => {
              const isPicked = selectedOpt === idx;
              const isCorrect = idx === currentStep.correct;
              let style = 'bg-background border-[#D4DBD3] hover:border-primary text-ink';
              if (selectedOpt !== null) {
                if (isCorrect) style = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-medium';
                else if (isPicked) style = 'bg-danger/10 border-danger text-danger';
                else style = 'bg-background border-[#E6EBE4] text-muted opacity-70';
              }
              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  disabled={selectedOpt !== null}
                  className={`w-full text-left p-4 rounded-xl border text-sm flex items-center justify-between transition-all ${style}`}
                >
                  <span>{opt}</span>
                  {selectedOpt !== null && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                  {selectedOpt !== null && isPicked && !isCorrect && <XCircle className="w-5 h-5 text-danger shrink-0" />}
                </button>
              );
            })}
          </div>

          {showHint && (
            <div className="p-3 rounded-lg bg-accent/15 border border-accent text-xs text-ink">
              <strong>Hint:</strong> {currentStep.hint}
            </div>
          )}

          {selectedOpt !== null && (
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-sm text-ink space-y-2">
              <div className="font-bold text-primary">
                {selectedOpt === currentStep.correct ? 'Correct Decision!' : 'Review Explanation:'}
              </div>
              <p className="text-xs leading-relaxed">{currentStep.explanation}</p>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="btn-outline text-xs py-2"
            >
              <Lightbulb className="w-4 h-4 text-accent" /> {showHint ? 'Hide Hint' : 'Show Hint'}
            </button>

            {selectedOpt !== null && (
              <button onClick={nextStep} className="btn-primary text-xs py-2.5">
                {stepIdx + 1 < scenario.steps.length ? 'Next Step' : 'Finish Simulation'}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
