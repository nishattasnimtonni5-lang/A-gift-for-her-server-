import crypto from "crypto";
import { Request, Response } from "express";
import { getRequestUserId } from "../middleware/auth.middleware";
import { StudySession } from "../models/StudySession";
import { UserSettings } from "../models/UserSettings";
import { ApiError } from "../utils/ApiError";
import { serializeStudySession } from "../utils/serializers";

export async function saveStudySession(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const { subject, subjectId, duration, sessionType, completedAt } = req.body as {
    subject?: string;
    subjectId?: string | null;
    duration: number;
    sessionType?: "pomodoro" | "manual";
    completedAt?: string;
  };

  const settings = await UserSettings.findOne({ userId });
  if (!settings) {
    throw new ApiError(404, "User settings not found.");
  }

  const targetSubjectId =
    subjectId !== undefined ? subjectId : settings.preferences.study.activeSubjectId;
  const matchedSubject = settings.preferences.study.subjects.find(
    (s) => s.id === targetSubjectId || (subject && s.name === subject)
  );

  const resolvedSubjectName =
    subject?.trim() || matchedSubject?.name || "General Focus";

  if (matchedSubject) {
    matchedSubject.completedMinutes = Math.max(
      0,
      matchedSubject.completedMinutes + duration
    );
    await settings.save();
  }

  const session = await StudySession.create({
    subject: resolvedSubjectName,
    subjectId: matchedSubject?.id ?? targetSubjectId ?? null,
    duration,
    sessionType: sessionType ?? "pomodoro",
    completedAt: completedAt ? new Date(completedAt) : new Date(),
    userId,
  });

  res.status(201).json({
    success: true,
    data: {
      session: serializeStudySession(session),
      subjects: settings.preferences.study.subjects,
    },
  });
}

export async function getStudyHistory(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const sessions = await StudySession.find({ userId })
    .sort({ completedAt: -1 })
    .limit(100);

  res.status(200).json({
    success: true,
    data: sessions.map(serializeStudySession),
  });
}

export async function getTotalStudyTime(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const sessions = await StudySession.find({ userId });

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  let totalMinutes = 0;
  let minutesToday = 0;
  let sessionsToday = 0;
  let totalPomodoroSessions = 0;

  for (const s of sessions) {
    totalMinutes += s.duration;
    if (s.sessionType === "pomodoro") {
      totalPomodoroSessions += 1;
    }
    if (s.completedAt >= startOfToday) {
      minutesToday += s.duration;
      if (s.sessionType === "pomodoro") {
        sessionsToday += 1;
      }
    }
  }

  res.status(200).json({
    success: true,
    data: {
      totalMinutes,
      totalHours: Number((totalMinutes / 60).toFixed(2)),
      totalSessions: sessions.length,
      totalPomodoroSessions,
      sessionsToday,
      minutesToday,
    },
  });
}

export async function getSubjectProgress(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const settings = await UserSettings.findOne({ userId });
  if (!settings) {
    throw new ApiError(404, "User settings not found.");
  }

  const subjects = settings.preferences.study.subjects.map((s) => ({
    id: s.id,
    name: s.name,
    color: s.color,
    targetMinutes: s.targetMinutes,
    completedMinutes: s.completedMinutes,
    progressPercent: Math.min(
      100,
      Math.round((s.completedMinutes / Math.max(1, s.targetMinutes)) * 100)
    ),
  }));

  res.status(200).json({
    success: true,
    data: {
      activeSubjectId: settings.preferences.study.activeSubjectId ?? null,
      subjects,
      goals: settings.preferences.study.goals,
      durations: {
        focusMinutes: settings.preferences.study.focusMinutes,
        shortBreakMinutes: settings.preferences.study.shortBreakMinutes,
        longBreakMinutes: settings.preferences.study.longBreakMinutes,
      },
    },
  });
}

export async function updateStudyDurations(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const { focusMinutes, shortBreakMinutes, longBreakMinutes } = req.body;

  const settings = await UserSettings.findOne({ userId });
  if (!settings) {
    throw new ApiError(404, "User settings not found.");
  }

  settings.preferences.study.focusMinutes = focusMinutes;
  settings.preferences.study.shortBreakMinutes = shortBreakMinutes;
  settings.preferences.study.longBreakMinutes = longBreakMinutes;
  await settings.save();

  res.status(200).json({
    success: true,
    data: {
      focusMinutes,
      shortBreakMinutes,
      longBreakMinutes,
    },
  });
}

