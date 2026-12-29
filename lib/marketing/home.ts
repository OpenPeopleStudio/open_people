/**
 * Home front door. Open People is an AI company.
 * Open People proposes to build a Labrador AI campus. It is a proposal, not approved.
 * Churchill Falls is background.
 * Do not name a nation as a partner. Do not invent figures.
 */

export const HOME_HEADLINE_COMPANY = "An AI company.";
export const HOME_HEADLINE_CAMPUS = "A proposed Labrador AI campus.";

export const HOME_LEDE_COMPANY =
  "I am Tom Lane. I am the founder. I am from St. John’s. Open People is an AI company in Newfoundland and Labrador. I am making this case in the open.";

export const HOME_LEDE_CAMPUS =
  "Open People proposes to build a 500 MW Labrador AI campus. The plan is sovereign Canadian AI compute on Labrador hydro — this province’s power working at home for the people who live here. The power is here. The decisions about it should be made here. The value should stay here.";

export const HOME_ASK_LABEL = "Ask the proposal";

/** Search / document / og title. Sentence case. */
export const HOME_SEARCH_TITLE = "Open People, an AI company in Newfoundland and Labrador";

/** Canonical campus line. Use after a sentence that names the power. */
export const HOME_CAMPUS_CANONICAL =
  "Open People proposes to build a 500 MW Labrador AI campus on that power.";

export const HOME_POWER_CONTEXT =
  "The firm, clean power that can host it already exists in this province. We want that power working here.";

export const HOME_POWER_LINE =
  "The campus is a proposal to build. Phase 1 is a written request to NL Hydro and a non-firm, interruptible pilot. No megawatts are reserved.";

export const HOME_CONSENT = "Partnership, if any, will be on terms each nation sets.";

export const HOME_ISED_CRITERIA =
  "ISED lists Indigenous participation as one of its criteria. Any role is for each nation to decide.";

export const HOME_STATUS =
  "It is not approved. It is not funded. It is not under construction. Mines and existing industry are real constraints on the same power.";

export const HOME_WHY =
  "Canada needs compute it actually controls. We will make that case from here.";

export const HOME_CLOUD =
  "85% of Canada's public cloud is held by three US firms (Amazon 42%, Microsoft 31%, Alphabet 12%).";

export const HOME_RESEARCH =
  "We want a public-interest research campus beside the machines: residencies, fellowships, gatherings. People from across the country, on this land, working on the problems the age of AI will raise.";

export const HOME_OTTAWA_HEADING = "Budget 2026 plans access to 500 MW of sovereign AI compute";

export const HOME_OTTAWA_BUDGET =
  "Budget 2026 says Ottawa will enable Canadian AI companies to access 500 MW of sovereign AI compute through new financial tools, such as backstops and offtake agreements. That is a plan, not a call for projects.";

export const HOME_OTTAWA_CALL =
  "ISED invited proposals for sovereign, large-scale AI data centres with planned capacity greater than 100 MW. The call ran from 15 January to 15 February 2026. It is now closed. Selected projects may enter a non-binding memorandum of understanding.";

export const HOME_OTTAWA_STRATEGY =
  "A separate programme, the Canadian Sovereign AI Compute Strategy, was announced in Budget 2024 as $2 billion over five years, starting in 2024–25. That is not the 100 MW call.";

export const HOME_CHURCHILL =
  "Open People is not a party to the Churchill Falls agreement. The public power record is on the tracker, the brief, and the power track.";

export const HOME_COMPANY_CLOSE = "Write to tom@openpeople.ai.";

export const HOME_TITLE = `Open People — ${HOME_HEADLINE_COMPANY} ${HOME_HEADLINE_CAMPUS}`;

export const HOME_DESCRIPTION = `${HOME_LEDE_COMPANY} ${HOME_LEDE_CAMPUS} ${HOME_POWER_LINE}`;

export const HOME_OTTAWA_SOURCES = [
  "isedDataCentreCall",
  "isedDataCentreIntake",
  "isedComputeStrategy",
  "budget2026Compute",
] as const;

export const HOME_WHY_SOURCES = ["campPartingClouds", "gcCloudWhitePaper"] as const;

export function homePublicText() {
  return [
    HOME_HEADLINE_COMPANY,
    HOME_HEADLINE_CAMPUS,
    HOME_ASK_LABEL,
    HOME_SEARCH_TITLE,
    HOME_LEDE_COMPANY,
    HOME_LEDE_CAMPUS,
    HOME_POWER_CONTEXT,
    HOME_CAMPUS_CANONICAL,
    HOME_POWER_LINE,
    HOME_CONSENT,
    HOME_ISED_CRITERIA,
    HOME_STATUS,
    HOME_WHY,
    HOME_CLOUD,
    HOME_RESEARCH,
    HOME_OTTAWA_HEADING,
    HOME_OTTAWA_BUDGET,
    HOME_OTTAWA_CALL,
    HOME_OTTAWA_STRATEGY,
    HOME_CHURCHILL,
    HOME_COMPANY_CLOSE,
    HOME_TITLE,
    HOME_DESCRIPTION,
  ].join("\n");
}
