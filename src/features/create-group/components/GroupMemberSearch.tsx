import { useState } from "react";
import { Check, Search, UserRound, X } from "lucide-react";
import { useGroupMemberSearch } from "../hooks/useGroupMemberSearch";
import type { GroupMember } from "../types/createGroup.types";

interface Props { selected: GroupMember[]; onAdd: (member: GroupMember) => void; onRemove: (id: string) => void }

export function GroupMemberSearch({ selected, onAdd, onRemove }: Props) {
  const [query, setQuery] = useState("");
  const { members, loading, error } = useGroupMemberSearch(query);
  const chosen = new Set(selected.map((member) => member.id));
  return <section aria-labelledby="group-invite-heading" className="space-y-2 border-t border-(--habits-border) pt-3">
    <div><h3 id="group-invite-heading" className="text-base font-bold text-(--habits-ink)">همراه‌هایت را دعوت کن</h3><p className="mt-0.5 text-xs leading-5 text-(--habits-muted)">با نام، شناسه یا شماره همراه جست‌وجو کن. دعوت اعضا اختیاری است و بعداً هم می‌توانی دوستانت را دعوت کنی.</p></div>
    <div>
      <label htmlFor="member-search" className="mb-1.5 block text-sm font-medium text-(--habits-ink)">جست‌وجوی کاربران</label>
      <div className="flex h-10 items-center gap-2 rounded-xl border border-(--habits-search-border) bg-white px-3 focus-within:ring-2 focus-within:ring-(--habits-primary)/30">
        <Search size={18} className="shrink-0 text-(--habits-muted)" aria-hidden="true" />
        <input id="member-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="نام کاربری یا شماره همراه" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-(--habits-muted)" autoComplete="off" aria-describedby="member-search-status" />
        {query && <button type="button" onClick={() => setQuery("")} aria-label="پاک کردن جست‌وجو" className="rounded-full p-1 text-(--habits-muted) hover:bg-(--habits-soft)"><X size={16} /></button>}
      </div>
    </div>
    <div id="member-search-status" aria-live="polite" className="space-y-1.5">
      {loading && <p className="rounded-xl bg-(--habits-water-surface) p-3 text-sm text-(--habits-muted)">در حال جست‌وجو…</p>}
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-(--feedback-error)">{error}</p>}
      {!loading && !error && query.trim().length >= 2 && members.length === 0 && <p className="rounded-xl bg-(--habits-soft) p-3 text-sm text-(--habits-muted)">کاربری با این مشخصات پیدا نشد.</p>}
      {!loading && members.map((member) => {
        const isSelected = chosen.has(member.id);
        return <article key={member.id} className="flex min-w-0 items-center gap-2 rounded-xl border border-(--habits-border) bg-white px-3 py-1.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-(--habits-soft) text-(--habits-primary)"><UserRound size={19} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1"><p className="truncate font-bold text-(--habits-ink)">{member.name}</p><p className="truncate text-xs text-(--habits-muted)">@{member.username} · {member.membership}</p></div>
          <button type="button" disabled={isSelected} onClick={() => onAdd(member)} className={`min-h-8 shrink-0 rounded-lg px-2 text-xs font-bold ${isSelected ? "bg-sage-soft text-sage-dark" : "bg-(--habits-primary) text-white hover:bg-brand-dark"}`}>{isSelected ? <><Check size={15} className="ml-1 inline" aria-hidden="true" />انتخاب‌شده</> : "دعوت"}</button>
        </article>;
      })}
    </div>
    <section aria-labelledby="selected-members-heading" className="space-y-1">
      <div className="flex items-center justify-between gap-2"><h4 id="selected-members-heading" className="font-bold text-(--habits-ink)">انتخاب‌شده‌ها</h4><span className="rounded-full bg-(--habits-soft) px-3 py-1 text-xs font-bold text-(--habits-primary)">{selected.length.toLocaleString("fa-IR")} نفر</span></div>
      {!selected.length ? <p className="rounded-xl border border-dashed border-(--habits-border) px-3 py-2 text-xs text-(--habits-muted)">هنوز کسی انتخاب نشده؛ می‌توانی این بخش را رد کنی.</p> : selected.map((member) => <article key={member.id} className="flex items-center gap-3 rounded-xl bg-(--habits-soft)/70 p-3"><span className="grid size-9 place-items-center rounded-full bg-white text-(--habits-primary)"><UserRound size={17} aria-hidden="true" /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-(--habits-ink)">{member.name}</p><p className="text-xs text-(--habits-muted)">@{member.username}</p></div><button type="button" onClick={() => onRemove(member.id)} aria-label={`حذف ${member.name} از دعوت‌شدگان`} className="rounded-lg p-2 text-(--habits-muted) hover:bg-white hover:text-(--feedback-error)"><X size={17} /></button></article>)}
    </section>
  </section>;
}
