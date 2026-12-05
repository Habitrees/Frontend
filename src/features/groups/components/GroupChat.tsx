import { useEffect, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Send } from 'lucide-react';
import { z } from 'zod';
import { Button } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Input';
import { mockGroup, mockMessages } from '../data/mockGroup';
import type { GroupMessage } from '../data/mockGroup';

const tehranTime = new Intl.DateTimeFormat('fa-IR', {
  hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tehran',
});
const tehranDate = new Intl.DateTimeFormat('fa-IR', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Tehran',
});

const schema = z.object({
  body: z.string().trim().min(1, 'متن پیام را وارد کنید.').max(500, 'پیام حداکثر ۵۰۰ نویسه باشد.'),
});
type ChatForm = z.infer<typeof schema>;

export function GroupChat({ active }: { active: boolean }) {
  const [messages, setMessages] = useState<GroupMessage[]>(mockMessages);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ChatForm>({
    resolver: zodResolver(schema),
    defaultValues: { body: '' },
  });

  const log = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (active && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [active, messages.length]);

  function send({ body }: ChatForm) {
    const now = new Date();
    setMessages((current) => [...current, {
      id: `local-${current.length}`, author: mockGroup.currentUser, body, time: tehranTime.format(now), date: tehranDate.format(now), own: true,
    }]);
    reset();
  }

  return (
    <section className="group-panel" aria-labelledby="group-chat-heading">
      <h2 id="group-chat-heading" className="sr-only">گفت‌وگوی گروه</h2>
      <ol ref={log} role="log" tabIndex={0} aria-label="پیام‌های گروه" className="group-message-list">
        {messages.map(({ id, author, body, time, date, own }, index) => (
          <li key={id} className="grid gap-1">
            {(index === 0 || date !== messages[index - 1].date) && (
              <p className="group-muted text-center">{date}</p>
            )}
            <div className={`group-message${own ? ' group-message-own' : ''}`}>
              <span className="group-avatar" aria-hidden="true">{author[0]}</span>
              <div className="group-bubble">
                <div className="group-message-meta">
                  <strong>{own ? 'شما' : author}</strong><span>{time}</span>
                </div>
                <p dir="auto" className="wrap-anywhere whitespace-pre-wrap">{body}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <form className="group-composer" onSubmit={handleSubmit(send)} noValidate>
        <Input compact id="group-chat-message" label="پیام شما" placeholder="پیامت را برای همراه‌ها بنویس…"
          required maxLength={500} error={errors.body?.message} {...register('body')} />
        <Button type="submit" className="group-primary">
          <Send size={16} aria-hidden="true" /> ارسال پیام
        </Button>
      </form>
    </section>
  );
}
