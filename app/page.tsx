"use client";

import React, { useEffect, useMemo, useState } from "react";

const INCIDENT_TYPES = [
  "Goal",
  "Foul",
  "Corner Kick",
  "Offside",
  "Goal Kick",
  "Penalty Kick",
  "Caution",
  "Dismissal",
  "KMI",
  "STEP",
  "Advantage",
  "Conflict/Frustration",
  "Injury - Requires treatment",
  "Restarts Management",
  "All sections",
] as const;

const TEAMS = ["Home", "Away"] as const;
const RESTART_TEAM_INCIDENTS = ["Corner Kick", "Goal Kick", "Penalty Kick"] as const;
const PLAYER_QUICK_NUMBERS = ["Unknown", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16] as const;
const SIMPLE_NOTE_TYPES = [
  "KMI",
  "STEP",
  "Advantage",
  "Conflict/Frustration",
  "Injury - Requires treatment",
  "Restarts Management",
  "All sections",
] as const;

const ASSESSMENT_SECTIONS = [
  { code: "1.1", title: "Correct identification of Match Changing situations and offences with consistent application of Law." },
  { code: "1.2", title: "Consistent and credible disciplinary sanctions with effective cautioning techniques." },
  { code: "1.3", title: "Awareness and use of management techniques (STEP process)." },
  { code: "1.4", title: "Leadership of Technical Area and touchline behaviour." },
  { code: "2.1", title: "Recognition of careless and reckless challenges." },
  { code: "2.2", title: "Application of the Advantage clause." },
  { code: "2.3", title: "Other applications of Law." },
  { code: "3.1", title: "Managing player conflict and frustration." },
  { code: "3.2", title: "Adapting refereeing style to match conditions." },
  { code: "3.3", title: "Managing misconduct and using assistant referees." },
  { code: "3.4", title: "Managing player injuries and safe return." },
  { code: "3.5", title: "Managing restarts effectively." },
  { code: "4.1", title: "Work rate and movement to gain optimal viewing angles." },
  { code: "4.2", title: "Maintaining appropriate distance from play." },
  { code: "4.3", title: "Awareness of match-changing situations." },
  { code: "5.1", title: "Use of whistle, voice, and signals." },
  { code: "5.2", title: "Building relationships with players and staff." },
  { code: "5.3", title: "Professionalism and body language." },
  { code: "5.4", title: "Teamwork with assistant referees." },
] as const;

const SECTION_GROUPS: Record<string, { code: string; label: string }[]> = {
  "1": [
    { code: "1.1", label: "1.1 Match-changing situations / offences" },
    { code: "1.2", label: "1.2 Disciplinary sanctions / cautioning" },
    { code: "1.3", label: "1.3 STEP / management techniques" },
    { code: "1.4", label: "1.4 Technical area / touchline behaviour" },
  ],
  "2": [
    { code: "2.1", label: "2.1 Careless / reckless challenges" },
    { code: "2.2", label: "2.2 Advantage" },
    { code: "2.3", label: "2.3 Other applications of Law" },
  ],
  "3": [
    { code: "3.1", label: "3.1 Conflict / frustration" },
    { code: "3.2", label: "3.2 Match conditions / style" },
    { code: "3.3", label: "3.3 Misconduct / use of ARs" },
    { code: "3.4", label: "3.4 Injuries / safe return" },
    { code: "3.5", label: "3.5 Restarts management" },
  ],
  "4": [
    { code: "4.1", label: "4.1 Work rate / movement" },
    { code: "4.2", label: "4.2 Distance from play" },
    { code: "4.3", label: "4.3 Awareness of match-changing situations" },
  ],
  "5": [
    { code: "5.1", label: "5.1 Whistle / voice / signals" },
    { code: "5.2", label: "5.2 Relationships with players / staff" },
    { code: "5.3", label: "5.3 Professionalism / body language" },
    { code: "5.4", label: "5.4 Teamwork with ARs" },
  ],
};

const AUTO_LINKS: Record<string, string[]> = {
  "Penalty Kick": ["1.1"],
  Caution: ["1.2"],
  Dismissal: ["1.2"],
  STEP: ["1.3"],
  Advantage: ["2.2"],
  "Conflict/Frustration": ["3.1"],
  "Injury - Requires treatment": ["3.4"],
  "Restarts Management": ["3.5"],
  KMI: ["1.1"],
};

const KMI_OPTIONS = [
  "Penalty awarded",
  "Penalty not awarded (when it should have been)",
  "Red card issued",
  "Red card not issued",
  "DOGSO red card given or missed",
  "Second yellow issued or missed",
  "Goal given",
  "Goal disallowed",
  "Offside given/not given where a goal results",
  "Incorrect restart",
  "Misapplication of Laws (e.g., wrong disciplinary sanction, restart error)",
  "Removal of coach/official",
] as const;

const CAUTION_CODES = [
  { code: "C1-AA", label: "Unsporting Behaviour - Adopting an aggressive attitude" },
  { code: "C1-DI", label: "Unsporting Behaviour - Simulation" },
  { code: "C1-DP", label: "Unsporting Behaviour - Dangerous play" },
  { code: "C1-FT", label: "Unsporting Behaviour - Foul tackle" },
  { code: "C1-GC", label: "Unsporting Behaviour - Goal celebration" },
  { code: "C1-HB", label: "Unsporting Behaviour - Handball" },
  { code: "C1-RP", label: "Unsporting Behaviour - Reckless play" },
  { code: "C1-SP", label: "Unsporting Behaviour - Pushing or pulling an opponent" },
  { code: "C1-TR", label: "Unsporting Behaviour - Tripping" },
  { code: "C1-UB", label: "Unsporting Behaviour - Unspecified behaviour" },
  { code: "C2", label: "Dissent" },
  { code: "C3", label: "Persistently infringing the Laws of the Game" },
  { code: "C4", label: "Delays the restart of play" },
  { code: "C5", label: "Fails to respect the required distance at a restart" },
  { code: "C6", label: "Enters or re-enters the field of play without the referee's permission" },
  { code: "C7", label: "Deliberately leaves the field of play without the referee's permission" },
] as const;

const DISMISSAL_CODES = [
  { code: "S1", label: "Serious foul play" },
  { code: "S2", label: "Violent conduct" },
  { code: "S3", label: "Spitting" },
  { code: "S4", label: "Denies a goal or an obvious goal-scoring opportunity by deliberate handball" },
  { code: "S5", label: "Denies an obvious goal-scoring opportunity by an offence punishable by a free kick or penalty kick" },
  { code: "S6", label: "Use of offensive, insulting or abusive language" },
  { code: "S7", label: "Receives a second yellow card in the same match" },
] as const;

