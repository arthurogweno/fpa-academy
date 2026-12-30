/**
 * FP&A Academy — weekly progress email.
 *
 * Paste this file into the Apps Script editor of the Google Sheet "FP&A Academy — Progress"
 * (Extensions → Apps Script), save, then run installWeeklyTrigger() once.
 * Every Sunday at about 18:00 Nairobi time it emails a one-page summary to RECIPIENT:
 * hours vs target, exams this week, weak topics and next week's focus.
 *
 * It only reads this Sheet, only sends to RECIPIENT, and refuses to run under any other account.
 * Free: one email a week is far below Apps Script's daily email quota.
 */
var RECIPIENT = "aa.ogweno@gmail.com";
var TZ_OFFSET_HOURS = 3; // Africa/Nairobi, no daylight saving

/** Run once from the editor: creates the Sunday 18:00 trigger (and removes old copies). */
function installWeeklyTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "sendWeeklyEmail") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("sendWeeklyEmail").timeBased()
    .onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(18).inTimezone("Africa/Nairobi").create();
}

/** The trigger target. Also safe to run by hand to preview the email. */
function sendWeeklyEmail() {
  var me = Session.getEffectiveUser().getEmail();
  if (String(me).toLowerCase() !== RECIPIENT) throw new Error("This script only runs for " + RECIPIENT + ".");
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var tab = function (name) { var sh = ss.getSheetByName(name); return sh ? sh.getDataRange().getValues() : []; };
  var mail = buildWeeklyEmail({ Focus: tab("Focus"), Exams: tab("Exams"), Hours: tab("Hours"), Weak: tab("Weak spots") }, new Date());
  MailApp.sendEmail({ to: RECIPIENT, subject: mail.subject, body: mail.text, htmlBody: mail.html, name: "FP&A Academy" });
}

/**
 * Pure function (no Google services), so it can be tested outside Apps Script.
 * tabs: { Focus, Exams, Hours, Weak } as 2-D arrays with a header row. now: a Date.
 */
function buildWeeklyEmail(tabs, now) {
  var DAY = 86400000;
  var local = new Date(now.getTime() + TZ_OFFSET_HOURS * 3600000);
  var iso = function (d) { return d.toISOString().slice(0, 10); };
  var asIso = function (v) { return v instanceof Date ? iso(new Date(v.getTime() + TZ_OFFSET_HOURS * 3600000)) : String(v).slice(0, 10); };
  // The week that just ended: Monday to Sunday (today, if run on Sunday evening).
  var dow = (local.getUTCDay() + 6) % 7; // Monday = 0
  var monday = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - dow * DAY);
  var weekStart = iso(monday), weekEnd = iso(new Date(monday.getTime() + 6 * DAY));
  var rows = function (t) { return (t || []).slice(1).filter(function (r) { return r.length && r[0] !== ""; }); };
  var focus = {};
  rows(tabs.Focus).forEach(function (r) { focus[String(r[0])] = r[1]; });

  var hoursRow = rows(tabs.Hours).filter(function (r) { return asIso(r[0]) === weekStart; })[0];
  var hours = hoursRow ? Number(hoursRow[1]) : 0;
  var target = hoursRow ? Number(hoursRow[2]) : Number(focus["Weekly target (hours)"] || 10);
  var last4 = rows(tabs.Hours).filter(function (r) { var d = asIso(r[0]); return d <= weekStart && d > iso(new Date(monday.getTime() - 28 * DAY)); });
  var avg4 = last4.length ? last4.reduce(function (a, r) { return a + Number(r[1]); }, 0) / 4 : 0;

  var exams = rows(tabs.Exams).filter(function (r) { var d = asIso(r[0]); return d >= weekStart && d <= weekEnd; });
  var passMark = function (r) { return r[1] === "phase" ? 85 : 80; };
  var passed = exams.filter(function (r) { return Number(r[3]) >= passMark(r); });
  var weak = rows(tabs.Weak).slice(0, 3);

  var fmt = function (n) { return (Math.round(n * 10) / 10).toFixed(1); };
  var gap = hours - target;
  var subject = "FP&A Academy · week of " + weekStart + ": " + fmt(hours) + " h of " + target + (passed.length ? " · " + passed.length + " exam" + (passed.length > 1 ? "s" : "") + " passed" : "");
  var lines = [];
  lines.push("Week " + weekStart + " to " + weekEnd);
  lines.push("");
  lines.push("HOURS: " + fmt(hours) + " of " + target + " (" + (gap >= 0 ? "+" : "") + fmt(gap) + "). Four-week average: " + fmt(avg4) + " a week.");
  lines.push("EXAMS THIS WEEK: " + (exams.length ? exams.map(function (r) { return (r[1] === "phase" ? "Phase " : "Module ") + r[2] + " " + r[3] + "%" + (Number(r[3]) >= passMark(r) ? " (passed)" : " (not yet)"); }).join("; ") : "none"));
  lines.push("WEAK TOPICS: " + (weak.length ? weak.map(function (r) { return r[0] + " " + r[1] + " (" + r[4] + "% missed)"; }).join("; ") : "none flagged"));
  lines.push("NEXT WEEK'S FOCUS: " + (focus["Next module"] || "open the app") + " (" + (focus["Checks done on next module (of 4)"] || 0) + " of 4 checks done).");
  lines.push("PROGRESS: " + (focus["Modules balanced"] || 0) + " of " + (focus["Modules in programme"] || 22) + " modules balance; " + (focus["Phase exams passed"] || 0) + " of 4 phase exams passed.");
  lines.push("");
  lines.push(gap >= 0 ? "On target. Keep the streak." : "Short by " + fmt(-gap) + " h. Book two 45-minute blocks before Wednesday.");
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  var html = '<div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:560px;color:#1c1c1e">'
    + '<h2 style="margin:0 0 4px;font-size:20px">FP&amp;A Academy: your week</h2>'
    + '<p style="margin:0 0 16px;color:#6e6e73">' + esc(lines[0]) + "</p>"
    + lines.slice(2, 7).map(function (l) { var i = l.indexOf(": "); return '<p style="margin:0 0 10px"><b style="color:#2f45c4">' + esc(l.slice(0, i)) + "</b><br>" + esc(l.slice(i + 2)) + "</p>"; }).join("")
    + '<p style="margin:16px 0 0;padding:12px;border-radius:12px;background:' + (gap >= 0 ? "#e7f7ee" : "#fff4e5") + '">' + esc(lines[8]) + "</p></div>";
  return { subject: subject, text: lines.join("\n"), html: html, hours: hours, target: target, exams: exams.length, passed: passed.length };
}

if (typeof module !== "undefined") module.exports = { buildWeeklyEmail: buildWeeklyEmail, sendWeeklyEmail: sendWeeklyEmail, installWeeklyTrigger: installWeeklyTrigger, RECIPIENT: RECIPIENT };
