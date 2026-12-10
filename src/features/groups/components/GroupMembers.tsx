import { useState } from 'react';
import { Copy, RefreshCw, Search } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Input';
import { mockGroup, mockMembers } from '../data/mockGroup';

const pageSize = 6;
const fa = (value: number) => value.toLocaleString('fa-IR');
const normalize = (value: string) => value.trim().toLowerCase()
  .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[۰-۹٠-٩]/g, (digit) =>
    String(digit.charCodeAt(0) - (digit >= '۰' ? 0x06f0 : 0x0660)),
  );

export function GroupMembers({ completedByMe }: { completedByMe: number }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [inviteVersion, setInviteVersion] = useState(1);
  const [feedback, setFeedback] = useState('');
  const invite = `https://habitree.example/g/${mockGroup.id}/join/${inviteVersion}`;
  const search = normalize(query).replace(/^@/, '');
  const filtered = mockMembers.filter(({ user }) =>
    normalize(user.full_name).includes(search) || normalize(user.username).includes(search),
  );
  const first = page * pageSize;
  const visible = filtered.slice(first, first + pageSize);

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(invite);
      setFeedback('لینک نمونه کپی شد.');
    } catch {
      setFeedback('کپی خودکار ممکن نشد. لینک را از کادر بالا انتخاب و کپی کنید.');
    }
  }

  return (
    <div className="space-y-3">
      {mockMembers.some(member => member.user.id === mockGroup.currentUserId && member.role === 'مدیر') && (
        <section className="group-panel" aria-labelledby="group-invite-heading">
          <h2 id="group-invite-heading">دوست‌هایت را همراه کن</h2>
          <p className="group-muted">لینک دعوت خصوصی را فقط برای کسانی بفرست که می‌شناسی.</p>
          <Input compact id="group-invite" label="لینک دعوت" dir="ltr" value={invite} readOnly />
          <div className="group-actions">
            <Button variant="secondary" className="group-secondary" onClick={() => {
              setInviteVersion((version) => version + 1);
              setFeedback('لینک نمونهٔ تازه ساخته شد.');
            }}>
              <RefreshCw size={16} aria-hidden="true" /> ساخت لینک تازه
            </Button>
            <Button className="group-primary" onClick={() => void copyInvite()}>
              <Copy size={16} aria-hidden="true" /> کپی لینک
            </Button>
          </div>
          <p className="group-muted">لینک نمایشی برای پیش‌نمایش دعوت است.</p>
          <p role="status" className="group-muted empty:hidden">{feedback}</p>
        </section>
      )}

      <section className="group-panel" aria-labelledby="group-member-heading">
        <div className="flex items-center justify-between gap-3">
          <h2 id="group-member-heading">پیشرفت اعضا در این چالش</h2>
        </div>
        <Input compact id="group-member-search" label="جست‌وجوی اعضا" type="search"
          placeholder="نام یا نام کاربری…" icon={<Search size={16} />}
          value={query} onChange={(event) => {
            setQuery(event.target.value);
            setPage(0);
          }}
        />
        {visible.length > 0 && (
          <ul className="divide-y divide-input-border border-b border-input-border">
            {visible.map((member) => (
              <li key={member.id} className="flex items-center gap-3 py-2">
                <span className="group-avatar" aria-hidden="true">{member.user.full_name[0]}</span>
                <div>
                  <p className="font-semibold">{member.user.full_name}{member.user.id === mockGroup.currentUserId && ' (شما)'}</p>
                  <p className="group-muted">{member.role} · <bdi dir="ltr">@{member.user.username}</bdi></p>
                </div>
                <span className="ms-auto shrink-0 text-xs text-brand-dark">
                  {fa(member.user.id === mockGroup.currentUserId ? completedByMe : member.completed)} از {fa(mockGroup.sharedChallenge.total)} روز
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="group-muted">
            {visible.length
              ? `نمایش ${fa(first + 1)} تا ${fa(first + visible.length)} از ${fa(filtered.length)} عضو`
              : 'عضوی با این نام یا نام کاربری پیدا نشد.'}
          </p>
          <div className="group-actions">
            <Button variant="secondary" className="group-secondary" disabled={page === 0}
              onClick={() => setPage((current) => current - 1)}>قبلی</Button>
            <Button variant="secondary" className="group-secondary" disabled={first + pageSize >= filtered.length}
              onClick={() => setPage((current) => current + 1)}>بعدی</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
