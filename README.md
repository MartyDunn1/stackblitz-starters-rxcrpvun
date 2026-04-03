import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CalendarDays,
  ClipboardList,
  Clock3,
  Download,
  FileText,
  FileText as WordIcon,
  PauseCircle,
  PlayCircle,
  Printer,
  ShieldAlert,
  Square,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";

const INCIDENT_TYPES = [
  "Foul",
  "Corner Kick",
  "Offside",
  "Goal Kick",
  "Penalty Kick",
  "Caution",
  "Dismissal",
];

const QUICK_INCIDENT_TYPES = [
  "Foul",
  "Corner Kick",
  "Offside",
  "Goal Kick",
  "Penalty Kick",
  "Caution",
  "Dismissal",
];

const TEAMS = ["Home", "Away"];

const CAUTION_CODES = [
  {
    code: "C1-AA",
    parent: "C1",
    label: "Unsporting Behaviour - Adopting an aggressive attitude",
  },
  { code: "C1-DI", parent: "C1", label: "Unsporting Behaviour - Simulation" },
  { code: "C1-DP", parent: "C1", label: "Unsporting Behaviour - Dangerous play" },
  { code: "C1-FT", parent: "C1", label: "Unsporting Behaviour - Foul tackle" },
  { code: "C1-GC", parent: "C1", label: "Unsporting Behaviour - Goal celebration" },
  { code: "C1-HB", parent: "C1", label: "Unsporting Behaviour - Handball" },
  { code: "C1-RP", parent: "C1", label: "Unsporting Behaviour - Reckless play" },
  { code: "C1-SP", parent: "C1", label: "Unsporting Behaviour - Pushing or pulling an opponent" },
  { code: "C1-TR", parent: "C1", label: "Unsporting Behaviour - Tripping" },
  { code: "C1-UB", parent: "C1", label: "Unsporting Behaviour - Unspecified behaviour" },
  { code: "C2", parent: "C2", label: "Dissent" },
  { code: "C3", parent: "C3", label: "Persistently infringing the Laws of the Game" },
  { code: "C4", parent: "C4", label: "Delays the restart of play" },
  { code: "C5", parent: "C5", label: "Fails to respect the required distance at a restart" },
  {
    code: "C6",
    parent: "C6",
    label: "Enters or re-enters the field of play without the referee's permission",
  },
  {
    code: "C7",
    parent: "C7",
    label: "Deliberately leaves the field of play without the referee's permission",
  },
];

const DISMISSAL_CODES = [
  { code: "S1", label: "Serious foul play" },
  { code: "S2", label: "Violent conduct" },
  { code: "S3", label: "Spitting" },
  {
    code: "S4",
    label: "Denies a goal or an obvious goal-scoring opportunity by deliberate handball",
  },
  {
    code: "S5",
    label: "Denies an obvious goal-scoring opportunity by an offence punishable by a free kick or penalty kick",
  },
  { code: "S6", label: "Use of offensive, insulting or abusive language" },
  { code: "S7", label: "Receives a second yellow card in the same match" },
];

const initialForm = {
  minute: "0",
  incidentType: "Foul",
  notes: "",
  team: "",
  playerNumber: "",
  offenceCode: "",
};

const initialMatch = {
  competition: "",
  venue: "",
  referee: "",
  matchDate: "",
  kickOff: "",
  homeTeamName: "Home",
  awayTeamName: "Away",
};

function buildSummary(form, matchDetails) {
  const bits = [`${form.minute || "?"}'`, form.incidentType];

  if (form.incidentType === "Caution" || form.incidentType === "Dismissal") {
    const resolvedTeam =
      form.team === "Home"
        ? matchDetails.homeTeamName || "Home"
        : form.team === "Away"
          ? matchDetails.awayTeamName || "Away"
          : "";

    if (resolvedTeam) bits.push(`- ${resolvedTeam}`);
    if (form.playerNumber) bits.push(`#${form.playerNumber}`);
    if (form.offenceCode) bits.push(`(${form.offenceCode})`);
  }

  return bits.join(" ");
}