export async function setActiveStudySubject(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const activeSubjectId =
    typeof req.body?.activeSubjectId === "string" && req.body.activeSubjectId
      ? req.body.activeSubjectId
      : null;

  const settings = await UserSettings.findOne({ userId });
  if (!settings) {
    throw new ApiError(404, "User settings not found.");
  }

  settings.preferences.study.activeSubjectId = activeSubjectId;
  await settings.save();

  res.status(200).json({
    success: true,
    data: { activeSubjectId },
  });
}

export async function addStudySubject(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const settings = await UserSettings.findOne({ userId });
  if (!settings) {
    throw new ApiError(404, "User settings not found.");
  }

  const newSubj = {
    id: `subj-${crypto.randomUUID().slice(0, 8)}`,
    name: req.body.name,
    color: req.body.color ?? "pink",
    targetMinutes: req.body.targetMinutes ?? 180,
    completedMinutes: req.body.completedMinutes ?? 0,
  };

  settings.preferences.study.subjects.push(newSubj);
  if (!settings.preferences.study.activeSubjectId) {
    settings.preferences.study.activeSubjectId = newSubj.id;
  }
  await settings.save();

  res.status(201).json({
    success: true,
    data: newSubj,
  });
}

export async function updateStudySubject(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const settings = await UserSettings.findOne({ userId });
  if (!settings) {
    throw new ApiError(404, "User settings not found.");
  }

  const subject = settings.preferences.study.subjects.find(
    (s) => s.id === req.params.id
  );
  if (!subject) {
    throw new ApiError(404, "Study subject not found.");
  }

  if (req.body.name !== undefined) subject.name = req.body.name;
  if (req.body.color !== undefined) subject.color = req.body.color;
  if (req.body.targetMinutes !== undefined) {
    subject.targetMinutes = req.body.targetMinutes;
  }
  if (req.body.completedMinutes !== undefined) {
    subject.completedMinutes = req.body.completedMinutes;
  }

  await settings.save();

  res.status(200).json({
    success: true,
    data: subject,
  });
}

export async function deleteStudySubject(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const settings = await UserSettings.findOne({ userId });
  if (!settings) {
    throw new ApiError(404, "User settings not found.");
  }

  const beforeLen = settings.preferences.study.subjects.length;
  settings.preferences.study.subjects =
    settings.preferences.study.subjects.filter((s) => s.id !== req.params.id);

  if (settings.preferences.study.subjects.length === beforeLen) {
    throw new ApiError(404, "Study subject not found.");
  }

  if (settings.preferences.study.activeSubjectId === req.params.id) {
    settings.preferences.study.activeSubjectId = null;
  }

  await settings.save();

  res.status(200).json({
    success: true,
    message: "Subject deleted successfully.",
    data: { id: req.params.id },
  });
}

export async function addStudyGoal(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const settings = await UserSettings.findOne({ userId });
  if (!settings) {
    throw new ApiError(404, "User settings not found.");
  }

  const goal = {
    id: `sgoal-${crypto.randomUUID().slice(0, 8)}`,
    title: req.body.title,
    completed: false,
  };

  settings.preferences.study.goals.push(goal);
  await settings.save();

  res.status(201).json({
    success: true,
    data: goal,
  });
}

export async function toggleStudyGoal(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const settings = await UserSettings.findOne({ userId });
  if (!settings) {
    throw new ApiError(404, "User settings not found.");
  }

  const goal = settings.preferences.study.goals.find(
    (g) => g.id === req.params.id
  );
  if (!goal) {
    throw new ApiError(404, "Study goal not found.");
  }

  goal.completed = !goal.completed;
  await settings.save();

  res.status(200).json({
    success: true,
    data: goal,
  });
}

export async function deleteStudyGoal(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const settings = await UserSettings.findOne({ userId });
  if (!settings) {
    throw new ApiError(404, "User settings not found.");
  }

  const beforeLen = settings.preferences.study.goals.length;
  settings.preferences.study.goals = settings.preferences.study.goals.filter(
    (g) => g.id !== req.params.id
  );

  if (settings.preferences.study.goals.length === beforeLen) {
    throw new ApiError(404, "Study goal not found.");
  }

  await settings.save();

  res.status(200).json({
    success: true,
    message: "Study goal deleted successfully.",
    data: { id: req.params.id },
  });
}
