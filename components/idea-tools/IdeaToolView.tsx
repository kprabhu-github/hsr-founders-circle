"use client";

import type { ComponentType } from "react";
import type { IdeaToolMeta, IdeaToolSlug } from "@/lib/idea-tools/registry";
import { MarketSizeTool, RevenueProjectionTool, UnitEconomicsTool } from "./NumbersTools";
import { LaunchTimelineTool, MvpCostTool } from "./BuildTools";
import { IdeaScoreTool, ProblemFitTool, RiskCheckTool } from "./IdeaChecks";
import { AiTool } from "./AiTools";
import { RedditProblemFinder } from "./RedditTool";
import { DilutionTool, RaiseModelTool } from "./RaiseTools";
import { DataRoomTool } from "./DataRoomTool";
import { InvestorFitTool } from "./InvestorFitTool";
import { RaiseAiTool } from "./RaiseAiTool";

type RaiseAiSlug = "business-plan" | "pitch-deck" | "pitch-coach" | "term-explainer" | "investor-update";
type CalcSlug = Exclude<IdeaToolSlug, "idea-validator" | "competition-analyzer" | "audience-finder" | "reddit-problem-finder" | RaiseAiSlug>;

const TOOLS: Record<CalcSlug, ComponentType<{ meta: IdeaToolMeta }>> = {
  "idea-score": IdeaScoreTool,
  "problem-solution-fit": ProblemFitTool,
  "risk-check": RiskCheckTool,
  "market-size": MarketSizeTool,
  "unit-economics": UnitEconomicsTool,
  "revenue-projection": RevenueProjectionTool,
  "mvp-cost": MvpCostTool,
  "launch-timeline": LaunchTimelineTool,
  "raise-model": RaiseModelTool,
  "dilution": DilutionTool,
  "data-room": DataRoomTool,
  "investor-fit": InvestorFitTool,
};

/** `aiReady` / `redditReady` say whether the server has the keys; they carry no secrets. */
export default function IdeaToolView({ meta, aiReady, redditReady }: { meta: IdeaToolMeta; aiReady: boolean; redditReady: boolean }) {
  switch (meta.slug) {
    case "idea-validator":
    case "competition-analyzer":
    case "audience-finder":
      return <AiTool meta={meta} kind={meta.slug} ready={aiReady} />;
    case "business-plan":
    case "pitch-deck":
    case "pitch-coach":
    case "term-explainer":
    case "investor-update":
      return <RaiseAiTool meta={meta} kind={meta.slug} ready={aiReady} />;
    case "reddit-problem-finder":
      return <RedditProblemFinder meta={meta} ready={redditReady} />;
    default: {
      const Tool = TOOLS[meta.slug];
      return <Tool meta={meta} />;
    }
  }
}
