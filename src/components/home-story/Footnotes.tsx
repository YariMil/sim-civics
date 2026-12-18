import { timing } from './timing';

/*
  A scene's footnotes, one <p> each. The strings carry their own marker
  (¹ ² ³…), so nothing is auto-numbered. Keyed by text: a footnote that is new
  in 1b or 1c fades in, ones already shown stay put.
*/

interface FootnotesProps {
  notes: string[];
  delays: number[];   // fade-in delay per note index; the last value repeats
}

export default function Footnotes({ notes, delays }: FootnotesProps) {
  return (
    <div className="sc-story__footnotes">
      {notes.map((note, i) => (
        <p key={note} className="sc-story-a sc-story-a--fade" style={timing(delays[i] ?? delays[delays.length - 1] ?? 0, 400)}>
          {note}
        </p>
      ))}
    </div>
  );
}
