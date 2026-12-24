"use client";
import { useState, useEffect, useRef } from "react";
import {
  Trophy,
  BookOpen,
  ChevronRight,
  Check,
  Lock,
  ArrowLeft,
  Radio,
  Snowflake,
  Monitor,
  Maximize,
  Minimize,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import Scene from "./scene";
const teams = [
  "MKT Team",
  "MT + GFP",
  "HR + Super Solution + OEM",
  "ลาโบเต้",
  "TT",
  "การเงิน",
  "บัญชี",
  "IT + PD",
  "Project Sales + Sales Spec. + Designer",
  "Cheno",
];
// Keep database IDs and saved drafts stable when the visit order changes.
const order = [1, 2, 3, 4, 5, 8, 9, 10, 7, 6];
const position = (id: number) => order.indexOf(id) + 1;
const locations = [
  "อาคาร 11/17 ชั้น 3",
  "อาคาร 11/17 ชั้น 2",
  "อาคาร 11/17 ชั้น 1",
  "อาคาร 11/21 ชั้น 1",
  "อาคาร 11/6 ชั้น 3",
  "อาคาร 11/11 ชั้น 3",
  "อาคาร 11/11 ชั้น 2",
  "อาคาร 11/11 ชั้นลอย",
  "อาคาร 11/9 ชั้น 3",
  "อาคาร 11/9 ชั้น 2",
];
const groups = ["ความสวยงาม", "ความคิดสร้างสรรค์", "การถ่ายทอดแนวคิด 5 Open"];
const criteria = [
  "ความสวยงามและความโดดเด่นโดยรวม",
  "การจัดวางองค์ประกอบและการใช้พื้นที่อย่างลงตัว",
  "การสร้างบรรยากาศแห่งเทศกาลคริสต์มาส",
  "ความแปลกใหม่และเอกลักษณ์เฉพาะทีม",
  "การเลือกใช้วัสดุและบริหารงบประมาณอย่างคุ้มค่า",
  "การสร้างลูกเล่นที่ดึงดูดและสร้างความประทับใจแก่ผู้เข้าชม",
  "การสะท้อนแนวคิด 5 Open ผ่านการตกแต่ง",
  "ความชัดเจนในการเชื่อมโยงแนวคิด 5 Open ผ่านเรื่องราวที่นำเสนอ",
  "ความน่าสนใจในการนำเสนอและการมีส่วนร่วมของทีม",
];
const caps = [10, 10, 10, 10, 10, 10, 15, 15, 10];
type Team = { id: number; n: number; a: number; b: number; c: number };
type Vote = { judge: number; team: number; scores: number[] };
type Data = {
  rev: number;
  status: "open" | "closed" | "final";
  teams: Team[] | null;
  votes: Vote[] | null;
  key?: string;
  names?: string[];
};
const sum = (t: Team) => t.a + t.b + t.c;
const compare = (x: Team, y: Team) =>
  y.n && x.n ? sum(y) * x.n - sum(x) * y.n || y.c * x.n - x.c * y.n : y.n - x.n;
const fmt = (n: number, d: number) => (d ? (n / d).toFixed(2) : "—");
const num = (i: number) => String(i).padStart(2, "0");
function QR({ url, title }: { url: string; title: string }) {
  const [src, set] = useState("");
  useEffect(() => {
    import("qrcode")
      .then((q) => q.toDataURL(url, { width: 960, margin: 4 }))
      .then(set);
  }, [url]);
  return (
    <div className="text-center">
      <a href={url}>{title} ↗</a>
      {src && (
        <a className="flex-col" href={src} download={title + ".png"}>
          <img src={src} width={200} alt={title} className="mx-auto" />
          ดาวน์โหลด PNG
        </a>
      )}
    </div>
  );
}
export default function Page() {
  const [session, setup] = useState({
    role: "board",
    key: "",
    event: "2026",
    base: "",
    home: "",
    tv: false,
  });
  const { role, key, event, base, home, tv } = session;
  const [data, set] = useState<Data>(),
    [online, live] = useState(false),
    [error, err] = useState(""),
    [busy, wait] = useState(false);
  const [rules, show] = useState(false),
    [judge, choose] = useState(0),
    [team, select] = useState(0),
    [scores, mark] = useState<number[]>([]),
    [note, msg] = useState("");
  const [editing, setEditing] = useState<{
    version: string;
    scores: number[];
  } | null>(null);
  const original = editing?.scores.reduce((a, b) => a + b, 0);
  const unchanged = editing?.scores.every((n, i) => scores[i] === n);
  const [full, setFull] = useState(false);
  useEffect(() => {
    const sync = () => setFull(!!document.fullscreenElement);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) setFull(false);
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  async function toggleFull() {
    if (full) {
      if (document.fullscreenElement)
        await document.exitFullscreen().catch(() => {});
      setFull(!!document.fullscreenElement);
      return;
    }
    show(false);
    window.scrollTo(0, 0);
    if (document.fullscreenEnabled) {
      try {
        await document.documentElement.requestFullscreen();
        return;
      } catch {}
    }
    setFull(true);
  }
  const refresh = useRef(() => {});
  useEffect(() => {
    const query = new URLSearchParams(location.search),
      role = ["judge", "admin"].find((x) => query.has(x)) || "board";
    const event = query.has("practice") ? "practice" : "2026";
    const key = location.hash.slice(1);
    const base =
      (process.env.NEXT_PUBLIC_API_URL ||
        (["localhost", "127.0.0.1"].includes(location.hostname)
          ? "http://127.0.0.1:8197"
          : "https://rernosapi-production.up.railway.app")) +
      "/api/xmas/" +
      event +
      "/";
    const home =
      location.origin + "/?" + (event === "practice" ? "practice&" : "");
    setup({ role, key, event, base, home, tv: query.has("tv") });
    const saved = Number(localStorage.getItem("judge" + event));
    if (role === "judge" && Number.isInteger(saved) && saved >= 1 && saved <= 4)
      choose(saved);
    let stop = false,
      ws: WebSocket,
      timer: number,
      last = 0;
    async function read() {
      try {
        const r = await fetch(base + role, {
          headers: key ? { Authorization: "Bearer " + key } : {},
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        });
        if (!r.ok)
          throw Error(
            r.status === 403
              ? "ลิงก์ไม่ถูกต้อง กรุณาสแกน QR ใหม่"
              : "โหลดคะแนนไม่สำเร็จ",
          );
        const d: Data = await r.json();
        if (!stop) {
          set((old) => (old && old.rev > d.rev ? old : d));
          err("");
          live(ws?.readyState === 1);
        }
      } catch (e) {
        if (!stop) {
          live(false);
          err(
            e instanceof Error && e.message.startsWith("ลิงก์")
              ? e.message
              : "กำลังเชื่อมต่อใหม่ คะแนนอาจยังไม่อัปเดต",
          );
        }
      }
    }
    refresh.current = read;
    function connect() {
      ws = new WebSocket(base.replace(/^http/, "ws") + "live");
      ws.onmessage = () => {
        last = Date.now();
        read();
      };
      ws.onclose = () => {
        if (!stop) {
          live(false);
          timer = window.setTimeout(connect, 3000);
        }
      };
    }
    connect();
    read();
    const id = setInterval(() => {
      if (Date.now() - last > 26000) {
        ws.close();
        read();
      }
    }, 5000);
    window.addEventListener("focus", read);
    return () => {
      stop = true;
      clearInterval(id);
      clearTimeout(timer);
      ws.close();
      window.removeEventListener("focus", read);
    };
  }, []);
  const names =
    data?.names ?? Array.from({ length: 4 }, (_, i) => "กรรมการ " + (i + 1));
  const votes = data?.votes || [],
    final = data?.status === "final",
    open = data?.status === "open";
  const list = order
    .map(
      (id) =>
        data?.teams?.find((t) => t.id === id) || {
          id,
          n: 0,
          a: 0,
          b: 0,
          c: 0,
        },
    )
    .sort(compare);
  const count = list.reduce((s, t) => s + t.n, 0);
  const done = (id: number) =>
    votes.some((v) => v.judge === judge && v.team === id);
  const draft = (id: number) => ["xmas", event, judge, id].join("-");
  const roomKey = "room-" + event + "-" + judge;
  const resumed = useRef(0);
  function pending(start: number) {
    for (let offset = 0; offset < teams.length; offset++) {
      const id = order[(start - 1 + offset) % order.length];
      if (id !== team && !done(id)) return id;
    }
    return 0;
  }
  useEffect(() => {
    if (!judge || !open || role !== "judge" || resumed.current === judge)
      return;
    resumed.current = judge;
    const last = Number(localStorage.getItem(roomKey));
    const start =
      Number.isInteger(last) && last >= 1 && last <= teams.length ? last : 1;
    if (!team) pick(pending(position(start)));
  }, [judge, open, role, roomKey]);
  async function loadBallot(id: number) {
    if (busy) return;
    wait(true);
    msg("");
    try {
      const r = await fetch(base + "ballot", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ judge, team: id }),
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok) throw Error();
      const ballot = await r.json();
      if (!ballot.version || ballot.scores?.length !== 9) throw Error();
      setEditing(ballot);
      select(id);
      mark(ballot.scores);
      window.scrollTo(0, 0);
    } catch {
      msg("โหลดคะแนนเดิมไม่ได้ กรุณาตรวจสอบสถานะแล้วลองอีกครั้ง");
      window.scrollTo(0, 0);
      refresh.current();
    } finally {
      wait(false);
    }
  }
  function pick(id: number) {
    setEditing(null);
    if (id) localStorage.setItem(roomKey, String(id));
    else localStorage.removeItem(roomKey);
    select(id);
    msg("");
    mark(
      JSON.parse(localStorage.getItem(draft(id)) || "null") ||
        Array(9).fill(-1),
    );
    window.scrollTo(0, 0);
  }
  const total = scores.reduce((s, n) => s + Math.max(0, n), 0);
  async function send(op: string, body = {}) {
    if (busy) return;
    wait(true);
    msg("");
    try {
      const r = await fetch(base + op, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ revision: data?.rev, ...body }),
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok)
        throw Error(
          r.status === 409
            ? op === "edit"
              ? "ข้อมูลเปลี่ยนแล้ว กรุณากลับไปเปิดคะแนนล่าสุดอีกครั้ง"
              : "ข้อมูลเปลี่ยนแล้ว กรุณาตรวจสอบสถานะอีกครั้ง"
            : "บันทึกไม่ได้ โปรดตรวจสอบสิทธิ์และคะแนน",
        );
      if (op === "edit") {
        pick(0);
        msg("แก้ไขคะแนน " + teams[team - 1] + " แล้ว • " + total + " / 100");
      } else if (op === "vote") {
        localStorage.removeItem(draft(team));
        const next = pending(position(team) + 1);
        pick(next);
        msg(
          next
            ? "ส่งคะแนนห้อง " + num(position(team)) + " แล้ว ✓"
            : "ส่งคะแนนครบทั้ง 10 ห้องแล้ว ✓",
        );
      } else msg("บันทึกแล้ว ✓");
    } catch (e) {
      window.scrollTo(0, 0);
      msg(
        e instanceof Error && /[ก-๙]/.test(e.message)
          ? e.message
          : "ไม่ได้รับการยืนยัน กรุณาตรวจสอบก่อนส่งซ้ำ",
      );
    } finally {
      await refresh.current();
      wait(false);
    }
  }
  async function excel() {
    const { Workbook } = await import("exceljs");
    const book = new Workbook();
    const sheet = book.addWorksheet("คะแนน");
    sheet.addRow(["ห้อง", "กรรมการ", ...criteria, "รวม"]);
    for (const v of [...votes].sort(
      (a, b) => position(a.team) - position(b.team) || a.judge - b.judge,
    ))
      sheet.addRow([
        teams[v.team - 1],
        names[v.judge - 1],
        ...v.scores,
        v.scores.reduce((a, b) => a + b, 0),
      ]);
    sheet.columns.forEach((c) => (c.width = 30));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([await book.xlsx.writeBuffer()]));
    a.download = "Rernos-" + event + ".xlsx";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  const form = groups.map((g, i) => (
    <section key={g}>
      <h3>
        {i + 1}. {g} <small>{i === 2 ? 40 : 30} คะแนน</small>
      </h3>
      {criteria.slice(i * 3, i * 3 + 3).map((c, k) => {
        const j = i * 3 + k;
        return (
          <div key={j} className="question">
            <div>
              {c} <b>({caps[j]})</b>
            </div>
            {team > 0 && (
              <div role="group" aria-label={c} className="options">
                {Array.from({ length: caps[j] + 1 }, (_, n) => (
                  <button
                    key={n}
                    aria-pressed={scores[j] === n}
                    onClick={() => {
                      const next = [...scores];
                      next[j] = n;
                      mark(next);
                      if (!editing)
                        localStorage.setItem(draft(team), JSON.stringify(next));
                    }}
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </section>
  ));
  return (
    <MotionConfig reducedMotion="user">
      <header className={full ? "presenting" : ""}>
        <div className="wrap flex items-center justify-between">
          <img src="/logo.png" alt="Rernos Group" width="117" />
          <div className="live-controls flex items-center gap-3">
            {event === "practice" && <b>รอบซ้อม</b>}
            {role === "board" && data && (
              <button
                className="fullscreen-btn"
                onClick={toggleFull}
                aria-label={full ? "ออกจากเต็มจอ" : "เต็มจอ"}
              >
                {full ? <Minimize size={18} /> : <Maximize size={18} />}
                <span>{full ? "ออกจากเต็มจอ" : "เต็มจอ"}</span>
              </button>
            )}
            <span className={online ? "live" : "offline"}>
              <Radio size={16} />
              {online ? "LIVE" : "กำลังเชื่อมต่อ"}
            </span>
          </div>
        </div>
      </header>
      <main className={"wrap " + (full ? "tv show-results" : tv ? "tv" : "")}>
        {error && <p role="alert">{error}</p>}
        {!data ? (
          <p>กำลังโหลดข้อมูล…</p>
        ) : role === "board" ? (
          <>
            {!tv && !full && (
              <div className="hero">
                <Scene />
                <div className="relative">
                  <div className="flex gap-2 items-center font-bold">
                    <Snowflake size={18} /> 5 OPEN • 2026
                  </div>
                  <h1>
                    Christmas
                    <br />
                    Contest
                  </h1>
                  <strong>ประกวดตกแต่งห้องคริสต์มาส</strong>
                </div>
              </div>
            )}
            <nav>
              <button aria-pressed={!rules} onClick={() => show(false)}>
                <Trophy />
                อันดับสด
              </button>
              <button aria-pressed={rules} onClick={() => show(true)}>
                <BookOpen />
                เกณฑ์ตัดสิน
              </button>
              <a
                className="ml-auto"
                aria-label="โหมดจอทีวี"
                href={home + (tv ? "" : "tv")}
              >
                <Monitor />
              </a>
            </nav>
            {rules ? (
              <>
                <h2>เกณฑ์การตัดสิน • 100 คะแนน</h2>
                {form}
                <p>
                  ใช้คะแนนเฉลี่ยจากกรรมการ 4 คน หากเท่ากันจะตัดสินด้วยคะแนน 5 Open
                  หากยังเท่ากันแสดงอันดับร่วม
                </p>
              </>
            ) : (
              <>
                {final && (
                  <section className="winner">
                    <Trophy size={40} />
                    ผู้ชนะการประกวด
                    <h2>
                      {list
                        .filter((t) => !compare(t, list[0]))
                        .map((t) => teams[t.id - 1])
                        .join(" • ")}
                    </h2>
                  </section>
                )}
                <div className="flex justify-between items-center my-5">
                  <h2>
                    {final ? "ผลการแข่งขัน" : open ? "อันดับชั่วคราว" : "ปิดรับคะแนน"}
                  </h2>
                  <span>
                    ส่งแล้ว <b>{count} / 40</b> ใบ
                  </span>
                </div>
                <div className="board">
                  <div className="heading legend">
                    <span>
                      <i />
                      สวยงาม /30
                    </span>
                    <span>
                      <i />
                      สร้างสรรค์ /30
                    </span>
                    <span>
                      <i />5 Open /40
                    </span>
                    <strong>คะแนนเฉลี่ย /100</strong>
                  </div>
                  {list.map((t) => {
                    const rank = list.findIndex((x) => !compare(x, t)) + 1;
                    return (
                      <motion.details layout="position" key={t.id}>
                        <summary className="row">
                          <span className={"rank r" + (t.n ? rank : 0)}>
                            {t.n ? rank : "–"}
                          </span>
                          <span>
                            <small>TEAM {num(position(t.id))}</small>
                            <strong>{teams[t.id - 1]}</strong>
                          </span>
                          <div className="bar-track" aria-hidden="true">
                            {[t.a, t.b, t.c].map((value, i) => (
                              <motion.div
                                className="segment"
                                key={i}
                                initial={false}
                                animate={{
                                  width: (t.n ? value / t.n : 0) + "%",
                                }}
                                transition={{ duration: 0.45 }}
                              />
                            ))}
                          </div>
                          <span
                            className="judged"
                            aria-label={"กรรมการ " + t.n + " จาก 4 คน"}
                          >
                            {t.n}/4
                          </span>
                          <span>
                            <b>{fmt(sum(t), t.n)}</b>
                            <ChevronRight size={15} />
                          </span>
                        </summary>
                        <div className="extra">
                          <b>{locations[t.id - 1]}</b>
                          {groups.map((g, i) => (
                            <div key={i}>
                              {g}{" "}
                              <strong>
                                {fmt([t.a, t.b, t.c][i], t.n)} /{" "}
                                {i === 2 ? 40 : 30}
                              </strong>
                            </div>
                          ))}
                          กรรมการส่งแล้ว {t.n} จาก 4 คน
                        </div>
                      </motion.details>
                    );
                  })}
                </div>
                <p>คะแนนเฉลี่ยจากกรรมการที่ส่งแล้ว • คะแนนเท่ากันตัดสินด้วย 5 Open</p>
              </>
            )}
          </>
        ) : role === "judge" ? (
          <>
            {note && <p role="status">{note}</p>}
            {!judge ? (
              <>
                <h2>เลือกชื่อกรรมการ</h2>
                {names.map((j, i) => (
                  <button
                    className="tile"
                    key={j}
                    onClick={() => {
                      choose(i + 1);
                      localStorage.setItem("judge" + event, String(i + 1));
                    }}
                  >
                    <span>{j}</span>
                    {votes.filter((v) => v.judge === i + 1).length}/10{" "}
                    <ChevronRight />
                  </button>
                ))}
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <b>{names[judge - 1]}</b>
                  <button
                    className="shrink-0 text-sm"
                    disabled={busy}
                    onClick={() => {
                      resumed.current = 0;
                      setEditing(null);
                      choose(0);
                      select(0);
                      msg("");
                      localStorage.removeItem("judge" + event);
                    }}
                  >
                    เปลี่ยนกรรมการ
                  </button>
                </div>
                {!open && <p>ปิดรับคะแนนแล้ว</p>}
                {!team ? (
                  <>
                    <h2>
                      ให้คะแนนแล้ว {votes.filter((v) => v.judge === judge).length}
                      /10 ห้อง
                    </h2>
                    {order.map((id, i) => (
                      <button
                        className="tile"
                        key={id}
                        disabled={!open || busy}
                        onClick={() => (done(id) ? loadBallot(id) : pick(id))}
                      >
                        <b>{num(i + 1)}</b>
                        <span>
                          {teams[id - 1]}
                          <small>{locations[id - 1]}</small>
                        </span>
                        {done(id) ? (
                          <span className="edit-link">
                            <Check size={16} aria-label="ส่งแล้ว" />
                            {open ? "แก้ไขคะแนน" : "ส่งแล้ว"}
                          </span>
                        ) : open ? (
                          <ChevronRight />
                        ) : (
                          <Lock />
                        )}
                      </button>
                    ))}
                  </>
                ) : (
                  <>
                    <button disabled={busy} onClick={() => pick(0)}>
                      <ArrowLeft />{" "}
                      {editing ? "ยกเลิกการแก้ไข" : "รายการห้อง / แก้ไขคะแนน"}
                    </button>
                    <div className="room-title">
                      <b>ห้อง {num(position(team))} / 10</b>
                      <h2>{teams[team - 1]}</h2>
                      <div>{locations[team - 1]}</div>
                    </div>
                    {editing && (
                      <div className="editing">
                        แก้ไขคะแนน • เดิม {original} / 100
                        <br />
                        <small>คะแนนเดิมจะยังอยู่จนกว่าจะยืนยันบันทึก</small>
                      </div>
                    )}
                    {done(team) && !editing ? (
                      <p>ส่งคะแนนห้องนี้แล้ว</p>
                    ) : (
                      <fieldset disabled={busy || !open}>
                        {form}
                        <div className="send">
                          <strong>{total} / 100</strong>
                          <button
                            className="primary"
                            disabled={
                              scores.includes(-1) || busy || unchanged || !open
                            }
                            onClick={() => {
                              if (editing) {
                                if (
                                  confirm(
                                    names[judge - 1] +
                                      " ยืนยันแก้ไข " +
                                      teams[team - 1] +
                                      " จาก " +
                                      original +
                                      " เป็น " +
                                      total +
                                      " คะแนน?",
                                  )
                                )
                                  send("edit", {
                                    team,
                                    judge,
                                    scores,
                                    version: editing.version,
                                  });
                                return;
                              }
                              if (
                                confirm(
                                  names[judge - 1] +
                                    " ยืนยัน " +
                                    teams[team - 1] +
                                    " " +
                                    total +
                                    " คะแนน?",
                                )
                              )
                                send("vote", { team, judge, scores });
                            }}
                          >
                            {editing
                              ? "บันทึกการแก้ไข"
                              : pending(position(team) + 1)
                                ? "ส่งและไปต่อ"
                                : "ส่งคะแนน"}{" "}
                            ({scores.filter((n) => n >= 0).length}/9)
                          </button>
                        </div>
                      </fieldset>
                    )}
                  </>
                )}
              </>
            )}
          </>
        ) : (
          <>
            <h2>จัดการการแข่งขัน • {count}/40</h2>
            <p>
              {final ? "ประกาศผลแล้ว" : open ? "กำลังรับคะแนน" : "ปิดรับคะแนน"} ·{" "}
              <a
                href={
                  "/?admin" +
                  (event === "practice" ? "" : "&practice") +
                  "#" +
                  key
                }
              >
                {event === "practice" ? "ไปงานจริง" : "ไปรอบซ้อม"}
              </a>
            </p>
            {note && <p>{note}</p>}
            <div className="flex flex-wrap gap-3">
              <button
                className="primary"
                disabled={busy || final}
                onClick={() =>
                  confirm("เปลี่ยนสถานะการรับคะแนน?") &&
                  send(open ? "closed" : "open")
                }
              >
                {open ? "ปิด" : "เปิด"}รับคะแนน
              </button>
              <button
                disabled={busy || final || count !== 40}
                onClick={() =>
                  confirm("ยืนยันประกาศผลและล็อกถาวร?") && send("final")
                }
              >
                ประกาศผู้ชนะ
              </button>
              {event === "practice" && (
                <button
                  disabled={busy}
                  onClick={() =>
                    confirm("ล้างคะแนนเฉพาะรอบซ้อมและปิดรับคะแนน?") && send("reset")
                  }
                >
                  เริ่มรอบซ้อมใหม่
                </button>
              )}
              <button onClick={excel}>ส่งออก Excel</button>
            </div>
            <section className="flex flex-wrap justify-around">
              <QR title="Live Score" url={home.slice(0, -1)} />
              <QR title="Judge" url={home + "judge#" + data.key} />
            </section>
            <p>เก็บ QR กรรมการไว้เฉพาะกลุ่ม • กดคะแนนเพื่อปลดล็อก</p>
            {names.map((j, i) => (
              <section key={j}>
                <h3>
                  {j} • {votes.filter((v) => v.judge === i + 1).length}/10
                </h3>
                {order.map((id) => {
                  const t = teams[id - 1];
                  const v = votes.find(
                    (v) => v.judge === i + 1 && v.team === id,
                  );
                  return (
                    <button
                      key={t}
                      className="tile"
                      disabled={!v || busy || final}
                      onClick={() =>
                        confirm(
                          "ปลดล็อกและนำคะแนน " + j + " " + t + " ออกจากผล?",
                        ) && send("unlock", { judge: i + 1, team: id })
                      }
                    >
                      <span>
                        {t}
                        <small>{v?.scores.join(" · ")}</small>
                      </span>
                      {v ? v.scores.reduce((a, b) => a + b, 0) : "รอ"}
                    </button>
                  );
                })}
              </section>
            ))}
          </>
        )}
      </main>
    </MotionConfig>
  );
}
