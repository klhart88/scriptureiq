import { redirect } from "next/navigation";

/** Study Aggregate was renamed Retrospective; old links and bookmarks still work. */
export default function OldAggregate() {
  redirect("/retrospective");
}
