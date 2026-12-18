const machinesSeed = [
  {
    name: '3-Phase AC Induction Motor (TEFC 15 kW)',
    slug: '3-phase-ac-induction-motor',
    category: 'Motors and Drives',
    description:
      'Totally Enclosed Fan-Cooled (TEFC) squirrel-cage 3-phase induction motor widely used to drive pumps, conveyors, fans, and compressors in manufacturing plants.',
    purposeAndApplications:
      'Converts 3-phase electrical energy into continuous rotational mechanical torque for conveyor drives, centrifugal pumps, industrial blowers, and gearboxes.',
    workingPrinciple:
      'Three-phase AC power applied to the stator windings produces a rotating magnetic field (RMF). The RMF induces current in the squirrel-cage rotor bars, creating a secondary magnetic field that interacts with the stator field to generate torque (Lorentz force) at slightly below synchronous speed (slip).',
    interactiveType: 'motor',
    components: [
      {
        name: 'Stator Winding & Core',
        code: 'MTR-ST-01',
        role: 'Generates the rotating magnetic field when energized by 3-phase AC supply.',
        location: 'Outer stationary laminated iron core inside housing',
        inspectionPoints: ['Insulation resistance (Megger >= 100 MΩ)', 'Phase-to-phase winding balance', 'Discoloration or burnt varnish odor'],
      },
      {
        name: 'Squirrel-Cage Rotor',
        code: 'MTR-RT-02',
        role: 'Carries induced currents that interact with stator flux to produce shaft torque.',
        location: 'Central rotating assembly mounted on the drive shaft',
        inspectionPoints: ['Rotor bar cracks', 'Air gap uniformity', 'Shaft runout check'],
      },
      {
        name: 'Drive-End & Non-Drive-End Ball Bearings',
        code: 'MTR-BR-03',
        role: 'Support the rotor shaft radially and axially with minimal friction.',
        location: 'Front and rear end-bells',
        inspectionPoints: ['Acoustic rumble or clicking', 'Housing temperature (< 80°C)', 'Grease condition and seal integrity'],
      },
      {
        name: 'Cooling Fan & Fan Cowl',
        code: 'MTR-FN-04',
        role: 'Forces ambient air over the finned frame to dissipate heat.',
        location: 'Non-drive end (NDE) behind protective shroud',
        inspectionPoints: ['Broken or missing fan blades', 'Clogged air intake screen', 'Set screw tightness'],
      },
      {
        name: 'Terminal Box & Connection Block',
        code: 'MTR-TB-05',
        role: 'Houses U1/V1/W1/U2/V2/W2 terminals for Star (Y) or Delta (Δ) wiring.',
        location: 'Top or side of stator frame',
        inspectionPoints: ['Loose lug torque', 'Carbon tracking or arc marks', 'Gasket IP55 sealing'],
      },
      {
        name: 'Drive Shaft & Keyway',
        code: 'MTR-SH-06',
        role: 'Transmits mechanical torque to coupling, pulley, or gearbox.',
        location: 'Drive-end protrusion',
        inspectionPoints: ['Keyway wear', 'Coupling alignment', 'Fretting corrosion'],
      },
    ],
    operatingInstructions: [
      'Verify nameplate voltage and frequency match the supply (e.g., 400V / 50Hz, Delta or Star configuration).',
      'Check shaft rotation by hand (when locked out) to confirm free movement without binding.',
      'Ensure fan cowl and coupling guards are securely bolted before energizing.',
      'Start motor and monitor no-load current balance across L1, L2, L3 phases.',
    ],
    maintenanceRequirements: [
      'Monthly: Inspect cooling fins and fan shroud for dust/lint accumulation.',
      'Quarterly: Measure bearing vibration (mm/s RMS) and frame temperature with IR thermometer.',
      'Semi-Annual: Re-grease bearings per nameplate interval using lithium-complex NLGI #2 grease.',
      'Annual: Perform insulation resistance (Megger) test and terminal lug torque verification.',
    ],
    commonFaults: [
      {
        faultCode: 'MTR-F01',
        title: 'Motor Overheating & Thermal Overload Trip',
        symptoms: ['Frame temperature > 85°C', 'Thermal overload relay trips after 10-20 minutes', 'Burning varnish smell'],
        possibleCauses: ['Blocked cooling fan or dirty fins', 'Phase imbalance or single-phasing', 'Mechanical overload or seized driven equipment', 'Failing bearing increasing friction'],
        diagnosticProcedure: [
          'Lock out power and check fan blades and air passages.',
          'Measure line-to-line voltages and phase currents with a clamp meter.',
          'Uncouple motor and spin shaft by hand to isolate mechanical load.',
        ],
        repairProcedure: [
          'Clean cooling fins and replace damaged fan.',
          'Tighten loose terminal lugs or replace corroded contactor.',
          'Replace worn bearings or correct driven load jam.',
        ],
        severity: 'High',
      },
      {
        faultCode: 'MTR-F02',
        title: 'Excessive Bearing Noise & Vibration',
        symptoms: ['High-pitched whining or grinding from end-bells', 'Vibration > 4.5 mm/s', 'Elevated end-bell temperature'],
        possibleCauses: ['Lack of lubrication or over-greasing', 'Shaft misalignment with driven coupling', 'Bearing brinelling or raceway spalling'],
        diagnosticProcedure: [
          'Use a vibration pen or mechanic stethoscope on DE and NDE housings.',
          'Check laser or dial-indicator coupling alignment.',
          'Inspect grease purge for metallic flakes.',
        ],
        repairProcedure: [
          'Perform LOTO, remove end-bells, and pull damaged bearings using a bearing puller.',
          'Induction-heat new bearings to 110°C and press onto shaft.',
          'Re-align motor to driven shaft within 0.05 mm tolerance.',
        ],
        severity: 'High',
      },
      {
        faultCode: 'MTR-F03',
        title: 'Motor Hums But Fails to Start',
        symptoms: ['Loud 50/60Hz hum on start command', 'Shaft does not rotate', 'High locked-rotor current trips breaker'],
        possibleCauses: ['Single-phasing (one blown fuse or open contactor pole)', 'Seized rotor or jammed driven load', 'Open stator winding'],
        diagnosticProcedure: [
          'Check all three supply fuses and contactor pole continuity.',
          'Perform LOTO and verify shaft turns freely.',
          'Measure winding resistance across U-V, V-W, W-U.',
        ],
        repairProcedure: [
          'Replace blown fuse or faulty contactor contact kit.',
          'Clear mechanical jam on driven machine.',
          'Send motor for rewinding if stator phase is open or shorted.',
        ],
        severity: 'Critical',
      },
    ],
    requiredTools: ['Clamp Multimeter', 'Insulation Resistance Tester (Megger)', 'IR Thermometer', 'Bearing Puller Set', 'Torque Wrench', 'Laser Alignment Tool'],
    safetyRequirements: [
      'Apply Lockout/Tagout (LOTO) and verify zero energy with a CAT III/IV voltmeter before opening terminal box.',
      'Wait for motor coast-down and surface cooling before touching housing.',
      'Wear safety glasses, arc-rated gloves when testing live voltage, and steel-toe boots.',
    ],
    relatedManuals: [
      { title: 'IEC 60034 3-Phase Induction Motor Maintenance Guide', version: 'v4.2', summary: 'Standard installation, Megger testing, and bearing lubrication schedules.' },
      { title: 'NEMA MG-1 Troubleshooting Reference', version: 'v2.1', summary: 'Voltage unbalance derating curves and vibration limits.' },
    ],
    faqs: [
      { question: 'Why does over-greasing damage motor bearings?', answer: 'Excess grease creates churning friction inside the bearing cavity, raising temperature and blowing out shaft seals.' },
      { question: 'What is a safe minimum Megger reading for a 400V motor?', answer: 'Generally >= 100 MΩ is healthy; anything below 5 MΩ indicates moisture or insulation breakdown.' },
    ],
    keywords: ['motor', 'induction', 'overheating', 'bearing', 'vibration', 'humming', 'single phasing', 'stator', 'rotor'],
  },
  {
    name: 'Modular Belt Conveyor System',
    slug: 'modular-belt-conveyor-system',
    category: 'Conveyor Systems',
    description:
      'Industrial flat-belt material handling conveyor driven by a geared induction motor with pneumatic/mechanical tensioning and photo-eye zone sensors.',
    purposeAndApplications:
      'Transports packaged goods, machined parts, and bulk cartons reliably between assembly, inspection, and packaging stations.',
    workingPrinciple:
      'A geared drive motor turns the rubber-lagged head pulley. Friction between the head pulley and belt pulls the belt across low-friction idler rollers while the tail pulley and take-up assembly maintain proper belt tension and tracking.',
    interactiveType: 'conveyor',
    components: [
      {
        name: 'Drive Motor & Worm Gearbox',
        code: 'CNV-DR-01',
        role: 'Provides reduced-speed high-torque rotation to the head pulley.',
        location: 'Discharge (head) end of conveyor frame',
        inspectionPoints: ['Gearbox oil sight-glass level', 'Motor current draw', 'Chain/coupling guard security'],
      },
      {
        name: 'Head (Drive) Pulley',
        code: 'CNV-HP-02',
        role: 'Transfers rotational torque to the conveyor belt via lagged surface.',
        location: 'Discharge end',
        inspectionPoints: ['Rubber lagging wear', 'Pillow-block bearing play', 'Keyway integrity'],
      },
      {
        name: 'Tail Pulley & Take-Up Tensioner',
        code: 'CNV-TP-03',
        role: 'Redirects return belt and maintains tension to prevent slippage.',
        location: 'Infeed (tail) end',
        inspectionPoints: ['Equal left/right take-up screw extension', 'Debris buildup on pulley face'],
      },
      {
        name: 'Carrier & Return Idler Rollers',
        code: 'CNV-RL-04',
        role: 'Support loaded belt weight and guide the return strand.',
        location: 'Spaced along conveyor bed',
        inspectionPoints: ['Seized rollers causing flat spots', 'Roller bearing noise', 'Squareness to frame'],
      },
      {
        name: 'Conveyor Belt & Mechanical Splice',
        code: 'CNV-BL-05',
        role: 'Carries product from infeed to discharge.',
        location: 'Continuous loop around pulleys',
        inspectionPoints: ['Edge fraying', 'Alligator/lacing splice pin wear', 'Tracking center alignment'],
      },
      {
        name: 'Emergency Pull-Cord & Photo-Eye Sensors',
        code: 'CNV-SF-06',
        role: 'Immediate E-stop actuation and product jam detection.',
        location: 'Side rails along operator walkway',
        inspectionPoints: ['Pull-cord switch reset test', 'Photo-eye reflector cleanliness'],
      },
    ],
    operatingInstructions: [
      'Walk the conveyor length to confirm no tools, loose cartons, or personnel are near pinch points.',
      'Verify emergency pull-cord switches are reset and status indicator is green.',
      'Start conveyor unloaded and observe belt tracking for 30 seconds before feeding product.',
    ],
    maintenanceRequirements: [
      'Daily: Clear debris from tail pulley and photo-eye reflectors.',
      'Weekly: Check belt tracking and inspect mechanical splice pins.',
      'Monthly: Lubricate pillow-block bearings and verify gearbox oil level.',
    ],
    commonFaults: [
      {
        faultCode: 'CNV-F01',
        title: 'Conveyor Belt Is Not Moving',
        symptoms: ['Belt remains stationary when Start is pressed', 'Motor may run while belt stays still, or nothing energizes'],
        possibleCauses: [
          'Emergency stop or pull-cord switch tripped',
          'Thermal overload or VFD fault active',
          'Broken drive chain / sheared gearbox key',
          'Severe belt slippage due to loose take-up tensioner or jammed roller',
        ],
        diagnosticProcedure: [
          'Check HMI/panel for E-stop, pull-cord, or VFD fault codes.',
          'Observe if drive motor and head pulley rotate while the belt stays still.',
          'Perform LOTO and inspect drive chain, coupling, and under-belt jams.',
        ],
        repairProcedure: [
          'Reset tripped safety switch only after clearing hazard.',
          'Replace sheared drive key or broken roller chain.',
          'Adjust tail take-up screws evenly to restore belt tension.',
        ],
        severity: 'Critical',
      },
      {
        faultCode: 'CNV-F02',
        title: 'Belt Tracking Off-Center (Rubbing Frame)',
        symptoms: ['Belt drifts to one side', 'Frayed belt edges', 'Squealing rubber sound'],
        possibleCauses: ['Uneven tail pulley tension', 'Material buildup on snub roller', 'Crooked belt splice'],
        diagnosticProcedure: [
          'Measure take-up screw thread lengths on both sides.',
          'Inspect rollers for stuck product or adhesive buildup.',
        ],
        repairProcedure: [
          'Clean pulley faces under LOTO.',
          'Adjust tail pulley on the side the belt is drifting toward (tighten slightly in 1/4-turn increments while running safely).',
        ],
        severity: 'Medium',
      },
    ],
    requiredTools: ['Open-End Wrench Set', 'Belt Tension Gauge', 'Multimeter', 'Grease Gun', 'Tape Measure'],
    safetyRequirements: [
      'Never reach into moving conveyor pinch points or nip rollers.',
      'Always apply LOTO before removing chain guards or adjusting belt splices.',
      'Avoid loose clothing, jewelry, or untied hair near rotating shafts.',
    ],
    relatedManuals: [
      { title: 'CEMA Conveyor Belt Tracking & Maintenance Manual', version: 'v3.0', summary: 'Standard pulley alignment and tensioning procedures.' },
    ],
    faqs: [
      { question: 'Why is the motor spinning but the conveyor belt is not moving?', answer: 'Either the drive chain/coupling has sheared, the head pulley lagging is worn smooth, or belt tension is too loose.' },
    ],
    keywords: ['conveyor', 'belt not moving', 'tracking', 'pulley', 'idler', 'roller', 'pull-cord', 'slippage', 'jam'],
  },
  {
    name: 'Hydraulic Power Pack & Press Cylinder',
    slug: 'hydraulic-power-pack-press',
    category: 'Hydraulic Systems',
    description:
      'High-pressure hydraulic power unit (HPU) with vane/gear pump, directional control valve, and double-acting cylinder for industrial pressing and clamping.',
    purposeAndApplications:
      'Delivers controlled high-force linear actuation for metal forming, stamping presses, injection molding clamping, and heavy lifting.',
    workingPrinciple:
      'An electric motor drives a positive-displacement hydraulic pump that draws ISO VG 46 oil from a reservoir and pushes it through a pressure relief valve and 4/3 directional solenoid valve into a double-acting cylinder, converting fluid pressure into linear force (F = P × A).',
    interactiveType: 'hydraulic',
    components: [
      { name: 'Hydraulic Reservoir & Sight Glass', code: 'HYD-RS-01', role: 'Stores hydraulic fluid, dissipates heat, and allows air separation.', location: 'Base unit', inspectionPoints: ['Oil level & milky water contamination', 'Oil temp < 60°C'] },
      { name: 'Positive-Displacement Hydraulic Pump', code: 'HYD-PM-02', role: 'Generates fluid flow against system resistance.', location: 'Bell-housed to electric motor', inspectionPoints: ['Cavitation whine', 'Shaft seal leaks'] },
      { name: 'Pressure Relief Valve', code: 'HYD-RV-03', role: 'Limits maximum system pressure to protect hoses and actuators.', location: 'Main manifold block', inspectionPoints: ['Pressure gauge reading vs setpoint', 'Valve chatter'] },
      { name: '4/3 Directional Solenoid Valve', code: 'HYD-DV-04', role: 'Routes pressurized oil to extend, retract, or hold the cylinder.', location: 'Top of manifold', inspectionPoints: ['Solenoid coil LED', 'Manual override pin', 'Spool sticking'] },
      { name: 'Double-Acting Hydraulic Cylinder', code: 'HYD-CY-05', role: 'Converts hydraulic pressure into linear pressing force.', location: 'Press frame', inspectionPoints: ['Rod scoring', 'Wiper seal weeping', 'Drift under load'] },
    ],
    operatingInstructions: [
      'Check reservoir oil level and temperature before starting pump.',
      'Verify pressure gauge reads 0 bar before energizing.',
      'Cycle cylinder at low pressure to bleed trapped air after maintenance.',
    ],
    maintenanceRequirements: [
      'Daily: Check sight glass level and inspect hoses for abrasion or weeping.',
      'Quarterly: Replace return-line 10-micron filter element.',
      'Annual: Perform oil cleanliness & moisture lab analysis.',
    ],
    commonFaults: [
      {
        faultCode: 'HYD-F01',
        title: 'Low System Pressure & Slow Cylinder Speed',
        symptoms: ['Cylinder stalls under load', 'Pressure gauge below normal', 'Pump cavitation noise'],
        possibleCauses: ['Low oil level', 'Clogged suction strainer', 'Stuck-open pressure relief valve', 'Internal cylinder piston seal bypass'],
        diagnosticProcedure: [
          'Check reservoir level and suction strainer vacuum.',
          'Listen for fluid bypassing at relief valve.',
          'Check cylinder temperature for internal bypass heat.',
        ],
        repairProcedure: [
          'Depressurize system completely (0 bar) and lock out pump.',
          'Clean/replace clogged filter and top up ISO VG 46 oil.',
          'Rebuild cylinder piston seals or clean relief valve seat.',
        ],
        severity: 'High',
      },
      {
        faultCode: 'HYD-F02',
        title: 'Hydraulic Oil Overheating (> 65°C)',
        symptoms: ['Hot reservoir tank', 'Sluggish valve response', 'Burnt oil odor'],
        possibleCauses: ['Dirty oil cooler fins', 'Relief valve continuously dumping', 'Wrong oil viscosity'],
        diagnosticProcedure: ['Check cooler fan operation and measure return line temp.', 'Verify relief valve setting is above normal working pressure.'],
        repairProcedure: ['Clean heat exchanger fins and recalibrate relief valve.'],
        severity: 'Medium',
      },
    ],
    requiredTools: ['Calibrated Pressure Gauge Kit', 'Hex Key Set', 'IR Thermometer', 'Drip Pan & Spill Kit'],
    safetyRequirements: [
      'NEVER check for hydraulic leaks with bare hands—pinhole high-pressure fluid injection is a medical emergency.',
      'Always relieve accumulator and line pressure to 0 bar and mechanically block raised press rams before servicing.',
    ],
    relatedManuals: [{ title: 'ISO 4413 Hydraulic Fluid Power Safety Standard', version: 'v2.4', summary: 'Depressurization and hose inspection guidelines.' }],
    faqs: [{ question: 'Why does hydraulic fluid look milky?', answer: 'Milky or cloudy oil indicates water contamination, which causes pump cavitation and corrosion.' }],
    keywords: ['hydraulic', 'cylinder', 'pressure', 'pump', 'oil leak', 'solenoid valve', 'cavitation'],
  },
  {
    name: 'Compressed Air Pneumatic Actuation Station',
    slug: 'pneumatic-actuation-station',
    category: 'Pneumatic Systems',
    description:
      'Industrial compressed-air preparation (FRL) and 5/2 solenoid-actuated double-acting pneumatic cylinder station used for pick-and-place and sorting.',
    purposeAndApplications:
      'Provides fast, clean linear motion for diverter gates, clamping jigs, packaging pushers, and automated assembly.',
    workingPrinciple:
      'Plant compressed air (6–8 bar) passes through a Filter-Regulator-Lubricator (FRL) unit into a 5/2-way solenoid valve. Energizing the coil shifts the spool, directing air to one cylinder port while exhausting the opposite chamber.',
    interactiveType: 'pneumatic',
    components: [
      { name: 'FRL Unit (Filter, Regulator, Lubricator)', code: 'PNU-FRL-01', role: 'Removes moisture/particulates and regulates air pressure (typically 6 bar).', location: 'Machine air supply inlet', inspectionPoints: ['Water bowl drain', 'Regulator gauge stability', 'Filter ΔP'] },
      { name: 'Lockout Dump Valve', code: 'PNU-LV-02', role: 'Isolates supply air and exhausts downstream trapped pressure.', location: 'Upstream of FRL', inspectionPoints: ['Smooth slide action', 'Padlock hole integrity'] },
      { name: '5/2-Way Solenoid Valve & Mufflers', code: 'PNU-SV-03', role: 'Controls cylinder extend/retract direction.', location: 'Valve manifold', inspectionPoints: ['Exhaust muffler clogging', 'Coil resistance', 'Air leaks'] },
      { name: 'Flow Control (Throttle) Valves', code: 'PNU-FC-04', role: 'Meter-out speed control to prevent cylinder slamming.', location: 'Cylinder air ports', inspectionPoints: ['Locknut tightness', 'Consistent cycle time'] },
      { name: 'Pneumatic Cylinder & Reed Switches', code: 'PNU-CY-05', role: 'Executes linear stroke and signals PLC end-of-stroke.', location: 'Actuator bracket', inspectionPoints: ['Reed switch LED triggers', 'Rod seal air hiss'] },
    ],
    operatingInstructions: [
      'Open lockout dump valve slowly (soft-start) to avoid sudden cylinder slam.',
      'Confirm FRL regulator is set to 6.0 bar (87 PSI).',
    ],
    maintenanceRequirements: [
      'Daily: Drain FRL moisture bowl if auto-drain is not installed.',
      'Monthly: Check push-to-connect fittings for audible air leaks using soapy water.',
    ],
    commonFaults: [
      {
        faultCode: 'PNU-F01',
        title: 'Cylinder Fails to Extend or Moves Jerky',
        symptoms: ['Slow or stuttering stroke', 'Air hissing from exhaust muffler'],
        possibleCauses: ['Regulated pressure too low', 'Clogged exhaust muffler', 'Water in air line causing sticky spool', 'Worn piston seal'],
        diagnosticProcedure: ['Check FRL gauge during actuation for pressure drop.', 'Remove exhaust muffler briefly to test backpressure.'],
        repairProcedure: ['Drain FRL water trap, replace muffler, and rebuild/replace solenoid valve or cylinder seals.'],
        severity: 'Medium',
      },
      {
        faultCode: 'PNU-F02',
        title: 'Continuous Air Leak at Solenoid Exhaust',
        symptoms: ['Constant hissing from valve exhaust port', 'Plant air compressor cycling frequently'],
        possibleCauses: ['Damaged cylinder piston seal bypassing air', 'Worn solenoid valve spool O-ring'],
        diagnosticProcedure: ['Disconnect one cylinder port tube under controlled test to see if air blows back from piston bypass.'],
        repairProcedure: ['Replace cylinder piston seal kit or swap 5/2 solenoid valve.'],
        severity: 'Low',
      },
    ],
    requiredTools: ['Soapy Water Leak Spray', 'Tube Cutter', 'Multimeter', 'Metric Hex Keys'],
    safetyRequirements: [
      'Always close and padlock the pneumatic lockout dump valve and verify 0 bar on gauge before disconnecting tubing.',
      'Wear safety glasses; whipping air hoses can cause severe injury.',
    ],
    relatedManuals: [{ title: 'Pneumatic FRL & Actuator Maintenance Handbook', version: 'v1.8', summary: 'Air quality classes and cylinder cushioning adjustment.' }],
    faqs: [{ question: 'Why should speed control use meter-out instead of meter-in?', answer: 'Meter-out restricts exhaust air, providing smooth backpressure that prevents jerky stick-slip motion.' }],
    keywords: ['pneumatic', 'air cylinder', 'frl', 'solenoid', 'air leak', 'regulator', 'reed switch'],
  },
  {
    name: '3-Axis CNC Vertical Machining Center',
    slug: '3-axis-cnc-vmc',
    category: 'CNC Machines',
    description:
      'Computer Numerical Control (CNC) vertical milling center with high-speed spindle, ball-screw X/Y/Z axes, servo drives, and automatic tool changer (ATC).',
    purposeAndApplications:
      'Performs high-precision automated milling, drilling, tapping, and contouring on aluminum, steel, and engineering plastics.',
    workingPrinciple:
      'G-code programs are interpreted by the CNC controller, which sends coordinated position commands to X, Y, and Z servo motors coupled to precision ball screws while a VFD-driven spindle rotates the cutting tool.',
    interactiveType: 'cnc',
    components: [
      { name: 'High-Speed Spindle & Drawbar', code: 'CNC-SP-01', role: 'Rotates cutting toolholder at 1,000–12,000 RPM with high rigidity.', location: 'Z-axis head casting', inspectionPoints: ['Spindle taper cleanliness', 'Bearing runout < 0.005 mm', 'Chiller temp'] },
      { name: 'X/Y/Z Ball Screws & Linear Guides', code: 'CNC-BS-02', role: 'Convert servo rotation into backlash-free linear table motion.', location: 'Under way covers', inspectionPoints: ['Auto-lube oil flow', 'Backlash check', 'Way cover wiper condition'] },
      { name: 'AC Servo Motors & Encoders', code: 'CNC-SV-03', role: 'Provide closed-loop precision axis positioning.', location: 'End of each ball screw', inspectionPoints: ['Following error alarm', 'Encoder cable shielding'] },
      { name: 'Automatic Tool Changer (ATC) Carousel', code: 'CNC-ATC-04', role: 'Swaps toolholders automatically per M06 command.', location: 'Side of spindle column', inspectionPoints: ['Gripper finger wear', 'Pocket alignment', 'Air pressure >= 6 bar'] },
      { name: 'Flood Coolant & Filtration System', code: 'CNC-CL-05', role: 'Cools cutting zone and flushes chips.', location: 'Rear sump tank', inspectionPoints: ['Coolant Brix concentration (6-8%)', 'Chip auger jam'] },
    ],
    operatingInstructions: [
      'Home all axes (G28 / Reference Return) at startup.',
      'Verify tool offsets and work coordinate (G54) before running Auto mode.',
      'Run first part in Single Block mode with feed override at 25%.',
    ],
    maintenanceRequirements: [
      'Daily: Clean spindle taper, check auto-lube reservoir, and verify coolant concentration.',
      'Monthly: Inspect way covers and clean electrical cabinet filters.',
    ],
    commonFaults: [
      {
        faultCode: 'CNC-F01',
        title: 'Z-Axis Servo Following Error Alarm',
        symptoms: ['Machine estops during rapid Z move', 'Controller displays SV0411 / Following Error'],
        possibleCauses: ['Dry ball screw / failed auto-lube pump', 'Swarf jammed under Z way cover', 'Loose servo coupling'],
        diagnosticProcedure: ['Check auto-lube pressure gauge and oil lines.', 'Inspect Z-axis way covers for chip binding.'],
        repairProcedure: ['Clear chip jam, bleed/repair lubrication distributor, and inspect servo motor brake.'],
        severity: 'High',
      },
      {
        faultCode: 'CNC-F02',
        title: 'ATC Tool Change Hang / Orientation Fault',
        symptoms: ['Spindle fails to orient or tool arm stalls mid-swap'],
        possibleCauses: ['Low compressed air (< 5.5 bar)', 'Dirty spindle orientation proximity sensor', 'Overweight tool'],
        diagnosticProcedure: ['Verify incoming air pressure.', 'Check spindle orientation sensor LED in diagnostics.'],
        repairProcedure: ['Restore air pressure, clean sensor face, and recover ATC arm via manual step mode.'],
        severity: 'High',
      },
    ],
    requiredTools: ['Dial Test Indicator (0.001 mm)', 'Refractometer (Coolant)', 'Spindle Taper Wiper', 'Torque Wrench'],
    safetyRequirements: [
      'Never bypass enclosure door interlocks.',
      'Verify toolholder pull-stud tightness before loading into ATC.',
    ],
    relatedManuals: [{ title: 'CNC VMC Operator & Maintenance Manual', version: 'v5.1', summary: 'Axis homing, backlash compensation, and ATC recovery.' }],
    faqs: [{ question: 'Why is coolant concentration important?', answer: 'Too low causes rust and bacterial growth; too high causes foaming and operator skin irritation.' }],
    keywords: ['cnc', 'spindle', 'ball screw', 'servo', 'atc', 'tool changer', 'following error', 'coolant'],
  },
  {
    name: 'Industrial MCC & VFD Control Panel',
    slug: 'industrial-mcc-vfd-panel',
    category: 'Electrical Systems',
    description:
      'Motor Control Center (MCC) cabinet housing main disconnect, 3-phase Variable Frequency Drive (VFD), contactors, thermal overloads, and 24VDC PLC power supply.',
    purposeAndApplications:
      'Controls motor speed, soft-starts heavy loads, provides short-circuit and overload protection, and integrates safety relays.',
    workingPrinciple:
      'The VFD rectifies 3-phase AC to DC bus voltage, filters it via DC capacitors, and uses IGBT transistors (PWM) to synthesize variable-frequency, variable-voltage AC output for precise motor speed control.',
    interactiveType: 'general',
    components: [
      { name: 'Main Rotary Disconnect & Fuses', code: 'ELC-DS-01', role: 'Isolates incoming 400V/480V 3-phase power for safe servicing.', location: 'Top right of panel', inspectionPoints: ['Interlock handle alignment', 'Fuse continuity'] },
      { name: 'Variable Frequency Drive (VFD)', code: 'ELC-VFD-02', role: 'Controls motor RPM, acceleration ramp, and torque.', location: 'Center DIN/backplate', inspectionPoints: ['Heatsink fan', 'DC bus capacitor age', 'Fault log history'] },
      { name: '3-Pole Contactor & Thermal Overload', code: 'ELC-CT-03', role: 'Switches motor power and trips on sustained overcurrent.', location: 'Lower rail', inspectionPoints: ['Pitted contacts', 'Coil chatter', 'FLA dial setting'] },
      { name: '24VDC Power Supply & Safety Relay', code: 'ELC-PS-04', role: 'Powers PLC I/O and dual-channel E-stop circuit.', location: 'Top control rail', inspectionPoints: ['24.0V output tolerance', 'E-stop channel LEDs'] },
    ],
    operatingInstructions: [
      'Keep cabinet doors closed and latched during operation to maintain IP54 rating and arc-flash boundary.',
      'Check VFD keypad for warnings before pressing Start.',
    ],
    maintenanceRequirements: [
      'Quarterly: Clean cabinet intake filters and vacuum dust (ESD-safe).',
      'Annual: Perform thermographic (IR) scan of busbars and lugs under load.',
    ],
    commonFaults: [
      {
        faultCode: 'ELC-F01',
        title: 'VFD Overcurrent (OC) or Overvoltage (OV) Trip',
        symptoms: ['VFD stops motor and flashes OC1/OV2 fault'],
        possibleCauses: ['Acceleration/deceleration ramp too fast for high inertia load', 'Shorted motor cable', 'Missing braking resistor'],
        diagnosticProcedure: ['Read last 3 fault codes and output current at trip.', 'Megger test motor leads disconnected from VFD.'],
        repairProcedure: ['Increase accel/decel time parameters or add dynamic braking resistor; replace shorted cable.'],
        severity: 'High',
      },
      {
        faultCode: 'ELC-F02',
        title: 'Contactor Chatter & Burned Coil',
        symptoms: ['Loud buzzing/chattering from MCC cabinet', 'Motor starter drops out intermittently'],
        possibleCauses: ['Low 24VDC/110VAC control voltage', 'Dust or rust on contactor armature pole face', 'Loose control wire'],
        diagnosticProcedure: ['Measure coil voltage while energized.', 'Perform LOTO and inspect pole faces.'],
        repairProcedure: ['Tighten control terminals, clean or replace contactor assembly.'],
        severity: 'Medium',
      },
    ],
    requiredTools: ['True-RMS Multimeter (CAT IV)', 'Insulated Screwdriver Set', 'IR Thermal Camera', 'LOTO Kit'],
    safetyRequirements: [
      'WAIT at least 5–10 minutes after disconnecting VFD power for DC bus capacitors to discharge; verify < 50V before touching terminals.',
      'Never perform live electrical troubleshooting without arc-flash PPE and qualified authorization.',
    ],
    relatedManuals: [{ title: 'NFPA 70E Electrical Safety & VFD Commissioning Guide', version: 'v3.2', summary: 'LOTO, DC bus discharge verification, and parameter backup.' }],
    faqs: [{ question: 'Why must I wait after turning off a VFD?', answer: 'Internal DC bus capacitors store lethal voltage (560–700 VDC) for several minutes after power-off.' }],
    keywords: ['vfd', 'mcc', 'electrical', 'contactor', 'overload', 'overcurrent', 'plc', '24vdc', 'panel'],
  },
  {
    name: 'Helical Gearbox & Chain Drive Transmission',
    slug: 'helical-gearbox-chain-drive',
    category: 'Mechanical Systems',
    description:
      'Heavy-duty inline helical gear reducer coupled to a roller-chain and sprocket final drive for high-torque industrial machinery.',
    purposeAndApplications:
      'Reduces motor RPM while multiplying torque for mixers, conveyors, crushers, and rotary feeders.',
    workingPrinciple:
      'Angled helical gear teeth engage gradually inside an oil-bath housing for quiet, efficient speed reduction, transferring output torque via keyed sprockets and ANSI roller chain.',
    interactiveType: 'general',
    components: [
      { name: 'Helical Gear Set & Housing', code: 'MEC-GB-01', role: 'Multiplies torque and reduces speed.', location: 'Cast iron housing', inspectionPoints: ['Gear backlash', 'Breather vent clog'] },
      { name: 'Input/Output Oil Seals', code: 'MEC-SL-02', role: 'Retain ISO VG 220 gear oil and exclude dust.', location: 'Shaft exits', inspectionPoints: ['Oil weeping', 'Lip wear'] },
      { name: 'Roller Chain & Sprockets', code: 'MEC-CH-03', role: 'Transmits torque from gearbox to driven shaft.', location: 'Inside chain guard', inspectionPoints: ['Chain elongation (< 2%)', 'Sprocket hook wear', 'Slack tension'] },
      { name: 'Flexible Jaw Coupling', code: 'MEC-CP-04', role: 'Connects motor to gearbox while absorbing minor misalignment.', location: 'Between motor and gearbox', inspectionPoints: ['Elastomer spider cracking', 'Angular alignment'] },
    ],
    operatingInstructions: ['Verify chain guard is bolted before startup.', 'Listen for rhythmic chain slap or gear whine.'],
    maintenanceRequirements: ['Monthly: Lubricate roller chain and check oil level.', 'Annual: Drain and replace gear oil.'],
    commonFaults: [
      {
        faultCode: 'MEC-F01',
        title: 'Chain Jumping Teeth & Metallic Clanking',
        symptoms: ['Loud snapping sound under load', 'Visible chain whip'],
        possibleCauses: ['Chain stretched beyond wear limit', 'Worn hooked sprocket teeth', 'Misaligned sprockets'],
        diagnosticProcedure: ['Measure chain pitch elongation over 12 links.', 'Check sprocket co-planarity with straightedge.'],
        repairProcedure: ['Replace chain and worn sprockets as a matched set; align with straightedge.'],
        severity: 'Medium',
      },
      {
        faultCode: 'MEC-F02',
        title: 'Gearbox Oil Leaking at Output Shaft Seal',
        symptoms: ['Oil puddle under gearbox', 'Low sight-glass level'],
        possibleCauses: ['Clogged gearbox breather vent building internal pressure', 'Worn lip seal or grooved shaft'],
        diagnosticProcedure: ['Inspect breather vent for paint/dirt clog.', 'Check shaft surface for seal groove.'],
        repairProcedure: ['Clean/replace breather vent, install new shaft seal (or Speedi-Sleeve if grooved), refill ISO VG 220 oil.'],
        severity: 'Medium',
      },
    ],
    requiredTools: ['Straightedge', 'Chain Breaker', 'Feeler Gauges', 'Torque Wrench'],
    safetyRequirements: ['Apply LOTO before removing chain guards. Keep hands clear of sprocket nip points.'],
    relatedManuals: [{ title: 'Industrial Power Transmission Maintenance Manual', version: 'v2.0', summary: 'Chain elongation limits and gearbox oil selection.' }],
    faqs: [{ question: 'Should I put a new chain on worn sprockets?', answer: 'No—worn hooked sprockets will rapidly stretch and destroy a new chain.' }],
    keywords: ['gearbox', 'chain', 'sprocket', 'coupling', 'mechanical', 'oil seal', 'alignment'],
  },
  {
    name: '6-Axis Articulated Industrial Robot Arm',
    slug: '6-axis-industrial-robot-arm',
    category: 'Industrial Robotics',
    description:
      'Six-degree-of-freedom articulated robot arm with harmonic drives, absolute encoders, and end-of-arm tooling (EOAT) for palletizing and machine tending.',
    purposeAndApplications:
      'Automates repetitive high-precision welding, pick-and-place, CNC loading, and palletizing in hazardous or high-speed cells.',
    workingPrinciple:
      'Six brushless AC servo motors with zero-backlash harmonic/cycloidal reducers coordinate via inverse kinematics in the robot controller to position the Tool Center Point (TCP) in 3D space.',
    interactiveType: 'general',
    components: [
      { name: 'J1–J6 Harmonic Drive Reducers', code: 'ROB-HD-01', role: 'Provide zero-backlash torque multiplication at each joint.', location: 'Robot joints 1–6', inspectionPoints: ['Grease analysis', 'Abnormal joint backlash'] },
      { name: 'Absolute Encoder Backup Batteries', code: 'ROB-BT-02', role: 'Retain joint mastering/zero-position when main power is off.', location: 'Robot base junction box', inspectionPoints: ['Battery voltage > 3.4V', 'Annual replacement date'] },
      { name: 'Teach Pendant & Deadman Switch', code: 'ROB-TP-03', role: 'Allows safe manual jogging at reduced speed (< 250 mm/s).', location: 'Operator cell gate', inspectionPoints: ['3-position deadman switch test', 'E-stop button'] },
      { name: 'End-of-Arm Tooling (Pneumatic Gripper)', code: 'ROB-EOAT-04', role: 'Grips workpieces securely during transfer.', location: 'J6 wrist flange', inspectionPoints: ['Gripper finger pad wear', 'Part-present sensor'] },
    ],
    operatingInstructions: ['Always carry the Teach Pendant when entering the safeguarded cell in T1 (Teach) mode.', 'Verify safety fence interlocks before switching to Auto.'],
    maintenanceRequirements: ['Monthly: Inspect dress-pack cables for chafing.', 'Annual: Replace encoder backup batteries WITH POWER ON to avoid losing mastering.'],
    commonFaults: [
      {
        faultCode: 'ROB-F01',
        title: 'Encoder Mastering Lost (BZAL / SRVO-062)',
        symptoms: ['Robot refuses to run in Auto', 'Controller prompts for zero-position mastering'],
        possibleCauses: ['Dead encoder backup battery', 'Disconnected encoder harness'],
        diagnosticProcedure: ['Check battery voltage and harness connectors inside robot base.'],
        repairProcedure: ['Replace battery with controller powered on, then perform zero-position mastering using witness marks.'],
        severity: 'High',
      },
    ],
    requiredTools: ['Teach Pendant', 'Multimeter', 'Torque Wrench', 'ESD Strap'],
    safetyRequirements: ['Never enter a robot cell in Auto mode. Use T1 (< 250 mm/s) with 3-position enabling switch.'],
    relatedManuals: [{ title: 'ISO 10218 Industrial Robot Cell Safety & Mastering Guide', version: 'v3.1', summary: 'Cell safeguarding and encoder battery replacement.' }],
    faqs: [{ question: 'Why must robot encoder batteries be changed with power ON?', answer: 'Turning off power while unplugging the battery loses the multi-turn encoder counts, requiring full axis re-mastering.' }],
    keywords: ['robot', '6-axis', 'encoder', 'battery', 'mastering', 'teach pendant', 'gripper', 'servo'],
  },
  {
    name: 'Industrial Packaging & Heat-Sealing Line',
    slug: 'packaging-heat-sealing-line',
    category: 'Manufacturing Equipment',
    description:
      'Automated pouch/carton sealing machine with PID-controlled heated jaws, SSR relays, and rotary encoder synchronization.',
    purposeAndApplications:
      'Applies consistent heat and pressure to hermetically seal industrial and consumer product packaging at high throughput.',
    workingPrinciple:
      'A PID temperature controller reads a Type-K thermocouple and pulses a Solid State Relay (SSR) to maintain sealing jaw temperature (±1°C) while a pneumatic actuator closes the jaws for a timed dwell.',
    interactiveType: 'general',
    components: [
      { name: 'PID Temperature Controller', code: 'PKG-PID-01', role: 'Regulates sealing jaw temperature precisely.', location: 'Front operator panel', inspectionPoints: ['PV vs SV stability', 'Auto-tune status'] },
      { name: 'Cartridge Heaters & Type-K Thermocouple', code: 'PKG-HT-02', role: 'Generate heat and measure actual jaw temperature.', location: 'Inside aluminum sealing jaws', inspectionPoints: ['Heater resistance (Ω)', 'Thermocouple polarity'] },
      { name: 'Solid State Relay (SSR)', code: 'PKG-SSR-03', role: 'Switches AC heater load silently at high frequency.', location: 'Control cabinet heatsink', inspectionPoints: ['SSR shorted closed (runaway heat)', 'Heatsink paste'] },
      { name: 'PTFE (Teflon) Non-Stick Tape', code: 'PKG-TF-04', role: 'Prevents melted film from sticking to hot jaws.', location: 'Jaw contact face', inspectionPoints: ['Burn-through or tears', 'Adhesive residue'] },
    ],
    operatingInstructions: ['Allow 10 minutes warm-up until PID stabilizes at setpoint.', 'Inspect PTFE tape before starting production run.'],
    maintenanceRequirements: ['Daily: Wipe jaws with brass brush (never steel) and replace worn PTFE tape.', 'Monthly: Check heater element resistance.'],
    commonFaults: [
      {
        faultCode: 'PKG-F01',
        title: 'Sealing Jaws Overheating / Thermal Runaway',
        symptoms: ['Temperature climbs far above setpoint', 'Film melts and smokes'],
        possibleCauses: ['SSR failed shorted-closed', 'Thermocouple slipped out of jaw bore'],
        diagnosticProcedure: ['Check if PID output LED is off while voltage still reaches heater.', 'Verify thermocouple seating depth.'],
        repairProcedure: ['Lock out power, replace failed SSR with thermal paste, and reseat thermocouple.'],
        severity: 'Critical',
      },
    ],
    requiredTools: ['Multimeter', 'Brass Brush', 'Thermal Paste', 'High-Temp Gloves'],
    safetyRequirements: ['Jaws operate at 150–220°C—wear heat-resistant gloves and allow cool-down before replacing PTFE tape.'],
    relatedManuals: [{ title: 'Heat-Sealing PID & SSR Troubleshooting Guide', version: 'v1.5', summary: 'Thermocouple diagnostics and SSR testing.' }],
    faqs: [{ question: 'Why use a brass brush instead of steel on sealing jaws?', answer: 'Steel scratches the soft aluminum jaw face, ruining seal flatness.' }],
    keywords: ['packaging', 'sealer', 'pid', 'thermocouple', 'ssr', 'heater', 'teflon'],
  },
  {
    name: 'Photoelectric, Inductive & Encoder Sensor Array',
    slug: 'industrial-sensor-automation-array',
    category: 'Sensors and Automation',
    description:
      'Industrial sensing suite comprising 24VDC PNP inductive proximity sensors, retro-reflective photoelectric eyes, and incremental rotary encoders wired to a PLC.',
    purposeAndApplications:
      'Detects part presence, metal end-of-travel limits, conveyor speed, and safety gate status for automated PLC logic.',
    workingPrinciple:
      'Inductive sensors emit an oscillating electromagnetic field to detect ferrous/non-ferrous metals without contact; photoelectric sensors detect interrupted light beams; encoders output A/B quadrature pulses proportional to shaft rotation.',
    interactiveType: 'general',
    components: [
      { name: 'M12 Inductive Proximity Sensor (PNP)', code: 'SNS-IND-01', role: 'Detects metal targets at 2–8 mm range.', location: 'Actuator end-stops', inspectionPoints: ['Amber target LED', 'Sensing gap tolerance'] },
      { name: 'Retro-Reflective Photo-Eye', code: 'SNS-PE-02', role: 'Detects cartons/parts across conveyor width.', location: 'Conveyor side rails', inspectionPoints: ['Reflector alignment', 'Dust on lens'] },
      { name: 'Incremental Rotary Encoder', code: 'SNS-ENC-03', role: 'Measures conveyor/motor speed and position.', location: 'Non-drive shaft end', inspectionPoints: ['Flexible coupler', '24V/5V signal integrity'] },
      { name: 'M12 Field-Wireable Connectors', code: 'SNS-CON-04', role: 'Provide IP67 quick-disconnect wiring to PLC I/O block.', location: 'Sensor pigtail', inspectionPoints: ['Pin corrosion', 'Locking collar tightness'] },
    ],
    operatingInstructions: ['Verify 24VDC supply and brown(+)/blue(-)/black(signal) wiring before powering PLC I/O.'],
    maintenanceRequirements: ['Weekly: Wipe photoelectric lenses and reflectors with microfiber cloth.', 'Monthly: Check inductive sensor mounting bracket tightness.'],
    commonFaults: [
      {
        faultCode: 'SNS-F01',
        title: 'False Triggers or Missed Part Detection',
        symptoms: ['PLC misses parts or jams falsely', 'Photo-eye stability LED flickers'],
        possibleCauses: ['Dusty lens/reflector', 'Target outside sensing distance', 'Broken signal wire inside flexing cable'],
        diagnosticProcedure: ['Check sensor LED vs PLC input LED.', 'Measure 24VDC between Black (Pin 4) and Blue (Pin 3) when triggered.'],
        repairProcedure: ['Clean lens, re-align reflector, or replace damaged M12 cordset.'],
        severity: 'Medium',
      },
      {
        faultCode: 'SNS-F02',
        title: 'Encoder Position Drift / Speed Mismatch',
        symptoms: ['Conveyor cut-length or indexing drifts over time'],
        possibleCauses: ['Slipping encoder shaft coupler', 'Electrical noise on unshielded encoder cable'],
        diagnosticProcedure: ['Inspect coupler set screws.', 'Verify shield drain wire is grounded at one end only.'],
        repairProcedure: ['Tighten/replace encoder coupler and route cable away from 400V VFD motor leads.'],
        severity: 'High',
      },
    ],
    requiredTools: ['Multimeter', 'Microfiber Cloth', 'Feeler Gauge', 'M12 Pinout Chart'],
    safetyRequirements: ['Never use standard proximity sensors as sole personnel safety devices—use safety-rated light curtains or interlocks.'],
    relatedManuals: [{ title: 'Industrial 24VDC Sensor Wiring & Diagnostics', version: 'v2.2', summary: 'PNP vs NPN logic and M12 color codes.' }],
    faqs: [{ question: 'What is the standard M12 3-wire DC color code?', answer: 'Brown = +24VDC, Blue = 0V (Common), Black = Signal Output.' }],
    keywords: ['sensor', 'proximity', 'photo-eye', 'encoder', 'plc', 'pnp', 'm12', 'automation'],
  },
  {
    name: 'Condition Monitoring & Preventive Maintenance Station',
    slug: 'preventive-maintenance-condition-monitoring',
    category: 'Preventive Maintenance',
    description:
      'Predictive and preventive maintenance toolkit combining vibration analysis, ultrasonic grease monitoring, and infrared thermography for rotating machinery.',
    purposeAndApplications:
      'Detects early-stage bearing wear, electrical hot spots, and misalignment weeks before catastrophic machine breakdown.',
    workingPrinciple:
      'Tri-axial accelerometers convert mechanical vibration into velocity (mm/s RMS) and FFT frequency spectra, while IR cameras map thermal anomalies on electrical connections and bearings.',
    interactiveType: 'general',
    components: [
      { name: 'Tri-Axial Vibration Analyzer', code: 'PM-VIB-01', role: 'Measures overall RMS velocity and bearing defect frequencies.', location: 'Portable / Bearing housings', inspectionPoints: ['ISO 10816-3 zone thresholds', 'Magnetic mount cleanliness'] },
      { name: 'Infrared Thermal Imager', code: 'PM-IR-02', role: 'Identifies loose electrical lugs, overloaded fuses, and hot bearings.', location: 'Portable inspection tool', inspectionPoints: ['Emissivity setting (0.95 for painted metal)', 'ΔT comparison across 3 phases'] },
      { name: 'Ultrasonic Grease Gun', code: 'PM-UGS-03', role: 'Listens to bearing friction dB while greasing to prevent over-lubrication.', location: 'Motor/pillow-block grease zerks', inspectionPoints: ['dB drop confirmation', 'Zerk fitting cleanliness'] },
      { name: 'Lube & PM Checklist Tagging System', code: 'PM-TAG-04', role: 'Tracks scheduled PM intervals on every asset.', location: 'Machine control panel', inspectionPoints: ['Last PM date', 'Technician sign-off'] },
    ],
    operatingInstructions: ['Always measure vibration at the exact same marked spot on the bearing housing for trend accuracy.'],
    maintenanceRequirements: ['Annual: Calibrate vibration sensor and IR camera against reference standard.'],
    commonFaults: [
      {
        faultCode: 'PM-F01',
        title: 'Phase-to-Phase Thermal Anomaly (> 15°C ΔT)',
        symptoms: ['One terminal lug or fuse clip glows significantly hotter on IR scan'],
        possibleCauses: ['Loose lug torque', 'Oxidized contact surface', 'Undersized conductor'],
        diagnosticProcedure: ['Document ΔT with IR photo and measure phase current balance.'],
        repairProcedure: ['Schedule LOTO shutdown, clean oxidized lug, and re-torque to manufacturer spec.'],
        severity: 'High',
      },
    ],
    requiredTools: ['Vibration Pen/Analyzer', 'IR Camera', 'Calibrated Torque Wrench', 'Ultrasonic Listener'],
    safetyRequirements: ['Use IR windows when scanning energized electrical panels to avoid opening arc-flash boundaries.'],
    relatedManuals: [{ title: 'ISO 10816 Vibration Severity & PM Standards', version: 'v3.0', summary: 'Acceptable vibration zones for industrial machines.' }],
    faqs: [{ question: 'What ΔT on an electrical connection requires immediate action?', answer: 'A temperature rise > 15°C above ambient or neighboring phases indicates a serious loose or corroded connection.' }],
    keywords: ['preventive maintenance', 'vibration', 'thermography', 'ir camera', 'lubrication', 'pm'],
  },
  {
    name: 'LOTO, E-Stop & Machine Guarding Safety Station',
    slug: 'loto-estop-safety-station',
    category: 'Safety and Emergency Procedures',
    description:
      'Complete Lockout/Tagout (LOTO) group isolation station, dual-channel Emergency Stop circuit, and safety light curtain interlock architecture.',
    purposeAndApplications:
      'Protects technicians from unexpected startup, stored electrical/hydraulic/pneumatic energy, and moving machinery hazards during maintenance.',
    workingPrinciple:
      'Every energy source (electrical, pneumatic, hydraulic, gravity) is isolated, locked with a personal padlock and tag, and verified at zero energy (Try-Test) before any guard is opened.',
    interactiveType: 'general',
    components: [
      { name: 'Personal LOTO Padlocks & Group Hasps', code: 'SAF-LT-01', role: 'Ensure only the technician performing work can re-energize equipment.', location: 'Plant LOTO shadow board', inspectionPoints: ['Unique key per worker', 'Durable ID tag'] },
      { name: 'Dual-Channel E-Stop & Safety Relay', code: 'SAF-ES-02', role: 'Stops hazardous motion immediately via redundant NC contacts.', location: 'Operator stations', inspectionPoints: ['Twist-to-release action', 'Safety relay reset check'] },
      { name: 'Safety Light Curtain', code: 'SAF-LC-03', role: 'Halts machine if operator hand/body crosses optical plane.', location: 'Press/robot load zone', inspectionPoints: ['Test wand verification', 'Clean optical window'] },
      { name: 'Zero-Energy Verification Voltmeter (CAT IV)', code: 'SAF-VM-04', role: 'Confirms Live-Dead-Live voltage absence.', location: 'Technician tool pouch', inspectionPoints: ['Known live source check before and after'] },
    ],
    operatingInstructions: [
      'Follow the 6-Step LOTO Sequence: Prepare → Shut Down → Isolate → Lock & Tag → Release Stored Energy → Verify Zero Energy.',
    ],
    maintenanceRequirements: ['Shift-start: Test light curtain with calibrated test rod.', 'Annual: Audit LOTO procedures per machine.'],
    commonFaults: [
      {
        faultCode: 'SAF-F01',
        title: 'Safety Relay Fails to Reset After E-Stop Release',
        symptoms: ['Machine cannot start even though E-stop is pulled out'],
        possibleCauses: ['Single-channel discrepancy (one NC contact stuck)', 'Reset button not pressed after fault clear', 'Open guard interlock'],
        diagnosticProcedure: ['Inspect safety relay CH1/CH2 LEDs.', 'Verify both E-stop NC contact blocks close together.'],
        repairProcedure: ['Replace faulty E-stop contact block or realign guard interlock switch. Never jumper a safety relay.'],
        severity: 'Critical',
      },
    ],
    requiredTools: ['Personal LOTO Kit', 'CAT IV Voltmeter', 'Proving Unit', 'Light Curtain Test Rod'],
    safetyRequirements: [
      'NEVER bypass, jumper, or defeat a safety relay, E-stop, or light curtain.',
      'Each worker entering a hazardous zone must apply their own personal lock.',
    ],
    relatedManuals: [{ title: 'OSHA 1910.147 Control of Hazardous Energy (LOTO)', version: 'v2025', summary: 'Mandatory energy isolation and verification procedures.' }],
    faqs: [{ question: 'What is Live-Dead-Live testing?', answer: 'Test your meter on a known live source, test the isolated circuit for 0V, then re-test the known live source to prove the meter did not fail.' }],
    keywords: ['loto', 'lockout', 'tagout', 'safety', 'e-stop', 'light curtain', 'zero energy', 'emergency'],
  },
];

module.exports = machinesSeed;
