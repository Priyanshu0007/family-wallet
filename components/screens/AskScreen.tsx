"use client";
import { memo, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useCardStore } from '../../store/cardStore';
import { useUiStore } from '../../store/uiStore';
import { getCardUtilization } from '../../lib/cardUtils';
import { rupees } from '../../lib/format';
import { OCCASIONS, rankCards, type Match, type Occasion } from '../../lib/occasions';
import { usePeople } from '../../lib/usePeople';
import CardButton from '../cards/CardButton';
import Header from '../layout/Header';
import Icon from '../ui/Icon';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const questionFor = (o: Occasion) => `Which of my cards is best for ${o.label.toLowerCase()} right now? Check current offers and any limits.`;

export default function AskScreen() {
  const cards = useCardStore(s => s.cards);
  const [occasion, setOccasion] = useState<Occasion | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  const chatEnd = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  const matches = occasion ? rankCards(cards, occasion) : [];

  useEffect(() => {
    if (messages.length) chatEnd.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  useEffect(() => () => request.current?.abort(), []);

  // The question box grows with its text
  useEffect(() => {
    if (!box.current) return;
    box.current.style.height = 'auto';
    box.current.style.height = `${box.current.scrollHeight}px`;
  }, [input]);

  const send = async (question: string) => {
    const text = question.trim();
    if (!text || isStreaming || !cards.length) return;

    const answerId = crypto.randomUUID();
    const history = messages.map(({ role, text }) => ({ role, text }));
    setMessages([...messages, { id: crypto.randomUUID(), role: 'user', text }, { id: answerId, role: 'model', text: '' }]);
    setInput('');
    setError('');
    setIsStreaming(true);
    const controller = new AbortController();
    request.current = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history,
          // Never the number, expiry or CVV
          cards: cards.map(({ bank, variant, type, network, holder, benefits }) => ({ bank, variant, type, network, holder, benefits: benefits ?? [] })),
        }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        const detail = await response.json().catch(() => null);
        throw new Error(detail?.error || `Server error: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setMessages(all => all.map(m => (m.id === answerId ? { ...m, text: answer } : m)));
      }
      if (!answer) throw new Error('Empty answer');
    } catch (err) {
      const stopped = err instanceof Error && err.name === 'AbortError';
      if (!stopped) {
        console.error('[Advisor]', err);
        setError(navigator.onLine ? 'The advisor couldn’t answer just now. Try again in a minute.' : 'The advisor needs internet. The suggestions above work without it.');
      }
      // Keep whatever arrived, drop an empty bubble
      setMessages(all => all.filter(m => m.id !== answerId || m.text));
    } finally {
      setIsStreaming(false);
      request.current = null;
    }
  };

  const stop = () => request.current?.abort();
  const startOver = () => {
    stop();
    setMessages([]);
    setError('');
  };

  if (!cards.length) return <NoCards />;

  return (
    <div className="scr">
      <Header />
      <h1 className="t1">What are you paying for?</h1>
      <div className="chips" role="group" aria-label="What are you paying for?">
        {OCCASIONS.map(o => (
          <button key={o.id} className="chip" aria-pressed={occasion?.id === o.id} onClick={() => setOccasion(occasion?.id === o.id ? null : o)}>
            {o.label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {occasion && (matches.length > 0
          ? <Best key={occasion.id} occasion={occasion} matches={matches} onCheck={() => send(questionFor(occasion))} />
          : (
            <div className="ans mt-6 narrow">
              <h2>No saved benefit for {occasion.label.toLowerCase()}</h2>
              <p>Add what each card is good for when you edit it, or ask the advisor to look it up.</p>
              <button className="btn" onClick={() => send(questionFor(occasion))} disabled={isStreaming}>Ask the advisor</button>
            </div>
          ))}
      </div>

      <section className="narrow mt-10">
        <div className="sec-h">
          <h2 className="t2">Or ask a question</h2>
          {messages.length > 0 && <button className="link" onClick={startOver}>Start over</button>}
        </div>
        <div className={messages.length ? 'chat mt-2' : 'chat'} aria-live="polite" aria-busy={isStreaming}>
          {messages.map((m, i) => <Message key={m.id} message={m} isStreaming={isStreaming && i === messages.length - 1} />)}
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        <form
          className="askbar"
          onSubmit={e => {
            e.preventDefault();
            send(input);
          }}
        >
          <textarea
            ref={box}
            className="inp"
            rows={1}
            placeholder="Best card for a Goa trip?"
            aria-label="Ask about your cards"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(input);
              }
              if (e.key === 'Escape') stop();
            }}
          />
          {isStreaming
            ? <button type="button" className="btn alt sm" onClick={stop}><Icon name="stop" small />Stop</button>
            : <button className="btn sm" disabled={!input.trim()}>Ask</button>}
        </form>
        <p className="dim mt-2.5 text-[15px]">Answers come from Google Gemini. It’s sent card names, owners and benefits, never numbers.</p>
        <div ref={chatEnd} />
      </section>
    </div>
  );
}

function Best({ occasion, matches, onCheck }: { occasion: Occasion; matches: Match[]; onCheck: () => void }) {
  const openSheet = useUiStore(s => s.openSheet);
  const { personFor } = usePeople();
  const [spend, setSpend] = useState(occasion.amount.toLocaleString('en-IN'));
  const [top, next] = matches;
  const owner = personFor(top.card.holder);
  const name = (m: Match) => `${m.card.bank} ${m.card.variant}`;
  const whose = (m: Match) => (personFor(m.card.holder)?.whose ?? '').replace('Your', 'your');

  // Say so when a better card was passed over for being nearly full
  const passedOver = matches.find(m => m.nearlyFull && (m.rate ?? 0) > (top.rate ?? 0));
  const back = ((parseInt(spend.replace(/\D/g, ''), 10) || 0) * (top.rate ?? 0)) / 100;

  return (
    <div className="best mt-5.5">
      <div><CardButton card={top.card} /></div>
      <div className="ans mt-4.5">
        <h2>{owner?.isSelf ? `Use your ${name(top)}` : `Ask ${owner?.name} for the ${name(top)}`}</h2>
        <p className="quote">“{top.benefit}”</p>
        {top.rate !== null && (
          <p>
            About <b className="num">{rupees(back)}</b> back on{' '}
            <span className="amtin num">
              ₹<input
                inputMode="numeric"
                aria-label="Amount"
                value={spend}
                style={{ width: `${Math.max(2, spend.length) * 0.56}em` }}
                onChange={e => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 7);
                  setSpend(digits && Number(digits).toLocaleString('en-IN'));
                }}
              />
            </span>
            , before any limits.
          </p>
        )}
        {passedOver
          ? <p>{(personFor(passedOver.card.holder)?.whose ?? '')} {name(passedOver)} pays more, but it’s {getCardUtilization(passedOver.card.usedCredit, passedOver.card.limit)}% used.</p>
          : next && <p>Next best is {whose(next)} {name(next)}.</p>}
        <div className="duo">
          <button className="btn" onClick={() => openSheet('cardDetail', top.card.id)}>Show card</button>
          <button className="btn alt" onClick={onCheck}>Check today’s offers</button>
        </div>
      </div>
    </div>
  );
}

const Message = memo(function Message({ message, isStreaming }: { message: ChatMessage; isStreaming: boolean }) {
  if (message.role === 'user') return <div className="say me">{message.text}</div>;
  if (!message.text) return <div className="say dim">Looking it up<span className="caret" /></div>;
  return (
    <div className="say wide md">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ table: ({ children }) => <div className="tablewrap"><table>{children}</table></div> }}>
        {message.text}
      </ReactMarkdown>
      {isStreaming && <span className="caret" />}
    </div>
  );
});

function NoCards() {
  const openAddCard = useUiStore(s => s.openAddCard);
  return (
    <div className="scr">
      <Header />
      <h1 className="t1">What are you paying for?</h1>
      <div className="none">
        <p>Once your cards are in, this tells you which one to use, and who to ask for it.</p>
        <button className="btn" onClick={() => openAddCard()}><Icon name="plus" small />Add your first card</button>
      </div>
    </div>
  );
}