type IncidentType = typeof INCIDENT_TYPES[number];
type TeamSide = (typeof TEAMS)[number] | "";
type DecisionOutcome = "" | "Correct" | "Incorrect";
type ReviewType = "" | "Positive" | "Development";

type FormState = {
  minute: string;
  incidentType: IncidentType;
  reviewType: ReviewType;
  reviewNotes: string;
  team: TeamSide;
  playerNumber: string;
  offenceCode: string;
  assessmentSections: string[];
  sectionGroup: string;
  selectedSubHeading: string;
  decisionOutcome: DecisionOutcome;
  kmiType: string;
  injuryType: string;
  stepStop: string;
  stepTalk: string;
  stepExplain: string;
  stepPenalise: string;
};

type IncidentRecord = FormState & {
  id: string;
  periodLabel: string;
  clockTime: string;
  resolvedTeamName: string;
  offenceLabel: string;
  createdAt: string;
  summary: string;
};

const initialForm: FormState = {
  minute: "0",
  incidentType: "Foul",
  reviewType: "",
  reviewNotes: "",
  team: "",
  playerNumber: "",
  offenceCode: "",
  assessmentSections: [],
  sectionGroup: "",
  selectedSubHeading: "",
  decisionOutcome: "",
  kmiType: "",
  injuryType: "",
  stepStop: "",
  stepTalk: "",
  stepExplain: "",
  stepPenalise: "",
};

const initialMatch = {
  competition: "",
  venue: "",
  referee: "",
  refereeLevel: "",
  matchDate: "",
  kickOff: "",
  homeTeamName: "Home",
  awayTeamName: "Away",
};

function buildSummary(form: FormState, matchDetails: typeof initialMatch) {
  const bits = [`${form.minute || "?"}'`, form.incidentType];
  const resolvedTeam = form.team === "Home" ? matchDetails.homeTeamName || "Home" : form.team === "Away" ? matchDetails.awayTeamName || "Away" : "";
  if (["Goal", "Penalty Kick", "Offside"].includes(form.incidentType) && resolvedTeam) bits.push(`- ${resolvedTeam}`);
  if (form.incidentType === "Offside" && form.decisionOutcome) bits.push(`(${form.decisionOutcome})`);
  if (form.incidentType === "Foul") {
    if (resolvedTeam) bits.push(`- ${resolvedTeam}`);
    if (form.playerNumber) bits.push(`#${form.playerNumber}`);
  }
  if (["Corner Kick", "Goal Kick"].includes(form.incidentType) && resolvedTeam) bits.push(`- ${resolvedTeam}`);
  if (form.incidentType === "Caution" || form.incidentType === "Dismissal") {
    if (resolvedTeam) bits.push(`- ${resolvedTeam}`);
    if (form.playerNumber) bits.push(`#${form.playerNumber}`);
    if (form.offenceCode) bits.push(`(${form.offenceCode})`);
  }
  if (form.incidentType === "All sections" && form.selectedSubHeading) bits.push(`- ${form.selectedSubHeading}`);
  if (form.incidentType === "KMI" && form.kmiType) bits.push(`- ${form.kmiType}`);
  if (form.incidentType === "Injury - Requires treatment" && form.injuryType) bits.push(`- ${form.injuryType}`);
  if (form.incidentType === "STEP") {
    const stepBits = [
      form.stepStop ? `Stop: ${form.stepStop}` : "",
      form.stepTalk ? `Talk: ${form.stepTalk}` : "",
      form.stepExplain ? `Explain: ${form.stepExplain}` : "",
      form.stepPenalise ? `Penalise: ${form.stepPenalise}` : "",
    ].filter(Boolean);
    if (stepBits.length) bits.push(`- ${stepBits.join(" | ")}`);
  }
  if (form.reviewType) bits.push(`[${form.reviewType}]`);
  return bits.join(" ");
}

function getOffenceLabel(incidentType: IncidentType, code: string) {
  if (!code) return "";
  const pool = incidentType === "Caution" ? CAUTION_CODES : DISMISSAL_CODES;
  return pool.find((item) => item.code === code)?.label || "";
}

function formatClock(totalSeconds: number) {
  const safeSeconds = Math.max(0, totalSeconds || 0);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
function deriveMatchMinute(totalSeconds: number) {
  return String(Math.floor(Math.max(0, totalSeconds || 0) / 60));
}
function escapeHtml(value: unknown) {
  return `${value ?? ""}`.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
function getSectionTitle(code: string) {
  return ASSESSMENT_SECTIONS.find((item) => item.code === code)?.title || "";
}
function getAutoLinks(type: string) {
  return AUTO_LINKS[type] ? [...AUTO_LINKS[type]] : [];
}

function runSelfTests() {
  console.assert(buildSummary({ ...initialForm, minute: "12", incidentType: "Caution", team: "Home", playerNumber: "4", offenceCode: "C2" }, { ...initialMatch, homeTeamName: "Rovers", awayTeamName: "United" }) === "12' Caution - Rovers #4 (C2)", "disciplinary summary");
  console.assert(buildSummary({ ...initialForm, minute: "22", incidentType: "Goal", team: "Home", reviewType: "Positive" }, { ...initialMatch, homeTeamName: "Rovers", awayTeamName: "United" }) === "22' Goal - Rovers [Positive]", "goal summary");
  console.assert(buildSummary({ ...initialForm, minute: "15", incidentType: "Offside", team: "Away", decisionOutcome: "Correct" }, { ...initialMatch, homeTeamName: "Rovers", awayTeamName: "United" }) === "15' Offside - United (Correct)", "offside summary");
  console.assert(buildSummary({ ...initialForm, minute: "40", incidentType: "KMI", kmiType: "Penalty awarded" }, initialMatch) === "40' KMI - Penalty awarded", "kmi summary");
  console.assert(buildSummary({ ...initialForm, minute: "51", incidentType: "Injury - Requires treatment", injuryType: "Head injury" }, initialMatch) === "51' Injury - Requires treatment - Head injury", "injury summary");
  console.assert(buildSummary({ ...initialForm, minute: "60", incidentType: "STEP", stepStop: "Stopped dissent", stepTalk: "Spoke calmly" }, initialMatch) === "60' STEP - Stop: Stopped dissent | Talk: Spoke calmly", "step summary");
  console.assert(getSectionTitle("3.5") === "Managing restarts effectively.", "section title lookup");
  console.assert(deriveMatchMinute(2700) === "45", "minute conversion for second half continuation");
}
runSelfTests();

function SectionCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return <div style={styles.card}><div style={styles.cardHeader}><h2 style={styles.cardTitle}>{title}</h2>{subtitle ? <p style={styles.cardSubtitle}>{subtitle}</p> : null}</div><div style={styles.cardBody}>{children}</div></div>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <div style={styles.field}><label style={styles.label}>{label}</label>{children}</div>; }
function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) { return <input {...props} style={{ ...styles.input, ...(props.style || {}) }} />; }
function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea {...props} style={{ ...styles.textarea, ...(props.style || {}) }} />; }
function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) { return <select {...props} style={{ ...styles.select, ...(props.style || {}) }} />; }
function ActionButton({ children, variant = "primary", ...props }: { children: React.ReactNode; variant?: "primary" | "secondary" | "outline" | "danger" } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const variantStyle = variant === "secondary" ? styles.buttonSecondary : variant === "outline" ? styles.buttonOutline : variant === "danger" ? styles.buttonDanger : styles.buttonPrimary;
  return <button {...props} style={{ ...styles.buttonBase, ...variantStyle, ...(props.style || {}) }}>{children}</button>;
}
function Badge({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "muted" | "outline" }) {
  const toneStyle = tone === "muted" ? styles.badgeMuted : tone === "outline" ? styles.badgeOutline : styles.badgeDefault;
  return <span style={{ ...styles.badgeBase, ...toneStyle }}>{children}</span>;
}
function Overlay({ open, children }: { open: boolean; children: React.ReactNode }) {
  if (!open) return null;
  return <div style={styles.overlayBackdrop}><div style={styles.overlayPanel}>{children}</div></div>;
}

