"use client";

import { AGENTS } from "@/lib/agents";
import { SESSIONS } from "@/lib/demo";
import { plural } from "@/lib/time";
import { APP_AGENT_ORDER, type ScreenProps } from "../model";
import { Meta, ScreenTitle, Segmented, SessionList } from "../parts";

/** Every session, the loose ones, or one agent's, with a tab per agent. */
export function Sessions({ view, act, now }: ScreenProps) {
  const { scope } = view;
  const inScope = SESSIONS.filter((s) =>
    scope === "all" ? true : scope === "loose" ? !s.repo : s.agent === scope,
  );
  const agents = APP_AGENT_ORDER.filter((a) => inScope.some((s) => s.agent === a));
  const tab = Math.min(view.agentTab, agents.length);
  const shown = tab ? inScope.filter((s) => s.agent === agents[tab - 1]) : inScope;
  const projects = new Set(inScope.map((s) => s.repo).filter(Boolean)).size;
  const title =
    scope === "all" ? "Sessions" : scope === "loose" ? "Loose sessions" : AGENTS[scope].name;
  const tabs = ["All", ...agents.map((a) => AGENTS[a].name)];

  return (
    <>
      <ScreenTitle title={title}>
        <Meta>
          {scope === "loose"
            ? `${inScope.length} outside any project`
            : `${inScope.length} across ${plural(projects, "project")}`}
        </Meta>
        {agents.length > 1 && (
          <Segmented
            small
            value={tabs[tab]}
            options={tabs}
            onChange={(t) => act.setView({ agentTab: tabs.indexOf(t) })}
          />
        )}
      </ScreenTitle>
      <SessionList sessions={shown} showProject act={act} now={now} />
    </>
  );
}