function getOffenceLabel(incidentType, code) {
  if (!code) return "";
  const pool = incidentType === "Caution" ? CAUTION_CODES : DISMISSAL_CODES;
  return pool.find((item) => item.code === code)?.label || "";
}

function formatClock(totalSeconds) {
  const safeSeconds = Math.max(0, totalSeconds || 0);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function deriveMatchMinute(totalSeconds) {
  return String(Math.floor(Math.max(0, totalSeconds || 0) / 60));
}

function escapeCsv(value) {
  const text = `${value ?? ""}`;
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function escapeHtml(value) {
  return `${value ?? ""}`
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function runSelfTests() {
  console.assert(
    escapeCsv("Line 1\nLine 2").startsWith('"') && escapeCsv("Line 1\nLine 2").endsWith('"'),
    "escapeCsv should wrap multiline values in quotes"
  );
  console.assert(
    buildSummary(
      { minute: "12", incidentType: "Caution", team: "Home", playerNumber: "4", offenceCode: "C2" },
      { homeTeamName: "Rovers", awayTeamName: "United" }
    ) === "12' Caution - Rovers #4 (C2)",
    "buildSummary should include disciplinary details"
  );
  console.assert(
    getOffenceLabel("Dismissal", "S2") === "Violent conduct",
    "getOffenceLabel should resolve dismissal codes"
  );
  console.assert(formatClock(125) === "02:05", "formatClock should pad minutes and seconds");
  console.assert(deriveMatchMinute(3599) === "59", "deriveMatchMinute should return the elapsed minute");
}

runSelfTests();

export default function FootballIncidentRecorderApp() {
  const [matchDetails, setMatchDetails] = useState(initialMatch);
  const [form, setForm] = useState(initialForm);
  const [incidents, setIncidents] = useState([]);
  const [filter, setFilter] = useState("All");
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [currentHalf, setCurrentHalf] = useState(1);

  useEffect(() => {
    if (!timerRunning) return undefined;

    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timerRunning]);

  useEffect(() => {
    setForm((prev) => ({ ...prev, minute: deriveMatchMinute(elapsedSeconds) }));
  }, [elapsedSeconds]);

  const offenceOptions = useMemo(() => {
    if (form.incidentType === "Caution") return CAUTION_CODES;
    if (form.incidentType === "Dismissal") return DISMISSAL_CODES;
    return [];
  }, [form.incidentType]);

  const filteredIncidents = useMemo(() => {
    if (filter === "All") return incidents;
    return incidents.filter((item) => item.incidentType === filter);
  }, [incidents, filter]);

  const misconductIncidents = useMemo(
    () => incidents.filter((item) => item.incidentType === "Caution" || item.incidentType === "Dismissal"),
    [incidents]
  );

  const requiresDisciplineFields =
    form.incidentType === "Caution" || form.incidentType === "Dismissal";

  const clockText = formatClock(elapsedSeconds);
  const liveMatchMinute = deriveMatchMinute(elapsedSeconds);

  const updateField = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "incidentType" && value !== "Caution" && value !== "Dismissal"
        ? { team: "", playerNumber: "", offenceCode: "" }
        : {}),
      ...(key === "incidentType" ? { offenceCode: "" } : {}),
    }));
  };

  const updateMatchField = (key, value) => {
    setMatchDetails((prev) => ({ ...prev, [key]: value }));
  };

  const startGame = () => {
    setElapsedSeconds(0);
    setCurrentHalf(1);
    setTimerRunning(true);
    setForm((prev) => ({ ...prev, minute: "0" }));
  };

  const endHalf = () => {
    setTimerRunning(false);
    setCurrentHalf((prev) => Math.min(prev + 1, 2));
  };

  const startNextHalf = () => {
    setElapsedSeconds(0);
    setTimerRunning(true);
  };

  const addIncident = (overrideType) => {
    const incidentType = overrideType || form.incidentType;
    const minute = deriveMatchMinute(elapsedSeconds);

    if (!incidentType) return;
    if (!timerRunning && elapsedSeconds === 0) return;

    const disciplinaryType = incidentType === "Caution" || incidentType === "Dismissal";
    if (disciplinaryType && (!form.team || !form.playerNumber || !form.offenceCode)) return;

    const resolvedTeamName =
      form.team === "Home"
        ? matchDetails.homeTeamName || "Home"
        : form.team === "Away"
          ? matchDetails.awayTeamName || "Away"
          : "";

    const payload = {
      ...form,
      minute,
      incidentType,
    };

    const record = {
      id: crypto.randomUUID(),
      ...payload,
      half: currentHalf,
      clockTime: clockText,
      resolvedTeamName,
      offenceLabel: getOffenceLabel(payload.incidentType, payload.offenceCode),
      createdAt: new Date().toISOString(),
      summary: buildSummary(payload, matchDetails),
    };

    setIncidents((prev) =>
      [...prev, record].sort((a, b) => {
        if (Number(a.half) !== Number(b.half)) return Number(a.half) - Number(b.half);
        return Number(a.minute || 0) - Number(b.minute || 0);
      })
    );

    setForm((prev) => ({
      ...initialForm,
      minute,
      incidentType: disciplinaryType ? prev.incidentType : incidentType,
    }));
  };

  const deleteIncident = (id) => {
    setIncidents((prev) => prev.filter((item) => item.id !== id));
  };

  const exportJson = () => {
    downloadFile(
      "football-incidents.json",
      JSON.stringify({ matchDetails, currentHalf, incidents }, null, 2),
      "application/json"
    );
  };

  const exportCsv = () => {
    const headers = [
      "Competition",
      "Match Date",
      "Kick Off",
      "Venue",
      "Referee",
      "Home Team",
      "Away Team",
      "Half",
      "Clock Time",
      "Minute",
      "Incident Type",
      "Team Side",
      "Team Name",
      "Player Number",
      "Offence Code",
      "Offence Description",
      "Notes",
      "Summary",
    ];

    const rows = incidents.map((incident) => [
      matchDetails.competition,
      matchDetails.matchDate,
      matchDetails.kickOff,
      matchDetails.venue,
      matchDetails.referee,
      matchDetails.homeTeamName,
      matchDetails.awayTeamName,
      incident.half,
      incident.clockTime,
      incident.minute,
      incident.incidentType,
      incident.team,
      incident.resolvedTeamName,
      incident.playerNumber,
      incident.offenceCode,
      incident.offenceLabel,
      incident.notes,
      incident.summary,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((value) => escapeCsv(value)).join(","))
      .join("\n");

    downloadFile("football-incidents.csv", csv, "text/csv;charset=utf-8");
  };

  const exportWordSummary = () => {
    const incidentRows = incidents.length
      ? incidents
          .map(
            (incident, index) => `
              <tr>
                <td>${index + 1}</td>
                <td>Half ${escapeHtml(incident.half)}</td>
                <td>${escapeHtml(incident.clockTime)}</td>
                <td>${escapeHtml(incident.minute)}'</td>
                <td>${escapeHtml(incident.incidentType)}</td>
                <td>${escapeHtml(incident.resolvedTeamName || incident.team)}</td>
                <td>${escapeHtml(incident.playerNumber)}</td>
                <td>${escapeHtml(incident.offenceCode)}</td>
                <td>${escapeHtml(incident.offenceLabel)}</td>
                <td style="white-space: pre-wrap;">${escapeHtml(incident.notes)}</td>
                <td>${escapeHtml(incident.summary)}</td>
              </tr>
            `
          )
          .join("")
      : `
          <tr>
            <td colspan="11">No incidents recorded.</td>
          </tr>
        `;

    const documentHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
        <head>
          <meta charset="utf-8" />
          <title>Match Incident Summary</title>
          <!--[if gte mso 9]>
          <xml>
            <w:WordDocument>
              <w:View>Print</w:View>
              <w:Zoom>90</w:Zoom>
              <w:DoNotOptimizeForBrowser/>
            </w:WordDocument>
          </xml>
          <![endif]-->
          <style>
            body { font-family: Arial, sans-serif; color: #111827; margin: 24px; }
            h1, h2, h3, p { margin: 0 0 10px; }
            .meta { margin: 16px 0 24px; }
            .meta p { margin: 4px 0; }
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #cbd5e1; padding: 8px; vertical-align: top; font-size: 11pt; }
            th { background: #f1f5f9; text-align: left; }
          </style>
        </head>
        <body>
          <h1>Match Incident Summary</h1>
          <h2>${escapeHtml(matchDetails.homeTeamName || "Home")} v ${escapeHtml(matchDetails.awayTeamName || "Away")}</h2>
          <div class="meta">
            <p><strong>Competition:</strong> ${escapeHtml(matchDetails.competition || "-")}</p>
            <p><strong>Date:</strong> ${escapeHtml(matchDetails.matchDate || "-")}</p>
            <p><strong>Kick-off:</strong> ${escapeHtml(matchDetails.kickOff || "-")}</p>
            <p><strong>Venue:</strong> ${escapeHtml(matchDetails.venue || "-")}</p>
            <p><strong>Referee:</strong> ${escapeHtml(matchDetails.referee || "-")}</p>
            <p><strong>Total incidents:</strong> ${incidents.length}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Half</th>
                <th>Clock</th>
                <th>Minute</th>
                <th>Incident</th>
                <th>Team</th>
                <th>Player #</th>
                <th>Code</th>
                <th>Offence Description</th>
                <th>Notes</th>
                <th>Summary</th>
              </tr>
            </thead>
            <tbody>${incidentRows}</tbody>
          </table>
        </body>
      </html>
    `;

    downloadFile("match-incident-summary.doc", documentHtml, "application/msword");
  };

  const printMisconductReport = () => {
    const reportWindow = window.open("", "_blank", "width=1000,height=800");
    if (!reportWindow) return;

    const reportRows = misconductIncidents
      .map(
        (incident, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>Half ${escapeHtml(incident.half)}</td>
            <td>${escapeHtml(incident.clockTime)}</td>
            <td>${escapeHtml(incident.minute)}'</td>
            <td>${escapeHtml(incident.incidentType)}</td>
            <td>${escapeHtml(incident.resolvedTeamName || incident.team)}</td>
            <td>${escapeHtml(incident.playerNumber)}</td>
            <td>${escapeHtml(incident.offenceCode)}</td>
            <td>${escapeHtml(incident.offenceLabel)}</td>
            <td style="white-space: pre-wrap;">${escapeHtml(incident.notes)}</td>
          </tr>
        `
      )
      .join("");

    reportWindow.document.write(`
      <html>
        <head>
          <title>Misconduct Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111827; }
            h1, h2, h3 { margin: 0 0 12px; }
            .meta { margin-bottom: 24px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
            .meta div { padding: 10px 12px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 18px; }
            th, td { border: 1px solid #d1d5db; padding: 10px; text-align: left; vertical-align: top; font-size: 12px; }
            th { background: #f3f4f6; }
            .empty { padding: 24px; border: 1px dashed #cbd5e1; border-radius: 12px; margin-top: 16px; }
            @media print { body { padding: 0; } button { display: none; } }
          </style>
        </head>
        <body>
          <h1>Misconduct Report</h1>
          <h3>${escapeHtml(matchDetails.homeTeamName || "Home")} vs ${escapeHtml(matchDetails.awayTeamName || "Away")}</h3>
          <div class="meta">
            <div><strong>Competition:</strong> ${escapeHtml(matchDetails.competition || "-")}</div>
            <div><strong>Date:</strong> ${escapeHtml(matchDetails.matchDate || "-")}</div>
            <div><strong>Kick-off:</strong> ${escapeHtml(matchDetails.kickOff || "-")}</div>
            <div><strong>Venue:</strong> ${escapeHtml(matchDetails.venue || "-")}</div>
            <div><strong>Referee:</strong> ${escapeHtml(matchDetails.referee || "-")}</div>
            <div><strong>Total misconduct incidents:</strong> ${misconductIncidents.length}</div>
          </div>
          ${misconductIncidents.length
            ? `<table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Half</th>
                    <th>Clock</th>
                    <th>Minute</th>
                    <th>Type</th>
                    <th>Team</th>
                    <th>Player #</th>
                    <th>Code</th>
                    <th>Description</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>${reportRows}</tbody>
              </table>`
            : `<div class="empty">No cautions or dismissals have been recorded for this match.</div>`}
          <script>
            window.onload = function () { window.print(); };
          </script>
        </body>
      </html>
    `);
    reportWindow.document.close();
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Trophy className="h-6 w-6" />
              Match setup
            </CardTitle>
            <p className="text-sm text-slate-600">
              Set the match context once, then record incidents throughout the game.
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="grid gap-2">
                <Label htmlFor="competition">Competition</Label>
                <Input
                  id="competition"
                  placeholder="e.g. County Cup"
                  value={matchDetails.competition}
                  onChange={(e) => updateMatchField("competition", e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="matchDate">Match date</Label>
                <Input
                  id="matchDate"
                  type="date"
                  value={matchDetails.matchDate}
                  onChange={(e) => updateMatchField("matchDate", e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="kickOff">Kick-off</Label>
                <Input
                  id="kickOff"
                  type="time"
                  value={matchDetails.kickOff}
                  onChange={(e) => updateMatchField("kickOff", e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="venue">Venue</Label>
                <Input
                  id="venue"
                  placeholder="e.g. Main Stadium"
                  value={matchDetails.venue}
                  onChange={(e) => updateMatchField("venue", e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="referee">Referee</Label>
                <Input
                  id="referee"
                  placeholder="Referee name"
                  value={matchDetails.referee}
                  onChange={(e) => updateMatchField("referee", e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="homeTeamName">Home team</Label>
                <Input
                  id="homeTeamName"
                  placeholder="Home team name"
                  value={matchDetails.homeTeamName}
                  onChange={(e) => updateMatchField("homeTeamName", e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="awayTeamName">Away team</Label>
                <Input
                  id="awayTeamName"
                  placeholder="Away team name"
                  value={matchDetails.awayTeamName}
                  onChange={(e) => updateMatchField("awayTeamName", e.target.value)}
                />
              </div>
              <div className="rounded-2xl border bg-white p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <CalendarDays className="h-4 w-4" />
                  Fixture preview
                </div>
                <p className="mt-2 text-base font-semibold text-slate-900">
                  {matchDetails.homeTeamName || "Home"} vs {matchDetails.awayTeamName || "Away"}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {matchDetails.competition || "Competition"} • {matchDetails.venue || "Venue"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-[460px_1fr]">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Clock3 className="h-6 w-6" />
                Match timer and capture
              </CardTitle>
              <p className="text-sm text-slate-600">
                Start the game clock, then record incidents on the exact minute the button is pressed.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-2xl border bg-slate-900 p-5 text-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-wide text-slate-300">Current half</p>
                    <p className="text-xl font-semibold">Half {currentHalf}</p>
                  </div>
                  <Badge variant="secondary" className="text-sm">
                    Match minute {liveMatchMinute}'
                  </Badge>
                </div>
                <div className="mt-4 text-5xl font-bold tabular-nums">{clockText}</div>
                <p className="mt-2 text-sm text-slate-300">
                  {timerRunning ? "Clock running" : elapsedSeconds > 0 ? "Clock paused" : "Ready to start"}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button onClick={startGame} className="bg-white text-slate-900 hover:bg-slate-100">
                    <PlayCircle className="mr-2 h-4 w-4" />
                    Start game
                  </Button>
                  <Button variant="secondary" onClick={endHalf} disabled={!timerRunning}>
                    <PauseCircle className="mr-2 h-4 w-4" />
                    End half
                  </Button>
                  <Button variant="outline" onClick={startNextHalf} disabled={timerRunning || currentHalf >= 2}>
                    <PlayCircle className="mr-2 h-4 w-4" />
                    Start next half
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setTimerRunning(false);
                      setElapsedSeconds(0);
                      setCurrentHalf(1);
                      setForm((prev) => ({ ...prev, minute: "0" }));
                    }}
                  >
                    <Square className="mr-2 h-4 w-4" />
                    Reset timer
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <Label className="text-base">Quick incident buttons</Label>
                  <p className="text-sm text-slate-600">
                    Tap once to record the incident at the live match minute.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {QUICK_INCIDENT_TYPES.map((type) => (
                    <Button
                      key={type}
                      variant={form.incidentType === type ? "default" : "outline"}
                      className="h-14 justify-start rounded-2xl text-left"
                      onClick={() => {
                        updateField("incidentType", type);
                        if (type === "Caution" || type === "Dismissal") return;
                        addIncident(type);
                      }}
                      disabled={!timerRunning && elapsedSeconds === 0}
                    >
                      {type}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border bg-white p-4">
                <div>
                  <p className="text-base font-semibold text-slate-900">Selected incident details</p>
                  <p className="text-sm text-slate-600">
                    Use this for notes, cautions and dismissals before recording the incident.
                  </p>
                </div>

                <div className="grid gap-2">
                  <Label>Incident type</Label>
                  <Select value={form.incidentType} onValueChange={(value) => updateField("incidentType", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select incident" />
                    </SelectTrigger>
                    <SelectContent>
                      {INCIDENT_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="liveMinute">Recorded minute</Label>
                  <Input id="liveMinute" value={`${liveMatchMinute}'`} readOnly />
                </div>

                {requiresDisciplineFields && (
                  <div className="space-y-4 rounded-2xl border bg-amber-50 p-4">
                    <div>
                      <p className="text-sm font-medium text-amber-900">Disciplinary details</p>
                      <p className="text-xs text-amber-800">Required for cautions and dismissals.</p>
                    </div>

                    <div className="grid gap-2">
                      <Label>Team</Label>
                      <Select value={form.team} onValueChange={(value) => updateField("team", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Home or Away" />
                        </SelectTrigger>
                        <SelectContent>
                          {TEAMS.map((team) => (
                            <SelectItem key={team} value={team}>
                              {team}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="playerNumber">Player number</Label>
                      <Input
                        id="playerNumber"
                        type="number"
                        min="1"
                        max="99"
                        placeholder="e.g. 4"
                        value={form.playerNumber}
                        onChange={(e) => updateField("playerNumber", e.target.value)}
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label>Offence code</Label>
                      <Select value={form.offenceCode} onValueChange={(value) => updateField("offenceCode", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select offence code" />
                        </SelectTrigger>
                        <SelectContent>
                          {offenceOptions.map((item) => (
                            <SelectItem key={item.code} value={item.code}>
                              {item.code} - {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                <div className="grid gap-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add context, referee notes, player reactions, location on pitch..."
                    value={form.notes}
                    onChange={(e) => updateField("notes", e.target.value)}
                    className="min-h-[110px]"
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button onClick={() => addIncident()} disabled={!timerRunning && elapsedSeconds === 0}>
                    Add selected incident
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setForm((prev) => ({ ...initialForm, incidentType: prev.incidentType, minute: liveMatchMinute }))}
                  >
                    Clear details
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-2xl">
                    <ClipboardList className="h-6 w-6" />
                    Incident log and reports
                  </CardTitle>
                  <p className="text-sm text-slate-600">
                    {incidents.length} recorded incident{incidents.length === 1 ? "" : "s"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" onClick={exportJson} disabled={!incidents.length}>
                    <Download className="mr-2 h-4 w-4" />
                    Export JSON
                  </Button>
                  <Button variant="outline" onClick={exportCsv} disabled={!incidents.length}>
                    <FileText className="mr-2 h-4 w-4" />
                    Export CSV
                  </Button>
                  <Button variant="outline" onClick={exportWordSummary} disabled={!incidents.length}>
                    <WordIcon className="mr-2 h-4 w-4" />
                    Export Word summary
                  </Button>
                  <Button variant="outline" onClick={printMisconductReport}>
                    <Printer className="mr-2 h-4 w-4" />
                    Print misconduct report
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="log" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="log">Incident log</TabsTrigger>
                  <TabsTrigger value="misconduct">Misconduct summary</TabsTrigger>
                </TabsList>

                <TabsContent value="log" className="space-y-4">
                  <div className="flex flex-wrap gap-3">
                    <Select value={filter} onValueChange={setFilter}>
                      <SelectTrigger className="w-[200px]">
                        <SelectValue placeholder="Filter incidents" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All incidents</SelectItem>
                        {INCIDENT_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <ScrollArea className="h-[58vh] pr-4">
                    <div className="space-y-4">
                      {filteredIncidents.length === 0 ? (
                        <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-sm text-slate-500">
                          No incidents recorded yet.
                        </div>
                      ) : (
                        filteredIncidents.map((incident, index) => (
                          <div key={incident.id} className="rounded-2xl border bg-white p-4 shadow-sm">
                            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                              <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge variant="secondary">Half {incident.half}</Badge>
                                  <Badge variant="secondary">{incident.clockTime}</Badge>
                                  <Badge variant="secondary">{incident.minute}'</Badge>
                                  <Badge>{incident.incidentType}</Badge>
                                  {(incident.team || incident.playerNumber || incident.offenceCode) && (
                                    <Badge variant="outline">
                                      {[
                                        incident.resolvedTeamName || incident.team,
                                        incident.playerNumber ? `#${incident.playerNumber}` : null,
                                        incident.offenceCode,
                                      ]
                                        .filter(Boolean)
                                        .join(" • ")}
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm font-medium text-slate-900">{incident.summary}</p>
                                {incident.offenceLabel && (
                                  <p className="text-xs font-medium text-amber-700">{incident.offenceLabel}</p>
                                )}
                                {incident.notes && (
                                  <p className="text-sm leading-6 text-slate-600">{incident.notes}</p>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteIncident(incident.id)}
                                aria-label="Delete incident"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                            {index < filteredIncidents.length - 1 && <Separator className="mt-4" />}
                          </div>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="misconduct">
                  <div className="rounded-2xl border bg-white p-4">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold text-slate-900">Misconduct overview</p>
                        <p className="text-sm text-slate-600">
                          Cautions and dismissals for {matchDetails.homeTeamName || "Home"} vs {matchDetails.awayTeamName || "Away"}
                        </p>
                      </div>
                      <Badge variant="secondary">{misconductIncidents.length} total</Badge>
                    </div>

                    {misconductIncidents.length === 0 ? (
                      <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-slate-500">
                        No cautions or dismissals recorded yet.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {misconductIncidents.map((incident) => (
                          <div key={incident.id} className="rounded-2xl border p-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="secondary">Half {incident.half}</Badge>
                              <Badge variant="secondary">{incident.clockTime}</Badge>
                              <Badge variant="secondary">{incident.minute}'</Badge>
                              <Badge>{incident.incidentType}</Badge>
                              <Badge variant="outline">{incident.resolvedTeamName || incident.team}</Badge>
                              <Badge variant="outline">#{incident.playerNumber}</Badge>
                              <Badge variant="outline">{incident.offenceCode}</Badge>
                            </div>
                            <p className="mt-3 text-sm font-medium text-slate-900">{incident.offenceLabel}</p>
                            {incident.notes && <p className="mt-2 text-sm text-slate-600">{incident.notes}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-2xl shadow-sm">
          <CardContent className="flex flex-col gap-3 p-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <Users className="mt-0.5 h-5 w-5 text-slate-600" />
              <div>
                <p className="font-medium text-slate-900">Fast match-day workflow</p>
                <p className="text-sm text-slate-600">
                  Start the timer, tap the incident button when play stops, and add notes or disciplinary details only when needed.
                </p>
              </div>
            </div>
            <div className="text-sm text-slate-600">
              {matchDetails.referee ? `Referee: ${matchDetails.referee}` : "Add the referee name in match setup."}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