function ReviewFields({ form, updateField }: { form: FormState; updateField: (key: keyof FormState, value: string | string[]) => void }) {
  return (
    <>
      <div style={styles.overlaySectionLabel}>Review type</div>
      <div style={styles.teamToggleRow}>
        <ActionButton variant={form.reviewType === "Positive" ? "primary" : "outline"} onClick={() => updateField("reviewType", "Positive")} style={styles.toggleButton}>Positive</ActionButton>
        <ActionButton variant={form.reviewType === "Development" ? "primary" : "outline"} onClick={() => updateField("reviewType", "Development")} style={styles.toggleButton}>Development</ActionButton>
      </div>
      <Field label="Review note">
        <TextArea value={form.reviewNotes} onChange={(e) => updateField("reviewNotes", e.target.value)} placeholder="Optional review note" />
      </Field>
    </>
  );
}

export default function FootballIncidentRecorderApp() {
  const [matchDetails, setMatchDetails] = useState(initialMatch);
  const [form, setForm] = useState<FormState>(initialForm);
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [filter, setFilter] = useState<string>("All");
  const [activeTab, setActiveTab] = useState<"log" | "misconduct" | "assessment">("log");
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [periodLabel, setPeriodLabel] = useState("Not started");
  const [showDisciplinePanel, setShowDisciplinePanel] = useState(false);
  const [showFoulPanel, setShowFoulPanel] = useState(false);
  const [showRestartPanel, setShowRestartPanel] = useState(false);
  const [showGoalPanel, setShowGoalPanel] = useState(false);
  const [showNotePanel, setShowNotePanel] = useState(false);
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const interval = window.setInterval(() => setElapsedSeconds((prev) => prev + 1), 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);
  useEffect(() => { setForm((prev) => ({ ...prev, minute: deriveMatchMinute(elapsedSeconds) })); }, [elapsedSeconds]);

  const offenceOptions = useMemo(() => (form.incidentType === "Caution" ? CAUTION_CODES : form.incidentType === "Dismissal" ? DISMISSAL_CODES : []), [form.incidentType]);
  const filteredIncidents = useMemo(() => (filter === "All" ? incidents : incidents.filter((item) => item.incidentType === filter)), [incidents, filter]);
  const misconductIncidents = useMemo(() => incidents.filter((item) => item.incidentType === "Caution" || item.incidentType === "Dismissal"), [incidents]);
  const incidentsBySection = useMemo(() => ASSESSMENT_SECTIONS.map((section) => ({ ...section, incidents: incidents.filter((incident) => (incident.assessmentSections || []).includes(section.code)) })), [incidents]);
  const clockText = formatClock(elapsedSeconds);
  const liveMatchMinute = deriveMatchMinute(elapsedSeconds);
  const currentSubHeadings = form.sectionGroup ? SECTION_GROUPS[form.sectionGroup] || [] : [];

  const closeAllPanels = () => { setShowDisciplinePanel(false); setShowFoulPanel(false); setShowRestartPanel(false); setShowGoalPanel(false); setShowNotePanel(false); };
  const resetFastFields = (keepType = true) => { setForm((prev) => ({ ...initialForm, minute: liveMatchMinute, incidentType: keepType ? prev.incidentType : initialForm.incidentType })); };

  const updateField = (key: keyof FormState, value: string | string[]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value } as FormState;
      if (key === "incidentType") {
        const typeValue = String(value);
        if (typeValue !== "Caution" && typeValue !== "Dismissal") next.offenceCode = "";
        if (typeValue !== "Foul") next.playerNumber = typeValue === "Caution" || typeValue === "Dismissal" ? prev.playerNumber : "";
        if (!["Corner Kick", "Goal Kick", "Penalty Kick", "Goal", "Foul", "Caution", "Dismissal", "Offside"].includes(typeValue)) next.team = "";
        if (typeValue !== "Offside") next.decisionOutcome = "";
        if (typeValue !== "KMI") next.kmiType = "";
        if (typeValue !== "Injury - Requires treatment") next.injuryType = "";
        if (typeValue !== "STEP") {
          next.stepStop = "";
          next.stepTalk = "";
          next.stepExplain = "";
          next.stepPenalise = "";
        }
      }
      if (key === "sectionGroup") { next.selectedSubHeading = ""; next.assessmentSections = []; }
      if (key === "selectedSubHeading") next.assessmentSections = value ? [String(value)] : [];
      return next;
    });
  };

  const setTeamQuick = (team: TeamSide) => setForm((prev) => ({ ...prev, team }));
  const setPlayerQuick = (num: string | number) => setForm((prev) => ({ ...prev, playerNumber: String(num) }));
  const updateMatchField = (key: keyof typeof initialMatch, value: string) => setMatchDetails((prev) => ({ ...prev, [key]: value }));
  const startPeriod = (label: string) => {
    const resetLabels = ["First Half", "Extra Time"];
    const shouldResetClock = resetLabels.includes(label) || periodLabel === "Not started" || periodLabel === "Game ended";
    const nextSeconds = shouldResetClock ? 0 : elapsedSeconds;
    setElapsedSeconds(nextSeconds);
    setPeriodLabel(label);
    setTimerRunning(true);
    closeAllPanels();
    setForm((prev) => ({ ...prev, minute: deriveMatchMinute(nextSeconds) }));
  };
  const resetMatchState = () => { setHomeScore(0); setAwayScore(0); setIncidents([]); closeAllPanels(); setForm(initialForm); setFilter("All"); setActiveTab("log"); setElapsedSeconds(0); setTimerRunning(false); setPeriodLabel("Not started"); };
  const pauseClock = () => setTimerRunning(false);
  const endGame = () => { setTimerRunning(false); setPeriodLabel("Game ended"); closeAllPanels(); };

  const openNotePanelWithLinks = (type: IncidentType) => {
    setForm((prev) => ({ ...prev, incidentType: type, reviewType: "", reviewNotes: "", team: "", playerNumber: "", offenceCode: "", sectionGroup: "", selectedSubHeading: "", assessmentSections: getAutoLinks(type), decisionOutcome: "", kmiType: "", injuryType: "", stepStop: "", stepTalk: "", stepExplain: "", stepPenalise: "" }));
    setShowNotePanel(true);
  };

  const beginIncident = (type: IncidentType) => {
    closeAllPanels();
    if (type === "Goal") { setForm((prev) => ({ ...prev, incidentType: type, reviewType: "", reviewNotes: "", team: "", assessmentSections: [], decisionOutcome: "", kmiType: "", injuryType: "", stepStop: "", stepTalk: "", stepExplain: "", stepPenalise: "" })); setShowGoalPanel(true); return; }
    if (type === "Caution" || type === "Dismissal") { setForm((prev) => ({ ...prev, incidentType: type, reviewType: "", reviewNotes: "", team: "", playerNumber: "", offenceCode: "", assessmentSections: getAutoLinks(type), decisionOutcome: "", kmiType: "", injuryType: "", stepStop: "", stepTalk: "", stepExplain: "", stepPenalise: "" })); setShowDisciplinePanel(true); return; }
    if (type === "Foul") { setForm((prev) => ({ ...prev, incidentType: type, reviewType: "", reviewNotes: "", team: "", playerNumber: "", assessmentSections: [], decisionOutcome: "", kmiType: "", injuryType: "", stepStop: "", stepTalk: "", stepExplain: "", stepPenalise: "" })); setShowFoulPanel(true); return; }
    if ((RESTART_TEAM_INCIDENTS as readonly string[]).includes(type)) { setForm((prev) => ({ ...prev, incidentType: type, reviewType: "", reviewNotes: "", team: "", assessmentSections: getAutoLinks(type), decisionOutcome: "", kmiType: "", injuryType: "", stepStop: "", stepTalk: "", stepExplain: "", stepPenalise: "" })); setShowRestartPanel(true); return; }
    if (type === "Offside") { setForm((prev) => ({ ...prev, incidentType: type, reviewType: "", reviewNotes: "", team: "", assessmentSections: [], decisionOutcome: "", kmiType: "", injuryType: "", stepStop: "", stepTalk: "", stepExplain: "", stepPenalise: "" })); setShowRestartPanel(true); return; }
    if ((SIMPLE_NOTE_TYPES as readonly string[]).includes(type)) openNotePanelWithLinks(type);
  };

  const addIncident = (overrideType?: IncidentType) => {
    const incidentType = overrideType || form.incidentType;
    const minute = deriveMatchMinute(elapsedSeconds);
    if (!incidentType) return;
    if (!timerRunning && elapsedSeconds === 0) return;
    const disciplinaryType = incidentType === "Caution" || incidentType === "Dismissal";
    const restartType = (RESTART_TEAM_INCIDENTS as readonly string[]).includes(incidentType);
    const foulType = incidentType === "Foul";
    const goalType = incidentType === "Goal";
    const noteType = (SIMPLE_NOTE_TYPES as readonly string[]).includes(incidentType);
    if (disciplinaryType && (!form.team || !form.playerNumber || !form.offenceCode)) return;
    if ((restartType || incidentType === "Offside") && !form.team) return;
    if (incidentType === "Offside" && !form.decisionOutcome) return;
    if (foulType && (!form.team || !form.playerNumber)) return;
    if (goalType && !form.team) return;
    if (incidentType === "KMI" && !form.kmiType) return;
    if (incidentType === "Injury - Requires treatment" && !form.injuryType) return;
    if (incidentType === "All sections" && !(form.assessmentSections || []).length) return;
    if (noteType && !(incidentType === "KMI" && form.kmiType) && !(incidentType === "Injury - Requires treatment" && form.injuryType) && incidentType !== "All sections") {
      // no extra review text required
    }

    const resolvedTeamName = form.team === "Home" ? matchDetails.homeTeamName || "Home" : form.team === "Away" ? matchDetails.awayTeamName || "Away" : "";
    const payload: FormState = { ...form, minute, incidentType };
    const record: IncidentRecord = { id: crypto.randomUUID(), ...payload, periodLabel, clockTime: clockText, resolvedTeamName, offenceLabel: getOffenceLabel(payload.incidentType, payload.offenceCode), createdAt: new Date().toISOString(), summary: buildSummary(payload, matchDetails) };
    setIncidents((prev) => [...prev, record]);
    if (goalType) {
      if (form.team === "Home") setHomeScore((prev) => prev + 1);
      if (form.team === "Away") setAwayScore((prev) => prev + 1);
    }
    closeAllPanels();
    setForm((prev) => ({ ...initialForm, minute, incidentType: disciplinaryType ? prev.incidentType : incidentType }));
  };

  const deleteIncident = (id: string) => {
    setIncidents((prev) => {
      const incidentToDelete = prev.find((item) => item.id === id);
      if (incidentToDelete?.incidentType === "Goal") {
        if (incidentToDelete.team === "Home") setHomeScore((score) => Math.max(0, score - 1));
        if (incidentToDelete.team === "Away") setAwayScore((score) => Math.max(0, score - 1));
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const exportWordSummary = () => {
    const incidentRows = incidents.length ? incidents.map((incident, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${escapeHtml(incident.periodLabel)}</td>
        <td>${escapeHtml(incident.clockTime)}</td>
        <td>${escapeHtml(incident.minute)}'</td>
        <td>${escapeHtml(incident.incidentType)}</td>
        <td>${escapeHtml(incident.resolvedTeamName || incident.team)}</td>
        <td>${escapeHtml(incident.playerNumber)}</td>
        <td>${escapeHtml(incident.decisionOutcome)}</td>
        <td>${escapeHtml((incident.assessmentSections || []).join(", "))}</td>
        <td>${escapeHtml(incident.reviewType)}</td>
        <td style="white-space: pre-wrap;">${escapeHtml(incident.reviewNotes)}</td>
        <td>${escapeHtml(incident.summary)}</td>
      </tr>
    `).join("") : `<tr><td colspan="12">No incidents recorded.</td></tr>`;

    const sectionBlocks = incidentsBySection.map((section) => `
      <h3>${escapeHtml(section.code)} ${escapeHtml(section.title)}</h3>
      ${section.incidents.length ? `<ul>${section.incidents.map((incident) => `<li><strong>${escapeHtml(incident.summary)}</strong>${incident.reviewType ? ` - ${escapeHtml(incident.reviewType)}: ${escapeHtml(incident.reviewNotes)}` : ""}</li>`).join("")}</ul>` : `<p>No linked incidents recorded.</p>`}
    `).join("");

    const evidenceIncidents = incidents.filter((incident) => incident.incidentType === "Penalty Kick" || incident.incidentType === "KMI");
    const evidenceBlock = evidenceIncidents.length ? `<ul>${evidenceIncidents.map((incident) => `<li><strong>${escapeHtml(incident.summary)}</strong>${incident.reviewType ? ` - ${escapeHtml(incident.reviewType)}: ${escapeHtml(incident.reviewNotes)}` : ""}</li>`).join("")}</ul>` : `<p>No evidence notes recorded.</p>`;

    const documentHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
        <head><meta charset="utf-8" /><title>Match Incident Summary</title><style>body { font-family: Arial, sans-serif; color: #111827; margin: 24px; } h1, h2, h3, p { margin: 0 0 10px; } .meta { margin: 16px 0 24px; } .meta p { margin: 4px 0; } table { border-collapse: collapse; width: 100%; margin-bottom: 28px; } th, td { border: 1px solid #cbd5e1; padding: 8px; vertical-align: top; font-size: 11pt; } th { background: #f1f5f9; text-align: left; } ul { margin-top: 0; }</style></head>
        <body>
          <h1>Match Incident Summary</h1>
          <h2>${escapeHtml(matchDetails.homeTeamName || "Home")} ${homeScore} v ${awayScore} ${escapeHtml(matchDetails.awayTeamName || "Away")}</h2>
          <div class="meta">
            <p><strong>Competition:</strong> ${escapeHtml(matchDetails.competition || "-")}</p>
            <p><strong>Date:</strong> ${escapeHtml(matchDetails.matchDate || "-")}</p>
            <p><strong>Kick-off:</strong> ${escapeHtml(matchDetails.kickOff || "-")}</p>
            <p><strong>Venue:</strong> ${escapeHtml(matchDetails.venue || "-")}</p>
            <p><strong>Referee:</strong> ${escapeHtml(matchDetails.referee || "-")}</p>
            <p><strong>Referee level:</strong> ${escapeHtml(matchDetails.refereeLevel || "-")}</p>
            <p><strong>Live score:</strong> ${homeScore} - ${awayScore}</p>
            <p><strong>Total incidents:</strong> ${incidents.length}</p>
          </div>
          <h2>Incident log</h2>
          <table><thead><tr><th>#</th><th>Period</th><th>Clock</th><th>Minute</th><th>Incident</th><th>Team</th><th>Player #</th><th>Decision</th><th>Assessment sections</th><th>Review type</th><th>Review note</th><th>Summary</th></tr></thead><tbody>${incidentRows}</tbody></table>
          <h2>Evidence</h2>${evidenceBlock}
          <h2>Assessment template notes</h2>${sectionBlocks}
        </body>
      </html>`;
    downloadFile("match-incident-summary.doc", documentHtml, "application/msword");
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <SectionCard title="Match setup" subtitle="Set the match context once, then record incidents throughout the game.">
          <div style={styles.gridFour}>
            <Field label="Competition"><TextInput value={matchDetails.competition} onChange={(e) => updateMatchField("competition", e.target.value)} placeholder="e.g. County Cup" /></Field>
            <Field label="Match date"><TextInput type="date" value={matchDetails.matchDate} onChange={(e) => updateMatchField("matchDate", e.target.value)} /></Field>
            <Field label="Kick-off"><TextInput type="time" value={matchDetails.kickOff} onChange={(e) => updateMatchField("kickOff", e.target.value)} /></Field>
            <Field label="Venue"><TextInput value={matchDetails.venue} onChange={(e) => updateMatchField("venue", e.target.value)} placeholder="e.g. Main Stadium" /></Field>
            <Field label="Referee"><TextInput value={matchDetails.referee} onChange={(e) => updateMatchField("referee", e.target.value)} placeholder="Referee name" /></Field>
            <Field label="Referee level"><TextInput value={matchDetails.refereeLevel} onChange={(e) => updateMatchField("refereeLevel", e.target.value)} placeholder="e.g. Level 6" /></Field>
            <Field label="Home team"><TextInput value={matchDetails.homeTeamName} onChange={(e) => updateMatchField("homeTeamName", e.target.value)} placeholder="Home team name" /></Field>
            <Field label="Away team"><TextInput value={matchDetails.awayTeamName} onChange={(e) => updateMatchField("awayTeamName", e.target.value)} placeholder="Away team name" /></Field>
          </div>
        </SectionCard>

        <div style={styles.twoColumn}>
          <SectionCard title="Match timer and capture" subtitle="Fast buttons, automatic links, and live score.">
            <div style={styles.timerBox}>
              <div style={styles.timerTopRow}>
                <div><div style={styles.timerMeta}>Current period</div><div style={styles.timerHalf}>{periodLabel}</div></div>
                <Badge tone="muted">Match minute {liveMatchMinute}'</Badge>
              </div>
              <div style={styles.scoreboard}>
                <div style={styles.scoreTeamBlock}><div style={styles.scoreTeamName}>{matchDetails.homeTeamName || "Home"}</div><div style={styles.scoreValue}>{homeScore}</div></div>
                <div style={styles.scoreDivider}>-</div>
                <div style={styles.scoreTeamBlock}><div style={styles.scoreTeamName}>{matchDetails.awayTeamName || "Away"}</div><div style={styles.scoreValue}>{awayScore}</div></div>
              </div>
              <div style={styles.timerClock}>{clockText}</div>
              <div style={styles.timerStatus}>{timerRunning ? "Clock running" : elapsedSeconds > 0 ? "Clock paused" : "Ready to start"}</div>
              <div style={styles.periodGrid}>
                <ActionButton onClick={() => startPeriod("First Half")}>Start First Half</ActionButton>
                <ActionButton variant="secondary" onClick={() => { setTimerRunning(false); setPeriodLabel("Half Time"); closeAllPanels(); }}>Half Time</ActionButton>
                <ActionButton onClick={() => startPeriod("Second Half")}>Start Second Half</ActionButton>
                <ActionButton onClick={() => startPeriod("Extra Time")}>Start Extra Time</ActionButton>
                <ActionButton variant="outline" onClick={pauseClock}>Pause</ActionButton>
                <ActionButton variant="outline" onClick={endGame}>End Game</ActionButton>
                <ActionButton variant="outline" onClick={resetMatchState}>Reset Match</ActionButton>
              </div>
            </div>
            <div style={{ marginTop: 20 }}>
              <div style={styles.subheading}>Quick incident buttons</div>
              <div style={styles.helpText}>Each incident can optionally include a Positive or Development review note.</div>
              <div style={styles.quickGridLarge}>{INCIDENT_TYPES.map((type) => <ActionButton key={type} variant={form.incidentType === type ? "primary" : "outline"} onClick={() => beginIncident(type)} disabled={!timerRunning && elapsedSeconds === 0} style={styles.quickButton}>{type}</ActionButton>)}</div>
            </div>
          </SectionCard>

          <SectionCard title="Incident log and report" subtitle={`${incidents.length} recorded incident${incidents.length === 1 ? "" : "s"}`}>
            <div style={styles.buttonRow}><ActionButton variant="outline" onClick={exportWordSummary} disabled={!incidents.length}>Download Word summary</ActionButton></div>
            <div style={styles.tabRow}><ActionButton variant={activeTab === "log" ? "primary" : "outline"} onClick={() => setActiveTab("log")}>Incident log</ActionButton><ActionButton variant={activeTab === "misconduct" ? "primary" : "outline"} onClick={() => setActiveTab("misconduct")}>Misconduct summary</ActionButton><ActionButton variant={activeTab === "assessment" ? "primary" : "outline"} onClick={() => setActiveTab("assessment")}>Assessment sections</ActionButton></div>
            {activeTab === "log" ? (
              <>
                <div style={{ maxWidth: 240, marginBottom: 16 }}><Field label="Filter incidents"><SelectInput value={filter} onChange={(e) => setFilter(e.target.value)}><option value="All">All incidents</option>{INCIDENT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}</SelectInput></Field></div>
                <div style={styles.logWrap}>{filteredIncidents.length === 0 ? <div style={styles.emptyBox}>No incidents recorded yet.</div> : filteredIncidents.map((incident) => <div key={incident.id} style={styles.incidentCard}><div style={styles.incidentHeader}><div style={styles.badgeWrap}><Badge tone="muted">{incident.periodLabel}</Badge><Badge tone="muted">{incident.clockTime}</Badge><Badge tone="muted">{incident.minute}'</Badge><Badge>{incident.incidentType}</Badge>{incident.reviewType ? <Badge tone="outline">{incident.reviewType}</Badge> : null}</div><ActionButton variant="danger" onClick={() => deleteIncident(incident.id)}>Delete</ActionButton></div>{(incident.assessmentSections || []).length ? <div style={styles.assessmentBadgeWrap}>{(incident.assessmentSections || []).map((sectionCode) => <Badge key={sectionCode} tone="outline">{sectionCode}</Badge>)}</div> : null}<div style={styles.incidentSummary}>{incident.summary}</div>{incident.reviewNotes ? <div style={styles.incidentNotes}>{incident.reviewType}: {incident.reviewNotes}</div> : null}{incident.offenceLabel ? <div style={styles.offenceText}>{incident.offenceLabel}</div> : null}</div>)}</div>
              </>
            ) : activeTab === "misconduct" ? (
              <div><div style={styles.misconductHeader}><div><div style={styles.subheading}>Misconduct overview</div><div style={styles.helpText}>Cautions and dismissals for {matchDetails.homeTeamName || "Home"} vs {matchDetails.awayTeamName || "Away"}</div></div><Badge tone="muted">{misconductIncidents.length} total</Badge></div>{misconductIncidents.length === 0 ? <div style={styles.emptyBox}>No cautions or dismissals recorded yet.</div> : <div style={styles.logWrap}>{misconductIncidents.map((incident) => <div key={incident.id} style={styles.incidentCard}><div style={styles.badgeWrap}><Badge tone="muted">{incident.periodLabel}</Badge><Badge tone="muted">{incident.clockTime}</Badge><Badge tone="muted">{incident.minute}'</Badge><Badge>{incident.incidentType}</Badge>{incident.reviewType ? <Badge tone="outline">{incident.reviewType}</Badge> : null}</div><div style={styles.incidentSummary}>{incident.offenceLabel}</div>{incident.reviewNotes ? <div style={styles.incidentNotes}>{incident.reviewType}: {incident.reviewNotes}</div> : null}</div>)}</div>}</div>
            ) : (
              <div style={styles.logWrap}>{incidentsBySection.map((section) => <div key={section.code} style={styles.incidentCard}><div style={styles.sectionHeading}>{section.code} {section.title}</div>{section.incidents.length === 0 ? <div style={styles.helpText}>No linked incidents yet.</div> : <div style={styles.sectionIncidentList}>{section.incidents.map((incident) => <div key={`${section.code}-${incident.id}`} style={styles.sectionIncidentItem}><div style={styles.sectionIncidentSummary}>{incident.summary}</div>{incident.reviewNotes ? <div style={styles.incidentNotes}>{incident.reviewType}: {incident.reviewNotes}</div> : null}</div>)}</div>}</div>)}</div>
            )}
          </SectionCard>
        </div>

        <Overlay open={showGoalPanel}><div style={styles.overlayTitle}>Log Goal</div><div style={styles.overlayText}>Choose the scoring team, then optionally add a Positive or Development review note.</div><div style={styles.teamToggleRow}>{TEAMS.map((team) => <ActionButton key={team} variant={form.team === team ? "primary" : "outline"} onClick={() => setTeamQuick(team)} style={styles.toggleButton}>{team === "Home" ? matchDetails.homeTeamName || "Home" : matchDetails.awayTeamName || "Away"}</ActionButton>)}</div><ReviewFields form={form} updateField={updateField} /><div style={styles.buttonRow}><ActionButton onClick={() => addIncident()}>Log Goal</ActionButton><ActionButton variant="outline" onClick={() => { closeAllPanels(); resetFastFields(); }}>Cancel</ActionButton></div></Overlay>

        <Overlay open={showFoulPanel}><div style={styles.overlayTitle}>Log Foul</div><div style={styles.overlayText}>Pick team, player, then optionally add a Positive or Development review note.</div><div style={styles.teamToggleRow}>{TEAMS.map((team) => <ActionButton key={team} variant={form.team === team ? "primary" : "outline"} onClick={() => setTeamQuick(team)} style={styles.toggleButton}>{team === "Home" ? matchDetails.homeTeamName || "Home" : matchDetails.awayTeamName || "Away"}</ActionButton>)}</div><div style={styles.overlaySectionLabel}>Player number</div><div style={styles.numberGrid}>{PLAYER_QUICK_NUMBERS.map((num) => <ActionButton key={String(num)} variant={form.playerNumber === String(num) ? "primary" : "outline"} onClick={() => setPlayerQuick(num)} style={styles.numberButton}>{num}</ActionButton>)}</div><Field label="Or type another number"><TextInput type="text" value={form.playerNumber} onChange={(e) => updateField("playerNumber", e.target.value)} placeholder="e.g. 13 or Unknown" /></Field><ReviewFields form={form} updateField={updateField} /><div style={styles.buttonRow}><ActionButton onClick={() => addIncident()}>Log Foul</ActionButton><ActionButton variant="outline" onClick={() => { closeAllPanels(); resetFastFields(); }}>Cancel</ActionButton></div></Overlay>

        <Overlay open={showRestartPanel}><div style={styles.overlayTitle}>Log {form.incidentType}</div><div style={styles.overlayText}>{form.incidentType === "Penalty Kick" ? "Penalty kicks auto-link to 1.1 and notes flow into Evidence." : form.incidentType === "Offside" ? "Pick the team that was offside, choose Correct or Incorrect, then optionally add a Positive or Development review note." : "Pick the awarded team, then optionally add a Positive or Development review note."}</div><div style={styles.teamToggleRow}>{TEAMS.map((team) => <ActionButton key={team} variant={form.team === team ? "primary" : "outline"} onClick={() => setTeamQuick(team)} style={styles.toggleButton}>{team === "Home" ? matchDetails.homeTeamName || "Home" : matchDetails.awayTeamName || "Away"}</ActionButton>)}</div>{form.incidentType === "Offside" ? <><div style={styles.overlaySectionLabel}>Decision</div><div style={styles.teamToggleRow}><ActionButton variant={form.decisionOutcome === "Correct" ? "primary" : "outline"} onClick={() => updateField("decisionOutcome", "Correct")} style={styles.toggleButton}>Correct</ActionButton><ActionButton variant={form.decisionOutcome === "Incorrect" ? "primary" : "outline"} onClick={() => updateField("decisionOutcome", "Incorrect")} style={styles.toggleButton}>Incorrect</ActionButton></div></> : null}<ReviewFields form={form} updateField={updateField} /><div style={styles.buttonRow}><ActionButton onClick={() => addIncident()}>{form.incidentType === "Offside" ? "Log Offside" : `Log ${form.incidentType}`}</ActionButton><ActionButton variant="outline" onClick={() => { closeAllPanels(); resetFastFields(); }}>Cancel</ActionButton></div></Overlay>

        <Overlay open={showDisciplinePanel}><div style={styles.overlayTitle}>Log {form.incidentType}</div><div style={styles.overlayText}>Cautions and dismissals auto-link to 1.2. Positive or Development review is optional.</div><div style={styles.teamToggleRow}>{TEAMS.map((team) => <ActionButton key={team} variant={form.team === team ? "primary" : "outline"} onClick={() => setTeamQuick(team)} style={styles.toggleButton}>{team === "Home" ? matchDetails.homeTeamName || "Home" : matchDetails.awayTeamName || "Away"}</ActionButton>)}</div><div style={styles.overlaySectionLabel}>Player number</div><div style={styles.numberGrid}>{PLAYER_QUICK_NUMBERS.map((num) => <ActionButton key={String(num)} variant={form.playerNumber === String(num) ? "primary" : "outline"} onClick={() => setPlayerQuick(num)} style={styles.numberButton}>{num}</ActionButton>)}</div><Field label="Or type another number"><TextInput type="text" value={form.playerNumber} onChange={(e) => updateField("playerNumber", e.target.value)} placeholder="e.g. 13 or Unknown" /></Field><Field label="Offence code"><SelectInput value={form.offenceCode} onChange={(e) => updateField("offenceCode", e.target.value)}><option value="">Select offence code</option>{offenceOptions.map((item) => <option key={item.code} value={item.code}>{item.code} - {item.label}</option>)}</SelectInput></Field><ReviewFields form={form} updateField={updateField} /><div style={styles.buttonRow}><ActionButton onClick={() => addIncident()}>Log {form.incidentType}</ActionButton><ActionButton variant="outline" onClick={() => { closeAllPanels(); resetFastFields(); }}>Cancel</ActionButton></div></Overlay>

        <Overlay open={showNotePanel}><div style={styles.overlayTitle}>Log {form.incidentType}</div><div style={styles.overlayText}>Positive or Development review is optional on every incident. Additional selectors appear when needed, including STEP notes for Stop, Talk, Explain, and Penalise.</div>{form.incidentType === "All sections" ? <><Field label="Section heading"><SelectInput value={form.sectionGroup} onChange={(e) => updateField("sectionGroup", e.target.value)}><option value="">Select heading</option><option value="1">1. Application of Law</option><option value="2">2. Decision Making Accuracy</option><option value="3">3. Match Control</option><option value="4">4. Positioning, Fitness and Work Rate</option><option value="5">5. Communication and Teamwork</option></SelectInput></Field><Field label="Sub-heading"><SelectInput value={form.selectedSubHeading} onChange={(e) => updateField("selectedSubHeading", e.target.value)} disabled={!form.sectionGroup}><option value="">Select sub-heading</option>{currentSubHeadings.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}</SelectInput></Field></> : form.incidentType === "KMI" ? <Field label="KMI incident type"><SelectInput value={form.kmiType} onChange={(e) => updateField("kmiType", e.target.value)}><option value="">Select KMI type</option>{KMI_OPTIONS.map((item) => <option key={item} value={item}>{item}</option>)}</SelectInput></Field> : form.incidentType === "Injury - Requires treatment" ? <Field label="Injury type"><SelectInput value={form.injuryType} onChange={(e) => updateField("injuryType", e.target.value)}><option value="">Select injury type</option><option value="Head injury">Head injury</option><option value="Other">Other</option></SelectInput></Field> : form.incidentType === "STEP" ? <><Field label="Stop"><TextArea value={form.stepStop} onChange={(e) => updateField("stepStop", e.target.value)} placeholder="Optional Stop note" /></Field><Field label="Talk"><TextArea value={form.stepTalk} onChange={(e) => updateField("stepTalk", e.target.value)} placeholder="Optional Talk note" /></Field><Field label="Explain"><TextArea value={form.stepExplain} onChange={(e) => updateField("stepExplain", e.target.value)} placeholder="Optional Explain note" /></Field><Field label="Penalise"><TextArea value={form.stepPenalise} onChange={(e) => updateField("stepPenalise", e.target.value)} placeholder="Optional Penalise note" /></Field></> : <div style={styles.assessmentBadgeWrap}>{(form.assessmentSections || []).map((code) => <Badge key={code} tone="outline">Auto-linked: {code}</Badge>)}</div>}<ReviewFields form={form} updateField={updateField} /><div style={styles.buttonRow}><ActionButton onClick={() => addIncident()}>Log {form.incidentType}</ActionButton><ActionButton variant="outline" onClick={() => { closeAllPanels(); resetFastFields(); }}>Cancel</ActionButton></div></Overlay>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "#f8fafc", padding: 16, fontFamily: "Arial, sans-serif", color: "#0f172a" },
  container: { maxWidth: 1280, margin: "0 auto", display: "flex", flexDirection: "column", gap: 24 },
  card: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 20, boxShadow: "0 1px 2px rgba(15,23,42,0.05)", overflow: "hidden" },
  cardHeader: { padding: "20px 20px 0 20px" },
  cardTitle: { margin: 0, fontSize: 28, lineHeight: 1.2 },
  cardSubtitle: { margin: "8px 0 0 0", color: "#475569", fontSize: 14 },
  cardBody: { padding: 20 },
  gridFour: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 },
  twoColumn: { display: "grid", gridTemplateColumns: "minmax(360px, 520px) minmax(0, 1fr)", gap: 24 },
  field: { display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 },
  label: { fontSize: 14, fontWeight: 600 },
  input: { width: "100%", height: 46, boxSizing: "border-box", border: "1px solid #cbd5e1", borderRadius: 12, padding: "0 12px", fontSize: 14, background: "#fff" },
  select: { width: "100%", height: 46, boxSizing: "border-box", border: "1px solid #cbd5e1", borderRadius: 12, padding: "0 12px", fontSize: 14, background: "#fff" },
  textarea: { width: "100%", minHeight: 100, boxSizing: "border-box", border: "1px solid #cbd5e1", borderRadius: 12, padding: 12, fontSize: 14, resize: "vertical", background: "#fff" },
  buttonBase: { minHeight: 44, borderRadius: 12, border: "1px solid transparent", padding: "10px 14px", fontSize: 14, fontWeight: 600, cursor: "pointer" },
  buttonPrimary: { background: "#0f172a", color: "#fff" },
  buttonSecondary: { background: "#e2e8f0", color: "#0f172a" },
  buttonOutline: { background: "#fff", color: "#0f172a", border: "1px solid #cbd5e1" },
  buttonDanger: { background: "#fff1f2", color: "#be123c", border: "1px solid #fecdd3" },
  badgeBase: { display: "inline-flex", alignItems: "center", borderRadius: 999, padding: "6px 10px", fontSize: 12, fontWeight: 600 },
  badgeDefault: { background: "#0f172a", color: "#fff" },
  badgeMuted: { background: "#e2e8f0", color: "#0f172a" },
  badgeOutline: { background: "#fff", color: "#334155", border: "1px solid #cbd5e1" },
  timerBox: { borderRadius: 18, background: "#0f172a", color: "#fff", padding: 20 },
  timerTopRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" },
  timerMeta: { fontSize: 12, textTransform: "uppercase", letterSpacing: 1, color: "#cbd5e1" },
  timerHalf: { marginTop: 4, fontSize: 24, fontWeight: 700 },
  scoreboard: { display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 12, marginTop: 16, marginBottom: 8, background: "rgba(255,255,255,0.08)", borderRadius: 16, padding: 14 },
  scoreTeamBlock: { textAlign: "center" },
  scoreTeamName: { fontSize: 13, color: "#cbd5e1", marginBottom: 6 },
  scoreValue: { fontSize: 34, fontWeight: 700 },
  scoreDivider: { fontSize: 24, fontWeight: 700, color: "#cbd5e1" },
  timerClock: { marginTop: 16, fontSize: 56, fontWeight: 700, letterSpacing: 1 },
  timerStatus: { marginTop: 8, fontSize: 14, color: "#cbd5e1" },
  buttonRow: { display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 },
  periodGrid: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginTop: 16 },
  subheading: { fontSize: 18, fontWeight: 700 },
  helpText: { marginTop: 4, fontSize: 14, color: "#475569" },
  quickGridLarge: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12, marginTop: 14 },
  quickButton: { minHeight: 68, textAlign: "left", fontSize: 16 },
  tabRow: { display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16, marginBottom: 16 },
  logWrap: { display: "flex", flexDirection: "column", gap: 12, maxHeight: 700, overflowY: "auto", paddingRight: 4 },
  emptyBox: { border: "1px dashed #cbd5e1", background: "#fff", borderRadius: 16, padding: 32, textAlign: "center", color: "#64748b" },
  incidentCard: { border: "1px solid #e2e8f0", borderRadius: 16, padding: 16, background: "#fff" },
  incidentHeader: { display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", flexWrap: "wrap" },
  badgeWrap: { display: "flex", flexWrap: "wrap", gap: 8 },
  assessmentBadgeWrap: { display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 },
  incidentSummary: { marginTop: 10, fontSize: 15, fontWeight: 700 },
  offenceText: { marginTop: 8, fontSize: 13, fontWeight: 700, color: "#a16207" },
  incidentNotes: { marginTop: 8, fontSize: 14, color: "#475569", whiteSpace: "pre-wrap", lineHeight: 1.5 },
  misconductHeader: { display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 16 },
  sectionHeading: { fontSize: 16, fontWeight: 700, lineHeight: 1.4 },
  sectionIncidentList: { marginTop: 10, display: "flex", flexDirection: "column", gap: 10 },
  sectionIncidentItem: { borderTop: "1px solid #e2e8f0", paddingTop: 10 },
  sectionIncidentSummary: { fontWeight: 700, fontSize: 14 },
  overlayBackdrop: { position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 1000 },
  overlayPanel: { width: "min(760px, 100%)", maxHeight: "90vh", overflowY: "auto", background: "#fff", borderRadius: 20, padding: 20, boxShadow: "0 20px 60px rgba(15,23,42,0.25)" },
  overlayTitle: { fontSize: 26, fontWeight: 700 },
  overlayText: { marginTop: 6, color: "#475569", fontSize: 14 },
  overlaySectionLabel: { marginTop: 12, marginBottom: 10, fontSize: 14, fontWeight: 700 },
  teamToggleRow: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginTop: 14, marginBottom: 14 },
  toggleButton: { minHeight: 58, fontSize: 16 },
  numberGrid: { display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10, marginBottom: 14 },
  numberButton: { minHeight: 54, fontSize: 18, fontWeight: 700 },
};