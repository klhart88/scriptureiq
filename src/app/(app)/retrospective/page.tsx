import Link from "next/link";
import { requireMember } from "@/lib/data";
import { FEW_NOTES, notesOverview } from "@/lib/aggregate";
import AskForm from "@/components/aggregate/AskForm";
import MoreInfo from "@/components/aggregate/MoreInfo";
import AskItem, { type Ask } from "@/components/aggregate/AskItem";

export const metadata = { title: "Retrospective · ScriptureIQ" };

export default async function AggregatePage() {
  const { supabase, profile } = await requireMember();
  const [overview, { data: asks }] = await Promise.all([
    notesOverview(supabase),
    supabase.from("aggregate_asks").select("id, question, answer, cited_days, created_at").order("created_at", { ascending: false }).limit(30),
  ]);
  const list = (asks ?? []) as Ask[];

  return (
    <>
      <h1>Retrospective</h1>
      <p className="muted">
        Ask about your own reflections. Answers are drafted in your voice, with links to the days they came from. <MoreInfo />
      </p>

      <div className="card stats">
        <div><strong>{overview.answered}</strong><span className="muted small">reflections answered</span></div>
        <div><strong>{overview.days}</strong><span className="muted small">days with notes</span></div>
        <div><strong>{overview.books ? overview.books.split(", ").length : 0}</strong><span className="muted small">books</span></div>
      </div>

      {overview.answered === 0 ? (
        <div className="card">
          <h3>Nothing to draw from yet</h3>
          <p className="muted">Answer a few reflection questions in Reflections, then come back and ask what you&rsquo;ve been learning.</p>
          <Link className="btn" href="/today">Go to today&rsquo;s reading</Link>
        </div>
      ) : overview.answered < FEW_NOTES ? (
        <p className="hint">You&rsquo;ve answered {overview.answered} reflection{overview.answered === 1 ? "" : "s"} so far, so answers will be limited.</p>
      ) : null}

      <AskForm overview={overview} name={profile.display_name} />

      {list.length > 0 && (
        <>
          <h2 className="section">Your past questions</h2>
          {list.map((a, i) => <AskItem key={a.id} a={a} open={i === 0} />)}
        </>
      )}

    </>
  );
}
