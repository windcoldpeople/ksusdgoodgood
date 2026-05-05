import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const CLASS_CODE = "ksus-good";
const NICKNAME_KEY = "ksus-good-network-nickname";
const REFRESH_INTERVAL_MS = 5000;

const RELATION_TYPES = {
  穩交: { label: "穩交", description: "穩定交往中", color: "#C7472B", strokeWidth: 5, dash: "0" },
  前任: { label: "前任", description: "曾經交往", color: "#5C4033", strokeWidth: 3, dash: "8 7" },
  曖昧: { label: "曖昧", description: "關係未明但有火花", color: "#D88A2D", strokeWidth: 4, dash: "4 6" },
  摯友: { label: "摯友", description: "很好的朋友", color: "#1F3A34", strokeWidth: 4, dash: "0" },
  路人: { label: "路人", description: "普通同學或不熟", color: "#B8A48A", strokeWidth: 2, dash: "2 8" },
};

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

function nowText(isoValue) {
  const date = isoValue ? new Date(isoValue) : new Date();
  return date.toLocaleString("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function getInitialNickname() {
  try {
    return window.localStorage.getItem(NICKNAME_KEY) || "";
  } catch {
    return "";
  }
}

function saveNickname(name) {
  try {
    window.localStorage.setItem(NICKNAME_KEY, name);
  } catch {
    // Ignore localStorage issues.
  }
}

function clearNickname() {
  try {
    window.localStorage.removeItem(NICKNAME_KEY);
  } catch {
    // Ignore localStorage issues.
  }
}

function Card({ children, className = "" }) {
  return <div className={`rounded-[2rem] border border-[#E8D7BF] bg-white/80 shadow-sm ${className}`}>{children}</div>;
}

function Button({ children, className = "", variant = "solid", ...props }) {
  const base = "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
  const styles =
    variant === "outline"
      ? "border border-[#E8D7BF] bg-white/70 text-[#2A1A12] hover:bg-[#F8F0E3]"
      : "bg-[#F37021] text-white hover:bg-[#D65F1D]";
  return (
    <button className={`${base} ${styles} ${className}`} {...props}>
      {children}
    </button>
  );
}

function Pill({ children, tone = "dark" }) {
  const styles =
    tone === "orange"
      ? "bg-[#F37021] text-white border-[#F37021]"
      : tone === "cream"
        ? "bg-[#F8F0E3] text-[#4B2E1E] border-[#E8D7BF]"
        : "bg-[#2A1A12] text-[#F8F0E3] border-[#2A1A12]";
  return <span className={`rounded-full border px-3 py-1 text-xs font-medium ${styles}`}>{children}</span>;
}

function MissingConfigScreen() {
  return (
    <div className="min-h-screen bg-[#F8F0E3] px-4 py-8 text-[#2A1A12]">
      <div className="mx-auto max-w-3xl">
        <Card className="bg-[#2A1A12] text-[#F8F0E3] shadow-xl">
          <div className="p-8">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#F37021] text-xl">!</div>
            <h1 className="text-2xl font-semibold">還沒連上 Supabase</h1>
            <p className="mt-3 leading-7 text-[#E8D7BF]">
              這個 App 需要在 Vercel 設定兩個環境變數，才會變成全班共用的雲端版本。
            </p>
            <div className="mt-6 rounded-3xl border border-[#D6B98C]/40 bg-white/5 p-5 font-mono text-sm leading-7">
              <div>VITE_SUPABASE_URL</div>
              <div>VITE_SUPABASE_ANON_KEY</div>
            </div>
            <p className="mt-5 text-sm leading-7 text-[#D6B98C]">
              請只使用 anon public key，不要把 service_role key 或 Database password 放進 GitHub。
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

function LoginScreen({ onLogin }) {
  const [name, setName] = useState("");

  return (
    <div className="min-h-screen bg-[#F8F0E3] text-[#2A1A12]">
      <div className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid w-full gap-6 md:grid-cols-[1.05fr_0.95fr] md:gap-8">
          <Card className="overflow-hidden bg-[#2A1A12] text-[#F8F0E3] shadow-2xl">
            <div className="p-7 sm:p-10">
              <div className="mb-8 flex items-center gap-3 sm:mb-10">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F37021] text-xl">◎</div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#D6B98C] sm:text-xs sm:tracking-[0.35em]">Class Network Atelier</p>
                  <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">班級關係網路圖</h1>
                </div>
              </div>

              <div className="space-y-4 sm:space-y-5">
                <p className="text-4xl font-semibold leading-tight sm:text-5xl md:text-6xl">把班上的關係，畫成一張時尚社交地圖。</p>
                <p className="max-w-xl text-sm leading-7 text-[#E8D7BF] sm:text-base sm:leading-8">
                  使用綽號登入，新增同學、建立五種關係線，並自動留下每一次新增與刪除紀錄。資料會存在 Supabase，讓全班看到同一份關係圖。
                </p>
              </div>

              <div className="mt-7 flex flex-wrap gap-2 sm:mt-8">
                {Object.keys(RELATION_TYPES).map((type) => (
                  <Pill key={type} tone={type === "穩交" || type === "曖昧" ? "orange" : "cream"}>
                    {type}
                  </Pill>
                ))}
              </div>
            </div>
          </Card>

          <Card className="bg-white/70 shadow-xl backdrop-blur">
            <div className="p-7 sm:p-8">
              <div className="mb-7 sm:mb-8">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#F37021] text-xl text-white">✦</div>
                <h2 className="text-2xl font-semibold">輸入你的綽號</h2>
                <p className="mt-2 text-sm leading-6 text-[#7C6656]">建議不要使用真名。這個 App 是關係視覺化練習，不是用來公開評價或攻擊同學。</p>
              </div>

              <div className="space-y-4">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：呆呆獸、設計小橘、慢慢畫"
                  className="w-full rounded-2xl border border-[#E8D7BF] bg-[#FFF9F0] px-5 py-4 text-base outline-none transition focus:border-[#F37021] focus:ring-4 focus:ring-[#F37021]/15"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && name.trim()) onLogin(name.trim());
                  }}
                />
                <Button className="h-12 w-full rounded-2xl" onClick={() => name.trim() && onLogin(name.trim())}>
                  進入關係工作室
                </Button>
              </div>

              <div className="mt-8 rounded-3xl border border-[#E8D7BF] bg-[#F8F0E3] p-5">
                <div className="mb-2 flex items-center gap-2 font-medium">◇ 使用提醒</div>
                <p className="text-sm leading-7 text-[#6B5647]">正式給全系使用前，建議加入班級共識、管理員權限、匿名規則與不當內容回報。</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function FilePanel({ files, activeFileId, classId, currentUser, onSelectFile, onRefresh, onError }) {
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  async function addFile() {
    const fileTitle = title.trim() || `新的關係檔案 ${files.length + 1}`;
    if (!classId) return;
    setBusy(true);
    try {
      const { data, error } = await supabase
        .from("network_files")
        .insert({ class_id: classId, title: fileTitle, created_by: currentUser || "匿名" })
        .select("id")
        .single();
      if (error) throw error;
      await supabase.from("logs").insert({ file_id: data.id, user_nickname: currentUser || "匿名", action: "建立檔案", detail: fileTitle });
      setTitle("");
      onSelectFile(data.id);
      await onRefresh({ silent: true, nextActiveFileId: data.id });
    } catch (error) {
      onError(error.message || "新增檔案失敗");
    } finally {
      setBusy(false);
    }
  }

  async function deleteFile(file) {
    if (!file || files.length <= 1) {
      onError("至少要保留一個關係檔案。可以先新增新檔案，再刪除舊檔案。");
      return;
    }
    const ok = window.confirm(`確定要刪除「${file.title}」嗎？相關同學與關係線也會刪除。`);
    if (!ok) return;
    setBusy(true);
    try {
      await supabase.from("logs").insert({ file_id: null, user_nickname: currentUser || "匿名", action: "刪除檔案", detail: file.title });
      const { error } = await supabase.from("network_files").delete().eq("id", file.id);
      if (error) throw error;
      const nextFile = files.find((item) => item.id !== file.id);
      onSelectFile(nextFile?.id || "");
      await onRefresh({ silent: true, nextActiveFileId: nextFile?.id || "" });
    } catch (error) {
      onError(error.message || "刪除檔案失敗");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <span>▣</span>
          <h2 className="font-semibold">關係檔案</h2>
        </div>

        <div className="mb-4 flex gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="新增檔案名稱"
            className="min-w-0 flex-1 rounded-xl border border-[#E8D7BF] bg-[#FFF9F0] px-3 py-2 text-sm outline-none focus:border-[#F37021]"
          />
          <Button onClick={addFile} disabled={busy} className="bg-[#2A1A12] hover:bg-[#4B2E1E]">＋ 新增</Button>
        </div>

        <div className="space-y-2">
          {files.map((file) => (
            <div
              key={file.id}
              className={`group flex items-center justify-between rounded-2xl border p-3 transition ${
                file.id === activeFileId ? "border-[#F37021] bg-[#F37021]/10" : "border-[#E8D7BF] bg-[#FFF9F0] hover:bg-[#F8F0E3]"
              }`}
            >
              <button onClick={() => onSelectFile(file.id)} className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-medium">{file.title}</p>
                <p className="mt-1 text-xs text-[#8A7463]">{file.people.length} 人｜{file.relations.length} 條關係</p>
              </button>
              <button onClick={() => deleteFile(file)} className="rounded-full p-2 text-[#9B6A50] opacity-70 transition hover:bg-white hover:text-[#C7472B] group-hover:opacity-100" title="刪除檔案">
                ×
              </button>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function PeoplePanel({ activeFile, currentUser, onRefresh, onError, updateActiveFileLocal }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  async function addPerson() {
    const personName = name.trim();
    if (!personName || !activeFile) return;
    const angle = (activeFile.people.length / Math.max(activeFile.people.length + 1, 1)) * Math.PI * 2;
    const radius = 210;
    const x = 430 + Math.cos(angle) * radius;
    const y = 260 + Math.sin(angle) * radius;
    setBusy(true);
    try {
      const { error } = await supabase.from("people").insert({ file_id: activeFile.id, name: personName, x, y, created_by: currentUser || "匿名" });
      if (error) throw error;
      await supabase.from("logs").insert({ file_id: activeFile.id, user_nickname: currentUser || "匿名", action: "新增同學", detail: personName });
      setName("");
      await onRefresh({ silent: true });
    } catch (error) {
      onError(error.message || "新增同學失敗");
    } finally {
      setBusy(false);
    }
  }

  async function deletePerson(person) {
    if (!person || !activeFile) return;
    const ok = window.confirm(`確定刪除「${person.name}」嗎？相關關係線也會刪除。`);
    if (!ok) return;
    setBusy(true);
    try {
      await supabase.from("logs").insert({ file_id: activeFile.id, user_nickname: currentUser || "匿名", action: "刪除同學", detail: person.name });
      const { error } = await supabase.from("people").delete().eq("id", person.id);
      if (error) throw error;
      updateActiveFileLocal({
        ...activeFile,
        people: activeFile.people.filter((item) => item.id !== person.id),
        relations: activeFile.relations.filter((item) => item.from !== person.id && item.to !== person.id),
      });
      await onRefresh({ silent: true });
    } catch (error) {
      onError(error.message || "刪除同學失敗");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <span>●</span>
          <h2 className="font-semibold">同學節點</h2>
        </div>

        <div className="mb-4 flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="輸入同學綽號"
            className="min-w-0 flex-1 rounded-xl border border-[#E8D7BF] bg-[#FFF9F0] px-3 py-2 text-sm outline-none focus:border-[#F37021]"
            onKeyDown={(e) => e.key === "Enter" && addPerson()}
          />
          <Button onClick={addPerson} disabled={busy || !name.trim()}>新增</Button>
        </div>

        <div className="max-h-56 space-y-2 overflow-auto pr-1">
          {!activeFile || activeFile.people.length === 0 ? (
            <p className="rounded-2xl bg-[#F8F0E3] p-4 text-sm text-[#8A7463]">還沒有同學，先新增幾個綽號。</p>
          ) : (
            activeFile.people.map((person) => (
              <div key={person.id} className="flex items-center justify-between rounded-2xl border border-[#E8D7BF] bg-[#FFF9F0] px-3 py-2">
                <span className="text-sm font-medium">{person.name}</span>
                <button onClick={() => deletePerson(person)} className="rounded-full px-2 py-1 text-[#9B6A50] hover:bg-white hover:text-[#C7472B]">
                  ×
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </Card>
  );
}

function RelationPanel({ activeFile, currentUser, onRefresh, onError, updateActiveFileLocal }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [type, setType] = useState("摯友");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (activeFile?.people?.length >= 2) {
      setFrom((prev) => (activeFile.people.some((p) => p.id === prev) ? prev : activeFile.people[0]?.id || ""));
      setTo((prev) => (activeFile.people.some((p) => p.id === prev) ? prev : activeFile.people[1]?.id || ""));
    } else {
      setFrom("");
      setTo("");
    }
  }, [activeFile?.id, activeFile?.people]);

  function nameOf(id) {
    return activeFile?.people.find((p) => p.id === id)?.name || "未知";
  }

  async function addRelation() {
    if (!activeFile || !from || !to || from === to) return;
    setBusy(true);
    try {
      const relation = { file_id: activeFile.id, from_person_id: from, to_person_id: to, type, note: note.trim(), created_by: currentUser || "匿名" };
      const { error } = await supabase.from("relations").insert(relation);
      if (error) throw error;
      await supabase.from("logs").insert({ file_id: activeFile.id, user_nickname: currentUser || "匿名", action: "新增關係", detail: `${nameOf(from)} ↔ ${nameOf(to)}：${type}${note.trim() ? `｜${note.trim()}` : ""}` });
      setNote("");
      await onRefresh({ silent: true });
    } catch (error) {
      onError(error.message || "新增關係失敗");
    } finally {
      setBusy(false);
    }
  }

  async function deleteRelation(relation) {
    if (!activeFile || !relation) return;
    setBusy(true);
    try {
      await supabase.from("logs").insert({ file_id: activeFile.id, user_nickname: currentUser || "匿名", action: "刪除關係", detail: `${nameOf(relation.from)} ↔ ${nameOf(relation.to)}：${relation.type}` });
      const { error } = await supabase.from("relations").delete().eq("id", relation.id);
      if (error) throw error;
      updateActiveFileLocal({ ...activeFile, relations: activeFile.relations.filter((item) => item.id !== relation.id) });
      await onRefresh({ silent: true });
    } catch (error) {
      onError(error.message || "刪除關係失敗");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <span>♥</span>
          <h2 className="font-semibold">建立關係線</h2>
        </div>

        <div className="grid gap-3">
          <select value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-xl border border-[#E8D7BF] bg-[#FFF9F0] px-3 py-2 text-sm outline-none">
            <option value="">選擇 A 同學</option>
            {activeFile?.people.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select value={to} onChange={(e) => setTo(e.target.value)} className="rounded-xl border border-[#E8D7BF] bg-[#FFF9F0] px-3 py-2 text-sm outline-none">
            <option value="">選擇 B 同學</option>
            {activeFile?.people.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-xl border border-[#E8D7BF] bg-[#FFF9F0] px-3 py-2 text-sm outline-none">
            {Object.keys(RELATION_TYPES).map((key) => (
              <option key={key} value={key}>{key}｜{RELATION_TYPES[key].description}</option>
            ))}
          </select>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="備註，可留空" className="rounded-xl border border-[#E8D7BF] bg-[#FFF9F0] px-3 py-2 text-sm outline-none focus:border-[#F37021]" />
          <Button onClick={addRelation} disabled={busy || !from || !to || from === to} className="bg-[#2A1A12] hover:bg-[#4B2E1E]">
            ＋ 新增關係
          </Button>
        </div>

        <div className="mt-5 max-h-60 space-y-2 overflow-auto pr-1">
          {!activeFile || activeFile.relations.length === 0 ? (
            <p className="rounded-2xl bg-[#F8F0E3] p-4 text-sm text-[#8A7463]">還沒有關係線。</p>
          ) : (
            activeFile.relations.map((relation) => (
              <div key={relation.id} className="rounded-2xl border border-[#E8D7BF] bg-[#FFF9F0] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{nameOf(relation.from)} ↔ {nameOf(relation.to)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: RELATION_TYPES[relation.type]?.color || "#B8A48A" }} />
                      <span className="text-xs text-[#7C6656]">{relation.type}</span>
                    </div>
                    {relation.note && <p className="mt-2 text-xs leading-5 text-[#8A7463]">{relation.note}</p>}
                  </div>
                  <button onClick={() => deleteRelation(relation)} className="rounded-full px-2 py-1 text-[#9B6A50] hover:bg-white hover:text-[#C7472B]">×</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Card>
  );
}

function NetworkCanvas({ activeFile, currentUser, onMovePerson, updateActiveFileLocal }) {
  const svgRef = useRef(null);
  const [draggingId, setDraggingId] = useState(null);
  const [hasMoved, setHasMoved] = useState(false);
  const latestFileRef = useRef(activeFile);

  useEffect(() => {
    latestFileRef.current = activeFile;
  }, [activeFile]);

  const personById = useMemo(() => {
    const map = new Map();
    activeFile?.people.forEach((p) => map.set(p.id, p));
    return map;
  }, [activeFile?.people]);

  function svgPoint(event) {
    const rect = svgRef.current.getBoundingClientRect();
    return {
      x: Math.max(60, Math.min(860, ((event.clientX - rect.left) / rect.width) * 920)),
      y: Math.max(60, Math.min(500, ((event.clientY - rect.top) / rect.height) * 560)),
    };
  }

  function handlePointerMove(event) {
    if (!draggingId || !latestFileRef.current) return;
    setHasMoved(true);
    const point = svgPoint(event);
    const nextFile = {
      ...latestFileRef.current,
      people: latestFileRef.current.people.map((p) => (p.id === draggingId ? { ...p, x: point.x, y: point.y } : p)),
    };
    latestFileRef.current = nextFile;
    updateActiveFileLocal(nextFile);
  }

  async function handlePointerUp() {
    if (!draggingId) return;
    const target = latestFileRef.current?.people.find((p) => p.id === draggingId);
    if (hasMoved && target) await onMovePerson(target, currentUser || "匿名");
    setDraggingId(null);
    setHasMoved(false);
  }

  return (
    <Card className="min-h-[460px] overflow-hidden bg-[#FFF9F0] shadow-xl sm:min-h-[620px]">
      <div className="border-b border-[#E8D7BF] bg-[#2A1A12] px-4 py-4 text-[#F8F0E3] sm:px-6 sm:py-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#D6B98C] sm:text-xs sm:tracking-[0.35em]">Hermès-inspired Social Cartography</p>
            <h1 className="mt-1 truncate text-lg font-semibold sm:text-2xl">{activeFile?.title || "尚未建立檔案"}</h1>
          </div>
          <div className="flex max-w-full gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {Object.entries(RELATION_TYPES).map(([key, value]) => (
              <span key={key} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#D6B98C]/40 bg-white/5 px-3 py-1 text-xs">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: value.color }} />
                {key}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="relative h-[390px] select-none bg-[radial-gradient(circle_at_20%_20%,rgba(243,112,33,0.15),transparent_28%),radial-gradient(circle_at_80%_10%,rgba(42,26,18,0.12),transparent_25%),linear-gradient(135deg,#FFF9F0,#F8F0E3)] sm:h-[560px]">
        <svg
          ref={svgRef}
          viewBox="0 0 920 560"
          className="absolute inset-0 h-full w-full touch-none"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <defs>
            <pattern id="grain" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#E8D7BF" strokeWidth="1" opacity="0.35" />
            </pattern>
          </defs>
          <rect width="920" height="560" fill="url(#grain)" />

          {activeFile?.relations.map((relation) => {
            const a = personById.get(relation.from);
            const b = personById.get(relation.to);
            if (!a || !b) return null;
            const meta = RELATION_TYPES[relation.type] || RELATION_TYPES.路人;
            const midX = (a.x + b.x) / 2;
            const midY = (a.y + b.y) / 2;
            return (
              <g key={relation.id}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={meta.color} strokeWidth={meta.strokeWidth} strokeDasharray={meta.dash} strokeLinecap="round" opacity="0.82" />
                <rect x={midX - 30} y={midY - 14} width="60" height="28" rx="14" fill="#FFF9F0" stroke="#E8D7BF" />
                <text x={midX} y={midY + 4} textAnchor="middle" fontSize="12" fill="#2A1A12" fontWeight="700">{relation.type}</text>
              </g>
            );
          })}

          {activeFile?.people.map((person, index) => (
            <g
              key={person.id}
              onPointerDown={(event) => {
                event.preventDefault();
                setDraggingId(person.id);
                setHasMoved(false);
              }}
              className="cursor-grab active:cursor-grabbing"
            >
              <circle cx={person.x + 7} cy={person.y + 8} r="42" fill="#2A1A12" opacity="0.14" />
              <circle
                cx={person.x}
                cy={person.y}
                r="42"
                fill={index % 3 === 0 ? "#F37021" : index % 3 === 1 ? "#2A1A12" : "#F8F0E3"}
                stroke={draggingId === person.id ? "#F37021" : "#D6B98C"}
                strokeWidth={draggingId === person.id ? "6" : "3"}
              />
              <text x={person.x} y={person.y + 5} textAnchor="middle" fontSize="14" fill={index % 3 === 2 ? "#2A1A12" : "#FFF9F0"} fontWeight="800" pointerEvents="none">
                {person.name.slice(0, 5)}
              </text>
            </g>
          ))}
        </svg>

        {(!activeFile || activeFile.people.length === 0) && (
          <div className="absolute inset-0 flex items-center justify-center p-5 sm:p-8">
            <div className="max-w-sm rounded-[2rem] border border-[#E8D7BF] bg-white/80 p-6 text-center shadow-xl backdrop-blur sm:p-8">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#F37021] text-xl text-white">◎</div>
              <h3 className="text-lg font-semibold sm:text-xl">開始建立你的班級網路</h3>
              <p className="mt-3 text-sm leading-7 text-[#7C6656]">先在下方新增同學綽號，再建立穩交、前任、曖昧、摯友或路人關係。</p>
            </div>
          </div>
        )}

        {activeFile?.people.length > 0 && (
          <div className="absolute bottom-3 left-3 right-3 rounded-2xl border border-[#E8D7BF] bg-white/85 px-4 py-2 text-center text-xs text-[#6B5647] shadow-sm backdrop-blur sm:bottom-4 sm:left-4 sm:right-auto sm:rounded-full sm:text-left">
            小提示：可以直接拖曳圓形節點來排版。其他同學會在幾秒後同步看到。
          </div>
        )}
      </div>
    </Card>
  );
}

function LogPanel({ activeFile }) {
  const logs = activeFile?.logs || [];
  return (
    <Card>
      <div className="p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <span>◷</span>
          <h2 className="font-semibold">操作紀錄</h2>
        </div>
        <div className="max-h-72 space-y-3 overflow-auto pr-1">
          {logs.length === 0 ? (
            <p className="rounded-2xl bg-[#F8F0E3] p-4 text-sm text-[#8A7463]">尚無操作紀錄。</p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="rounded-2xl border border-[#E8D7BF] bg-[#FFF9F0] p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-[#2A1A12] px-2.5 py-1 text-xs text-[#F8F0E3]">{log.action}</span>
                  <span className="text-[11px] text-[#8A7463]">{nowText(log.created_at)}</span>
                </div>
                <p className="mt-2 text-sm font-medium text-[#2A1A12]">{log.detail}</p>
                <p className="mt-1 text-xs text-[#8A7463]">操作者：{log.user_nickname}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </Card>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(getInitialNickname);
  const [classInfo, setClassInfo] = useState(null);
  const [files, setFiles] = useState([]);
  const [activeFileId, setActiveFileId] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const isDraggingRef = useRef(false);

  const activeFile = useMemo(() => files.find((file) => file.id === activeFileId) || files[0] || null, [files, activeFileId]);

  const updateActiveFileLocal = useCallback((nextFile) => {
    if (!nextFile) return;
    setFiles((prev) => prev.map((file) => (file.id === nextFile.id ? nextFile : file)));
  }, []);

  const loadData = useCallback(
    async ({ silent = false, nextActiveFileId = null } = {}) => {
      if (!supabase) return;
      if (!silent) setLoading(true);
      try {
        setErrorMessage("");
        const { data: classData, error: classError } = await supabase.from("classes").select("*").eq("code", CLASS_CODE).single();
        if (classError) throw classError;
        setClassInfo(classData);

        const { data: fileRows, error: fileError } = await supabase
          .from("network_files")
          .select("*")
          .eq("class_id", classData.id)
          .order("created_at", { ascending: false });
        if (fileError) throw fileError;

        const safeFileRows = fileRows || [];
        const fileIds = safeFileRows.map((file) => file.id);
        const targetActiveFileId = nextActiveFileId || (fileIds.includes(activeFileId) ? activeFileId : fileIds[0] || "");
        setActiveFileId(targetActiveFileId);

        if (fileIds.length === 0) {
          setFiles([]);
          return;
        }

        const [{ data: peopleRows, error: peopleError }, { data: relationRows, error: relationError }, { data: logRows, error: logError }] = await Promise.all([
          supabase.from("people").select("*").in("file_id", fileIds).order("created_at", { ascending: true }),
          supabase.from("relations").select("*").in("file_id", fileIds).order("created_at", { ascending: true }),
          targetActiveFileId
            ? supabase.from("logs").select("*").or(`file_id.eq.${targetActiveFileId},file_id.is.null`).order("created_at", { ascending: false }).limit(80)
            : supabase.from("logs").select("*").is("file_id", null).order("created_at", { ascending: false }).limit(80),
        ]);

        if (peopleError) throw peopleError;
        if (relationError) throw relationError;
        if (logError) throw logError;

        const enrichedFiles = safeFileRows.map((file) => ({
          id: file.id,
          title: file.title,
          class_id: file.class_id,
          created_by: file.created_by,
          created_at: file.created_at,
          updated_at: file.updated_at,
          people: (peopleRows || [])
            .filter((person) => person.file_id === file.id)
            .map((person) => ({ id: person.id, name: person.name, x: Number(person.x), y: Number(person.y), created_by: person.created_by })),
          relations: (relationRows || [])
            .filter((relation) => relation.file_id === file.id)
            .map((relation) => ({
              id: relation.id,
              from: relation.from_person_id,
              to: relation.to_person_id,
              type: relation.type,
              note: relation.note || "",
              created_by: relation.created_by,
            })),
          logs: file.id === targetActiveFileId ? logRows || [] : [],
        }));

        setFiles(enrichedFiles);
      } catch (error) {
        setErrorMessage(error.message || "讀取資料失敗");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [activeFileId]
  );

  useEffect(() => {
    if (!supabase || !currentUser) return;
    loadData();
  }, [currentUser, loadData]);

  useEffect(() => {
    if (!supabase || !currentUser) return;
    const intervalId = window.setInterval(() => {
      if (!isDraggingRef.current) loadData({ silent: true });
    }, REFRESH_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [currentUser, loadData]);

  useEffect(() => {
    isDraggingRef.current = false;
  }, [activeFileId]);

  async function movePerson(person, user) {
    if (!person || !activeFile) return;
    try {
      const { error } = await supabase.from("people").update({ x: person.x, y: person.y }).eq("id", person.id);
      if (error) throw error;
      await supabase.from("logs").insert({ file_id: activeFile.id, user_nickname: user, action: "移動節點", detail: `調整 ${person.name} 的位置` });
      await loadData({ silent: true });
    } catch (error) {
      setErrorMessage(error.message || "移動節點失敗");
    }
  }

  function login(name) {
    const nickname = name.trim();
    if (!nickname) return;
    setCurrentUser(nickname);
    saveNickname(nickname);
  }

  function logout() {
    clearNickname();
    setCurrentUser("");
    setFiles([]);
    setActiveFileId("");
  }

  function handleSelectFile(fileId) {
    setActiveFileId(fileId);
    loadData({ silent: true, nextActiveFileId: fileId });
  }

  if (!supabase) return <MissingConfigScreen />;
  if (!currentUser) return <LoginScreen onLogin={login} />;

  return (
    <div className="min-h-screen bg-[#F8F0E3] text-[#2A1A12]">
      <header className="sticky top-0 z-20 border-b border-[#E8D7BF] bg-[#F8F0E3]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] flex-col items-start justify-between gap-3 px-3 py-3 sm:flex-row sm:items-center sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F37021] text-lg text-white shadow-lg shadow-[#F37021]/25 sm:h-11 sm:w-11 sm:text-xl">◎</div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#9B6A50] sm:text-xs sm:tracking-[0.3em]">Class Network Atelier</p>
              <h1 className="truncate text-lg font-semibold sm:text-xl">{classInfo?.name || "空設好棒棒"}｜班級關係網路圖</h1>
            </div>
          </div>
          <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-3">
            <Pill tone="cream">{currentUser}</Pill>
            <Button onClick={() => loadData()} variant="outline" className="rounded-full px-3 py-1.5 sm:px-4 sm:py-2">同步</Button>
            <Button onClick={logout} variant="outline" className="rounded-full px-3 py-1.5 sm:px-4 sm:py-2">登出</Button>
          </div>
        </div>
      </header>

      {errorMessage && (
        <div className="mx-auto max-w-[1500px] px-3 pt-4 sm:px-6">
          <div className="rounded-2xl border border-[#C7472B]/30 bg-[#C7472B]/10 px-4 py-3 text-sm text-[#7A271A]">
            {errorMessage}
          </div>
        </div>
      )}

      {loading ? (
        <div className="mx-auto max-w-[1500px] px-3 py-6 sm:px-6">
          <Card>
            <div className="p-8 text-center text-sm text-[#7C6656]">正在讀取 Supabase 資料...</div>
          </Card>
        </div>
      ) : (
        <main className="mx-auto grid max-w-[1500px] gap-4 px-3 py-4 sm:gap-6 sm:px-6 sm:py-6 xl:grid-cols-[360px_1fr_360px]">
          <section className="order-1 xl:order-2">
            <NetworkCanvas activeFile={activeFile} currentUser={currentUser} onMovePerson={movePerson} updateActiveFileLocal={updateActiveFileLocal} />
            <Card className="mt-4 bg-[#2A1A12] text-[#F8F0E3] sm:mt-6">
              <div className="grid gap-3 p-4 sm:grid-cols-[auto_1fr] sm:gap-4 sm:p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F37021] text-lg sm:h-12 sm:w-12 sm:text-xl">◇</div>
                <div>
                  <h3 className="font-semibold">教師使用建議</h3>
                  <p className="mt-2 text-sm leading-7 text-[#E8D7BF]">
                    這是雲端共用測試版。知道網址的人都可以新增與刪除資料，正式給全系使用前建議加上管理員審核、登入權限與不當內容回報。
                  </p>
                </div>
              </div>
            </Card>
          </section>

          <section className="order-2 space-y-4 sm:space-y-6 xl:order-1">
            <PeoplePanel activeFile={activeFile} currentUser={currentUser} onRefresh={loadData} onError={setErrorMessage} updateActiveFileLocal={updateActiveFileLocal} />
            <RelationPanel activeFile={activeFile} currentUser={currentUser} onRefresh={loadData} onError={setErrorMessage} updateActiveFileLocal={updateActiveFileLocal} />
          </section>

          <section className="order-3 space-y-4 sm:space-y-6">
            <FilePanel files={files} activeFileId={activeFileId} classId={classInfo?.id} currentUser={currentUser} onSelectFile={handleSelectFile} onRefresh={loadData} onError={setErrorMessage} />
            <LogPanel activeFile={activeFile} />
          </section>
        </main>
      )}
    </div>
  );
}
