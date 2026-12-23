import { useEffect, useState, type RefObject } from 'react';
import { readShareName, writeShareName } from '@/lib/portal/saved-answers';
import { drawShareCard, sharePicture, type ShareCard } from '@/lib/share-card';
import { SheetHeader } from '../SheetHeader';

/**
 * The picture before it's sent, with a name on it if the student wants one. CampX's sign-in doesn't say who the
 * student is, so the name is typed once and kept on this device (log-out removes it).
 */
export function ShareSheet({ dialog, card }: { dialog: RefObject<HTMLDialogElement | null>; card: ShareCard | null }) {
  return (
    <dialog
      ref={dialog}
      aria-labelledby="share-title"
      onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}
      className="sheet frame m-auto max-h-[min(92dvh,820px)] w-[calc(100%-32px)] max-w-[420px] overflow-y-auto overscroll-contain p-0 text-ink"
    >
      <SheetHeader dialog={dialog} title="Share your card" titleId="share-title" />
      {card && <ShareForm card={card} />}
    </dialog>
  );
}

function ShareForm({ card }: { card: ShareCard }) {
  const [name, setName] = useState(readShareName);
  const [picture, setPicture] = useState<{ blob: Blob; url: string } | null>(null);
  const [note, setNote] = useState<string | null>(null);

  // Redrawn a moment after the typing stops.
  useEffect(() => {
    let stale = false;
    const timer = setTimeout(async () => {
      const blob = await drawShareCard(card, name).catch(() => null);
      if (stale) return;
      if (blob) setPicture({ blob, url: URL.createObjectURL(blob) });
      else setNote('Couldn\u2019t make the picture. Try again.');
    }, 120);
    return () => { stale = true; clearTimeout(timer); };
  }, [card, name]);
  useEffect(() => () => { if (picture) URL.revokeObjectURL(picture.url); }, [picture]);

  const send = async () => {
    // Drawn again rather than taken from the preview, which can be a letter behind.
    const blob = await drawShareCard(card, name).catch(() => null);
    const outcome = blob ? await sharePicture(blob) : 'failed';
    setNote(outcome === 'saved' ? 'Saved as a picture.' : outcome === 'failed' ? 'Couldn\u2019t share the picture. Try again.' : null);
  };

  return (
    <form className="grid gap-4 px-4 pt-4 pb-5" onSubmit={(event) => { event.preventDefault(); void send(); }}>
      <div className="grid gap-1.5">
        <label htmlFor="shareName" className="text-[14px] leading-[1.3] font-bold">Name on the card <span className="font-normal text-muted">(optional)</span></label>
        <input
          id="shareName"
          autoComplete="given-name"
          maxLength={24}
          spellCheck={false}
          value={name}
          onChange={(event) => { setName(event.target.value); writeShareName(event.target.value); setNote(null); }}
          className="input-box"
        />
      </div>
      {/* The space is held while the first picture is drawn, so the button doesn't jump. */}
      <div className="grid h-[min(46dvh,420px)] place-items-center bg-tile p-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- a picture made in this browser, nothing to optimise */}
        {picture && <img src={picture.url} alt="Preview of your card" className="max-h-full max-w-full min-h-0 object-contain" />}
      </div>
      <button type="submit" className="btn-primary w-full">Share picture</button>
      <p role="status" className="text-small empty:hidden">{note}</p>
    </form>
  );
}
