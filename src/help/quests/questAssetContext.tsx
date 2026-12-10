import React from "react";

import type { ExternalQuestPackage } from "./externalQuestPackage";
import type { QuestSubmissionReviewSession } from "./questSubmissionArchive";
import type { QuestAssetResolver } from "./questTypes";

export type QuestAssetContextValue = {
  resolver?: QuestAssetResolver;
  externalPackage?: ExternalQuestPackage;
  reviewSession?: QuestSubmissionReviewSession | null;
  setReviewSession?: (session: QuestSubmissionReviewSession | null) => void;
  clearReviewSession?: () => void;
};

const QuestAssetContext = React.createContext<QuestAssetContextValue>({});

export function useQuestAssetContext(): QuestAssetContextValue {
  return React.useContext(QuestAssetContext);
}

export default QuestAssetContext;
