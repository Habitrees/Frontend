import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Copy, RefreshCw, Search } from "lucide-react";
import { Button } from "../../../shared/components/Button";
import { Input } from "../../../shared/components/Input";
import {
  createGroupInviteLink,
  getGroupInviteLink,
  resolveInviteUrl,
  type GroupDto,
  type GroupMemberDto,
} from "../services/groups.service";

const pageSize = 6;
const fa = (value: number) => value.toLocaleString("fa-IR");
const periodLabels = { day: "روز", week: "هفته", month: "ماه" } as const;
const normalize = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹٠-٩]/g, (digit) =>
      String(digit.charCodeAt(0) - (digit >= "۰" ? 0x06f0 : 0x0660))
    );

function roleLabel(role: string): string {
  const normalized = role.toLowerCase();
  if (["owner", "admin", "manager", "مدیر"].includes(normalized)) return "مدیر";
  if (["member", "عضو"].includes(normalized)) return "عضو";
  return role;
}

function inviteError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "ارتباط با سرور برقرار نشد.";
    if (error.response.status === 401)
      return "برای دریافت لینک دعوت وارد حساب کاربری شو.";
    if (error.response.status === 403)
      return "اجازهٔ ساخت یا دریافت لینک دعوت را نداری.";
  }
  return "دریافت لینک دعوت انجام نشد. دوباره تلاش کن.";
}

function GroupInvitePanel({ groupId }: { groupId: number }) {
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [inviteLoading, setInviteLoading] = useState(true);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    let active = true;
    void getGroupInviteLink(groupId)
      .then((invite) => {
        if (!active) return;
        setInviteUrl(invite ? resolveInviteUrl(invite.share_path) : null);
        setFeedback("");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setFeedback(inviteError(error));
      })
      .finally(() => {
        if (active) setInviteLoading(false);
      });
    return () => {
      active = false;
    };
  }, [groupId]);

  async function createInvite() {
    setInviteLoading(true);
    setFeedback("");
    try {
      const invite = await createGroupInviteLink(groupId);
      setInviteUrl(resolveInviteUrl(invite.share_path));
      setFeedback("لینک دعوت ساخته شد.");
    } catch (error) {
      setFeedback(inviteError(error));
    } finally {
      setInviteLoading(false);
    }
  }

  async function copyInvite() {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setFeedback("لینک دعوت کپی شد.");
    } catch {
      setFeedback("کپی خودکار ممکن نشد. لینک را از کادر بالا انتخاب و کپی کن.");
    }
  }

  return (
    <section className="group-panel" aria-labelledby="group-invite-heading">
      <h2 id="group-invite-heading">دوست‌هایت را همراه کن</h2>
      <p className="group-muted">
        لینک دعوت خصوصی را فقط برای کسانی بفرست که می‌شناسی.
      </p>
      <Input
        compact
        id="group-invite"
        label="لینک دعوت"
        dir="ltr"
        value={inviteUrl ?? ""}
        readOnly
      />
      <div className="group-actions">
        <Button
          variant="secondary"
          className="group-secondary"
          disabled={inviteLoading}
          onClick={() => void createInvite()}
        >
          <RefreshCw size={16} aria-hidden="true" />{" "}
          {inviteUrl ? "ساخت لینک تازه" : "ساخت لینک دعوت"}
        </Button>
        <Button
          className="group-primary"
          disabled={!inviteUrl || inviteLoading}
          onClick={() => void copyInvite()}
        >
          <Copy size={16} aria-hidden="true" /> کپی لینک
        </Button>
      </div>
      {feedback && (
        <p role="status" className="group-muted">
          {feedback}
        </p>
      )}
    </section>
  );
}

export function GroupMembers({ group }: { group: GroupDto }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);

  const search = normalize(query).replace(/^@/, "");
  const filtered = useMemo(
    () =>
      group.members.filter(
        ({ user }) =>
          normalize(user.full_name).includes(search) ||
          normalize(user.username).includes(search)
      ),
    [group.members, search]
  );
  const first = page * pageSize;
  const visible = filtered.slice(first, first + pageSize);

  return (
    <div className="space-y-3">
      {group.visibility === "private" && group.can_edit && (
        <GroupInvitePanel key={group.id} groupId={group.id} />
      )}

      <section className="group-panel" aria-labelledby="group-member-heading">
        <div className="flex items-center justify-between gap-3">
          <h2 id="group-member-heading">اعضای گروه</h2>
        </div>
        <Input
          compact
          id="group-member-search"
          label="جست‌وجوی اعضا"
          type="search"
          placeholder="نام یا نام کاربری…"
          icon={<Search size={16} />}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(0);
          }}
        />
        {visible.length > 0 && (
          <ul className="divide-y divide-input-border border-b border-input-border">
            {visible.map((member: GroupMemberDto) => (
              <li key={member.id} className="flex items-center gap-3 py-2">
                <span className="group-avatar" aria-hidden="true">
                  {member.user.full_name[0] ?? member.user.username[0] ?? "؟"}
                </span>
                <div>
                  <p className="font-semibold">
                    {member.user.full_name || member.user.username}
                  </p>
                  <p className="group-muted">
                    {roleLabel(member.role)} ·{" "}
                    <bdi dir="ltr">@{member.user.username}</bdi>
                  </p>
                </div>
                {member.completed_periods !== undefined &&
                  member.total_periods !== undefined && (
                    <span className="ms-auto shrink-0 text-xs text-brand-dark">
                      {fa(member.completed_periods)} از{" "}
                      {fa(member.total_periods)}{" "}
                      {periodLabels[group.challenge.streak_unit]}
                    </span>
                  )}
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="group-muted">
            {visible.length
              ? `نمایش ${fa(first + 1)} تا ${fa(
                  first + visible.length
                )} از ${fa(filtered.length)} عضو`
              : "عضوی با این نام یا نام کاربری پیدا نشد."}
          </p>
          <div className="group-actions">
            <Button
              variant="secondary"
              className="group-secondary"
              disabled={page === 0}
              onClick={() => setPage((current) => current - 1)}
            >
              قبلی
            </Button>
            <Button
              variant="secondary"
              className="group-secondary"
              disabled={first + pageSize >= filtered.length}
              onClick={() => setPage((current) => current + 1)}
            >
              بعدی
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
