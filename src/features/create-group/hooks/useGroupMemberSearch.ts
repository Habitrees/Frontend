import { useEffect, useState } from "react";
import { searchGroupMembers } from "../services/createGroup.service";
import type { GroupMember } from "../types/createGroup.types";

export function useGroupMemberSearch(query: string) {
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    const term = query.trim();
    if (term.length < 2) return () => { active = false; };
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      void searchGroupMembers(term).then((results) => { if (active) setMembers(results); }).catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "جست‌وجو ناموفق بود."); }).finally(() => { if (active) setLoading(false); });
    }, 220);
    return () => { active = false; window.clearTimeout(timer); };
  }, [query]);
  const enabled = query.trim().length >= 2;
  return { members: enabled ? members : [], loading: enabled && loading, error: enabled ? error : null };
}
