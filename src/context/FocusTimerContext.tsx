import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { TimerMode } from '../types';
import { useData } from './DataContext';

interface FocusTimerContextType {
  mode: TimerMode;
  timeLeft: number; // in seconds
  totalDuration: number; // in seconds
  isRunning: boolean;
  activeTaskId: string | null;
  activeTaskTitle: string | null;
  notificationMessage: string | null;
  dismissNotification: () => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  setMode: (mode: TimerMode) => void;
  setCustomDuration: (minutes: number) => void;
  associateTask: (taskId: string | null, taskTitle?: string | null) => void;
  formatTime: (seconds: number) => string;
}

const FocusTimerContext = createContext<FocusTimerContextType | null>(null);

// Audio synthesis for session completion chime using Web Audio API (cross-browser, no asset fetch required)
function playCompletionChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    // Arpeggio chord frequency chime
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15); // E5
    osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.3); // G5
    osc.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.45); // C6

    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.85);
  } catch (e) {
    // Ignore audio permission restrictions if user hasn't interacted
    console.debug('Audio chime skipped:', e);
  }
}

export const FocusTimerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data, addFocusSession } = useData();
  const settings = data.settings;

  const [mode, setTimerModeState] = useState<TimerMode>('focus');
  const [totalDuration, setTotalDuration] = useState<number>(() => (settings.defaultFocusDuration || 25) * 60);
  const [timeLeft, setTimeLeft] = useState<number>(() => (settings.defaultFocusDuration || 25) * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [activeTaskTitle, setActiveTaskTitle] = useState<string | null>(null);
  const [notificationMessage, setNotificationMessage] = useState<string | null>(null);

  const endTimeRef = useRef<number | null>(null);

  // Update total duration when mode changes
  const setMode = (newMode: TimerMode) => {
    setIsRunning(false);
    endTimeRef.current = null;
    setTimerModeState(newMode);

    let minutes = settings.defaultFocusDuration || 25;
    if (newMode === 'shortBreak') minutes = settings.defaultShortBreak || 5;
    if (newMode === 'longBreak') minutes = settings.defaultLongBreak || 15;

    const seconds = minutes * 60;
    setTotalDuration(seconds);
    setTimeLeft(seconds);
  };

  const setCustomDuration = (minutes: number) => {
    setIsRunning(false);
    endTimeRef.current = null;
    const seconds = Math.max(1, minutes) * 60;
    setTotalDuration(seconds);
    setTimeLeft(seconds);
  };

  const startTimer = () => {
    if (isRunning) return;
    endTimeRef.current = Date.now() + timeLeft * 1000;
    setIsRunning(true);
  };

  const pauseTimer = () => {
    if (!isRunning) return;
    if (endTimeRef.current) {
      const remaining = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));
      setTimeLeft(remaining);
    }
    endTimeRef.current = null;
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    endTimeRef.current = null;
    setTimeLeft(totalDuration);
  };

  const associateTask = (taskId: string | null, taskTitle?: string | null) => {
    setActiveTaskId(taskId);
    setActiveTaskTitle(taskTitle || null);
  };

  const dismissNotification = () => {
    setNotificationMessage(null);
  };

  // Timer tick effect based on wall clock (avoids drift on background tab or re-renders)
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      if (!endTimeRef.current) return;
      const remaining = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));

      if (remaining <= 0) {
        clearInterval(interval);
        setIsRunning(false);
        setTimeLeft(0);
        endTimeRef.current = null;

        // Session complete!
        playCompletionChime();

        const durationMins = Math.round(totalDuration / 60);

        if (mode === 'focus') {
          addFocusSession({
            mode: 'focus',
            durationMinutes: durationMins,
            completedAt: new Date().toISOString(),
            taskId: activeTaskId || undefined,
            taskTitle: activeTaskTitle || undefined,
          });

          setNotificationMessage(
            `Focus session complete! You logged ${durationMins} deep focus minutes.` +
              (activeTaskTitle ? ` Associated with: "${activeTaskTitle}".` : '')
          );
        } else {
          setNotificationMessage(`Break finished! Ready to get back into the flow?`);
        }
      } else {
        setTimeLeft(remaining);
      }
    }, 250);

    return () => clearInterval(interval);
  }, [isRunning, totalDuration, mode, activeTaskId, activeTaskTitle, addFocusSession]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <FocusTimerContext.Provider
      value={{
        mode,
        timeLeft,
        totalDuration,
        isRunning,
        activeTaskId,
        activeTaskTitle,
        notificationMessage,
        dismissNotification,
        startTimer,
        pauseTimer,
        resetTimer,
        setMode,
        setCustomDuration,
        associateTask,
        formatTime,
      }}
    >
      {children}
    </FocusTimerContext.Provider>
  );
};

export const useFocusTimer = () => {
  const context = useContext(FocusTimerContext);
  if (!context) throw new Error('useFocusTimer must be used within FocusTimerProvider');
  return context;
};
