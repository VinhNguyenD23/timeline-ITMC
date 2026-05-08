"use client";

import Image from "next/image";
import timeline from "./timeline.json";
import { useEffect, useMemo, useState } from "react";

type TimelineItem = {
  start: string;
  end: string;
  title: string;
  type: string;
};

type FlatItem = TimelineItem & {
  id: string;
  dayLabel: string;
  date: string;
  startAt: Date;
  endAt: Date;
};

const typeLabel: Record<string, string> = {
  ceremony: "Khai mạc",
  hacking: "Hacking",
  break: "Nghỉ",
  checkpoint: "Check",
  submission: "Submit",
  demo: "Demo",
  showcase: "Showcase",
  award: "Award",
};

function parseDate(date: string, time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return new Date(`${date}T00:00:00+07:00`).setHours(hour, minute, 0, 0);
}

function formatClock(date: Date) {
  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: timeline.timezone,
  }).format(date);
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    timeZone: timeline.timezone,
  }).format(date);
}

function getCountdown(ms: number) {
  const safe = Math.max(0, ms);
  const hours = Math.floor(safe / 3_600_000);
  const minutes = Math.floor((safe % 3_600_000) / 60_000);
  const seconds = Math.floor((safe % 60_000) / 1000);
  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

const initialNow = new Date("2026-05-09T07:00:00+07:00");

export default function Home() {
  const [clock, setClock] = useState({ mounted: false, now: initialNow });

  useEffect(() => {
    const syncClock = () => setClock({ mounted: true, now: new Date() });
    const timer = window.setInterval(syncClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const { mounted, now } = clock;

  const items = useMemo<FlatItem[]>(
    () =>
      timeline.days.flatMap((day) =>
        day.items.map((item) => ({
          ...item,
          id: `${day.date}-${item.start}-${item.title}`,
          dayLabel: day.label,
          date: day.date,
          startAt: new Date(parseDate(day.date, item.start)),
          endAt: new Date(parseDate(day.date, item.end)),
        })),
      ),
    [],
  );

  const current = items.find((item) => now >= item.startAt && now < item.endAt);
  const next = items.find((item) => now < item.startAt);
  const last = items.at(-1);
  const active = current ?? next ?? last;
  const status = current ? "Đang diễn ra" : next ? "Sắp tới" : "Hoàn tất";
  const countdownTarget = current?.endAt ?? next?.startAt;
  const hackingStart = items.find((item) => item.type === "hacking")?.startAt;
  const submissionGate = items.find((item) => item.type === "submission")?.startAt;
  const isHackingWindow = Boolean(hackingStart && submissionGate && now >= hackingStart && now < submissionGate);
  const hackingRemainingMs = submissionGate ? submissionGate.getTime() - now.getTime() : 0;

  return (
    <main className="min-h-screen bg-[#070b12] bg-[image:linear-gradient(90deg,rgba(7,11,18,.88),rgba(7,11,18,.56),rgba(7,11,18,.9)),url('/BG.png')] bg-cover bg-center bg-fixed text-white">
      <div className="min-h-screen bg-[radial-gradient(circle_at_16%_12%,rgba(118,255,221,.18),transparent_28%),linear-gradient(180deg,rgba(0,0,0,.14),rgba(0,0,0,.72))]">
        <section className="mx-auto grid min-h-screen w-full max-w-7xl gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[0.72fr_1.28fr] lg:px-12 lg:py-12">
          <header className="flex flex-col justify-between border-white/15 lg:border-r lg:pr-10">
            <div className="w-full max-w-[25rem] lg:w-[25rem]">
              <Image
                src="/techsolve1.png"
                alt="TechSolve"
                width={1000}
                height={403}
                className="mt-6 h-auto w-full"
                priority
              />
              <p className="mt-5 text-center text-lg leading-6 tracking-[-0.02em] text-white/64">
                Connect the piece. Create the future
              </p>
            </div>

            <div className="mt-10 max-w-md border-y border-white/15 py-6">
              <div className="grid grid-cols-[1fr_auto] gap-4">
                <div>
                  <div className="font-mono text-xs uppercase tracking-[0.35em] text-white/45">
                    {mounted ? status : "Đồng bộ"}
                  </div>
                  <div className="mt-2 text-2xl font-normal uppercase tracking-[-0.04em] text-[#d7ff5f]">
                    {active?.title}
                  </div>
                  <div className="mt-2 font-mono text-sm text-white/52">
                    {active?.dayLabel} · {active?.start} {active?.end}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-4xl font-normal tracking-[-0.08em] text-white">
                    {mounted ? formatClock(now) : "00:00:00"}
                  </div>
                  <div className="mt-1 text-xs text-white/45">
                    {mounted ? formatDate(now) : "Đang đồng bộ"}
                  </div>
                </div>
              </div>
              <div className="mt-6 flex items-end justify-between gap-4">
                <span className="font-mono text-xs uppercase tracking-[0.35em] text-white/40">
                  {current ? "Kết thúc sau" : next ? "Bắt đầu sau" : "Timer"}
                </span>
                <span className="font-mono text-5xl font-normal tracking-[-0.09em] text-[#9fffee]">
                  {mounted && countdownTarget ? getCountdown(countdownTarget.getTime() - now.getTime()) : "00:00:00"}
                </span>
              </div>
              {mounted && isHackingWindow && (
                <div className="mt-7 border-t border-white/12 pt-5">
                  <div className="flex items-end justify-between gap-4">
                    <span className="font-mono text-xs uppercase tracking-[0.3em] text-white/40">
                      Còn lại đến thời gian nộp bài
                    </span>
                    <span className="font-mono text-3xl font-normal tracking-[-0.08em] text-[#d7ff5f]">
                      {getCountdown(hackingRemainingMs)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </header>

          <section className="space-y-10 lg:pl-2">
            <div className="flex items-end justify-between border-b border-white/15 pb-5">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.45em] text-[#d7ff5f]/70">
                  Full timeline
                </p>
                <Image
                  src="/techsolve2.png"
                  alt="TechSolve Timeline"
                  width={2048}
                  height={411}
                  className="mt-2 h-auto w-72 sm:w-[28rem]"
                  priority
                />
              </div>
              <div className="hidden font-mono text-xs uppercase tracking-[0.35em] text-white/40 sm:block">
                realtime view
              </div>
            </div>

            <div className="grid gap-10 xl:grid-cols-2">
              {timeline.days.map((day) => (
                <section key={day.date}>
                  <div className="mb-7 flex items-baseline justify-between gap-4">
                    <h3 className="text-3xl font-normal uppercase tracking-[-0.06em] text-white">
                      {day.label}
                    </h3>
                    <span className="font-mono text-sm text-[#9fffee]/70">
                      {day.date.split("-").reverse().join(".")}
                    </span>
                  </div>

                  <div className="relative">
                    <div className="absolute left-[0.58rem] top-3 bottom-11 w-px bg-gradient-to-b from-[#9fffee]/80 via-white/25 to-transparent" />
                    <div className="grid auto-rows-[7.5rem]">
                      {day.items.map((item) => {
                        const startAt = new Date(parseDate(day.date, item.start));
                        const endAt = new Date(parseDate(day.date, item.end));
                        const isCurrent = now >= startAt && now < endAt;
                        const isPast = now >= endAt;

                        return (
                          <article
                            key={`${day.date}-${item.start}-${item.title}`}
                            className={`relative grid min-h-[7.5rem] grid-cols-[2rem_5.8rem_1fr] gap-3 transition-opacity ${
                              isPast ? "opacity-42" : "opacity-100"
                            }`}
                          >
                            <div className="relative pt-1.5">
                              <span
                                className={`relative z-10 block h-5 w-5 rounded-full border ${
                                  isCurrent
                                    ? "border-[#d7ff5f] bg-[#d7ff5f] shadow-[0_0_0_8px_rgba(215,255,95,.14),0_0_30px_rgba(215,255,95,.55)]"
                                    : isPast
                                      ? "border-white/25 bg-white/20"
                                      : "border-[#9fffee]/70 bg-[#07111a]"
                                }`}
                              />
                            </div>

                            <div className="font-mono text-sm leading-5 text-white/58">
                              <div>{item.start}</div>
                              <div className="text-white/24">↓</div>
                              <div>{item.end}</div>
                            </div>

                            <div className="pb-5 pr-2">
                              <div className="flex flex-wrap items-center gap-3">
                                <h4 className={`text-xl font-normal uppercase leading-tight tracking-[-0.04em] ${isCurrent ? "text-[#d7ff5f]" : "text-white"}`}>
                                  {item.title}
                                </h4>
                                {isCurrent && (
                                  <span className="rounded-full border border-[#d7ff5f]/50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.25em] text-[#d7ff5f]">
                                    live
                                  </span>
                                )}
                              </div>
                              <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.28em] text-[#9fffee]/45">
                                {typeLabel[item.type] ?? item.type}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                </section>
              ))}
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}
